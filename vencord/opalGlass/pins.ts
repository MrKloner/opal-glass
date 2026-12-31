// SPDX-License-Identifier: GPL-3.0-or-later
// Only public pin and image hosts. Check each redirect, never forward credentials.
const limit = 6 * 1024 * 1024;
function kind(u: URL) {
    if (u.protocol !== "https:" || u.port || u.username || u.password || u.href.length > 2048) return "";
    if (u.hostname === "pin.it" && /^\/[\w-]+\/?$/.test(u.pathname)) return "short";
    if (/^(?:[a-z]{2,3}\.)?pinterest\.(?:com|ru|fr|de|es|ca|co\.uk|it|jp|com\.au)$/.test(u.hostname) &&
        /^\/pin\/(?:[\w-]+--)?\d+\/?$/.test(u.pathname)) return "pin";
    if (/^(?:i|v\d+)\.pinimg\.com$/.test(u.hostname) ||
        /^(?:media\d*\.giphy\.com|media\d*\.tenor\.com|i\.imgur\.com|cdn\.discordapp\.com|media\.discordapp\.net)$/.test(u.hostname)) return "asset";
    return "";
}
export function pinMedia(html: string) {
    const source = html.replace(/\\u002F|\\\//gi, "/").replaceAll("&amp;", "&");
    const clip = /https:\/\/v\d+\.pinimg\.com\/videos\/[a-z\d/_-]+\.mp4/i.exec(source)?.[0];
    const meta = source.match(/<meta\b[^>]*(?:og:image|twitter:image)[^>]*>/i)?.[0] ?? "";
    const still = meta.match(/https:\/\/i\.pinimg\.com\/[\w./-]+\.(?:gif|webp|jpeg|jpg|png)/i)?.[0];
    if (still?.endsWith(".gif")) return still;
    // Match the primary video only. Do not select suggested pins.
    const stream = /https:\/\/v\d+\.pinimg\.com\/videos\/[\w/-]+\/([a-f0-9]{32})\.m3u8/i.exec(source)?.[1];
    if (clip && stream && clip.includes(stream)) return clip;
    const original = still?.match(/\/([a-f0-9]{32})\./i)?.[1];
    if (original) {
        const gif = source.match(/https:\/\/i\.pinimg\.com\/[\w./-]+\.gif/ig)?.find(x=>x.includes(original));
        if (gif) return gif;
    }
    return still;
}
export async function resolveHome(raw: string) {
    let url = new URL(raw);
    const signal = AbortSignal.timeout(14000);
    for (let hop=0;hop<7;hop++) {
        const type = kind(url);
        if (!type) throw Error("Unsupported host");
        if (type === "pin") url = new URL("https://www.pinterest.com/pin/"+url.pathname.match(/(\d+)\/?$/)![1]+"/");
        const response = await fetch(url,{signal, redirect:"manual",credentials:"omit",headers:{"Accept-Language":"en-US,en;q=0.8"}});
        const location = response.headers.get("location");
        if (response.status>=300 && response.status<400 && location) {
            await response.body?.cancel();
            url=new URL(location,url);
            continue;
        }
        const mime=(response.headers.get("content-type")||"").split(";")[0].trim();
        if (!response.ok || !response.body || Number(response.headers.get("content-length"))>limit ||
            (type==="asset" ? !/^(?:image\/(?:gif|webp|png|jpeg)|video\/mp4)$/.test(mime) : mime!=="text/html")) {
            await response.body?.cancel();
            throw Error("Invalid media");
        }
        const reader=response.body.getReader(), chunks: Uint8Array[]=[];
        let size=0;
        while(true){
            const {done,value}=await reader.read();
            if(done)break;
            if((size+=value.length)>limit){await reader.cancel();throw Error("Too large");}
            chunks.push(value);
        }
        const content=Buffer.concat(chunks);
        if(type==="asset")return "data:"+mime+";base64,"+content.toString("base64");
        const src=pinMedia(content.toString("utf8"));
        if(!src)break;
        url=new URL(src);
    }
    throw Error("No public media found");
}
