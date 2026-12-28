(() => {
const C=window.CONFIG, canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
const W=720,H=440, $=id=>document.getElementById(id);
let countdown=0, effects=[], state='ready', score=0, best=0, time=0, level=1, last=0, muted=false, audio, keys={}, pointer={x:360,y:340,down:false}, objects=[], data={}, seed=1;
try{best=Number(localStorage.getItem('gz-arcade-'+C.id)||0)}catch{}
const rand=(a,b)=>a+Math.random()*(b-a), clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const colors=['#8b6aff','#35c9e8','#ffb54c','#ff658c','#55d69a','#e779f5'];
const palette=colors.slice(0,C.colors||4);
function beep(freq=450){if(muted)return;try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=freq;g.gain.setValueAtTime(.035,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.09);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.1)}catch{}}
function points(n){if(state==='playing'&&n)effects.push({x:pointer.x,y:pointer.y,life:.8,n});score=Math.max(0,score+n);if(n>0)beep(540+Math.min(score,80)*3);update()}
function update(){
 $('score').textContent=score;$('best').textContent=best;
 const puzzle=['memory','slide','lights','merge','maze','flood','sort','pattern'].includes(C.mode);
 $('status').textContent=state==='paused'?'Gepauzeerd':state==='over'?'Afgelopen':
 C.mode==='race'?Math.floor(data.distance||0)+' / '+C.distance+' m':
 ['basket','football'].includes(C.mode)?((data.tries||0)+' / 12 pogingen'):
 puzzle?'Level '+level:C.timed?Math.max(0,Math.ceil(C.duration-time))+' s':'Level '+Math.min(level,20);
 $('progress').style.width=(C.mode==='race'?Math.min(100,(data.distance||0)/C.distance*100):C.timed?Math.min(100,time/C.duration*100):['basket','football'].includes(C.mode)?(data.tries||0)/12*100:Math.min(100,(level-1)/5*100))+'%';
}
function finish(win){if(state!=='playing')return;state='over';best=Math.max(best,score);try{localStorage.setItem('gz-arcade-'+C.id,best)}catch{};parent.postMessage({type:'gamezone-score',id:C.id,score:best},'*');overlay(win?'Gewonnen!':'Ronde voorbij', 'Score: '+score+' · Speel nog een keer','Opnieuw');beep(win?760:240);update()}
function overlay(title,desc,button){$('overlay').hidden=false;$('ot').textContent=title;$('od').textContent=desc;$('go').textContent=button}
function hide(){$('overlay').hidden=true}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(rand(0,i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function grid(n,m,fn){return Array.from({length:m},(_,y)=>Array.from({length:n},(_,x)=>fn(x,y)))}
function init(){
 score=0;time=0;level=1;objects=[];data={};pointer={x:360,y:340,down:false};keys={};state='playing';hide();setup();update();beep();
}
function setup(){
 objects=[];data={};
 switch(C.mode){
 case 'tap': data.target={x:360,y:220,r:32,c:0};data.life=1.5;break;
 case 'race':data.p={x:360,y:355};data.distance=0;data.spawn=.6;data.health=3;data.turbo=100;break;
 case 'dodge': case 'runner':
 data.p={x:360,y:355};data.spawn=0;data.lane=1;data.distance=0;break;
 case 'catch':data.p={x:360,y:385};data.spawn=0;break;
 case 'basket':case 'football': data.ball={x:360,y:365,vx:0,vy:0};data.shot=false;data.keeper=360;data.tries=0;break;
 case 'paddle':case 'bricks':
 data.p={x:360,y:395};data.ball={x:360,y:330,vx:rand(-170,170),vy:-260};data.bricks=grid(10,4,(x,y)=>({x:30+x*66,y:35+y*24,c:y%palette.length,alive:true})).flat();data.ai=360;break;
 case 'snake':
 data.snake=[{x:8,y:5},{x:7,y:5},{x:6,y:5}];data.dir={x:1,y:0};data.next={x:1,y:0};data.acc=0;food();break;
 case 'memory':
 data.tiles=shuffle([...Array(8).keys(),...Array(8).keys()]);data.open=[];data.matched=[];data.wait=0;data.preview=C.variant===1?2:0;data.errors=0;break;
 case 'slide':
 data.goal=C.variant===1?[1,2,3,8,0,4,7,6,5]:C.variant===2?[8,7,6,5,4,3,2,1,0]:[1,2,3,4,5,6,7,8,0];data.tiles=[...data.goal];for(let i=0;i<25+C.variant*12;i++){let z=data.tiles.indexOf(0),opts=[z-3,z+3,z%3?z-1:-1,z%3<2?z+1:-1].filter(v=>v>=0&&v<9);let j=opts[Math.floor(rand(0,opts.length))];[data.tiles[z],data.tiles[j]]=[data.tiles[j],data.tiles[z]]}break;
 case 'lights':
 data.n=4;data.tiles=Array(16).fill(0);for(let i=0;i<8;i++)lightFlip(Math.floor(rand(0,16)));if(!data.tiles.some(Boolean))lightFlip(5);break;
 case 'merge':data.tiles=grid(4,4,()=>0);mergeSpawn();mergeSpawn();break;
 case 'maze':makeMaze();break;
 case 'flood':data.tiles=grid(7,7,()=>Math.floor(rand(0,palette.length)));data.moves=0;break;
 case 'sort':{
 let cols=Math.min(5,palette.length);let flat=shuffle(Array.from({length:cols*3},(_,i)=>Math.floor(i/3)));data.tubes=Array.from({length:cols},(_,i)=>flat.slice(i*3,i*3+3));data.tubes.push([],[]);data.sel=-1;break}
 case 'pattern':data.seq=[Math.floor(rand(0,4)),Math.floor(rand(0,4)),Math.floor(rand(0,4))];data.input=0;data.show=data.seq.length*.65+.5;data.showTotal=data.show;break;
 case 'timing':data.phase=0;data.hits=0;break;
 case 'color':data.c=Math.floor(rand(0,palette.length));data.target=Math.floor(rand(0,palette.length));break;
 }
}
function food(){let p;do{p={x:Math.floor(rand(0,20)),y:Math.floor(rand(0,12))}}while(data.snake.some(s=>s.x===p.x&&s.y===p.y)&&data.snake.length<240);data.food=p}
function lightFlip(i){let x=i%4,y=Math.floor(i/4);for(let [a,b] of (C.variant===1?[[x,y],[x-1,y-1],[x+1,y-1],[x-1,y+1],[x+1,y+1]]:C.variant===2?Array.from({length:4},(_,j)=>[j,y]).concat(Array.from({length:4},(_,j)=>[x,j]).filter(([a,b])=>b!==y)):[[x,y],[x-1,y],[x+1,y],[x,y-1],[x,y+1]]))if(a>=0&&a<4&&b>=0&&b<4)data.tiles[b*4+a]^=1}
function mergeSpawn(){let empty=[];data.tiles.forEach((r,y)=>r.forEach((v,x)=>{if(!v)empty.push([x,y])}));if(empty.length){let [x,y]=empty[Math.floor(rand(0,empty.length))];data.tiles[y][x]=Math.random()<.85?2:4}}
function makeMaze(){
 let n=[10,12,14][C.variant],m=[6,7,8][C.variant];let walls=grid(n,m,()=>[1,1,1,1]),seen=grid(n,m,()=>false);
 let stack=[[0,0]];seen[0][0]=true;
 const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
 while(stack.length){let [x,y]=stack[stack.length-1];let opts=shuffle(dirs.map(([a,b],d)=>[x+a,y+b,d]).filter(([a,b])=>a>=0&&b>=0&&a<n&&b<m&&!seen[b][a]));if(!opts.length){stack.pop();continue}let [a,b,d]=opts[0];walls[y][x][d]=0;walls[b][a][(d+2)%4]=0;seen[b][a]=true;stack.push([a,b])}
 data.walls=walls;data.cell={x:0,y:0};data.n=n;data.m=m;
}
function advance(){level++;points(20);setup();if(level>5)finish(true);update()}
function targetNew(){data.target={x:rand(65,655),y:rand(75,365),r:Math.max(16,35-level*2),c:Math.floor(rand(0,palette.length))};data.life=Math.max(.55,1.5-level*.08)}
function raceCenter(distance){return 360+Math.sin(distance/125)*42}
function move(dt){
 const speed=C.speed||1;
 if(C.mode==='race'){
  const p=data.p,steer=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0);
  if(steer)p.x+=steer*320*dt;else if(pointer.down)p.x+=(pointer.x-p.x)*Math.min(1,dt*12);
  let center=raceCenter(data.distance);p.x=clamp(p.x,center-210,center+210);
  const boost=keys[' ']&&data.turbo>0;data.turbo=clamp(data.turbo+(boost?-32:12)*dt,0,100);
  const speed=(22+level*2)*(boost?1.55:1)*C.speed;data.distance+=speed*dt;
  data.spawn-=dt;if(data.spawn<=0){data.spawn=rand(.65,1.15);let x=raceCenter(data.distance+90)+rand(-175,175);objects.push({x,y:-30,r:20,good:Math.random()<.38,c:0})}
  for(let o of objects){o.y+=dt*speed*5.2;if(Math.abs(o.x-p.x)<30&&Math.abs(o.y-p.y)<42){if(o.good)points(5);else {data.health--;points(-3);beep(190)}o.y=999}}
  objects=objects.filter(o=>o.y<480);
  if(data.health<=0)finish(false);else if(data.distance>=C.distance){points(data.health*20);finish(true)}
 }
 if(['dodge','runner','catch'].includes(C.mode)){
  let p=data.p;
  if(C.mode==='catch'){p.x=clamp(pointer.x,40,680);if(keys.ArrowLeft||keys.a)p.x-=340*dt;if(keys.ArrowRight||keys.d)p.x+=340*dt;p.x=clamp(p.x,40,680);pointer.x=p.x}
  else if(C.mode==='runner'){p.x=180+data.lane*180}
  else {let dx=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0),dy=(keys.ArrowDown||keys.s?1:0)-(keys.ArrowUp||keys.w?1:0);if(dx||dy){p.x+=dx*330*dt;p.y+=dy*300*dt}else if(pointer.down){p.x+=(pointer.x-p.x)*Math.min(1,dt*12);p.y+=(pointer.y-p.y)*Math.min(1,dt*12)}p.x=clamp(p.x,C.mode==='race'?120:22,C.mode==='race'?600:698);p.y=clamp(p.y,C.mode==='race'?275:30,408)}
  data.spawn-=dt;if(data.spawn<=0){data.spawn=rand(.42,.82)/speed;let lane=Math.floor(rand(0,3));objects.push({x:C.mode==='runner'?180+lane*180:C.mode==='race'?rand(125,595):rand(32,688),y:-25,r:rand(13,23),good:Math.random()<(C.mode==='catch'?.7:.26),c:Math.floor(rand(0,palette.length))})}
  for(let o of objects){o.y+=dt*(150+time*2)*speed;if(dist(o,p)<o.r+19){if(C.mode==='catch'){if(o.good)points(5);else {points(-5);data.miss=(data.miss||0)+1}}else if(o.good)points(5);else {data.hit=(data.hit||0)+1;points(-3)}o.y=999}}
  objects=objects.filter(o=>o.y<480);if((data.hit||0)>=3||(data.miss||0)>=3)finish(false);
 }
 if(C.mode==='tap'){data.life-=dt;if(C.variant&&data.target){data.target.x=clamp(data.target.x+Math.sin(time*2.4)*dt*95*C.variant,45,675);data.target.y=clamp(data.target.y+Math.cos(time*2)*dt*65*C.variant,45,395)}if(data.life<=0){points(-1);targetNew()} }
 if(C.mode==='basket'||C.mode==='football'){
  data.keeper=360+Math.sin(time*2.7*speed)*190;data.hoop=360+Math.sin(time*2.2)*[0,65,125][C.variant];
  if(data.shot){let b=data.ball;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+= (C.mode==='basket'?140:25)*dt;
   if(b.y<105){let hit=C.mode==='basket'?Math.abs(b.x-(data.hoop||360))<66:Math.abs(b.x-360)<150&&Math.abs(b.x-data.keeper)>46;if(hit)points(10);else points(-2);data.tries++;update();data.shot=false;b.x=360;b.y=365;b.vx=0;b.vy=0;if(data.tries>=12)finish(score>=60)}
   else if(b.x<0||b.x>720||b.y>420){data.shot=false;b.x=360;b.y=365;data.tries++;update();if(data.tries>=12)finish(score>=60)}
  }
 }
 if(C.mode==='paddle'||C.mode==='bricks'){
  data.p.x=clamp(pointer.x,55,665);if(keys.ArrowLeft||keys.a)data.p.x=clamp(data.p.x-400*dt,55,665);if(keys.ArrowRight||keys.d)data.p.x=clamp(data.p.x+400*dt,55,665);pointer.x=data.p.x;
  let b=data.ball,old=b.y;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<9||b.x>711){b.vx*=-1;b.x=clamp(b.x,9,711)}if(b.y<12){b.vy=Math.abs(b.vy);b.y=12}
  if(b.vy>0&&old<=385&&b.y>=385&&Math.abs(b.x-data.p.x)<62){b.vy=-Math.abs(b.vy);b.vx=(b.x-data.p.x)*5;b.y=384;beep(330)}
  if(C.mode==='bricks'){for(let brick of data.bricks){if(brick.alive&&b.x>brick.x-8&&b.x<brick.x+64&&b.y>brick.y-8&&b.y<brick.y+28){brick.alive=false;b.vy*=-1;points(3);break}}if(!data.bricks.some(b=>b.alive))finish(true)}
  else {if(b.y<45){if(Math.abs(b.x-data.ai)>65){points(10);b.x=360;b.y=220;b.vy=220}else b.vy=Math.abs(b.vy)}data.ai+=clamp(b.x-data.ai,-180*dt*speed,180*dt*speed)}
  if(b.y>450){data.lives=(data.lives||0)+1;points(-3);if(data.lives>=3)finish(false);else data.ball={x:360,y:310,vx:rand(-130,130),vy:-250}}
 }
 if(C.mode==='snake'){data.acc+=dt;while(data.acc>Math.max(.09,.22/speed)&&state==='playing'){data.acc-=Math.max(.09,.22/speed);data.dir=data.next;let h={x:data.snake[0].x+data.dir.x,y:data.snake[0].y+data.dir.y};if(h.x<0||h.x>=20||h.y<0||h.y>=12||data.snake.some(s=>s.x===h.x&&s.y===h.y)){finish(false);break}data.snake.unshift(h);if(h.x===data.food.x&&h.y===data.food.y){points(5);if(data.snake.length>=35)finish(true);else food()}else data.snake.pop()}}
 if(C.mode==='memory'&&data.preview>0)data.preview-=dt;
 if(C.mode==='memory'&&data.wait>0){data.wait-=dt;if(data.wait<=0){let [a,b]=data.open;if(data.tiles[a]===data.tiles[b]){data.matched.push(a,b);points(5)}else {data.errors++;if(C.variant===2&&data.errors>=5)finish(false)}data.open=[];if(data.matched.length===16)advance()}}
 if(C.mode==='pattern'&&data.show>0)data.show-=dt;
 if(C.mode==='timing')data.phase=(Math.sin(time*3.2*speed)+1)/2;
}
function rect(x,y,w,h,c,r=8){
 let fill=c;
 if(typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)&&w>15&&h>10&&r>2){
  let g=ctx.createLinearGradient(x,y,x,y+h);g.addColorStop(0,c);g.addColorStop(1,shade(c,.78));fill=g;
 }
 ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
 if(typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)&&w>20&&h>15&&r>3){ctx.strokeStyle='#ffffff24';ctx.lineWidth=1;ctx.stroke()}
}
function shade(hex,k){let n=parseInt(hex.slice(1),16);return 'rgb('+[n>>16,(n>>8)&255,n&255].map(v=>Math.round(v*k)).join(',')+')'}
function circle(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
function label(t,x,y,size=18,c='#e6e8ff'){ctx.fillStyle=c;ctx.font='700 '+size+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(t),x,y)}
function gridPos(x,y,w,h,cols,rows,fn){for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)fn(x+i*w/cols,y+j*h/rows,w/cols,h/rows,i,j)}
/* VISUALS */
function draw(){
 if(drawScene())return;
 let g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#1c2040');g.addColorStop(1,'#111529');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 for(let x=20;x<W;x+=30)for(let y=20;y<H;y+=30)circle(x,y,1,'#ffffff12');
 if(state==='ready')return;
 switch(C.mode){
 case 'tap':if(data.target){let t=data.target;circle(t.x,t.y,t.r+8,'#ffffff20');circle(t.x,t.y,t.r,palette[t.c]);circle(t.x,t.y,t.r*.48,'#ffffff77')}break;
 case 'dodge':case 'race':case 'runner':case 'catch':
 if(C.mode==='race'||C.mode==='runner'){rect(100,0,520,440,'#30354b',0);for(let x of [105,270,450,615])for(let y=-40;y<440;y+=60)rect(x,(y+time*150)%480,4,30,'#aaa9c6',1)}
 for(let o of objects){circle(o.x,o.y,o.r,o.good?'#55d69a':'#ff658c');if(o.good)label('+',o.x,o.y,20,'#14283a')}
 if(data.p){let p=data.p;if(C.mode==='catch'){rect(p.x-40,p.y-10,80,22,'#a887ff',10)}else{rect(p.x-18,p.y-23,36,46,'#9b80ff',11);rect(p.x-12,p.y-12,24,13,'#bdeeff',4)}}break;
 case 'basket':case 'football':
 rect(70,40,580,360,C.mode==='basket'?'#774731':'#215c49',14);for(let y=60;y<400;y+=48)rect(72,y,576,2,'#ffffff20',0);
 if(C.mode==='basket'){rect(295,66,130,9,'#d7dcff',3);rect(300,88,120,7,'#ffad50',4);label('◎',360,109,24,'#ffe2b7')}
 else {rect(205,55,310,8,'#e1ebff');rect(205,55,8,54,'#e1ebff');rect(507,55,8,54,'#e1ebff');rect(data.keeper-25,78,50,24,'#a887ff')}
 if(data.ball)circle(data.ball.x,data.ball.y,17,C.mode==='basket'?'#ffad50':'#f1f3ff');break;
 case 'paddle':case 'bricks':
 if(C.mode==='bricks')for(let b of data.bricks||[])if(b.alive)rect(b.x,b.y,60,20,palette[b.c],4);
 else {} 
 if(C.mode==='paddle')rect(data.ai-60,35,120,13,'#f77bb5');
 if(data.p)rect(data.p.x-58,390,116,14,'#a887ff');if(data.ball)circle(data.ball.x,data.ball.y,9,'#eaf6ff');break;
 case 'snake':rect(40,40,640,384,'#222c42');if(data.snake){for(let s of data.snake)rect(40+s.x*32+2,40+s.y*32+2,28,28,'#55d69a',7);circle(56+data.food.x*32,56+data.food.y*32,12,'#ff658c')}break;
 case 'memory':if(data.tiles)gridPos(140,32,440,380,4,4,(x,y,w,h,i,j)=>{let n=j*4+i,shown=data.preview>0||data.open.includes(n)||data.matched.includes(n);rect(x+5,y+5,w-10,h-10,shown?palette[data.tiles[n]%palette.length]:'#34365b',12);label(shown?['●','◆','★','▲','■','✿','♥','☀'][data.tiles[n]]:'?',x+w/2,y+h/2,30)});break;
 case 'slide':case 'lights':case 'merge':case 'flood':{
 let n=C.mode==='slide'?3:C.mode==='flood'?7:4,arr=data.tiles;if(!arr)break;let flat=arr.flat();gridPos(160,20,400,400,n,n,(x,y,w,h,i,j)=>{let v=flat[j*n+i];let c=C.mode==='flood'?palette[v]:C.mode==='lights'?(v?'#ffb54c':'#303453'):C.mode==='merge'?(v?palette[(Math.log2(v)-1)%palette.length]:'#303453'):(v?palette[v%palette.length]:'#303453');rect(x+3,y+3,w-6,h-6,c,8);if((C.mode==='slide'||C.mode==='merge')&&v)label(v,x+w/2,y+h/2,26)});if(C.mode==='slide'&&C.variant)label('Doel: '+data.goal.map(v=>v||'□').join(' '),360,10,12);break}
 case 'maze':if(data.walls){let z=Math.min(576/data.n,336/data.m),ox=(720-data.n*z)/2,oy=(440-data.m*z)/2;rect(ox,oy,data.n*z,data.m*z,'#252b46');ctx.strokeStyle='#a49aea';ctx.lineWidth=3;data.walls.forEach((row,y)=>row.forEach((walls,x)=>{let a=ox+x*z,b=oy+y*z;for(let [d,[x1,y1,x2,y2]] of [[0,[a,b,a+z,b]],[1,[a+z,b,a+z,b+z]],[2,[a,b+z,a+z,b+z]],[3,[a,b,a,b+z]]])if(walls[d]){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}}));circle(ox+(data.n-.5)*z,oy+(data.m-.5)*z,z*.3,'#ffb54c');circle(ox+(data.cell.x+.5)*z,oy+(data.cell.y+.5)*z,z*.28,'#55d69a')}break;
 case 'sort':if(data.tubes){let w=650/data.tubes.length;data.tubes.forEach((tube,i)=>{let x=35+i*w;rect(x+6,115-(data.sel===i?15:0),w-12,240,'#34385a',16);tube.forEach((c,j)=>rect(x+12,345-j*68-(data.sel===i?15:0),w-24,62,palette[c],8))})}break;
 case 'pattern':if(data.seq){let active=data.show>0?data.seq[Math.min(data.seq.length-1,Math.floor((data.showTotal-data.show)/.65))]:-1;for(let i=0;i<4;i++){let x=155+(i%2)*210,y=40+Math.floor(i/2)*180;rect(x,y,195,160,palette[i]+(active===i?'':'99'),16);label(i+1,x+97,y+80,34)}}break;
 case 'timing':rect(75,190,570,40,'#353953');rect(75+570*(.5-(C.window||.1)),190,114*(C.window||.1)*10,40,'#55d69a');rect(70+570*(data.phase||0),175,10,70,'#fff');label('Tik in het groene gebied',360,290,20);break;
 case 'color':if(data.c!==undefined){circle(360,125,62,palette[data.c]);label('Kies dezelfde kleur',360,220,22);palette.forEach((c,i)=>rect(90+i*(540/palette.length),270,540/palette.length-10,95,c,14))}break;
 case 'flood':break;
 }
}
function cell(x,y,ox,oy,w,h,n,m=n){if(x<ox||y<oy||x>=ox+w||y>=oy+h)return -1;return Math.floor((y-oy)/h*m)*n+Math.floor((x-ox)/w*n)}
function mergeMove(dx,dy){
 let old=JSON.stringify(data.tiles),a=data.tiles;
 for(let i=0;i<4;i++){let coords=Array.from({length:4},(_,j)=>dx?[dx>0?3-j:j,i]:[i,dy>0?3-j:j]);let vals=coords.map(([x,y])=>a[y][x]).filter(Boolean);
 for(let j=0;j<vals.length-1;j++)if(vals[j]===vals[j+1]){vals[j]*=2;points(vals[j]);vals.splice(j+1,1)}
 coords.forEach(([x,y],j)=>a[y][x]=vals[j]||0)}
 if(old!==JSON.stringify(a)){mergeSpawn();if(a.flat().includes(2048)){finish(true);return}}
 if(!a.flat().includes(0)&&!a.some((r,y)=>r.some((v,x)=>v===r[x+1]||v===a[y+1]?.[x])))finish(false);
}
function direction(dx,dy){
 if(state!=='playing')return;
 if(C.mode==='snake'){if(dx!==-data.dir.x||dy!==-data.dir.y)data.next={x:dx,y:dy}}
 if(C.mode==='runner'&&dx)data.lane=clamp(data.lane+dx,0,2);
 if(C.mode==='merge')mergeMove(dx,dy);
 if(C.mode==='maze'){let d=dy<0?0:dx>0?1:dy>0?2:3,p=data.cell;if(!data.walls[p.y][p.x][d]){p.x+=dx;p.y+=dy;points(1);if(p.x===data.n-1&&p.y===data.m-1)advance()}}
}
function chooseColor(i){
 if(state!=='playing')return;
 if(C.mode==='color'){if(i===data.c){points(5);data.c=Math.floor(rand(0,palette.length));data.target=Math.floor(rand(0,palette.length));level++;if(level>20)finish(true)}else points(-2)}
 if(C.mode==='flood'){
 let old=data.tiles[0][0];if(old===i)return;
 let queue=[[0,0]],seen=new Set();while(queue.length){let [x,y]=queue.pop(),k=x+','+y;if(x<0||y<0||x>=7||y>=7||seen.has(k)||data.tiles[y][x]!==old)continue;seen.add(k);data.tiles[y][x]=i;queue.push([x-1,y],[x+1,y],[x,y-1],[x,y+1])}
 data.moves++;points(1);if(data.tiles.flat().every(v=>v===i)){points(Math.max(0,30-data.moves));advance()}else if(data.moves>=C.moves)finish(false)
 }
}
function action(x,y){
 if(state!=='playing')return;
 if(C.mode==='tap'){if(data.target&&dist({x,y},data.target)<data.target.r+10){points(5);targetNew()}else points(-1)}
 if(C.mode==='basket'||C.mode==='football'){if(!data.shot){data.shot=true;data.ball.vx=(x-360)*1.25;data.ball.vy=C.mode==='basket'?-440:-380;beep(350)}}
 if(C.mode==='memory'&&!data.wait&&data.preview<=0){let i=cell(x,y,140,32,440,380,4,4);if(i>=0&&!data.matched.includes(i)&&!data.open.includes(i)){data.open.push(i);beep();if(data.open.length===2)data.wait=.8}}
 if(C.mode==='slide'){let i=cell(x,y,160,20,400,400,3),z=data.tiles.indexOf(0);if(i>=0&&Math.abs(i%3-z%3)+Math.abs(Math.floor(i/3)-Math.floor(z/3))===1){[data.tiles[i],data.tiles[z]]=[data.tiles[z],data.tiles[i]];points(1);if(data.tiles.join(',')===data.goal.join(','))advance()}}
 if(C.mode==='lights'){let i=cell(x,y,160,20,400,400,4);if(i>=0){lightFlip(i);points(1);if(!data.tiles.some(Boolean))advance()}}
 if(C.mode==='sort'){let i=cell(x,y,35,100,650,270,data.tubes.length,1);if(i>=0){if(data.sel<0){if(data.tubes[i].length)data.sel=i}else if(data.sel===i)data.sel=-1;else {let a=data.tubes[data.sel],b=data.tubes[i];if(a.length&&b.length<3&&(!b.length||b[b.length-1]===a[a.length-1])){b.push(a.pop());points(1)}data.sel=-1;if(data.tubes.every(t=>!t.length||(t.length===3&&t.every(v=>v===t[0]))))advance()}}}
 if(C.mode==='pattern'&&data.show<=0){let i=cell(x,y,155,40,405,340,2,2);if(i>=0){if(i!==data.seq[data.input]){finish(false);return}data.input++;beep(400+i*100);if(data.input===data.seq.length){points(10);level++;if(level>8){finish(true);return}data.seq.push(Math.floor(rand(0,4)));data.input=0;data.show=data.seq.length*.65+.5;data.showTotal=data.show}}}
 if(C.mode==='timing'){if(Math.abs(data.phase-.5)<(C.window||.1)){points(10);data.hits++;if(data.hits>=8)finish(true)}else{points(-3);data.miss=(data.miss||0)+1;if(data.miss>=5)finish(false)}}
 if(C.mode==='color'&&y>=270&&y<=365){let i=Math.floor((x-90)/(540/palette.length));if(i>=0&&i<palette.length)chooseColor(i)}
}
function position(e){let r=canvas.getBoundingClientRect();return {x:clamp((e.clientX-r.left)*W/r.width,0,W),y:clamp((e.clientY-r.top)*H/r.height,0,H)}}
canvas.addEventListener('pointerdown',e=>{let p=position(e);pointer={...p,down:true};canvas.setPointerCapture(e.pointerId);action(p.x,p.y)});
canvas.addEventListener('pointermove',e=>{let p=position(e);pointer.x=p.x;pointer.y=p.y});
canvas.addEventListener('pointerup',()=>pointer.down=false);canvas.addEventListener('pointercancel',()=>pointer.down=false);
const keydirs={ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]};
window.addEventListener('keydown',e=>{if(state!=='playing')return;let k=e.key.length===1?e.key.toLowerCase():e.key;keys[k]=true;if(k===' '&&C.mode==='race')e.preventDefault();if(keydirs[k]){e.preventDefault();if(!e.repeat||!['snake','runner','maze','merge'].includes(C.mode))direction(...keydirs[k])}if(k===' '&&!e.repeat&&C.mode==='timing'){e.preventDefault();action(360,220)}});
window.addEventListener('keyup',e=>keys[e.key.length===1?e.key.toLowerCase():e.key]=false);
window.addEventListener('blur',()=>{keys={};pointer.down=false});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='playing')pause()});
function pause(){if(state==='playing'){state='paused';overlay('Gepauzeerd','Neem je tijd.','Hervatten')}else if(state==='paused'){state='playing';hide()}update()}
$('pause').onclick=pause;
$('go').onclick=()=>{if(state==='paused')pause();else if(state==='countdown'){state='playing';hide();update()}else init()};
$('restart').onclick=init;
$('sound').onclick=()=>{muted=!muted;$('sound').textContent=muted?'🔇':'🔊';if(!muted)beep()};
if(C.mode==='flood'){let el=$('choices');palette.forEach((c,i)=>{let b=document.createElement('button');b.style.background=c;b.textContent='Kleur '+(i+1);b.onclick=()=>chooseColor(i);el.appendChild(b)})}
if(C.mode==='race'){
 let b=document.createElement('button');b.textContent='⚡ Turbo vasthouden';b.onpointerdown=e=>{keys[' ']=true;b.setPointerCapture(e.pointerId)};b.onpointerup=()=>keys[' ']=false;b.onpointercancel=()=>keys[' ']=false;$('choices').appendChild(b);
}
if(['runner','snake','maze','merge','dodge','race'].includes(C.mode)){let el=$('choices');for(let [s,dx,dy] of [['↑',0,-1],['←',-1,0],['↓',0,1],['→',1,0]]){let b=document.createElement('button');b.textContent=s;b.onclick=()=>{if(C.mode==='dodge'||C.mode==='race'){if(data.p){data.p.x=clamp(data.p.x+dx*45,22,698);data.p.y=clamp(data.p.y+dy*35,30,408)}}else direction(dx,dy)};el.appendChild(b)}}
$('help').textContent=C.help;
init();
if(C.timed){state='countdown';countdown=2.5;overlay(C.name,C.help,'Begin nu');update()}
let physicsCarry=0;
function loop(t){let dt=Math.min(.05,(t-last)/1000||0);last=t;
 if(state==='countdown'){countdown-=dt;if(countdown<=0){state='playing';hide();update()}}
 if(state==='playing'){physicsCarry=Math.min(.1,physicsCarry+dt);const step=1/120;while(physicsCarry>=step&&state==='playing'){const previous=time;time+=step;move(step);physicsCarry-=step;if(Math.floor(time*4)!==Math.floor(previous*4))update();if(C.timed&&time>=C.duration)finish(score>=C.goal)}}else physicsCarry=0;
 draw();for(let e of effects){e.life-=dt;e.y-=dt*45;ctx.globalAlpha=Math.max(0,e.life/.8);label((e.n>0?'+':'')+e.n,e.x,e.y-16,20,e.n>0?'#a6ffd4':'#ffb1c8');ctx.globalAlpha=1}
 effects=effects.filter(e=>e.life>0);requestAnimationFrame(loop)}
requestAnimationFrame(loop);
})();
