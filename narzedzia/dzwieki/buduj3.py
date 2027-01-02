import re
s=open('buduj.py').read()
i=s.index("J=open(");pre=s[:i]
exec(pre)
J=open('dzwieki.js').read()+'\n'+open('runda2.js').read()+"\nconst WYB=Object.entries({wygrana:2,wygranaB:2,rekord:1,awans:2,wybM:0,wybS:0,wybD:0,tarcza:1,superO:2,szansa:0,strzal:0}).map(([k,v])=>[k,k+'.'+v]),STARE='przegrana krysztal final bomba cios tarczaW naprawa alarm laser ogien prad gaz torpeda lod klik zakup ulepsz skill odznaka niema dolacz'.split(' ');";HZ=44100
H="""async()=>{const r={};const p=(b)=>{const o=[];for(let c=0;c<b.numberOfChannels;c++){const a=b.getChannelData(c),u=new Uint8Array(a.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));o.push(btoa(s))}return o};
const R=async(len,kan,fn)=>{const o=new OfflineAudioContext(kan,Math.ceil(len*44100),44100);fn(o);return p(await o.startRendering())};
for(const[z,k]of WYB){const[l,n,f]=R2[k];for(let i=0;i<n;i++)r[z+'.'+i]=await R(l,1,c=>f(wiecej(zestaw(c,2)),i))}
for(const k of STARE){const[l,v,n,f]=NOW[k];for(let i=0;i<n;i++)r[k+'.'+i]=await R(l,1,c=>f(zestaw(c),i))}
for(const s of[1])for(const o of[0,1])r['muz'+s+o]=await R(64*UD+4,2,c=>muzStyl(wiecej(zestaw(c,2.2)),o,s));return r}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.on('pageerror',lambda e:print('ERR',e));g.set_content('<script>'+J+'</script>');g.set_default_timeout(600000);r=g.evaluate(H);V=g.evaluate('Object.assign(Object.fromEntries(STARE.map(k=>[k,NOW[k][1]])),GL2)')
b0=s.index("X={k:np");b1=s.index("DR={");exec(s[b0:b1])
M={}
for k,x in X.items():
    if k.startswith('muz'):continue
    n=k.split('.')[0];DR2={'wybM':2,'wybS':2,'wybD':2,'final':2.4,'bomba':2.4,'cios':1.8,'alarm':1.6};y=sosfilt(sub,x[0]);y=y/abs(y).max()*DR2.get(n,1.05 if n in V and n in('wygrana','wygranaB','rekord','awans','tarcza','superO','szansa','strzal') else .95);y=np.tanh(y);raw=tel(y);y=y*V[n]/raw;c=min(1,.88/abs(y).max());y*=c;f=int(.015*HZ);y[-f:]*=np.linspace(1,0,f);M[k]=y
    if k.endswith('.0'):print('%-13s szczyt %.2f telefon %.3f (cel %.3f) koniec %.3f'%(k,abs(y).max(),tel(y),V[n],abs(x[0][-900:]).max()/abs(x).max()))
exec(s[s.index("def petla"):s.index("m0,m1=")]);exec(s[s.index("def zapisz"):s.index("P=int(")]);exec(s[s.index("P=int("):s.index("mapa={")])
for st in(1,):
    a,b_=[petla(X['muz%d%d'%(st,i)],round(64*.42*HZ)) for i in(0,1)];q=abs(a).max();a=np.tanh(a/q*1.9);b_=np.tanh(b_/q*1.9);a*=.059/tel(a);b_*=.054/tel(b_);print('muzyka',st,'szczyt',abs(a+b_).max().round(2));L='BC'[st-1]
    zapisz('g-boss',zaw(a),'112k');zapisz('g-boss-mocniej',zaw(b_),'96k')

import shutil,os
m=spr(M,'g-efekty','80k');T='/home/claude/star_patrol_play/dzwiek/';os.makedirs(T,exist_ok=True)
for f in('efekty','boss','boss-mocniej'):shutil.copy('g-'+f+'.mp3',T+f+'.mp3')
d={}
for k,(t,l) in m.items():d.setdefault(k.split('.')[0],[]).append([round(t,3),round(l,3)])
json.dump(d,open('mapa-gry.json','w'),separators=(',',':'));print(sum(l for _,l in m.values()),'s')
