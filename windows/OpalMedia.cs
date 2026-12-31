// SPDX-License-Identifier: GPL-3.0-or-later
// Private stdin/stdout pair with Vencord. No sockets, account data or audio capture.
using System;
using System.IO;
using System.Linq;
using System.Text;
using System.Drawing;
using System.Drawing.Imaging;
using System.Web.Script.Serialization;
using Windows.Media;
using Windows.Media.Control;
using Session = Windows.Media.Control.GlobalSystemMediaTransportControlsSession;
using Manager = Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager;
using Status = Windows.Media.Control.GlobalSystemMediaTransportControlsSessionPlaybackStatus;

class OpalMedia {
    static Manager manager;
    static string key="", artwork="";
    static int revision;
    static readonly JavaScriptSerializer json = new JavaScriptSerializer();
    static string Source(string id) {
        string app=Path.GetFileNameWithoutExtension(id.ToLowerInvariant()).Replace("-","").Replace("_","");
        if(app.Contains("motlyscl"))return "motly";
        if(app.Contains("soundcloud"))return "soundcloud";
        if(new[]{"chrome","firefox","msedge","brave","opera","opera gx","vivaldi","yandex","zen","thorium","chromium","waterfox","browser","arc"}.Contains(app)
            ||app.StartsWith("chrome.")||app.StartsWith("msedge.")||app.Contains("firefox"))return "web";
        return "";
    }
    static string Short(string text){
        return String.IsNullOrEmpty(text)?"":text.Substring(0,Math.Min(256,text.Length)).Trim();
    }
    static string Cover(GlobalSystemMediaTransportControlsSessionMediaProperties props){
        if(props.Thumbnail==null)return "";
        try {
            using(var file=props.Thumbnail.OpenReadAsync().AsTask().GetAwaiter().GetResult()){
                if(file.Size==0||file.Size>8388608)return "";
                using(var stream=file.AsStreamForRead())
                using(var image=Image.FromStream(stream)){
                    if(image.Width>5000||image.Height>5000)return "";
                    using(var thumb=new Bitmap(144,144))
                    using(var g=Graphics.FromImage(thumb))
                    using(var data=new MemoryStream()){
                        int d=Math.Min(image.Width,image.Height);
                        g.InterpolationMode=System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic;
                        g.DrawImage(image,new Rectangle(0,0,144,144),(image.Width-d)/2,(image.Height-d)/2,d,d,GraphicsUnit.Pixel);
                        thumb.Save(data,ImageFormat.Jpeg);
                        return "data:image/jpeg;base64,"+Convert.ToBase64String(data.ToArray());
                    }
                }
            }
        }catch{return "";}
    }
    static object Read(string request){
        string[] fields=request.Split(' ');
        string mode=fields[0],cmd=fields[1];
        string current=manager.GetCurrentSession()==null?"":manager.GetCurrentSession().SourceAppUserModelId;
        Session chosen=null;
        int score=0;
        foreach(Session s in manager.GetSessions())try{
            string id=s.SourceAppUserModelId,src=Source(id);
            if(src==""||mode=="motly"&&src!="motly"||mode=="web"&&src=="motly")continue;
            var state=s.GetPlaybackInfo();
            if(state.PlaybackType==MediaPlaybackType.Video)continue;
            bool playing=state.PlaybackStatus==Status.Playing;
            if(!playing&&state.PlaybackStatus!=Status.Paused)continue;
            var rank=(playing?8:0)+(id==current?4:0)+(src=="motly"?2:1);
            if(rank>score){score=rank;chosen=s;}
        }catch{}
        if(chosen==null){key="";artwork="";return null;}
        var p=chosen.TryGetMediaPropertiesAsync().AsTask().GetAwaiter().GetResult();
        var info=chosen.GetPlaybackInfo();
        if(String.IsNullOrWhiteSpace(p.Title)||p.PlaybackType==MediaPlaybackType.Video)return null;
        string appId=chosen.SourceAppUserModelId, source=Source(appId);
        if(source=="web"&&String.Join(" ",p.AlbumTitle,p.Subtitle,p.Title).IndexOf("soundcloud",StringComparison.OrdinalIgnoreCase)>=0)source="soundcloud";
        string k=String.Join("\n",appId,p.Title,p.Artist,p.AlbumTitle);
        if(k!=key){key=k;revision++;artwork=Cover(p);}
        var c=info.Controls;
        var t=chosen.GetTimelineProperties();
        bool playingNow=info.PlaybackStatus==Status.Playing;
        double end=t.EndTime.TotalSeconds, position=t.Position.TotalSeconds;
        if(playingNow && t.LastUpdatedTime.Year>2000){
            double dt=(DateTimeOffset.UtcNow-t.LastUpdatedTime).TotalSeconds;
            if(dt>0&&position+dt<=end+1)position+=dt*(info.PlaybackRate??1);
        }
        if(cmd!="read"&&fields[2]==revision.ToString()){
            bool ok=false;
            if(cmd=="play"&&c.IsPlayEnabled)ok=chosen.TryPlayAsync().AsTask().Result;
            else if(cmd=="pause"&&c.IsPauseEnabled)ok=chosen.TryPauseAsync().AsTask().Result;
            else if(cmd=="prev"&&c.IsPreviousEnabled)ok=chosen.TrySkipPreviousAsync().AsTask().Result;
            else if(cmd=="next"&&c.IsNextEnabled)ok=chosen.TrySkipNextAsync().AsTask().Result;
            else if(cmd=="seek"&&c.IsPlaybackPositionEnabled&&end>0){
                int ms;
                if(Int32.TryParse(fields[3],out ms)&&ms>=0&&ms<=end*1000)
                    ok=chosen.TryChangePlaybackPositionAsync(ms*10000L).AsTask().Result;
            }
            return new {ok};
        }
        return new {source,revision,title=Short(p.Title),artist=Short(p.Artist),playing=playingNow,
            duration=end,position=Math.Min(end,Math.Max(0,position)),
            art=fields[2]==revision.ToString()?null:artwork,
            prev=c.IsPreviousEnabled,next=c.IsNextEnabled,toggle=playingNow?c.IsPauseEnabled:c.IsPlayEnabled,seek=c.IsPlaybackPositionEnabled};
    }
    static void Main(){
        Console.OutputEncoding=new UTF8Encoding(false);
        string line;
        while((line=Console.ReadLine())!=null){
            try{
                if(manager==null)manager=Manager.RequestAsync().AsTask().GetAwaiter().GetResult();
                Console.WriteLine(json.Serialize(Read(line)));
            }catch{manager=null;Console.WriteLine("null");}
        }
    }
}
