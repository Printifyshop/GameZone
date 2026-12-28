import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter, HashRouter, Link, NavLink, Route, Routes, useNavigate, useParams, useSearchParams, useLocation} from 'react-router-dom';
import {games, categories, type Game} from './catalog';
import './style.css';

declare global { interface Window { __GAMEZONE_OFFLINE__?: Record<string,string> } }
const offline = window.__GAMEZONE_OFFLINE__;
const asset = (path:string) => offline?.[path] || import.meta.env.BASE_URL + path.replace(/^\//,'');

type Local = {favorites:string[]; recent:string[]; muted:boolean; scores:Record<string,number>; plays:Record<string,number>};
const initial:Local = {favorites:[],recent:[],muted:false,scores:{},plays:{}};
function read():Local {try {return {...initial,...JSON.parse(localStorage.getItem('gamezone-v1')||'{}')}} catch {return initial}}
function useLocal() {
 const [data,setData]=useState<Local>(read);
 const update=(fn:(d:Local)=>Local)=>setData(old=>{const next=fn(old);try{localStorage.setItem('gamezone-v1',JSON.stringify(next))}catch{} return next});
 return {data,update};
}
type IconName = 'grid'|'search'|'heart'|'clock'|'play'|'spark'|'arrow'|'volume'|'expand'|'reset'|'pause'|'menu'|'game'|'layers'|'star';
function Icon({name,size=20}:{name:IconName;size?:number}) {
 const paths:Record<IconName,React.ReactNode>={
 grid:<><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></>,
 search:<><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
 heart:<path d="M20.8 8.7c0 4.5-8.8 10.6-8.8 10.6S3.2 13.2 3.2 8.7a4.7 4.7 0 0 1 8.8-2.3 4.7 4.7 0 0 1 8.8 2.3Z"/>,
 clock:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
 play:<path d="m8 5 12 7-12 7Z" fill="currentColor" stroke="none"/>,
 spark:<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z"/>,
 arrow:<path d="M4 12h15m-6-6 6 6-6 6"/>,
 volume:<><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="M16 8q5 4 0 8m2-11q8 7 0 14"/></>,
 expand:<path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/>,
 reset:<><path d="M4 10a8 8 0 1 1 2 8M4 4v6h6"/></>,
 pause:<><path d="M9 5v14m6-14v14"/></>,
 menu:<path d="M3 6h18M3 12h18M3 18h18"/>,
 game:<><path d="M7 6h10c3 0 4 3 5 9s-3 6-6 1H8c-3 5-7 5-6-1s2-9 5-9Z"/><path d="M7 9v5m-2.5-2.5h5m5-1h.1m3 3h.1"/></>,
 layers:<><path d="m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5"/></>,
 star:<path d="m12 2 3 6.5 7 .9-5.2 5 1.4 7.1L12 18l-6.2 3.5 1.4-7.1L2 9.4l7-.9Z"/>
 };
 return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
function Logo(){return <Link className="brand" to="/" aria-label="GameZone home"><span className="brandmark"><Icon name="game" size={27}/></span><span>Game<span className="brandaccent">Zone</span></span></Link>}
function Header(){
 const [query,setQuery]=useState('');const [params]=useSearchParams();const nav=useNavigate();
 useEffect(()=>setQuery(params.get('q')||''),[params.toString()]);
 return <header><div className="top wrap"><Logo/><nav><NavLink to="/" end>Home</NavLink><NavLink to="/bibliotheek">Alle games</NavLink><NavLink to="/favorieten"><Icon name="heart" size={17}/> Favorieten</NavLink></nav><form className="search" onSubmit={e=>{e.preventDefault();nav('/bibliotheek?q='+encodeURIComponent(query.trim()))}}><Icon name="search" size={19}/><input aria-label="Zoek games" placeholder="Zoek een game..." value={query} onChange={e=>setQuery(e.target.value)}/><button type="submit" aria-label="Zoeken">↵</button></form></div></header>
}
function ScrollToTop(){
 const {pathname}=useLocation();
 useLayoutEffect(()=>{window.scrollTo(0,0)},[pathname]);
 return null;
}
function App(){
 const local=useLocal();
 useEffect(()=>{
  const receive=(e:MessageEvent)=>{
   const m=e.data;
   const iframe=document.querySelector<HTMLIFrameElement>('.playerstage iframe');
   if(e.source!==iframe?.contentWindow||!m||m.type!=='gamezone-score'||!games.some(g=>g.id===m.id)||!Number.isFinite(m.score)||m.score<0)return;
   local.update(d=>({...d,scores:{...d.scores,[m.id]:Math.max(d.scores[m.id]||0,m.score)}}));
  };
  window.addEventListener('message',receive);return ()=>window.removeEventListener('message',receive);
 },[]);
 const toggle=(id:string)=>local.update(d=>({...d,favorites:d.favorites.includes(id)?d.favorites.filter(x=>x!==id):[...d.favorites,id]}));
 return <><ScrollToTop/><Header/><main className="wrap"><Routes>
 <Route path="/" element={<Home {...local} toggle={toggle}/>}/>
 <Route path="/bibliotheek" element={<Library {...local} toggle={toggle}/>}/>
 <Route path="/favorieten" element={<Collection kind="favorites" {...local} toggle={toggle}/>}/>
 <Route path="/recent" element={<Collection kind="recent" {...local} toggle={toggle}/>}/>
 <Route path="/spelen/:id" element={<Player {...local} toggle={toggle}/>}/>
 <Route path="*" element={<div className="empty"><h1>Pagina niet gevonden</h1><Link className="primary" to="/">Terug naar home</Link></div>}/>
 </Routes></main><footer><div className="wrap foot"><Logo/><span>Jouw plek voor originele browsergames.</span><Link to="/recent">Recent gespeeld</Link></div></footer></>
}
type Props=ReturnType<typeof useLocal>&{toggle:(id:string)=>void};
function Card({game,data,toggle}:{game:Game;data:Local;toggle:(id:string)=>void}) {
 const fav=data.favorites.includes(game.id);
 return <article className="card"><Link className="art" to={'/spelen/'+game.id} aria-label={'Speel '+game.name}><img src={asset(game.art)} alt="" loading="lazy"/><span className="covercopy"><span className="covercategory">{game.category}</span><strong>{game.name}</strong><span className="coverdifficulty">{game.difficulty}</span></span><span className="artplay"><Icon name="play" size={22}/></span></Link>
 <button className={'fav '+(fav?'selected':'')} onClick={()=>toggle(game.id)} aria-label={fav?'Verwijder uit favorieten':'Bewaar als favoriet'} aria-pressed={fav}><Icon name="heart" size={18}/></button>
 <div className="cardbody"><Link to={'/spelen/'+game.id}>{game.name}</Link><div className="meta"><span className="dot"/>{game.category}<span className="sep">·</span>{game.difficulty}</div></div></article>
}
function Grid({list,...props}:Props&{list:Game[]}) {return <div className="cards">{list.map(g=><Card key={g.id} game={g} {...props}/>)}</div>}
function SectionTitle({icon,title,sub,link,label}:{icon:IconName;title:string;sub?:string;link?:string;label?:string}) {
 return <div className="sectiontitle"><div><h2><span className="sectionicon"><Icon name={icon} size={21}/></span>{title}</h2>{sub&&<p>{sub}</p>}</div>{link&&<Link className="textlink" to={link}>{label||'Bekijk alles'} <Icon name="arrow" size={17}/></Link>}</div>
}
function Home(props:Props) {
 const featured=games.find(g=>g.id==='restaurant-tycoon')||games[0];
 const [tab,setTab]=useState<'populair'|'nieuw'|'aanbevolen'>('populair');
 const ordered=[...games].sort((a,b)=>tab==='nieuw'?b.added-a.added:tab==='populair'?(props.data.plays[b.id]||0)-(props.data.plays[a.id]||0):a.added-b.added);
 return <><section className="hero"><div className="heroart" style={{backgroundImage:`url("${asset(featured.art)}")`}}/><div className="herocopy"><span className="eyebrow"><Icon name="spark" size={15}/> UITGELICHTE GAME</span><h1>{featured.name}</h1><p>{featured.description} Speel direct in je browser en bouw rustig verder aan jouw eigen wereld.</p><div className="herobuttons"><Link className="primary" to={'/spelen/'+featured.id}><Icon name="play" size={19}/> Speel nu</Link><span className="herotag"><Icon name="layers" size={16}/> {featured.category}</span></div></div><div className="heroindex">01 <span>/</span> 01</div></section>
 <section className="section"><SectionTitle icon="grid" title="Ontdek de games" sub="Kies een spel en duik meteen in de actie." link="/bibliotheek"/><div className="hometabs" role="group" aria-label="Games sorteren">{(['populair','nieuw','aanbevolen'] as const).map(t=><button key={t} className={tab===t?'active':''} onClick={()=>setTab(t)}>{t==='populair'?'Populair':t==='nieuw'?'Nieuw toegevoegd':'Aanbevolen'}</button>)}</div><Grid list={ordered.slice(0,10)} {...props}/></section>
 <section className="section"><SectionTitle icon="layers" title="Categorieën" sub="Vind een spel dat bij je past."/><div className="categories">{categories.map((c,i)=><Link key={c} to={'/bibliotheek?cat='+c}><span className={'caticon cat'+i}><Icon name={(['layers','grid','game','play','spark','star','grid','game'] as IconName[])[i%8]}/></span><span>{c}<small>{games.filter(g=>g.category===c).length} games</small></span><Icon name="arrow" size={18}/></Link>)}</div></section>
 {props.data.favorites.length>0&&<section className="section"><SectionTitle icon="heart" title="Jouw favorieten" link="/favorieten"/><Grid list={props.data.favorites.map(id=>games.find(g=>g.id===id)).filter((g):g is Game=>!!g)} {...props}/></section>}
 {props.data.recent.length>0&&<section className="section"><SectionTitle icon="clock" title="Recent gespeeld" link="/recent"/><Grid list={props.data.recent.map(id=>games.find(g=>g.id===id)).filter((g):g is Game=>!!g)} {...props}/></section>}</>
}
function Library(props:Props){
 const [params,setParams]=useSearchParams(); const q=params.get('q')||'';const cat=params.get('cat')||'';
 const set=(key:string,value:string)=>{const p=new URLSearchParams(params);value?p.set(key,value):p.delete(key);setParams(p)};
 const list=games.filter(g=>(!cat||g.category===cat)&&[g.name,g.description,g.category].join(' ').toLowerCase().includes(q.toLowerCase()));
 return <section className="page"><span className="eyebrow"><Icon name="grid" size={15}/> CATALOGUS</span><h1>Alle games</h1><p className="lead">Ontdek de volledige GameZone-bibliotheek.</p><div className="filters">{['',...categories].map(c=><button key={c} className={cat===c?'active':''} onClick={()=>set('cat',c)}>{c||'Alles'}</button>)}</div><p className="count">{list.length} games{q&&' voor ‘'+q+'’'}</p>{list.length?<Grid list={list} {...props}/>:<div className="empty">Geen games gevonden. <button onClick={()=>setParams({})}>Wis filters</button></div>}</section>
}
function Collection({kind,...props}:Props&{kind:'favorites'|'recent'}){
 const list=props.data[kind].map(id=>games.find(g=>g.id===id)).filter((g):g is Game=>!!g);
 return <section className="page"><span className="eyebrow"><Icon name={kind==='favorites'?'heart':'clock'} size={15}/> JOUW VERZAMELING</span><h1>{kind==='favorites'?'Favorieten':'Recent gespeeld'}</h1><p className="lead">{kind==='favorites'?'Je bewaarde games op één plek.':'Ga verder met games die je eerder opende.'}</p>{list.length?<Grid list={list} {...props}/>:<div className="empty">Hier staan nog geen games. <Link className="primary" to="/bibliotheek">Ontdek games</Link></div>}</section>
}
function Player({data,update,toggle}:Props){
 const {id}=useParams(); const game=games.find(g=>g.id===id);const frame=useRef<HTMLIFrameElement>(null);const stage=useRef<HTMLDivElement>(null);
 const [version,setVersion]=useState(0);const [error,setError]=useState('');
 useEffect(()=>{
  setError('');setVersion(0);
  if(game)update(d=>({...d,recent:[game.id,...d.recent.filter(x=>x!==game.id)].slice(0,20),plays:{...d.plays,[game.id]:(d.plays[game.id]||0)+1}}));
 },[id]);
 const syncSound=()=>{try{const b=frame.current?.contentDocument?.querySelector<HTMLButtonElement>('[data-ui="sound"]');if(b&&((b.textContent||'').includes('🔇')!==data.muted))b.click()}catch{}};
 useEffect(()=>{syncSound()},[data.muted,id,version]);
 if(!game)return <div className="empty"><h1>Game niet gevonden</h1><Link className="primary" to="/bibliotheek">Alle games</Link></div>;
 const fullscreen=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await stage.current?.requestFullscreen()}catch{setError('Fullscreen is op dit apparaat niet beschikbaar.')}};
 const pause=()=>{try{const b=frame.current?.contentDocument?.querySelector<HTMLButtonElement>('[data-ui="pause"], #pause');if(b)b.click();else setError('Dit spel heeft geen pauzeknop buiten het spel.')}catch{setError('Pauzeren is niet beschikbaar.')}};
 return <section className="page playerpage"><Link className="back" to="/bibliotheek">← Alle games</Link><h1>{game.name}</h1><p className="lead playhint">{game.controls}</p><div className="playerstage" ref={stage}><iframe key={game.id+'-'+version} ref={frame} title={game.name} src={offline ? undefined : asset(game.file)} srcDoc={offline ? offline[game.file] : undefined} onLoad={()=>{syncSound();frame.current?.focus({preventScroll:true})}}/></div>
 <div className="controls"><button onClick={pause}><Icon name="pause"/> Pauze</button><button onClick={()=>{setVersion(v=>v+1);setError('')}}><Icon name="reset"/> Herstart</button><button disabled={game.id==='park'} onClick={()=>update(d=>({...d,muted:!d.muted}))}><Icon name="volume"/> {game.id==='park'?'Geen geluid':data.muted?'Geluid uit':'Geluid aan'}</button><button onClick={fullscreen}><Icon name="expand"/> Fullscreen</button><button onClick={()=>toggle(game.id)}><Icon name="heart"/> {data.favorites.includes(game.id)?'Bewaard':'Favoriet'}</button></div>
 {error&&<p role="status">{error}</p>}<div className="details"><h2>Over deze game</h2><p>{game.description}</p><h3>Bediening</h3><p>{game.controls}</p><p>Lokale highscore: {data.scores[game.id]??'Nog geen score geregistreerd'}</p></div>
 <SectionTitle icon="spark" title="Speel ook"/><Grid list={[...games.filter(g=>g.id!==game.id&&g.category===game.category),...games.filter(g=>g.id!==game.id&&g.category!==game.category)].slice(0,6)} data={data} update={update} toggle={toggle}/></section>
}
const Router = offline || import.meta.env.BASE_URL !== '/' ? HashRouter : BrowserRouter;
createRoot(document.getElementById('root')!).render(<Router><App/></Router>);
