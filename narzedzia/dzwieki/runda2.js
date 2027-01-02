/* ===== RUNDA 2: bez trąbek ===== instrumenty dokładane do zestawu */
function wiecej(k){const c=k.c;
 k.pas=(f,at,len,vol,o)=>{ /* wiązka rozstrojonych pił: syntezator albo smyczki */
  const l=c.createBiquadFilter(),hp=c.createBiquadFilter(),a=c.createGain();l.type='lowpass';l.Q.value=o.q||.6;l.frequency.setValueAtTime(o.c1,at);l.frequency.exponentialRampToValueAtTime(o.c2,at+len);hp.type='highpass';hp.frequency.value=f*.7;
  a.gain.setValueAtTime(0,0);a.gain.setValueAtTime(.0001,at);a.gain.linearRampToValueAtTime(vol,at+o.na);a.gain.setValueAtTime(vol,at+Math.max(o.na,len*.6));a.gain.linearRampToValueAtTime(.0001,at+len);
  for(const d of o.dt){const q=c.createOscillator();q.type='sawtooth';q.frequency.value=f;q.detune.value=d;if(o.wib){const m=c.createOscillator(),g=c.createGain();m.frequency.value=5.1+d*.02;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(o.wib,at+.35);m.connect(g).connect(q.detune);m.start(at);m.stop(at+len)}q.connect(l);q.start(at,0);q.stop(at+len+.02)}
  l.connect(hp).connect(a);k.wy(a,o.r)};
 k.sup=(f,at,len,vol)=>{k.pas(f,at,len,vol*.3,{dt:[-22,-13,-6,0,7,14,21],c1:Math.min(9000,f*14),c2:f*4,na:.012,r:.45});k.ton(f,f,at,len,vol*.35,{r:.2})};
 k.smyk=(f,at,len,vol)=>k.pas(f,at,len,vol*.4,{dt:[-11,-5,0,6,12],c1:3000,c2:2200,na:Math.min(.07,len*.2),wib:len>.5?12:0,r:.6});
 k.chor=(f,at,len,vol)=>{ /* „aaa”: piły przepuszczone przez trzy rezonanse gardła */
  const s=c.createGain(),a=c.createGain(),na=Math.min(.16,len*.3);a.gain.setValueAtTime(0,0);a.gain.setValueAtTime(.0001,at);a.gain.linearRampToValueAtTime(vol,at+na);a.gain.setValueAtTime(vol,at+Math.max(na,len*.65));a.gain.linearRampToValueAtTime(.0001,at+len+.15);
  for(const d of[-14,-5,4,13]){const q=c.createOscillator(),m=c.createOscillator(),g=c.createGain();q.type='sawtooth';q.frequency.value=f;q.detune.value=d;m.frequency.value=4.7+los()*1.2;g.gain.value=14;m.connect(g).connect(q.detune);q.connect(s);for(const z of[q,m]){z.start(at);z.stop(at+len+.2)}}
  for(const[F,Q,g]of[[720,5,1.5],[1180,7,1.1],[2700,9,.55]]){const b=c.createBiquadFilter(),w=c.createGain();b.type='bandpass';b.frequency.value=F;b.Q.value=Q;w.gain.value=g;s.connect(b).connect(w).connect(a)}const l=c.createBiquadFilter(),lg=c.createGain();l.type='lowpass';l.frequency.value=500;lg.gain.value=.3;s.connect(l).connect(lg).connect(a);k.wy(a,1)};
 const im=new Float32Array(24),re=new Float32Array(24);for(let n=1;n<24;n++)re[n]=2/(n*Math.PI)*Math.sin(n*Math.PI*.25);const pw=c.createPeriodicWave(re,im);
 k.chip=(f,at,len,vol)=>{const q=c.createOscillator(),a=c.createGain();q.setPeriodicWave(pw);q.frequency.value=f;if(len>.4){const m=c.createOscillator(),g=c.createGain();m.frequency.value=6.5;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(22,at+.35);m.connect(g).connect(q.detune);m.start(at);m.stop(at+len)}a.gain.setValueAtTime(0,0);a.gain.setValueAtTime(vol,at);a.gain.exponentialRampToValueAtTime(vol*.35,at+len*.8);a.gain.linearRampToValueAtTime(.0001,at+len);q.connect(a);k.wy(a,.16);q.start(at);q.stop(at+len+.02)};
 k.gryz=(f,g,at,len,vol)=>{ /* szum schodkowy jak w automatach do gier */
  const n=c.sampleRate*len|0,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let p=1,v=0;for(let i=0;i<n;i++){p+=f*(g/f)**(i/n)/c.sampleRate;if(p>=1){p-=1;v=los()*2-1}d[i]=v*(1-i/n)**1.6}const s=c.createBufferSource(),a=c.createGain();s.buffer=b;a.gain.value=vol;s.connect(a);k.wy(a,.08);s.start(at)};
 k.gitara=(f,at,len,vol)=>{const w=c.createWaveShaper(),x=new Float32Array(513),l=c.createBiquadFilter(),a=c.createGain(),p=c.createGain();for(let i=0;i<513;i++)x[i]=Math.tanh((i/256-1)*9);w.curve=x;l.type='lowpass';l.frequency.value=3400;p.gain.setValueAtTime(.5,at);p.gain.exponentialRampToValueAtTime(.06,at+len);a.gain.setValueAtTime(0,0);a.gain.setValueAtTime(vol*.5,at);a.gain.setValueAtTime(vol*.5,at+len*.7);a.gain.linearRampToValueAtTime(.0001,at+len);for(const m of[1,1.4983,2])for(const d of[-5,5]){const q=c.createOscillator();q.type='sawtooth';q.frequency.value=f*m;q.detune.value=d;q.connect(p);q.start(at);q.stop(at+len)}p.connect(w).connect(l).connect(a);k.wy(a,.25)};
 return k}
