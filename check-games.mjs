import {readFileSync, readdirSync, existsSync} from 'node:fs';
import {Script} from 'node:vm';
const files=readdirSync(new URL('./public/games/',import.meta.url)).filter(f=>f.endsWith('.html'));
for (const file of files) {
 const html=readFileSync(new URL('./public/games/'+file,import.meta.url),'utf8');
 const scripts=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
 for (const [,code] of scripts) new Script(code,{filename:file});
 console.log(file+': '+scripts.length+' scripts syntactisch geldig');
}
for (const file of ['stad','park','supermarkt','vliegveld','voetbal']) {
 for (const path of ['public/games/'+file+'.html','public/art/'+file+'.svg']) {
  if(!existsSync(new URL(path,import.meta.url))) throw Error('Ontbreekt: '+path);
 }
}
