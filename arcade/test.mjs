import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const games=JSON.parse(readFileSync('arcade/games.json','utf8'));
let failures=0;
for(const {config} of games){
 try{
  const elements=new Map(), listeners={},docListeners={},store=new Map();
  const gradient={addColorStop(){}};
  const context=new Proxy({}, {get(o,k){if(k==='createLinearGradient'||k==='createRadialGradient')return ()=>gradient;return o[k]||(()=>{})},set(o,k,v){o[k]=v;return true}});
  function element(id){
   if(!elements.has(id))elements.set(id,{style:{},textContent:'',hidden:false,children:[],events:{},getContext:()=>context,getBoundingClientRect:()=>({left:0,top:0,width:720,height:440}),setPointerCapture(){},addEventListener(t,f){this.events[t]=f},appendChild(e){this.children.push(e)}});
   return elements.get(id);
  }
  const canvas=element('canvas');let next;
  const document={hidden:false,getElementById:element,querySelector:()=>canvas,createElement:()=>element('button-'+Math.random()),addEventListener:(t,f)=>docListeners[t]=f};
  const env={document,console,Math,localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},parent:{postMessage(){}},requestAnimationFrame:f=>next=f,addEventListener:(t,f)=>listeners[t]=f};
  env.window=env;
  const html=readFileSync('public/games/'+config.id+'.html','utf8');
  for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))runInNewContext(script,env,{timeout:1000});
  let t=0;for(let i=0;i<600;i++){
   t+=16.67;next(t);
   if(i%25===0)canvas.events.pointerdown({clientX:360,clientY:220,pointerId:1});
   if(i%40===0)listeners.keydown({key:['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'][Math.floor(i/40)%4],repeat:false,preventDefault(){}});
  }
  element('pause').onclick();element('pause').onclick();element('restart').onclick();next(t+17);
 }catch(e){failures++;console.error(config.id,e.message)}
}
console.log((games.length-failures)+' / '+games.length+' spellen doorlopen de speltest.');
if(failures)process.exitCode=1;