/* utwory: akordy [początek, długość, dźwięki], melodia [początek, długość, dźwięk], uderzenia [początek, siła]; fin: początek finału */
const F_=[-4,0,3],G_=[-2,2,5],A_=[0,4,7],a_=[0,3,7],C_=[3,7,10],D_=[5,9,12],E_=[-5,-1,2];
const UTW={
 wygrana:{ak:[[0,.9,F_],[.9,.9,G_],[1.8,2.3,A_]],me:[[0,.3,12],[.3,.3,15],[.6,.3,20],[.9,.3,17],[1.2,.3,22],[1.5,.3,23],[1.8,2.1,24]],ud:[[0,1],[.45,.5],[.9,1],[1.35,.6],[1.5,.7],[1.65,.8],[1.8,1.4]],fin:1.8,len:4.6},
 wygranaB:{wst:1,ak:[[.5,.45,a_],[.95,.45,F_],[1.4,.45,C_],[1.85,.45,G_],[2.3,1.9,A_]],me:[[.5,.22,12],[.72,.22,19],[.95,.3,20],[1.25,.15,19],[1.4,.22,15],[1.62,.22,22],[1.85,.22,22],[2.07,.22,26],[2.3,1.8,28]],ud:[[.5,1.2],[.72,.5],[.95,1],[1.17,.5],[1.4,1],[1.62,.6],[1.85,1],[1.96,.6],[2.07,.8],[2.18,.9],[2.3,1.5],[2.75,.7],[2.97,.7],[3.2,1.2]],fin:2.3,len:4.7},
 awans:{ak:[[0,.45,F_],[.45,.45,G_],[.9,1.9,A_]],me:[[0,.22,15],[.22,.22,20],[.45,.22,17],[.67,.22,22],[.9,1.7,24]],ud:[[0,1],[.22,.5],[.45,1],[.67,.7],[.9,1.3]],fin:.9,len:3.2},
 rekord:{ak:[[0,.4,A_],[.4,.4,D_],[.8,.4,E_],[1.2,1.7,A_]],me:[[0,.2,16],[.2,.2,19],[.4,.2,21],[.6,.2,24],[.8,.2,23],[1,.2,26],[1.2,1.5,28]],ud:[[0,1],[.4,.8],[.8,.8],[1,.7],[1.2,1.3]],fin:1.2,len:3.4}};
