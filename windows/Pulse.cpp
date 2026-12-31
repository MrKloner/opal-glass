// Windows 11. Only meter the installed Spotify process tree while its visualizer is connected.
// No microphone, files, audio streaming or network interface outside loopback.
#define WIN32_LEAN_AND_MEAN
#define NOMINMAX
#include <winsock2.h>
#include <windows.h>
#include <iphlpapi.h>
#include <tlhelp32.h>
#include <mmdeviceapi.h>
#include <audioclient.h>
#include <audioclientactivationparams.h>
#include <wrl.h>
#include <array>
#include <complex>
#include <cmath>
#include <algorithm>
#include <string>
#include <vector>
#include <cstdio>
#pragma comment(lib,"Ws2_32.lib")
#pragma comment(lib,"Iphlpapi.lib")
#pragma comment(lib,"Mmdevapi.lib")
#pragma comment(lib,"Ole32.lib")
using namespace Microsoft::WRL;
constexpr int port=48763;
constexpr int N=2048, rate=44100, bands=32, hop=1323;
constexpr float tau=6.28318530718f;
struct Handle {
    HANDLE h;
    ~Handle(){if(h&&h!=INVALID_HANDLE_VALUE) CloseHandle(h);}
};
struct Socket {
    SOCKET s;
    ~Socket(){if(s!=INVALID_SOCKET)closesocket(s);}
};
bool spotify(DWORD pid){
    Handle proc{OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION,FALSE,pid)};
    wchar_t file[1024],target[1024]; DWORD n=1024;
    DWORD size=ExpandEnvironmentStringsW(L"%APPDATA%\\Spotify\\Spotify.exe",target,1024);
    return size&&size<=1024&&proc.h&&QueryFullProcessImageNameW(proc.h,0,file,&n)&&!_wcsicmp(file,target);
}
DWORD rootPlayer(){
    Handle snap{CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS,0)};
    PROCESSENTRY32W pe{};pe.dwSize=sizeof(pe);
    std::vector<std::pair<DWORD,DWORD>> players;
    if(Process32FirstW(snap.h,&pe))do{
        if(!_wcsicmp(pe.szExeFile,L"Spotify.exe")&&spotify(pe.th32ProcessID))
            players.emplace_back(pe.th32ProcessID,pe.th32ParentProcessID);
    }while(Process32NextW(snap.h,&pe));
    // Orphan utility processes can survive a restart and look like independent roots.
    // Require a functioning browser tree. Never meter a single leftover process.
    DWORD best=0;
    int most=0;
    for(auto [pid,parent]:players){
        int children=0;
        for(const auto& child:players)if(child.second==pid)++children;
        if(children>most){most=children;best=pid;}
    }
    return best;
}
// Serve only a connection owned by Spotify, even if another local program finds the port.
bool spotifyClient(const sockaddr_in& peer){
    DWORD size=0;
    GetExtendedTcpTable(nullptr,&size,FALSE,AF_INET,TCP_TABLE_OWNER_PID_CONNECTIONS,0);
    std::vector<BYTE> bytes(size);
    if(!size||GetExtendedTcpTable(bytes.data(),&size,FALSE,AF_INET,TCP_TABLE_OWNER_PID_CONNECTIONS,0))return false;
    auto table=reinterpret_cast<PMIB_TCPTABLE_OWNER_PID>(bytes.data());
    for(DWORD i=0;i<table->dwNumEntries;i++){
        auto &row=table->table[i];
        if(row.dwLocalPort==peer.sin_port&&row.dwRemotePort==htons(port)&&
            row.dwLocalAddr==htonl(INADDR_LOOPBACK)&&row.dwRemoteAddr==row.dwLocalAddr)
            return spotify(row.dwOwningPid);
    }
    return false;
}
struct Ready final: RuntimeClass<RuntimeClassFlags<ClassicCom>,IActivateAudioInterfaceCompletionHandler,FtmBase> {
    Handle event{CreateEventW(nullptr,FALSE,FALSE,nullptr)};
    HRESULT STDMETHODCALLTYPE ActivateCompleted(IActivateAudioInterfaceAsyncOperation*) override{
        SetEvent(event.h);return S_OK;
    }
};
void check(HRESULT hr){if(FAILED(hr))throw hr;}
struct Spectrum{
    using C=std::complex<float>;
    std::array<float,N> pcm{},hann{};
    std::array<int,N> rev{};
    std::array<C,N/2> rot{};
    std::array<C,N> x{};
    std::array<int,bands+1> edges{};
    float reference=.01f,slowBass=0,lastBass=0,hit=0;
    int pos=0,step=0;
    Spectrum(){
        for(int i=0;i<N;i++){
            hann[i]=.5f-.5f*cosf(tau*i/N);
            rev[i]=(rev[i/2]>>1)|((i&1)*(N/2));
            if(i<N/2)rot[i]=std::polar(1.f,-tau*i/N);
        }
        edges[0]=1;
        for(int i=1;i<=bands;i++)
            edges[i]=std::max(edges[i-1]+1,int(round(4.0*(pow(1.17,i)-1)+1)));
    }
    // A Hann window with overlap. Use short-term bass flux for attack, relative band levels for texture.
    std::array<int,bands+1> levels(){
        for(int i=0;i<N;i++)x[rev[i]]=C(pcm[(pos+i)%N]*hann[i],0);
        for(int len=2;len<=N;len*=2)
            for(int j=0;j<N;j+=len)for(int k=0;k<len/2;k++){
                C a=x[j+k],b=x[j+k+len/2]*rot[k*N/len];
                x[j+k]=a+b;x[j+k+len/2]=a-b;
            }
        float low=0,peak=0;
        std::array<float,bands> amp{};
        for(int i=0;i<bands;i++){
            float sum=0;
            for(int j=edges[i];j<edges[i+1];j++){
                float q=std::norm(x[j]);sum+=q;
                if(j>=2&&j<=7)low+=q;
            }
            amp[i]=sqrtf(sum)*(2.f/N)*(1.f+i*.062f);
            peak=std::max(peak,amp[i]);
        }
        float bass=sqrtf(low)*(2.f/N);
        reference=std::max({.001f,peak,reference*.982f});
        float attack=std::max(0.f,bass-.65f*lastBass-.35f*slowBass)/reference;
        slowBass+=.075f*(bass-slowBass);lastBass=bass;
        hit=std::max(hit*.70f,std::clamp(attack*2.35f,0.f,1.f));
        std::array<int,bands+1> out{};
        out[0]=int(100*hit);
        for(int i=0;i<bands;i++){
            float energy=std::max(0.f,amp[i]/reference-.004f);
            out[i+1]=std::min(100,int(100*sqrtf(energy)));
        }
        return out;
    }
};
void meter(DWORD pid,SOCKET client,HANDLE quit){
    auto ready=Make<Ready>();
    AUDIOCLIENT_ACTIVATION_PARAMS params{};
    params.ActivationType=AUDIOCLIENT_ACTIVATION_TYPE_PROCESS_LOOPBACK;
    params.ProcessLoopbackParams={pid,PROCESS_LOOPBACK_MODE_INCLUDE_TARGET_PROCESS_TREE};
    PROPVARIANT arg{};arg.vt=VT_BLOB;arg.blob={sizeof(params),reinterpret_cast<BYTE*>(&params)};
    ComPtr<IActivateAudioInterfaceAsyncOperation> op;
    check(ActivateAudioInterfaceAsync(VIRTUAL_AUDIO_DEVICE_PROCESS_LOOPBACK,__uuidof(IAudioClient),&arg,ready.Get(),&op));
    if(WaitForSingleObject(ready->event.h,5000)!=WAIT_OBJECT_0)throw E_FAIL;
    ComPtr<IUnknown> obj;HRESULT result;
    check(op->GetActivateResult(&result,&obj));check(result);
    ComPtr<IAudioClient> audio;check(obj.As(&audio));
    WAVEFORMATEX fmt{WAVE_FORMAT_PCM,2,rate,rate*4,4,16,0};
    check(audio->Initialize(AUDCLNT_SHAREMODE_SHARED,AUDCLNT_STREAMFLAGS_LOOPBACK|
         AUDCLNT_STREAMFLAGS_EVENTCALLBACK|AUDCLNT_STREAMFLAGS_AUTOCONVERTPCM,200000,0,&fmt,nullptr));
    Handle event{CreateEventW(nullptr,FALSE,FALSE,nullptr)};
    check(audio->SetEventHandle(event.h));
    ComPtr<IAudioCaptureClient> stream;
    check(audio->GetService(IID_PPV_ARGS(&stream)));
    check(audio->Start());
    Spectrum fft;
    Handle process{OpenProcess(SYNCHRONIZE,FALSE,pid)};
    HANDLE waits[]={event.h,quit,process.h};
    int frames=0,strong=0,minimum=100,maximum=0,quiet=0;
    auto start=GetTickCount64();
    while(WaitForMultipleObjects(3,waits,FALSE,1500)==WAIT_OBJECT_0){
        UINT32 count=0;check(stream->GetNextPacketSize(&count));
        while(count){
            BYTE* data=nullptr;DWORD flags=0;
            check(stream->GetBuffer(&data,&count,&flags,nullptr,nullptr));
            auto samples=reinterpret_cast<const short*>(data);
            bool emit=false;
            for(UINT32 i=0;i<count;i++){
                fft.pcm[fft.pos++]=(flags&AUDCLNT_BUFFERFLAGS_SILENT)?0.f:(samples[2*i]+samples[2*i+1])/65536.f;
                fft.pos%=N;
                if(++fft.step==hop){fft.step=0;emit=true;}
            }
            check(stream->ReleaseBuffer(count));
            if(emit){
                auto values=fft.levels();frames++;
                if(*std::max_element(values.begin()+1,values.end())>0)quiet=0;
                else if(++quiet%100==0&&rootPlayer()!=pid){audio->Stop();return;}
                if(client==INVALID_SOCKET){
                    if(frames==1)printf("Spotify PID %lu\n",pid);
                    maximum=std::max(maximum,values[0]);minimum=std::min(minimum,values[0]);
                    if(*std::max_element(values.begin()+1,values.end())>30)strong++;
                    if(GetTickCount64()-start>2600){
                        printf("Frames %d, non-silent %d, bass attack range %d-%d\n",frames,strong,minimum,maximum);
                        audio->Stop();return;
                    }
                }else{
                    std::string line="data: [";
                    for(int i=0;i<=bands;i++){if(i)line+=',';line+=std::to_string(values[i]);}
                    line+="]\n\n";
                    if(send(client,line.data(),int(line.size()),0)!=int(line.size())){audio->Stop();return;}
                }
            }
            check(stream->GetNextPacketSize(&count));
        }
    }
    audio->Stop();
}
void serve(SOCKET client,HANDLE quit){
    DWORD limit=800;
    setsockopt(client,SOL_SOCKET,SO_RCVTIMEO,(char*)&limit,sizeof(limit));
    setsockopt(client,SOL_SOCKET,SO_SNDTIMEO,(char*)&limit,sizeof(limit));
    BOOL fast=TRUE;
    setsockopt(client,IPPROTO_TCP,TCP_NODELAY,(char*)&fast,sizeof(fast));
    char buf[4096];int size=recv(client,buf,sizeof(buf),0);
    if(size<=0)return;
    std::string request(buf,size);
    if(request.rfind("GET /opal/v1 HTTP/1.1\r\n",0)!=0)return;
    auto pid=rootPlayer();if(!pid)return;
    const char* hdr="HTTP/1.1 200 OK\r\nContent-Type: text/event-stream\r\nCache-Control: no-store\r\n"
       "Access-Control-Allow-Origin: *\r\nConnection: close\r\n\r\n";
    if(send(client,hdr,int(strlen(hdr)),0)>0)meter(pid,client,quit);
}
int main(int argc,char** argv){
    CoInitializeEx(nullptr,COINIT_MULTITHREADED);
    Handle quit{CreateEventW(nullptr,TRUE,FALSE,L"Local\\OpalPulseExitV1")};
    const bool running=GetLastError()==ERROR_ALREADY_EXISTS;
    if(argc==2&&!strcmp(argv[1],"stop")){SetEvent(quit.h);return 0;}
    if(argc==2&&!strcmp(argv[1],"check")){
        auto pid=rootPlayer();if(!pid){puts("No player");return 2;}
        try{meter(pid,INVALID_SOCKET,quit.h);}catch(HRESULT hr){printf("WASAPI error %08lx\n",hr);return 3;}
        return 0;
    }
    if(running)return 0;
    WSADATA data{};if(WSAStartup(MAKEWORD(2,2),&data))return 1;
    Socket listener{socket(AF_INET,SOCK_STREAM,IPPROTO_TCP)};
    sockaddr_in local{};local.sin_family=AF_INET;local.sin_port=htons(port);local.sin_addr.s_addr=htonl(INADDR_LOOPBACK);
    if(bind(listener.s,(sockaddr*)&local,sizeof(local))||listen(listener.s,2))return 1;
    auto last=GetTickCount64();
    while(WaitForSingleObject(quit.h,0)!=WAIT_OBJECT_0){
        if(rootPlayer())last=GetTickCount64();
        else if(GetTickCount64()-last>45000)break;
        fd_set reads;FD_ZERO(&reads);FD_SET(listener.s,&reads);timeval timeout{2,0};
        if(select(0,&reads,nullptr,nullptr,&timeout)<=0)continue;
        sockaddr_in peer{};int n=sizeof(peer);
        Socket incoming{accept(listener.s,(sockaddr*)&peer,&n)};
        if(incoming.s!=INVALID_SOCKET&&spotifyClient(peer)){
            last=GetTickCount64();
            try{serve(incoming.s,quit.h);}catch(HRESULT){}
        }
    }
    return 0;
}
