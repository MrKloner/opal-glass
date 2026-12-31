// SPDX-License-Identifier: GPL-3.0-or-later
import { ChildProcessWithoutNullStreams, spawn } from "node:child_process";
import { join } from "node:path";
import { existsSync } from "node:fs";
import { createInterface } from "node:readline";
import type { IpcMainInvokeEvent } from "electron";
import { resolveHome } from "./pins";

let resolving = false;
export async function homeAsset(_event: IpcMainInvokeEvent, link: string) {
    if (resolving || typeof link !== "string" || link.length > 2048) return null;
    resolving = true;
    try { return await resolveHome(link); }
    catch { return null; }
    finally { resolving = false; }
}

let worker: ChildProcessWithoutNullStreams | undefined;
let idle: ReturnType<typeof setTimeout> | undefined;
let busy = false;
let epoch = 0;

// One child per running Discord instance. No network listener or startup task.
export async function media(_event: IpcMainInvokeEvent, mode: string, command: string, revision: number, ms: number, generation: number) {
    if (process.platform !== "win32" || busy || !["auto", "web", "motly"].includes(mode) ||
        !["read", "play", "pause", "next", "prev", "seek"].includes(command) ||
        !Number.isSafeInteger(revision) || !Number.isSafeInteger(ms) || ms < 0 || ms > 2147483647) return null;
    if (command !== "read" && (!worker || generation !== epoch)) return null;
    busy = true;
    clearTimeout(idle);
    try {
        if (!worker) {
            const binary = join(__dirname, "OpalMedia.exe");
            if (!existsSync(binary)) return null;
            epoch++;
            worker = spawn(binary, [], { windowsHide: true });
            const proc = worker;
            const clear = () => { if (worker === proc) worker = undefined; };
            proc.on("exit", clear);
            proc.on("error", clear);
            proc.stdin.on("error", clear);
            proc.stderr.resume();
        }
        const proc = worker;
        const result = await new Promise<any>(resolve => {
            const lines = createInterface({ input: proc.stdout });
            function done(value: unknown) {
                clearTimeout(timeout);
                lines.close();
                proc.off("error", fail);
                proc.off("exit", fail);
                resolve(value);
            }
            function fail() {
                if (worker === proc) worker = undefined;
                proc.kill();
                done(null);
            }
            const timeout = setTimeout(fail, 4500);
            proc.once("error", fail);
            proc.once("exit", fail);
            lines.once("line", line => {
                try { done(JSON.parse(line)); } catch { fail(); }
            });
            proc.stdin.write([mode, command, generation === epoch ? revision : 0, ms].join(" ") + "\n");
        });
        return result && { ...result, generation: epoch };
    } finally {
        busy = false;
        idle = setTimeout(() => {
            worker?.stdin.end();
            worker = undefined;
        }, 15000);
    }
}
