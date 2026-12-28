import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
const read=p=>readFileSync(p,'utf8');
const games=JSON.parse(read('arcade/games.json')),template=read('arcade/template.html'),engine=read('arcade/engine.js').replace('/* VISUALS */',()=>read('arcade/visuals.js'));
mkdirSync('public/games',{recursive:true});mkdirSync('public/art',{recursive:true});
const catalog=[];
for(const [i,g] of games.entries()){
 const c=g.config;
 const html=template.replaceAll('__TITLE__',c.name).replace('__CONFIG__',JSON.stringify(c)).replace('__ENGINE__',()=>engine);
 writeFileSync('public/games/'+c.id+'.html',html);
 const [base,dark,light]=g.tone;
 const art=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="${base}"/><stop offset="1" stop-color="${dark}"/></linearGradient><radialGradient id="glow"><stop stop-color="${light}" stop-opacity=".55"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></radialGradient></defs><rect width="640" height="360" fill="url(#bg)"/><circle cx="320" cy="170" r="205" fill="url(#glow)"/><g fill="${light}" opacity=".28">${Array.from({length:18},(_,j)=>`<circle cx="${(j*97+i*23)%640}" cy="${(j*61+i*17)%360}" r="${2+j%3}"/>`).join('')}</g><g transform="translate(95 14) scale(2.5 2.5)" color="${light}" fill="${light}">${g.icon}</g><path d="M0 335 Q160 310 320 338 T640 326 V360 H0Z" fill="${dark}" opacity=".5"/></svg>`;
 writeFileSync('public/art/'+c.id+'.svg',art);
 catalog.push({id:c.id,name:c.name,description:g.description,category:c.category,difficulty:['Rustig','Gemiddeld','Uitdagend'][i%3],controls:g.controls,file:'/games/'+c.id+'.html',art:'/art/'+c.id+'.svg',added:6+i});
}
writeFileSync('src/arcadeCatalog.ts',"import type {Game} from './catalog';\nexport const arcadeGames: Game[] = "+JSON.stringify(catalog,null,2)+';\n');
console.log(games.length+' arcadespellen gegenereerd.');