function zagraj(k,u,st){const U=UTW[u],kon=U.fin;
 if(U.wst){if(st===0){k.szum('bandpass',400,7000,0,1,.5,{na:.95,q:1.2});k.ton(55,220,0,1,.3,{t:'sawtooth',na:.9,cut:400,cut2:3000});for(let i=0;i<8;i++)k.werbel(i*.125,.12+i*.05)}
  if(st===1){for(let i=0;i<12;i++)k.kociol(82,i*.083,.1+i*.05);k.szum('highpass',4000,7000,0,1,.25,{na:.92});for(const s of[0,7])k.chor(ht(s),.1,.9,.18)}
  if(st===2)for(let i=0;i<10;i++)k.chip(ht([0,3,7,12][i%4]+(i>>2)*5),i*.05,.05,.3)}
 for(const[t,d,A]of U.ak){const f=t===kon;
  if(st===0){for(const s of A)k.sup(ht(s),t,d,.3);k.ton(ht(A[0]-24),ht(A[0]-24),t,d,.55,{t:'sawtooth',cut:700,cut2:220});const n=Math.round(Math.min(d,1.5)/.075);for(let i=0;i<n;i++)k.ton(ht(A[i%3]+12+12*(i%6>2)),ht(A[i%3]+12+12*(i%6>2)),t+i*.075,.16,.13*(f?1-i/n*.7:1),{t:'square',cut:3800,cut2:900,r:.35})}
  if(st===1){for(const s of A){k.chor(ht(s),t,d,.24);k.smyk(ht(s-12),t,d,.34)}k.smyk(ht(A[0]-24),t,d,.55);if(!f)for(let i=0;i<d/.075-.5;i++)k.smyk(ht(A[[0,2,1,2][i%4]]+12),t+i*.075,.08,.34)}
  if(st===2){const n=Math.round(Math.min(d,1.5)/.05);for(let i=0;i<n;i++)k.chip(ht(A[i%3]),t+i*.05,.05,.17*(f?1-i/n*.8:1));for(let i=0;i<d/.15-.5&&i<8;i++)k.ton(ht(A[0]-12*(1+(i%2===0))),ht(A[0]-12*(1+(i%2===0))),t+i*.15,.14,.6,{t:'triangle'})}}
 for(const[t,d,s]of U.me){if(st===0){k.sup(ht(s),t,d,.42);k.dzw(ht(s+12),t,Math.min(.8,d+.3),.16,1,2,.5)}if(st===1){k.smyk(ht(s),t,d,.6);k.smyk(ht(s+12),t,d,.3);if(d>.4)k.chor(ht(s),t,d,.3);k.dzw(ht(s+12),t,.7,.12,1.2,3.5,.6)}if(st===2){k.chip(ht(s),t,d,.5);k.chip(ht(s-5),t+.03,d-.03,.13)}}
 for(const[t,v]of U.ud){if(st===0){k.stopa(t,.75*v);if(v<.9||t===kon)k.werbel(t,.5*v)}if(st===1){k.kociol(98,t,.5*v);k.ton(190,70,t,.25,.5*v,{r:.4});k.szum('bandpass',700,300,t,.14,.6*v,{r:.3})}if(st===2){k.ton(210,48,t,.13,.8*v,{t:'triangle'});if(v<.9||t===kon)k.gryz(9000,5000,t,.12,.3*v)}}
 if(st<2){k.blachy(kon,1.9,.2);k.ton(110,30,kon,1,.6)}
 [0,4,7,12,16,19].forEach((s,i)=>st===2?k.chip(ht(24+s),kon+.3+i*.06,.1,.2):k.dzw(ht(24+s),kon+.15+i*.08,1,.1,1,2,.7));
 if(u==='rekord'&&st===2)for(let i=0;i<10;i++)k.chip(ht(36+[0,4,7][i%3]),kon+.8+i*.06,.05,.12*(1-i/10))}
/* wybuchy: r 0 mały, 1 średni, 2 duży; A głęboki jak bomba, B automat z grami, C pancerz i odłamki */
function wyb(k,r,st,i){const L=[.45,.9,1.7][r],b=[190,150,120][r]*(1-i*.1);
 if(st===0){k.ton(b,24,0,L*.8,1.3);k.szum('lowpass',[2600,3400,4200][r]*(1+i*.15),60,0,L*.85,.9,{r:[.25,.4,.55][r]});k.szum('bandpass',3200,1400,0,.03,.5);if(r)for(let j=0;j<3+r*4;j++)k.szum('bandpass',900+los()*2600,500,.12+los()*L*.5,.08,.16,{r:.4})}
 if(st===1){k.gryz([11000,8000,6000][r]*(1+i*.12),[900,420,220][r],0,L*.85,.8);k.ton(b*2.4,40,0,L*.35,.7,{t:'square',cut:2400,cut2:300});if(r===2)k.gryz(5000,300,.22,.9,.6)}
 if(st===2){k.ton(b*1.1,38,0,L*.45,1);k.szum('bandpass',1700,420,0,L*.4,.9,{q:.6,r:.15});const n=[2,4,7][r];for(let j=0;j<n;j++)k.dzw(260+los()*700,.02+j*.06+los()*.03,.16+r*.07,.3*(1-j/n*.6),3.4,1.41+los()*.5,.3);for(let j=0;j<n;j++)k.szum('highpass',3500,5000,.05+los()*L*.5,.02,.25)}}
