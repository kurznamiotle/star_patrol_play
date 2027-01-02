import json,base64,subprocess,sys,wave,numpy as np
from playwright.sync_api import sync_playwright
from scipy.signal import butter,sosfilt,resample_poly
J=open('dzwieki.js').read();OLD=open('stare.txt').read();AMB=open('amb.js').read().split('let mus;')[0]
HZ=44100
H="""async()=>{const r={};const p=(b)=>{const o=[];for(let c=0;c<b.numberOfChannels;c++){const a=b.getChannelData(c),u=new Uint8Array(a.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));o.push(btoa(s))}return o};
const R=async(len,kan,fn)=>{const o=new OfflineAudioContext(kan,Math.ceil(len*44100),44100);fn(o);return p(await o.startRendering())};
for(const k in NOW){const[l,v,n,f]=NOW[k];for(let i=0;i<n;i++)r[k+'.'+i]=await R(l,1,c=>f(zestaw(c),i))}
for(const o of[0,1])r['muz'+o]=await R(64*UD+4,2,c=>muzBoss(zestaw(c,2.2),0,o));
for(const o of[0,1])r['amb'+o]=await R(128*BEAT+10,2,c=>{const B=band(c,c.destination);for(let i=0;i<128;i++)beat(B,i*BEAT+.01,0,o)});
window.sv={snd:1};window.SFX=null;efekty();await new Promise(k=>setTimeout(k,1500));for(const k in SFX)r['old.'+k]=p(SFX[k]);return r}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.on('pageerror',lambda e:print('ERR',e))
    g.set_content('<script>'+J+'</script><script>'+AMB+"</script><script>let SFX=null;const noise=new AudioBuffer({length:26460,sampleRate:44100});{const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}function nagraj(len,kan,hz,fn){const o=new OfflineAudioContext(kan,Math.ceil(len*hz),hz);fn(o);return o.startRendering()}"+OLD.replace('SFX={};','SFX=window.SFX={};',1)+'</script>')
    r=g.evaluate(H);V=g.evaluate("Object.fromEntries(Object.entries(NOW).map(([k,v])=>[k,v[1]]))")
X={k:np.stack([np.frombuffer(base64.b64decode(c),np.float32) for c in v]).astype(float) for k,v in r.items()}
hp=butter(4,400,'highpass',fs=HZ,output='sos');sub=butter(2,38,'highpass',fs=HZ,output='sos')
def tel(x,ms=100): # głośność, jaką odda mały głośnik
    y=sosfilt(hp,x.mean(0) if x.ndim>1 else x);n=int(HZ*ms/1000);return np.convolve(y**2,np.ones(n)/n,'same').max()**.5
DR={'wybM':2,'wybS':2.4,'wybD':2.6,'final':2.4,'bomba':2.4,'cios':1.8,'alarm':1.6}
M={}
for k,x in X.items():
    if k.startswith('old') or k.startswith('amb') or k.startswith('muz'):continue
    n=k.split('.')[0];y=sosfilt(sub,x[0]);y=y/abs(y).max()*DR.get(n,.95);y=np.tanh(y);y=y*V[n]/tel(y);y*=min(1,.85/abs(y).max());f=int(.012*HZ);y[-f:]*=np.linspace(1,0,f);M[k]=y
def petla(x,N):
    y=x[:,:N].copy();t=x[:,N:];y[:,:t.shape[1]]+=t;return y
m0,m1=[petla(X['muz%d'%i],round(64*.42*HZ)) for i in(0,1)]
s=abs(m0).max();m0=np.tanh(m0/s*1.9);m1=np.tanh(m1/s*1.9)
a0,a1=[petla(X['amb%d'%i],round(128*.42*HZ))*.8 for i in(0,1)]
print('muzyka: tło %.3f, stary boss +%.3f'%(tel(a0),tel(a1)),'nowa surowa %.3f %.3f'%(tel(m0),tel(m1)))
G=.42;m0*=G;m1*=G;print('nowa po ściszeniu %.3f, dokładka %.3f, szczyt razem %.2f'%(tel(m0),tel(m1),abs(m0+m1).max()))
if '-q' not in sys.argv:
    for k in X:
        if k.startswith('old'):print('%-12s szczyt %.2f telefon %.3f'%(k,abs(X[k]).max(),tel(X[k][0])))
    for k in M:
        if k.endswith('.0'):print('%-12s szczyt %.2f telefon %.3f'%(k,abs(M[k]).max(),tel(M[k])))
def zapisz(n,y,br):
    y=np.atleast_2d(y);d=(np.clip(y.T,-1,1)*32767).astype('<i2').tobytes();w=wave.open(n+'.wav','wb');w.setnchannels(y.shape[0]);w.setsampwidth(2);w.setframerate(HZ);w.writeframes(d);w.close()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',n+'.wav','-c:a','libmp3lame','-b:a',br,n+'.mp3'],check=True)
def spr(D,n,br):
    o=[];mp={};t=0
    for k,y in D.items():mp[k]=[round(t/HZ,4),round(len(y)/HZ,4)];o+=[y,np.zeros(int(.12*HZ))];t+=len(y)+int(.12*HZ)
    zapisz(n,np.concatenate(o),br);return mp
P=int(.2*HZ);zaw=lambda y:np.concatenate([y[:,-P:],y,y[:,:P]],1)
mapa={'nowe':spr(M,'nowe','80k'),'stare':spr({k[4:]:X[k][0] for k in X if k.startswith('old')},'stare','80k'),'tempo':.42}
zapisz('boss',zaw(m0),'112k');zapisz('boss-ost',zaw(m1),'96k');zapisz('tlo',zaw(a0),'96k');zapisz('boss-stary',zaw(a0+a1),'96k')
json.dump(mapa,open('mapa.json','w'))
