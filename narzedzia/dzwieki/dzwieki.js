/* ===== NOWE DŹWIĘKI ===== Wszystko powstaje z kodu. k to zestaw narzędzi, i to numer odmiany. */
const A4=220,ht=s=>A4*2**(s/12); /* s: półtony od A3 */
let zs=7;const los=()=>{zs=zs*16807%2147483647;return zs/2147483647}; /* stałe „losowanie”: dźwięk za każdym razem ten sam */
function zestaw(c,pogl=1.6){
 const sr=c.sampleRate,out=c.createGain();out.connect(c.destination);
 const suchy=c.createGain();suchy.connect(out);const mokry=c.createGain(),v=c.createConvolver(),n=sr*pogl|0,kan=c.destination.channelCount,b=c.createBuffer(kan,n,sr);for(let z=0;z<kan;z++){const d=b.getChannelData(z);let y=0;for(let i=0;i<n;i++){y+=.5*(los()*2-1-y);d[i]=y*(1-i/n)**3}}v.buffer=b;const w=c.createGain();w.gain.value=.5;mokry.connect(v).connect(w).connect(out);
 const nb=c.createBuffer(1,sr*2,sr),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=los()*2-1;
 const obw=(a,at,len,vol,na)=>{a.gain.setValueAtTime(0,0);a.gain.setValueAtTime(.0001,at);a.gain.linearRampToValueAtTime(vol,at+na);a.gain.exponentialRampToValueAtTime(.0005,at+len)};
 const wyj=(a,r)=>{a.connect(suchy);if(r){const g=c.createGain();g.gain.value=r;a.connect(g).connect(mokry)}};
 const k={c,wy:(a,r)=>wyj(a,r),
  /* ton: zjazd z f do g, filtr z cut do cut2, r pogłos, na narastanie, dt rozstrojenie */
  ton(f,g,at,len,vol,o={}){const q=c.createOscillator(),a=c.createGain();q.type=o.t||'sine';q.frequency.setValueAtTime(f,at);if(g!==f)q.frequency.exponentialRampToValueAtTime(Math.max(18,g),at+(o.zj||len));if(o.dt)q.detune.value=o.dt;obw(a,at,len,vol,o.na||.003);let z=q;if(o.cut){const l=c.createBiquadFilter();l.type='lowpass';l.Q.value=o.q||.7;l.frequency.setValueAtTime(o.cut,at);l.frequency.exponentialRampToValueAtTime(o.cut2||o.cut,at+len);z=q.connect(l)}
   if(o.wib){const m=c.createOscillator(),mg=c.createGain();m.frequency.value=o.wib;mg.gain.value=o.wg||f*.03;m.connect(mg).connect(q.frequency);m.start(at);m.stop(at+len)}z.connect(a);wyj(a,o.r);q.start(at);q.stop(at+len+.02)},
  szum(typ,f,g,at,len,vol,o={}){const s=c.createBufferSource(),l=c.createBiquadFilter(),a=c.createGain();s.buffer=nb;s.loop=true;l.type=typ;l.Q.value=o.q||.7;l.frequency.setValueAtTime(f,at);l.frequency.exponentialRampToValueAtTime(g,at+len);obw(a,at,len,vol,o.na||.002);s.connect(l).connect(a);wyj(a,o.r);s.start(at,los());s.stop(at+len+.02)},
  /* dzwonek: nośna z modulatorem, im większe m, tym bardziej metaliczny */
  dzw(f,at,len,vol,m=1.5,st=3.5,r=.25){const q=c.createOscillator(),p=c.createOscillator(),pg=c.createGain(),a=c.createGain();q.frequency.value=f;p.frequency.value=f*st;pg.gain.setValueAtTime(f*m,at);pg.gain.exponentialRampToValueAtTime(f*.02,at+len*.6);p.connect(pg).connect(q.frequency);obw(a,at,len,vol,.002);q.connect(a);wyj(a,r);for(const z of[q,p]){z.start(at);z.stop(at+len+.02)}},
  /* blacha: trzy rozstrojone piły, filtr otwiera się z narastaniem jak w trąbce */
  blacha(f,at,len,vol,o={}){for(const dt of[-9,0,8]){const q=c.createOscillator(),l=c.createBiquadFilter(),a=c.createGain();q.type='sawtooth';q.frequency.value=f;q.detune.setValueAtTime(dt-35,at);q.detune.linearRampToValueAtTime(dt,at+.05);l.type='lowpass';l.Q.value=.8;const J=o.j||Math.min(5200,f*7);l.frequency.setValueAtTime(f*1.3,at);l.frequency.linearRampToValueAtTime(J,at+.09);l.frequency.exponentialRampToValueAtTime(Math.max(f*1.5,J*.45),at+len);a.gain.setValueAtTime(0,0);a.gain.setValueAtTime(.0001,at);a.gain.linearRampToValueAtTime(vol,at+.035);a.gain.linearRampToValueAtTime(vol*.72,at+Math.min(.25,len*.5));a.gain.setValueAtTime(vol*.72,at+len*.75);a.gain.linearRampToValueAtTime(.0001,at+len);q.connect(l).connect(a);wyj(a,o.r===undefined?.4:o.r);q.start(at);q.stop(at+len+.02)}},
  kociol(f,at,vol){k.ton(f*1.5,f,at,.9,vol,{zj:.06,r:.35});k.ton(f*2.3,f*1.5,at,.3,vol*.35,{r:.2});k.szum('lowpass',900,120,at,.12,vol*.6)},
  blachy(at,len,vol){k.szum('highpass',5200,3800,at,len,vol,{r:.3});k.szum('bandpass',8200,6000,at,len*.7,vol*.7,{q:1.2})},
  stopa(at,vol){k.ton(165,44,at,.24,vol,{zj:.09});k.szum('highpass',2500,1800,at,.012,vol*.3)},
  werbel(at,vol){k.szum('bandpass',1900,1300,at,.17,vol,{q:.6,r:.12});k.ton(215,150,at,.11,vol*.6)},
  hat(at,vol,len=.045){k.szum('highpass',7500,7000,at,len,vol)},
  tom(f,at,vol){k.ton(f*1.6,f,at,.3,vol,{zj:.09,r:.15})}};
 return k}
