const {execSync}=require('child_process'),shot=n=>execSync(`adb exec-out screencap -p > o/${n}.png`),zz=t=>new Promise(k=>setTimeout(k,t));
(async()=>{const t=(await(await fetch('http://localhost:9222/json')).json()).find(x=>x.type==='page');const w=new WebSocket(t.webSocketDebuggerUrl);await new Promise(k=>w.onopen=k);let n=0;const o={};w.onmessage=m=>{m=JSON.parse(m.data);if(o[m.id])o[m.id](m.result)};
const ev=async e=>{const i=++n;const r=await Promise.race([new Promise(k=>{o[i]=k;w.send(JSON.stringify({id:i,method:'Runtime.evaluate',params:{expression:e,awaitPromise:true,returnByValue:true}}))}),zz(30000).then(()=>({result:{value:'BRAK ODPOWIEDZI'}}))]);const v=r.exceptionDetails?'BŁĄD '+(r.exceptionDetails.exception?.description||r.exceptionDetails.text):r.result.value;console.log(e.slice(0,60),'=>',JSON.stringify(v));return v};
await ev("(setPilot('testowy',menu),new Promise(k=>setTimeout(()=>k([VER,!!SP1,SP1&&SP1.ja.nag]),4000)))");
await ev("sklep('hangar')");await zz(2000);shot(2);
await ev("(window.__n=nagroda(),1)");await zz(10000);shot(3);await zz(32000);shot(4);
execSync('adb shell input tap 1020 190');await zz(4000);shot(5);await ev("[sv.zl,SP1.ja.nag,$('sM').textContent,document.hidden]");
if(await ev('sv.zl')!==5){execSync('adb shell input keyevent 4');await zz(3000);shot(6);await ev("[sv.zl,SP1.ja.nag,$('sM').textContent]")}
await ev("(start(1),new Promise(k=>setTimeout(()=>{pause();k($('pPl').textContent)},5000)))");shot(7);
await ev("sb('rpc/sp_usun',{p_kod:sv.kod})");process.exit()})().catch(e=>{console.log('PADŁO',e);process.exit()});
