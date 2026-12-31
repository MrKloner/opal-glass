using System;
using System.Diagnostics;
using System.Threading;
using System.Runtime.InteropServices;
using System.Collections.Generic;

internal static class OpalBackdrop {
    [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
    [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h,out uint id);
    [DllImport("user32.dll")] static extern IntPtr SendMessageTimeoutW(IntPtr h,uint msg,IntPtr wp,IntPtr lp,uint flags,uint timeout,out IntPtr result);
    [DllImport("dwmapi.dll")] static extern int DwmGetWindowAttribute(IntPtr h,int id,out int value,int bytes);

    static bool IsTarget(Process p,string name) {
        string path=p.MainModule.FileName;
        if(name=="Spotify") return String.Equals(path,Environment.ExpandEnvironmentVariables(@"%APPDATA%\Spotify\Spotify.exe"),StringComparison.OrdinalIgnoreCase);
        return path.StartsWith(Environment.ExpandEnvironmentVariables(@"%LOCALAPPDATA%\Discord\app-"),StringComparison.OrdinalIgnoreCase)
            && path.EndsWith(@"\Discord.exe",StringComparison.OrdinalIgnoreCase);
    }
    static bool Paint(IntPtr handle,int pid) {
        uint owner; int material; IntPtr result;
        if(handle==IntPtr.Zero || handle==GetForegroundWindow() || IsIconic(handle)
           || GetWindowThreadProcessId(handle,out owner)==0 || owner!=pid
           || DwmGetWindowAttribute(handle,38,out material,4)!=0 || material!=3) return false;
        // WM_NCACTIVATE only changes frame painting. Never request input focus.
        IntPtr ok=SendMessageTimeoutW(handle,0x86,new IntPtr(1),IntPtr.Zero,2,120,out result);
        return ok!=IntPtr.Zero;
    }
    sealed class Target {
        public int pid;
        public bool painted;
        public DateTime retry;
    }
    static Dictionary<IntPtr,Target> windows=new Dictionary<IntPtr,Target>();
    static bool Refresh() {
        var current=new Dictionary<IntPtr,Target>();
        bool running=false;
        foreach(string name in new[]{"Spotify","Discord"})
        foreach(var p in Process.GetProcessesByName(name))using(p){
           try{
               if(!IsTarget(p,name))continue;
               running=true;
               var h=p.MainWindowHandle;
               if(h==IntPtr.Zero) continue;
               Target t;
               if(!windows.TryGetValue(h,out t) || t.pid!=p.Id)t=new Target{pid=p.Id};
               current[h]=t;
           } catch(InvalidOperationException){} catch(System.ComponentModel.Win32Exception){}
        }
        windows=current;
        return running;
    }
    public static void Main(string[] args){
        bool created;
        using(var quit=new EventWaitHandle(false,EventResetMode.ManualReset,@"Local\OpalBackdropStop",out created)){
            if(args.Length==1 && args[0]=="stop"){quit.Set();return;}
            if(!created)return;
            DateTime next=DateTime.MinValue,last=DateTime.UtcNow;
            do {
                var now=DateTime.UtcNow;
                if(now>=next){
                    if(Refresh()) last=now;
                    else if((now-last).TotalSeconds>35)return;
                    next=now.AddSeconds(windows.Count<2?3:12);
                }
                var focus=GetForegroundWindow();
                foreach(var pair in windows){
                    Target t=pair.Value;
                    if(pair.Key==focus || IsIconic(pair.Key)){
                        t.painted=false;
                        t.retry=DateTime.MinValue;
                    } else if(!t.painted && now>=t.retry) {
                        t.painted=Paint(pair.Key,t.pid);
                        t.retry=now.AddSeconds(1);
                    }
                }
            }while(!quit.WaitOne(120));
        }
    }
}