/* nazwa: [długość, głośność na małym głośniku telefonu, liczba odmian, przepis] */
const NOW={
 krysztal:[.45,0.02,1,k=>{k.dzw(1175,0,.32,.5,1.1,2.76,.2);k.ton(2350,2350,0,.12,.12)}],
 wybM:[.34,0.03,4,(k,i)=>{const f=[1500,1900,1250,2300][i];k.szum('lowpass',f,120,0,.26,.8);k.ton(300-i*35,55,0,.16,.6);k.szum('bandpass',3400+i*500,1500,0,.05,.5)}],
 wybS:[.75,0.05,3,(k,i)=>{k.szum('lowpass',1900-i*300,70,0,.6,.9,{r:.15});k.ton(190-i*20,36,0,.4,.9);for(let j=0;j<4;j++)k.szum('bandpass',2600-j*420,900,.06+j*.055+i*.01,.07,.3)}],
 wybD:[1.5,0.09,2,(k,i)=>{k.szum('lowpass',2600,55,0,1.3,1,{r:.35});k.ton(140-i*18,26,0,.95,1.1);k.szum('lowpass',900,60,.16,.7,.8);for(let j=0;j<7;j++)k.szum('bandpass',3000-j*300,700,.1+j*.08+los()*.03,.09,.28,{r:.2})}],
 final:[4.2,0.16,1,k=>{for(const[t,v]of[[0,.5],[.24,.55],[.42,.6],[.66,.65],[.84,.7]]){k.szum('lowpass',1700+t*900,90,t,.42,v,{r:.2});k.ton(170,40,t,.3,v)}
  k.szum('bandpass',500,5200,.5,.85,.35,{na:.8,q:1.5});k.szum('lowpass',3600,45,1.4,2.5,1.2,{r:.6});k.ton(120,20,1.4,1.9,1.5,{t:'sine'});k.ton(70,24,1.44,2.3,.7,{t:'triangle'});k.blachy(1.4,2,.3);for(let j=0;j<12;j++)k.szum('bandpass',1200+los()*3000,500,1.7+j*.13+los()*.06,.12,.22*(1-j/15),{r:.4})}],
 bomba:[2.1,0.13,1,k=>{k.szum('bandpass',300,3800,0,.26,.5,{na:.22,q:1.2});k.ton(900,90,.02,.26,.35,{na:.05,t:'triangle'});k.ton(160,22,.26,1.3,1.5);k.szum('lowpass',4200,60,.26,1.5,1.1,{r:.5});k.ton(1200,160,.27,.8,.16,{t:'sawtooth',cut:2600,cut2:300,r:.4})}],
 cios:[.5,0.075,3,(k,i)=>{k.szum('bandpass',900+i*250,300,0,.3,1,{q:.8});k.ton(240-i*25,48,0,.3,.9,{t:'sawtooth',cut:1400,cut2:200});k.dzw(310+i*40,0,.22,.35,3.2,1.41,.1)}],
 tarcza:[.55,0.045,2,(k,i)=>{k.dzw(880+i*130,0,.42,.5,2.2,1.5,.35);k.ton(1700,620,0,.22,.3);k.szum('highpass',3500,6000,0,.09,.25)}],
 tarczaW:[.6,0.035,1,k=>{k.ton(300,900,0,.4,.5,{na:.12,t:'triangle',r:.3});k.dzw(1320,.3,.28,.35,1,2,.4)}],
 alarm:[2.3,0.06,1,k=>{for(const t of[0,.7,1.4]){for(const dt of[-8,8]){k.ton(ht(-5),ht(-6),t,.5,.34,{t:'sawtooth',cut:3600,cut2:1500,na:.02,dt,r:.3});k.ton(ht(-11),ht(-12),t,.5,.3,{t:'sawtooth',cut:900,cut2:400,na:.02,dt,r:.3})}k.kociol(55,t,.7)}}],
 superO:[1,0.06,1,k=>{k.szum('bandpass',500,6500,0,.5,.3,{na:.4,q:1.5});[0,4,7,12,16].forEach((s,i)=>k.ton(ht(12+s),ht(12+s),i*.055,.3,.3,{t:'sawtooth',cut:3800,cut2:900,r:.3}));for(const s of[0,7,12])k.blacha(ht(s),.3,.55,.22,{r:.35})}],
 naprawa:[.75,0.045,1,k=>{[0,7,12].forEach((s,i)=>k.ton(ht(12+s),ht(12+s),i*.11,.34,.5,{t:'triangle',na:.02,r:.35}));k.szum('bandpass',1800,3600,.02,.05,.3);k.szum('bandpass',1800,3600,.13,.05,.3)}],
 lod:[1,0.05,1,k=>{for(let j=0;j<9;j++)k.dzw(1500+los()*2600,j*.045,.35,.2,2.4,1.37,.5);k.ton(1400,260,0,.6,.18,{t:'triangle',r:.4});k.szum('highpass',5000,8500,0,.5,.18,{r:.4})}],
 szansa:[1.8,0.1,1,k=>{k.ton(55,55,0,.18,1);k.ton(55,50,.24,.25,1);k.szum('bandpass',300,5000,.35,.45,.3,{na:.4});for(const s of[0,7,12,16])k.blacha(ht(s),.8,.9,.2);k.kociol(55,.8,.8);k.dzw(ht(28),.8,.8,.3,1,2,.5)}],
 laser:[1.5,0.05,1,k=>{k.ton(120,1500,0,.55,.3,{t:'sawtooth',na:.4,cut:600,cut2:4200});for(const dt of[-14,0,13])k.ton(110,104,.55,.85,.4,{t:'sawtooth',cut:3200,cut2:1400,dt,na:.01,wib:38,wg:16,r:.15});k.szum('bandpass',2600,1800,.55,.8,.35,{q:2})}],
 ogien:[.8,0.035,2,(k,i)=>{k.szum('bandpass',350+i*90,1100,0,.65,1,{na:.09,q:.7,r:.1});k.szum('lowpass',260,140,0,.6,.9,{na:.05});for(let j=0;j<5;j++)k.szum('highpass',2400,3000,.08+los()*.4,.018,.4)}],
 prad:[.5,0.04,3,(k,i)=>{for(let j=0;j<7;j++){const t=j*.045+los()*.02;k.ton(900+los()*2400,160+los()*300,t,.05,.5,{t:'sawtooth'});k.szum('highpass',3000,5000,t,.03,.5)}k.ton(100+i*12,95,0,.36,.35,{t:'square',cut:900})}],
 gaz:[1.1,0.03,1,k=>{k.szum('highpass',2600,4200,0,.95,.6,{na:.12});k.szum('bandpass',900,500,.05,.8,.4,{na:.2,q:2});k.ton(160,70,0,.3,.3)}],
 torpeda:[.9,0.045,1,k=>{k.ton(70,55,0,.2,.9);k.szum('bandpass',400,2400,.04,.75,.8,{na:.25,q:.9,r:.15});k.ton(180,520,.05,.7,.2,{t:'sawtooth',na:.2,cut:900})}],
 strzal:[.12,0.007,2,(k,i)=>{k.ton(1500-i*180,420,0,.075,.6,{t:'triangle'});k.szum('highpass',4000,3000,0,.02,.3)}],
 klik:[.12,0.012,2,(k,i)=>{k.ton(720+i*90,520+i*60,0,.05,.7,{t:'triangle'});k.szum('bandpass',2600,1800,0,.014,.6)}],
 zakup:[.8,0.05,1,k=>{k.szum('highpass',4500,6500,0,.045,.7);k.szum('highpass',4500,6500,.07,.045,.6);k.dzw(ht(31),.13,.55,.5,1.6,2.76,.3);k.dzw(ht(36),.19,.58,.5,1.6,2.76,.3)}],
 ulepsz:[1,0.06,1,k=>{k.dzw(420,0,.16,.6,4,1.41,.15);k.dzw(420,.15,.16,.6,4,1.41,.15);k.szum('bandpass',500,4200,.26,.3,.25,{na:.24});[0,4,7,12].forEach(s=>k.ton(ht(12+s),ht(12+s),.5,.48,.28,{t:'sawtooth',cut:3400,cut2:700,r:.4}))}],
 skill:[.6,0.05,1,k=>{k.ton(420,1260,0,.2,.35,{t:'triangle'});k.dzw(ht(24),.14,.4,.5,.9,2,.4);k.dzw(ht(31),.2,.38,.35,.9,2,.4)}],
 odznaka:[1.1,0.055,1,k=>{k.ton(110,60,0,.12,.9);k.dzw(520,.0,.2,.4,3,1.41);[7,12,16,19].forEach((s,i)=>k.dzw(ht(12+s),.16+i*.075,.6,.4,1,2,.45))}],
 awans:[3.1,0.11,1,k=>{[[0,7,.14],[.17,7,.14],[.34,7,.14],[.51,12,.5]].forEach(([t,s,d])=>{k.blacha(ht(s),t,d,.4);k.blacha(ht(s-12),t,d,.22);k.werbel(t,.35)});for(const s of[-12,0,4,7,16])k.blacha(ht(s),1.1,1.7,.24);k.kociol(55,1.1,1);k.blachy(1.1,1.8,.3);[24,28,31,36].forEach((s,i)=>k.dzw(ht(s),1.15+i*.09,.9,.2,1,2,.5))}],
 niema:[.3,0.02,1,k=>{k.ton(190,170,0,.1,.7,{t:'square',cut:900});k.ton(150,130,.12,.14,.7,{t:'square',cut:900})}],
 dolacz:[.6,0.045,1,k=>{k.ton(ht(12),ht(12),0,.2,.5,{t:'triangle',r:.3});k.ton(ht(19),ht(19),.12,.35,.5,{t:'triangle',r:.4})}],
 /* F, G, A-dur: klasyczne „zwycięskie” wejście z moll do dur */
 wygrana:[4.3,0.12,1,k=>wygr(k,0)],
 wygranaB:[7.4,0.16,1,k=>wygr(k,1)],
 przegrana:[2.6,0.06,1,k=>{[[0,[0,3,7]],[.45,[-2,2,5]],[.9,[-5,-1,2]]].forEach(([t,a],i)=>{for(const s of a)k.blacha(ht(s-12),t,i===2?1.5:.5,.26,{j:900})});k.kociol(55,.9,.8);k.ton(ht(12),ht(7),.9,1.3,.14,{t:'triangle',r:.5})}],
 rekord:[3,0.12,1,k=>{[0,4,7,12,16,19,24].forEach((s,i)=>k.dzw(ht(12+s),i*.07,.5,.3,1,2,.4));[[.5,12,.16],[.68,12,.16],[.86,16,1.7]].forEach(([t,s,d])=>{k.blacha(ht(s),t,d,.34);k.blacha(ht(s-5),t,d,.2)});for(const s of[-12,0,7])k.blacha(ht(s),.86,1.7,.24);k.kociol(55,.86,1);k.blachy(.86,1.7,.28)}]
};
function wygr(k,B){
 const akord=(a,t,d,v)=>{for(const s of a)k.blacha(ht(s),t,d,v)},b=.15;
 let t=0;
 if(B){ /* po bossie: tremolo kotłów i narastające talerze */
  for(let i=0;i<14;i++)k.kociol(82,i*.075,.07+i*.025);k.szum('highpass',4000,7000,0,1.1,.35,{na:1.02});k.ton(55,110,0,1.1,.5,{na:.9,t:'sawtooth',cut:500});t=1.1}
 /* sygnał trąbek: ta-ta-ta-TAAA */
 [[0,0],[1,0],[2,0]].forEach(([i])=>{k.blacha(ht(7),t+i*b,.13,.34);k.blacha(ht(0),t+i*b,.13,.26);k.werbel(t+i*b,.35)});t+=3*b;
 akord([-16,-4,0,3],t,.62,.2);k.blacha(ht(12),t,.62,.38);k.kociol(43.65,t,.5);k.blachy(t,1,.16);
 akord([-14,-2,2,5],t+.62,.62,.2);k.blacha(ht(14),t+.62,.62,.38);k.kociol(49*2,t+.62,.5);
 for(let i=0;i<4;i++)k.werbel(t+.62+.32+i*.075,.2+i*.07);
 t+=1.24;
 if(B){akord([-16,-4,0,3],t,.5,.2);k.blacha(ht(15),t,.5,.38);k.kociol(43.65*2,t,.5);akord([-14,-2,2,5],t+.5,.5,.2);k.blacha(ht(17),t+.5,.5,.38);k.kociol(49*2,t+.5,.5);for(let i=0;i<6;i++){k.werbel(t+.55+i*.075,.18+i*.06);k.tom(150-i*12,t+.55+i*.075,.3)}t+=1}
 const d=B?3.1:2;akord([-24,-12,0,4,7],t,d,.2);k.blacha(ht(B?19:16),t,d,.4);k.blacha(ht(12),t,d,.24);k.kociol(110,t,.65);k.ton(110,30,t,1,.6);k.blachy(t,d,.24);
 [24,28,31,36,40].forEach((s,i)=>k.dzw(ht(s),t+.05+i*.08,1,.16,1,2,.6));
 if(B){k.kociol(110,t+.6,.45);k.kociol(110,t+.9,.45);k.kociol(110,t+1.2,.65);akord([-12,4,7,12],t+1.2,1.8,.14);k.blachy(t+1.2,1.7,.2)}
}
/* ===== MUZYKA BOSSA ===== 64 uderzenia w pętli, ta sama tonacja i to samo tempo co spokojny utwór. ost: dokładka, gdy boss ma mało życia */
const UD=.42,BOSA=[[0,3,7],[0,3,7],[-4,0,3],[-2,2,5],[0,3,7],[3,7,10],[-4,0,3],[-5,-1,2]],MOT=[[0,12,3],[3,15,1],[4,14,2],[6,12,2],[8,10,3],[11,7,1],[12,8,4]];
function muzBoss(k,key,ost){
 const h=s=>ht(s+key),s16=UD/4;
 for(let b=0;b<64;b++){const t=b*UD+.01,A=BOSA[b>>3],r=A[0],w=b%8,kon=b%16===15;
  if(!ost){
   if(w===0){for(const s of A)k.blacha(h(s-12),t,UD*3.2,.085,{j:1500,r:.3});k.kociol(h(r-24),t,.34)}
   k.stopa(t,.62);if(b%2===1)k.werbel(t,.36);if(w===3||w===6)k.stopa(t+s16*3,.42);
   k.hat(t+UD/2,.12,.07);k.hat(t+s16,.05);k.hat(t+s16*3,.05);
   /* galopujący bas */
   for(const[q,v]of[[0,1],[2,.72],[3,.8]])k.ton(h(r-24),h(r-24),t+q*s16,q?s16*1.1:s16*1.9,.34*v,{t:'sawtooth',cut:900,cut2:260,q:3});
   /* biegnący motyw szesnastkowy */
   for(let q=0;q<4;q++){const n=[0,2,1,2,0,1,2,1][(b%2)*4+q];k.ton(h(A[n]+(q===0&&w%4===0?12:0)),h(A[n]+(q===0&&w%4===0?12:0)),t+q*s16,.13,q?.06:.1,{t:'square',cut:2600,cut2:700,r:.12})}
   if(kon)for(let q=0;q<4;q++)k.tom(170-q*26,t+q*s16,.5);
   if(b===0||b===32)k.blachy(t,1.7,.16);
  }else{
   for(let q=0;q<4;q++)k.hat(t+q*s16,q===2?.16:.09);if(b%2===0)k.werbel(t+UD/2,.2);k.stopa(t+UD/2,.36);
   if(w%2===0){k.ton(h(24+A[0]),h(24+A[0]),t,UD*.9,.05,{t:'sawtooth',cut:3000,wib:14,wg:18,r:.3});k.ton(h(24+A[1]),h(24+A[1]),t+UD,UD*.9,.05,{t:'sawtooth',cut:3000,wib:14,wg:18,r:.3})}
  }}
 if(!ost)for(const b0 of[16,48])for(const[b,s,d]of MOT){k.blacha(h(b0===48&&s===10?11:s),(b0+b)*UD+.01,d*UD*.95,.13,{j:2600,r:.4})}
 else for(const b0 of[0,32])for(const[b,s,d]of MOT)k.blacha(h(s),(b0+b)*UD+.01,d*UD*.95,.12,{j:3200,r:.4});
}
