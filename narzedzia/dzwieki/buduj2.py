import re
s=open('buduj.py').read()
i=s.index("J=open(");pre=s[:i]
exec(pre)
J=open('dzwieki.js').read()+'\n'+open('runda2.js').read();HZ=44100
H="""async()=>{const r={};const p=(b)=>{const o=[];for(let c=0;c<b.numberOfChannels;c++){const a=b.getChannelData(c),u=new Uint8Array(a.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));o.push(btoa(s))}return o};
const R=async(len,kan,fn)=>{const o=new OfflineAudioContext(kan,Math.ceil(len*44100),44100);fn(o);return p(await o.startRendering())};
for(const k in R2){const[l,n,f]=R2[k];for(let i=0;i<n;i++)r[k+'.'+i]=await R(l,1,c=>f(wiecej(zestaw(c,2)),i))}
for(const s of[1,2])for(const o of[0,1])r['muz'+s+o]=await R(64*UD+4,2,c=>muzStyl(wiecej(zestaw(c,2.2)),o,s));return r}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.on('pageerror',lambda e:print('ERR',e));g.set_content('<script>'+J+'</script>');g.set_default_timeout(600000);r=g.evaluate(H);V=g.evaluate('GL2')
b0=s.index("X={k:np");b1=s.index("DR={");exec(s[b0:b1])
M={}
for k,x in X.items():
    if k.startswith('muz'):continue
    n=k.split('.')[0];y=sosfilt(sub,x[0]);y=y/abs(y).max()*(2 if n.startswith('wyb') else 1.05);y=np.tanh(y);raw=tel(y);y=y*V[n]/raw;c=min(1,.88/abs(y).max());y*=c;f=int(.015*HZ);y[-f:]*=np.linspace(1,0,f);M[k]=y
    if k.endswith('.0'):print('%-13s szczyt %.2f telefon %.3f (cel %.3f) koniec %.3f'%(k,abs(y).max(),tel(y),V[n],abs(x[0][-900:]).max()/abs(x).max()))
exec(s[s.index("def petla"):s.index("m0,m1=")]);exec(s[s.index("def zapisz"):s.index("P=int(")]);exec(s[s.index("P=int("):s.index("mapa={")])
for st in(1,2):
    a,b_=[petla(X['muz%d%d'%(st,i)],round(64*.42*HZ)) for i in(0,1)];q=abs(a).max();a=np.tanh(a/q*1.9);b_=np.tanh(b_/q*1.9);a*=.059/tel(a);b_*=.054/tel(b_);print('muzyka',st,'szczyt',abs(a+b_).max().round(2));L='BC'[st-1]
    zapisz('boss'+L,zaw(a),'112k');zapisz('ost'+L,zaw(b_),'96k')
json.dump(spr(M,'r2','80k'),open('mapa2.json','w'))
