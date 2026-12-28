import {readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
const read = p => readFileSync(p,'utf8');
let html=read('dist/index.html').replace(/<script>if\(location\.protocol==="file:"\)[\s\S]*?<\/script>/,'');
const jsPath=html.match(/<script[^>]+src="([^"]+)"[^>]*><\/script>/)?.[1];
const cssPath=html.match(/<link[^>]+href="([^"]+\.css)"[^>]*>/)?.[1];
if(!jsPath || !cssPath) throw Error('Vite-build ontbreekt');
const localAsset=p=>resolve('dist','.'+p.replace(/^\/GameZone\//,'/'));
const js=read(localAsset(jsPath));
let css=read(localAsset(cssPath));
const files={};
for(const name of readdirSync('public/art')){
 const data='data:image/svg+xml;base64,'+readFileSync('public/art/'+name).toString('base64');
 files['/art/'+name]=data;
 css=css.replaceAll('/art/'+name,data);
}
for(const name of readdirSync('public/games')){
 if(name.endsWith('.html')) files['/games/'+name]=read('public/games/'+name);
}
const json=JSON.stringify(files).replaceAll('<','\\u003c');
html=html.replace(/<script[^>]+src="[^"]+"[^>]*><\/script>/,'')
 .replace(/<link[^>]+href="[^"]+\.css"[^>]*>/,'');
html=html.replace('</head>',()=>'<style>'+css+'</style></head>')
 .replace('</body>',()=>'<script>window.__GAMEZONE_OFFLINE__='+json+';</script><script type="module">'+js.replaceAll('</script','<\\/script')+'</script></body>');
writeFileSync('Speel GameZone.html',html);
console.log('Offline versie gemaakt: Speel GameZone.html');
