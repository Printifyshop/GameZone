// Illustrated playfields for the action and sports games.
function line(x1,y1,x2,y2,c,w=2){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
function disc(x,y,r,light,dark){
 const g=ctx.createRadialGradient(x-r*.35,y-r*.4,r*.05,x,y,r);g.addColorStop(0,light);g.addColorStop(1,dark);circle(x,y,r,g);
}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c+'88');g.addColorStop(1,c+'00');circle(x,y,r,g)}
function car(x,y,c,angle=0){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);
 rect(-21,-22,42,49,'#090d2088',12);
 for(const xx of [-21,15])for(const yy of [-15,10])rect(xx,yy,7,14,'#101526',3);
 rect(-17,-25,34,48,c,9);rect(-13,-12,26,13,'#c7efff',4);
 rect(-12,10,24,7,'#253451',3);rect(-12,-23,7,4,'#fff4bf',2);rect(5,-23,7,4,'#fff4bf',2);
 line(-4,3,-4,9,'#ffffffaa',3);line(4,3,4,9,'#ffffffaa',3);ctx.restore();
}
function ballSprite(x,y,r,basket){
 disc(x,y,r,basket?'#ffd18a':'#ffffff',basket?'#d56827':'#a3b8db');
 ctx.save();ctx.beginPath();ctx.arc(x,y,r-1,0,Math.PI*2);ctx.clip();
 if(basket){line(x-r,y,x+r,y,'#773d28',2);line(x,y-r,x,y+r,'#773d28',2);ctx.strokeStyle='#773d28';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x-r*1.1,y,r*1.5,-1.2,1.2);ctx.stroke()}
 else {ctx.fillStyle='#344263';ctx.beginPath();for(let i=0;i<5;i++){let a=i*Math.PI*2/5-Math.PI/2;let xx=x+Math.cos(a)*r*.4,yy=y+Math.sin(a)*r*.4;i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy)}ctx.closePath();ctx.fill();for(let i=0;i<5;i++){let a=i*Math.PI*2/5-Math.PI/2;line(x+Math.cos(a)*r*.4,y+Math.sin(a)*r*.4,x+Math.cos(a)*r,y+Math.sin(a)*r,'#63779a',2)}}
 ctx.restore();
}
function scenery(){
 const hue=(C.variant*37+C.mode.length*13)%100+215;
 const g=ctx.createLinearGradient(0,0,720,440);g.addColorStop(0,'hsl('+hue+',42%,20%)');g.addColorStop(1,'#10182d');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 for(let i=0;i<38;i++){let x=(i*137+31)%720,y=(i*83+19)%440;circle(x,y,i%3+1,'#ffffff25')}
}
function drawScene(){
 const mode=C.mode;
 if(!['tap','dodge','race','runner','catch','basket','football','paddle','bricks','snake','timing','color'].includes(mode))return false;
 scenery();
 if(mode==='tap'&&data.target){
  let t=data.target,c=palette[t.c];glow(t.x,t.y,t.r*2.7,c);disc(t.x,t.y,t.r,c,'#5648a2');
  ctx.strokeStyle='#ffffffaa';ctx.lineWidth=2;ctx.beginPath();ctx.arc(t.x,t.y,t.r+5,0,Math.PI*2);ctx.stroke();circle(t.x,t.y,t.r*.32,'#ffffffaa');
 }
 if(['dodge','race','runner','catch'].includes(mode)){
  if(mode==='race'){
   const at=y=>raceCenter(data.distance+(355-y)*.23);
   ctx.fillStyle='#1f4050';ctx.fillRect(0,0,W,H);
   for(let y=-20;y<460;y+=28){let c=at(y);circle(c-268,y,8,'#49a493');circle(c+268,y+10,9,'#49a493')}
   const road=(width,color)=>{ctx.beginPath();for(let y=0;y<=440;y+=10){let x=at(y)-width;y?ctx.lineTo(x,y):ctx.moveTo(x,y)}for(let y=440;y>=0;y-=10)ctx.lineTo(at(y)+width,y);ctx.closePath();ctx.fillStyle=color;ctx.fill()};
   road(242,'#e986a3');road(235,'#e3d6c6');road(228,'#303a54');
   for(let lane of [-76,76])for(let y=-40;y<440;y+=55){let yy=((y+data.distance*3)%495+495)%495-40;line(at(yy)+lane,yy,at(yy+25)+lane,yy+25,'#b4c6df99',3)}
   rect(18,18,125,34,'#111a31bb',9);label('♥ '+data.health,80,35,17);
   rect(18,60,125,10,'#17243a',5);rect(18,60,125*data.turbo/100,10,'#5be5d2',5);
  } else if(mode==='runner'){
   rect(85,0,550,H,'#192239',0);rect(98,0,524,H,'#303a54',0);
   for(let y=-50;y<480;y+=42){let yy=((y+time*160)%480+480)%480-35;rect(92,yy,8,24,'#ed7298',2);rect(620,yy,8,24,'#ed7298',2)}
   for(let x of [270,450])for(let y=-60;y<480;y+=65)rect(x,((y+time*160)%480+480)%480-35,3,32,'#b4c6df88',2);
  } else for(let x=28;x<720;x+=38)for(let y=18;y<440;y+=38)circle(x,y,1,'#b8b8ff33');
  for(let o of objects){if(mode==='race'&&!o.good){car(o.x,o.y,'#f878a0',Math.PI);continue}glow(o.x,o.y,o.r*1.8,o.good?'#55d69a':'#ff658c');disc(o.x,o.y,o.r,o.good?'#a8ffd8':'#ffadc3',o.good?'#20a97e':'#d43d78');label(o.good?'+':'×',o.x,o.y,20,'#ffffff')}
  if(data.p){let p=data.p;if(mode==='catch'){rect(p.x-43,p.y-8,86,24,'#765ae0',10);rect(p.x-38,p.y-11,76,6,'#ccbaff',4)}else if(mode==='race'||mode==='runner')car(p.x,p.y,'#a28aff');else {glow(p.x,p.y,38,'#8b6aff');disc(p.x,p.y,20,'#d7c5ff','#7454e6');circle(p.x,p.y-5,8,'#e4f6ff')}}
 }
 if(mode==='basket'||mode==='football'){
  const basket=mode==='basket';rect(65,24,590,392,basket?'#995b38':'#17694d',15);
  for(let y=30;y<410;y+=38)rect(68,y,584,19,basket?'#b47547':'#237957',0);
  ctx.strokeStyle='#fff9dfaa';ctx.lineWidth=3;ctx.strokeRect(82,40,556,360);
  if(basket){
   ctx.beginPath();ctx.arc(360,100,145,0,Math.PI);ctx.stroke();ctx.strokeRect(275,42,170,135);
   ctx.save();ctx.translate((data.hoop||360)-360,0);rect(288,48,144,14,'#e2ecff',4);rect(302,83,116,8,'#ffb25d',4);
   for(let x=307;x<=410;x+=13)line(x,90,360+(x-360)*.55,120,'#fff5dfaa',1.5);
   line(329,120,391,120,'#fff5dfaa',2);ctx.restore();
  }else{
   ctx.beginPath();ctx.arc(360,225,65,0,Math.PI*2);ctx.stroke();line(83,225,637,225,'#fff9dfaa',2);ctx.strokeRect(170,40,380,115);
   rect(203,48,314,58,'#b9e2dd44',3);
   for(let x=205;x<518;x+=18)line(x,49,x,106,'#e4f7f5aa',1);
   for(let y=49;y<107;y+=13)line(205,y,515,y,'#e4f7f5aa',1);
   rect(202,48,8,60,'#e6f4ff',3);rect(510,48,8,60,'#e6f4ff',3);rect(202,48,316,8,'#e6f4ff',3);
   rect(data.keeper-25,78,50,24,'#a887ff',8);circle(data.keeper,80,8,'#d9b6a0');
  }
  if(data.ball){let b=data.ball;circle(b.x,386,21,'#17233566');ballSprite(b.x,b.y,17,basket)}
 }
 if(mode==='paddle'||mode==='bricks'){
  if(mode==='paddle'){ctx.strokeStyle='#ffffff55';ctx.setLineDash([12,10]);line(25,220,695,220,'#ffffff55',2);ctx.setLineDash([]);rect(data.ai-60,35,120,13,'#f77bb5',6)}
  else for(let b of data.bricks||[])if(b.alive){rect(b.x,b.y+3,60,20,'#10142b',4);rect(b.x,b.y,60,18,palette[b.c],4);rect(b.x+5,b.y+2,49,3,'#ffffff66',2)}
  if(data.p)rect(data.p.x-58,390,116,14,'#a887ff',7);
  if(data.ball){glow(data.ball.x,data.ball.y,19,'#9b80ff');disc(data.ball.x,data.ball.y,9,'#ffffff','#a6bfe6')}
 }
 if(mode==='snake'&&data.snake){
  rect(40,40,640,384,'#202e43',8);
  for(let x=40;x<=680;x+=32)line(x,40,x,424,'#ffffff0d',1);
  for(let y=40;y<=424;y+=32)line(40,y,680,y,'#ffffff0d',1);
  for(let s of data.snake)rect(42+s.x*32,42+s.y*32,28,28,'#54d6a0',9);
  let h=data.snake[0];circle(50+h.x*32,50+h.y*32,3,'#143c3c');circle(62+h.x*32,50+h.y*32,3,'#143c3c');
  disc(56+data.food.x*32,56+data.food.y*32,12,'#ffc1d3','#ff568b');
 }
 if(mode==='timing'){rect(75,190,570,40,'#353953',14);rect(75+570*(.5-(C.window||.1)),190,1140*(C.window||.1),40,'#55d69a',8);rect(70+570*(data.phase||0),175,10,70,'#fff',5);label('Tik in het groene gebied',360,290,20)}
 if(mode==='color'&&data.c!==undefined){glow(360,125,90,palette[data.c]);disc(360,125,62,palette[data.c],palette[data.c]);label('Kies dezelfde kleur',360,220,22);palette.forEach((c,i)=>rect(90+i*(540/palette.length),270,540/palette.length-10,95,c,14))}
 return true;
}
