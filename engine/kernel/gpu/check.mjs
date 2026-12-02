// X3: open gpu/exact.html in headless Chrome over the debugging protocol and read window.exactResult.
// node --experimental-websocket gpu/check.mjs http://127.0.0.1:PORT/gpu/exact.html --enable-unsafe-webgpu --enable-features=Vulkan --use-angle=vulkan
import {spawn} from 'node:child_process';
const url=process.argv[2], extra=process.argv.slice(3);
const ch=spawn('google-chrome',['--headless=new','--no-sandbox','--remote-debugging-port=9377','--ignore-gpu-blocklist','--user-data-dir=/tmp/claude-1000/cdp-prof',...extra,'about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let tabs; for(let i=0;i<40;i++){ try{ tabs=await (await fetch('http://127.0.0.1:9377/json')).json(); break;}catch{await sleep(250);} }
const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
let id=0; const pend=new Map(); ws.onmessage=m=>{const d=JSON.parse(m.data); if(pend.has(d.id)){pend.get(d.id)(d.result);pend.delete(d.id);}};
const send=(method,params={})=>new Promise(r=>{pend.set(++id,r); ws.send(JSON.stringify({id,method,params}));});
await send('Page.enable'); await send('Page.navigate',{url});
let out; for(let i=0;i<80;i++){ await sleep(250); const r=await send('Runtime.evaluate',{expression:'JSON.stringify(window.exactResult? {ok:exactResult.ok,error:exactResult.error,t:exactResult.t,n:(exactResult.cells||[]).length,sample:(exactResult.cells||[]).slice(236,248)}:null)',returnByValue:true}); if(r?.result?.value && r.result.value!=='null'){out=r.result.value;break;} }
const info=await send('Runtime.evaluate',{expression:'(async()=>{const a=navigator.gpu&&await navigator.gpu.requestAdapter(); return a? JSON.stringify({vendor:a.info?.vendor,arch:a.info?.architecture,desc:a.info?.description}):"no adapter"})()',awaitPromise:true,returnByValue:true});
console.log('result',out??'timeout'); console.log('adapter',info?.result?.value);
ws.close(); ch.kill();