const SERCE=(k,t)=>{k.ton(75,42,t,.18,1.2);k.ton(300,90,t,.05,.3);k.ton(68,38,t+.17,.2,.9)};
const R2={};
for(const u in UTW)for(const s of[0,1,2])R2[u+'.'+s]=[UTW[u].len,1,k=>zagraj(k,u,s)];
['wybM','wybS','wybD'].forEach((n,r)=>{for(const s of[0,1,2])R2[n+'.'+s]=[[.6,1.2,2.2][r],3,(k,i)=>wyb(k,r,s,i)]});
Object.assign(R2,{
 'tarcza.0':[.7,2,(k,i)=>{k.ton(150,330+i*40,0,.5,.9,{wib:26,wg:40,na:.01,r:.3});k.ton(460,690+i*60,0,.32,.3,{wib:31,wg:60,r:.4});k.szum('bandpass',1400,3200,0,.25,.3,{q:3,r:.3})}],
 'tarcza.1':[.4,2,(k,i)=>{k.ton(380+i*60,760+i*90,0,.16,.9,{na:.008});k.ton(900+i*80,520,.07,.22,.4,{na:.02,r:.35})}],
 'tarcza.2':[.45,2,(k,i)=>{k.ton(120,90,0,.14,.9);for(let j=0;j<4;j++)k.ton(1500+los()*900-j*200,300,j*.04,.06,.3,{t:'sawtooth',cut:3500,r:.3});k.szum('bandpass',2600,1100,0,.3,.5,{q:1.5,r:.25})}],
 'superO.0':[1.5,1,k=>{k.pas(110,0,.5,.3,{dt:[-9,0,9],c1:300,c2:6000,na:.42,r:.2});k.ton(110,440,0,.5,.35,{t:'sawtooth',cut:500,cut2:4500,na:.4});k.szum('bandpass',500,7000,0,.5,.3,{na:.46});for(const s of[0,7,12,19])k.sup(ht(s),.5,.9,.3);k.ton(160,32,.5,.5,1.1);k.szum('lowpass',5000,200,.5,.35,.5,{r:.4})}],
 'superO.1':[1.5,1,k=>{k.gitara(110,0,.13,.6);k.gitara(110,.16,.13,.6);k.gitara(130.8,.32,1.1,.7);k.stopa(0,.9);k.stopa(.16,.7);k.stopa(.32,1);k.werbel(.32,.8);k.blachy(.32,.9,.25)}],
 'superO.2':[.9,1,k=>{for(let i=0;i<12;i++)k.chip(ht([0,4,7,12][i%4]+(i>>2)*12),i*.04,.05,.4);k.chip(ht(36),.48,.35,.4);k.gryz(3000,12000,0,.45,.18)}],
 'szansa.0':[2.3,1,k=>{SERCE(k,0);SERCE(k,.55);for(const s of[0,7,12,16])k.chor(ht(s),.95,1.1,.3);k.szum('highpass',3000,7000,.5,.5,.2,{na:.45});k.kociol(98,.98,.7);[24,28,31,36].forEach((s,i)=>k.dzw(ht(s),1+i*.07,.9,.16,1,2,.7))}],
 'szansa.1':[1.9,1,k=>{k.szum('highpass',2500,6000,0,.16,.3,{na:.14});k.ton(70,30,.2,.3,1.3);for(let j=0;j<6;j++)k.ton(700+los()*2200,200,.2+j*.03,.05,.4,{t:'sawtooth',r:.2});SERCE(k,.62);SERCE(k,1.05);k.ton(ht(24),ht(24),1.1,.5,.25,{r:.5});k.ton(ht(31),ht(31),1.22,.55,.22,{r:.5})}],
 'szansa.2':[1.9,1,k=>{k.ton(880,55,0,.5,.5,{t:'sawtooth',cut:3000,cut2:300});k.pas(55,.4,.55,.3,{dt:[-8,0,8],c1:200,c2:7000,na:.5,r:.2});k.ton(55,660,.4,.55,.35,{na:.45,t:'triangle'});for(const s of[0,4,7,12])k.sup(ht(s),.95,.8,.3);k.ton(150,35,.95,.4,1)}],
 'strzal.0':[.16,3,(k,i)=>{k.ton(980-i*70,190,0,.1,.9,{zj:.08});k.szum('bandpass',2400,1200,0,.025,.25)}],
 'strzal.1':[.16,3,(k,i)=>{k.ton(330-i*20,95,0,.11,1,{t:'triangle'});k.szum('lowpass',1800,300,0,.06,.6)}],
 'strzal.2':[.14,3,(k,i)=>{k.ton(1900-i*120,700,0,.06,.5,{t:'square',cut:3000});k.ton(260,110,0,.07,.6)}]
});
/* głośność na małym głośniku */
const GL2={wygrana:.12,wygranaB:.15,awans:.11,rekord:.12,wybM:.035,wybS:.06,wybD:.1,tarcza:.045,superO:.085,szansa:.095,strzal:.013};
/* muzyka bossa: ten sam utwór, inna melodia; podmiana „blachy” na inne instrumenty */
function muzStyl(k,ost,st){if(st===1)k.blacha=(f,at,len,vol)=>k.sup(f,at,len,vol*1.5);if(st===2)k.blacha=(f,at,len,vol)=>{k.smyk(f,at,len,vol*2.2);if(len>.5)k.chor(f,at,len,vol*1.3)};muzBoss(k,0,ost)}
