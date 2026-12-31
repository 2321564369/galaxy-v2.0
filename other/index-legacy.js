"use strict";
const CDN="https://cdn.jsdelivr.net/gh/2321564369/galaxy-v2.0@main/";
const LOW_POWER_KEY="galaxy-low-power-mode";
let lowPowerMode=false;
try{const saved=localStorage.getItem(LOW_POWER_KEY);if(saved!==null)lowPowerMode=saved==="true"}catch(e){}
function applyLowPowerMode(){
 document.body.classList.toggle("low-power-mode",lowPowerMode);
 const toggle=document.getElementById("lowPowerToggle"),label=document.getElementById("lowPowerLabel");
 if(toggle)toggle.setAttribute("aria-pressed",String(lowPowerMode));
 if(label)label.textContent="Low power: "+(lowPowerMode?"On":"Off");
}

// The featured carousel is managed in other/data/carousel.json.
// These defaults keep Home available if the JSON file is temporarily unreachable.
const CAROUSEL_JSON_URL="https://raw.githubusercontent.com/2321564369/galaxy-v2.0/main/other/data/carousel.json";
const CAROUSEL_JSON_CDN="https://cdn.jsdelivr.net/gh/2321564369/galaxy-v2.0@main/other/data/carousel.json";
const CAROUSEL_JSON_FALLBACK="https://cdn.jsdelivr.net/gh/2321564369/galaxy-v2.0@e4e11364d90f8e41477d8bf8a1561246e2f2b4a8/other/data/carousel.json";
const DEFAULT_CAROUSEL_GAMES=[
 {title:"Cookie Clicker",mark:"CC",url:"local-multy/cookie-clicker/cookie3.html",image:"other/assets/cookie-clicker-cover.jpg",accentOverride:null,colors:["#89533b","#5b3157","#201324"]},
 {title:"Undertale",mark:"UT",url:"local-multy/undertale/index.html?v=20261230-3",image:"other/assets/undertale.jpg",accentOverride:"#d52b36",colors:["#9b2738","#54213d","#160f20"]},
 {title:"Hollow Knight",mark:"HK",url:"https://raw.githubusercontent.com/2321564369/galaxy-v2.0/main/local-multy/hollow-knight/hollow%20knight.html",image:"other/assets/hollow-knight-cover.avif",accentOverride:"#5c00e6",colors:["#426b83","#28315c","#111321"]},
 {title:"Balatro",mark:"B.",url:"local-multy/balatro/web-balatro-2.0.2/index.html",image:"other/assets/balatro-cover.jpg",accentOverride:"#cc0000",colors:["#65428e","#263b66","#171126"]}
];
let games=[];
let activeGame=0, touchStartX=0;
function featuredGameLabel(index){
 return "Featured game · "+String(index+1).padStart(2,"0")+" / "+String(games.length).padStart(2,"0");
}
function normalizeCarouselGames(entries){
 if(!Array.isArray(entries)||entries.length===0)throw new Error("The games array is empty.");
 const resolvePath=value=>{
  if(typeof value!=="string"||!value.trim())throw new Error("Each carousel game needs a URL and image path.");
  if(value.startsWith("http://")||value.startsWith("https://"))return value;
  while(value.startsWith("/"))value=value.slice(1);
  return CDN+value;
 };
 return entries.map((entry,index)=>{
  if(!entry||typeof entry.title!=="string"||!entry.title.trim())throw new Error("Carousel item "+(index+1)+" is missing a title.");
  if(!Array.isArray(entry.colors)||entry.colors.length<3)throw new Error(entry.title+" needs three colors in its colors array.");
  return {...entry,url:resolvePath(entry.url),image:resolvePath(entry.image),accentOverride:entry.accentOverride??null,colors:entry.colors.slice(0,3)};
 });
}
async function loadCarouselConfig(){
 const sources=[
  CAROUSEL_JSON_URL+"?v="+Date.now(),
  CAROUSEL_JSON_CDN+"?v="+Date.now(),
  CAROUSEL_JSON_FALLBACK
 ];
 let lastError=null;
 for(const source of sources){
  try{
   const response=await fetch(source,{cache:"no-store"});
   if(!response.ok)throw new Error("HTTP "+response.status+" from carousel JSON");
   const config=await response.json();
   games=normalizeCarouselGames(config&&config.games);
   activeGame=0;
   return;
  }catch(error){
   lastError=error;
  }
 }
 console.warn("Could not load other/data/carousel.json; using built-in featured games.",lastError);
 games=normalizeCarouselGames(DEFAULT_CAROUSEL_GAMES);
 activeGame=0;
}

const app=document.getElementById("app");
let currentPage="";
let pageRequest=0;
let accentRequest=0;
function detectPosterAccent(url){
 return new Promise(resolve=>{
  const img=new Image();img.crossOrigin="anonymous";
  img.onload=()=>{
   try{
    const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d",{willReadFrequently:true});
    canvas.width=48;canvas.height=48;ctx.drawImage(img,0,0,48,48);
    const pixels=ctx.getImageData(0,0,48,48).data,bins=new Array(36).fill(0),lights=new Array(36).fill(0),sats=new Array(36).fill(0);
    for(let i=0;i<pixels.length;i+=4){
     const r=pixels[i]/255,g=pixels[i+1]/255,b=pixels[i+2]/255;
     if(pixels[i+3]<180)continue;
     const max=Math.max(r,g,b),min=Math.min(r,g,b),delta=max-min;
     if(delta<.09||max<.12||max>.98)continue;
     let h=0;if(max===r)h=((g-b)/delta)%6;else if(max===g)h=(b-r)/delta+2;else h=(r-g)/delta+4;
     h=(h*60+360)%360;
     const sat=delta/Math.max(.01,1-Math.abs(2*((max+min)/2)-1));
     const bin=Math.floor(h/10)%36,weight=sat*(.45+max)*(.35+Math.min(1,delta*2));
     bins[bin]+=weight;lights[bin]+=(max+min)/2*weight;sats[bin]+=sat*weight;
    }
    let best=0;for(let i=1;i<36;i++)if(bins[i]>bins[best])best=i;
    if(!bins[best])return resolve("#8b72c7");
    const hue=best*10+5,sat=Math.max(58,Math.min(88,sats[best]/bins[best]*100)),lit=Math.max(42,Math.min(64,lights[best]/bins[best]*100));
    resolve("hsla("+hue+","+sat+"%,"+lit+"%,.58)");
   }catch(e){resolve("#8b72c7")}
  };
  img.onerror=()=>resolve("#8b72c7");img.src=url;
 });
}
async function setWheelAccent(game){
 const request=++accentRequest,bg=document.getElementById("wheelBg");
 if(game.accentOverride){bg.style.setProperty("--wheel-accent",game.accentOverride);return}
 const accent=await detectPosterAccent(game.image);
 if(request===accentRequest)bg.style.setProperty("--wheel-accent",accent);
}
function setPosterImage(img,game){img.alt=game.title+" cover artwork";img.crossOrigin="anonymous";img.onerror=()=>{img.style.display="none"};img.onload=()=>{img.style.display="block"};img.src=game.image;}
function posterPosition(offset,mobile){
 const positions=mobile?[0,Math.min(108,window.innerWidth*.29),Math.min(176,window.innerWidth*.47),Math.min(232,window.innerWidth*.62)]:[0,Math.min(250,window.innerWidth*.15),Math.min(430,window.innerWidth*.27),Math.min(590,window.innerWidth*.37)];
 return Math.sign(offset)*positions[Math.min(3,Math.abs(offset))];
}
function selectGame(index){
 const forward=(index-activeGame+games.length)%games.length;
 if(forward===0)return;
 const direction=forward<=games.length/2?1:-1;
 const steps=Math.min(forward,games.length-forward);
 if(steps===1){moveGame(direction);return}
 for(let step=0;step<steps;step++)window.setTimeout(()=>moveGame(direction),step*420);
}
function renderGame(){
 const g=games[activeGame],wheel=document.getElementById("wheel");
 wheel.classList.remove("animating");
 setWheelAccent(g);
 const stage=document.getElementById("posterStage");
 if(stage.children.length!==7){
  stage.innerHTML="";
  for(let offset=-3;offset<=3;offset++){
   const card=document.createElement("button");
   card.type="button";card.className="poster-card";
   card.innerHTML='<img class="poster-art" alt="" loading="eager"><span class="poster-placeholder" aria-hidden="true"></span>';
   card.addEventListener("click",()=>{
    const index=Number(card.dataset.index),distance=Number(card.dataset.offset);
    if(distance===0)openGame(games[index].url,games[index].title);
    else{selectGame(index)}
   });
   stage.appendChild(card);
  }
 }
 Array.from(stage.children).forEach((card,slot)=>{
  const offset=slot-3,index=(activeGame+offset+games.length)%games.length,item=games[index];
  card.className="poster-card"+(offset===0?" is-active":Math.abs(offset)===1?" is-near":Math.abs(offset)===2?" is-far":" is-outer");
  card.dataset.index=String(index);card.dataset.offset=String(offset);
  card.style.setProperty("--x",posterPosition(offset,window.innerWidth<=700)+"px");
  card.style.setProperty("--scale",offset===0?(window.innerWidth<=700?"1.1":"1.2"):Math.abs(offset)===1?(window.innerWidth<=700?".82":".94"):Math.abs(offset)===2?(window.innerWidth<=700?".58":".68"):(window.innerWidth<=700?".4":".48"));
  card.style.setProperty("--poster-bg","radial-gradient(circle at 50% 30%,"+item.colors[0]+",transparent 58%),linear-gradient(145deg,"+item.colors[1]+","+item.colors[2]+")");
  card.setAttribute("aria-label",offset===0?"Selected: "+item.title:"Select "+item.title);
  card.setAttribute("aria-current",offset===0?"true":"false");
  setPosterImage(card.querySelector(".poster-art"),item);
  card.style.zIndex=String(3-Math.abs(offset));
 });
 document.getElementById("wheelCaption").innerHTML='<div><div class="game-eyebrow">'+featuredGameLabel(activeGame)+'</div><h3 class="game-title"><span>'+g.title+'</span></h3></div><button class="play-btn" id="playFeatured">PLAY GAME ↗</button>';
 document.getElementById("playFeatured").addEventListener("click",()=>openGame(g.url,g.title));
 document.getElementById("wheelDots").innerHTML=games.map((item,i)=>'<button aria-label="Show '+item.title+'" class="'+(i===activeGame?"active":"")+'" data-dot="'+i+'"></button>').join("");
 document.querySelectorAll("[data-dot]").forEach(b=>b.addEventListener("click",()=>selectGame(Number(b.dataset.dot))));
}
function updateWheelCaption(){
 const g=games[activeGame];
 document.getElementById("wheelCaption").innerHTML='<div><div class="game-eyebrow">'+featuredGameLabel(activeGame)+'</div><h3 class="game-title"><span>'+g.title+'</span></h3></div><button class="play-btn" id="playFeatured">PLAY GAME ↗</button>';
 document.getElementById("playFeatured").addEventListener("click",()=>openGame(g.url,g.title));
 document.getElementById("wheelDots").innerHTML=games.map((item,i)=>'<button aria-label="Show '+item.title+'" class="'+(i===activeGame?"active":"")+'" data-dot="'+i+'"></button>').join("");
 document.querySelectorAll("[data-dot]").forEach(button=>button.addEventListener("click",()=>selectGame(Number(button.dataset.dot))));
}
function moveGame(direction){
 const stage=document.getElementById("posterStage"),mobile=window.innerWidth<=700;
 const step=mobile?Math.min(112,window.innerWidth*.29):Math.min(250,window.innerWidth*.15);
 const scaleFor=offset=>Math.abs(offset)===0?(mobile?"1.1":"1.2"):Math.abs(offset)===1?(mobile?".82":".94"):Math.abs(offset)===2?(mobile?".58":".68"):(mobile?".4":".48");
 const opacityFor=offset=>Math.abs(offset)>3?"0":offset===0?"1":Math.abs(offset)===1?".78":Math.abs(offset)===2?".42":".2";
 const filterFor=offset=>offset===0?"none":Math.abs(offset)===1?"saturate(.9) brightness(.88)":Math.abs(offset)===2?"saturate(.7) brightness(.78)":"saturate(.55) brightness(.68)";
 const entering=document.createElement("button");entering.type="button";entering.className="poster-card is-far";
 const index=(activeGame+direction*4+games.length*4)%games.length,item=games[index];
 entering.innerHTML='<img class="poster-art" alt="" loading="eager"><span class="poster-placeholder" aria-hidden="true"></span>';setPosterImage(entering.querySelector(".poster-art"),item);
 entering.dataset.index=String(index);entering.dataset.offset=String(direction*4);
 entering.style.setProperty("--poster-bg","radial-gradient(circle at 50% 30%,"+item.colors[0]+",transparent 58%),linear-gradient(145deg,"+item.colors[1]+","+item.colors[2]+")");
 entering.style.setProperty("--x",posterPosition(direction*4, mobile)+"px");entering.style.setProperty("--scale",mobile?".4":".48");entering.style.opacity="0";entering.style.filter=filterFor(4);entering.style.zIndex="0";
 entering.setAttribute("aria-label","Select "+item.title);
 entering.addEventListener("click",()=>{const i=Number(entering.dataset.index);if(Number(entering.dataset.offset)===0)openGame(games[i].url,games[i].title);else{selectGame(i)}});
 stage.appendChild(entering);
 activeGame=(activeGame+direction+games.length)%games.length;
 setWheelAccent(games[activeGame]);
 Array.from(stage.children).forEach(card=>{
  const offset=Number(card.dataset.offset)-direction;card.dataset.offset=String(offset);card.dataset.index=String((activeGame+offset+games.length*3)%games.length);
  const game=games[Number(card.dataset.index)];
  setPosterImage(card.querySelector(".poster-art"),game);
  card.style.setProperty("--poster-bg","radial-gradient(circle at 50% 30%,"+game.colors[0]+",transparent 58%),linear-gradient(145deg,"+game.colors[1]+","+game.colors[2]+")");
  card.style.setProperty("--x",posterPosition(offset,mobile)+"px");card.style.setProperty("--scale",scaleFor(offset));card.style.opacity=opacityFor(offset);card.style.filter=filterFor(offset);card.style.zIndex=String(3-Math.abs(offset));
  card.className="poster-card"+(offset===0?" is-active":Math.abs(offset)===1?" is-near":Math.abs(offset)===2?" is-far":" is-outer");
  card.setAttribute("aria-label",offset===0?"Selected: "+game.title:"Select "+game.title);card.setAttribute("aria-current",offset===0?"true":"false");
 });
 updateWheelCaption();
 window.setTimeout(()=>Array.from(stage.children).forEach(card=>{if(Math.abs(Number(card.dataset.offset))>3)card.remove()}),1250);
}
function initWheel(){
 const introWheel=document.getElementById("wheel");introWheel.classList.add("startup");window.setTimeout(()=>introWheel.classList.remove("startup"),1500);
 document.getElementById("prevGame").addEventListener("click",()=>moveGame(-1));
 document.getElementById("nextGame").addEventListener("click",()=>moveGame(1));
 const wheel=document.getElementById("wheel");
 wheel.addEventListener("touchstart",e=>{touchStartX=e.changedTouches[0].clientX},{passive:true});
 wheel.addEventListener("touchend",e=>{const delta=e.changedTouches[0].clientX-touchStartX;if(Math.abs(delta)>45)moveGame(delta<0?1:-1)},{passive:true});
 renderGame();
}
function setNav(page){document.querySelectorAll(".nav [data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===page))}
async function loadPage(page){
 const allowed=["home","games","apps","local-games","other"];
 if(!allowed.includes(page))page="home";
 const request=++pageRequest;
 currentPage=page;
 setNav(page);
 if(page==="home"||page==="games"||page==="apps"){
  app.classList.add("view-switching");
  try{
   let response;
   try{
    response=await fetch("https://raw.githubusercontent.com/2321564369/galaxy-v2.0/main/pages/"+page+".html?refresh=separate-games-page-20261226",{cache:"no-store"});
    if(!response.ok)throw new Error("GitHub page HTTP "+response.status);
   }catch(githubError){
    response=await fetch(CDN+"pages/"+page+".html?v=separate-games-page-20261226",{cache:"no-store"});
    if(!response.ok)throw new Error("Page request failed (GitHub and CDN fallback).");
   }
   const markup=await response.text();
   if(request!==pageRequest)return;
   app.innerHTML=markup;
   app.querySelectorAll("[data-page]").forEach(button=>button.addEventListener("click",()=>loadPage(button.dataset.page)));
   app.classList.remove("view-switching");
   app.classList.add("view-enter");
   window.setTimeout(()=>app.classList.remove("view-enter"),420);
   if(page==="home"){
    await loadCarouselConfig();
    if(request!==pageRequest)return;
    initWheel();
   }
   if(page==="games")loadUgsDirectory();
   if(page==="apps")wireAppCards("apps");
  }catch(error){
   if(request===pageRequest){
    app.classList.remove("view-switching");
    app.innerHTML='<main class="page-shell"><h1 class="page-title">Could not load '+page+'</h1><p class="page-subtitle">'+error.message+'</p><button class="back-btn" data-back>← Home</button></main>';
    app.querySelector("[data-back]").addEventListener("click",()=>loadPage("home"));
   }
  }
  return;
 }
 if(page==="local-games"||page==="other"){
  const files=page==="other"?["other/index.html"]:["local-singe/index.html","local-multy/index.html"];
  app.innerHTML='<main class="page-shell"><button class="back-btn" data-back>← Home</button><h1 class="page-title">'+(page==="other"?"Other pages":"Local game libraries")+'</h1><p class="page-subtitle">Loaded within the Galaxy tab.</p><div class="app-grid">'+files.map((f,i)=>'<button class="app-card" data-app-url="'+CDN+f+'"><b>'+ (page==="other"?"Other pages":i===0?"Single-file games":"Multi-file games")+'</b><small>Open collection</small></button>').join("")+'</div></main>';
  wireAppCards(page);
  app.querySelector("[data-back]").addEventListener("click",()=>loadPage("home"));
 }
}
function loadExternalScript(src){
 return new Promise((resolve,reject)=>{
  const script=document.createElement("script");
  script.src=src;
  script.async=false;
  script.onload=()=>resolve(script);
  script.onerror=()=>reject(new Error("Could not load "+src));
  document.head.appendChild(script);
 });
}
async function loadUgsDirectory(){
 const container=document.getElementById("sections-container");
 const search=document.getElementById("searchInput");
 const sidebar=document.getElementById("sidebar");
 const manualButton=document.getElementById("lolbutton");
 if(!container||!search||!sidebar)return;

 if(manualButton&&manualButton.dataset.galaxyUgsLoadBound!=="true"){
  manualButton.dataset.galaxyUgsLoadBound="true";
  manualButton.addEventListener("click",()=>{
   if(window.__galaxyUgsLoading)return;
   loadUgsDirectory(true);
  });
 }
 if(container.dataset.ugsLoaded==="true"&&container.querySelector(".letter-section"))return;
 if(window.__galaxyUgsLoading)return;
 window.__galaxyUgsLoading=true;
 container.innerHTML='<p class="empty-message">Loading UGS files…</p>';
 sidebar.innerHTML="";
 try{
  if(!window.__galaxyUgsSearchScriptLoaded){
   await loadExternalScript(CDN+"other/ugs/searchbut.js?v=galaxy-readable-names-20261226-3");
   if(!window.__galaxyUgsSearchScriptLoaded)throw new Error("Galaxy UGS search script loaded but did not initialize.");
  }
  // Load the display-name map as a script before game.js. This avoids
  // cross-origin JSON fetch restrictions in embedded Tryit previews.
  if(window.__galaxyGameNamesVersion!=="2026-12-27-3"||
     Object.keys(window.galaxyGameNames||{}).length<5000){
   await loadExternalScript("https://cdn.jsdelivr.net/gh/2321564369/galaxy-v2.0@e68cc65be5f177e68a5955f1c1415415c7753a45/other/data/game-names.js");
  }
  if(window.__galaxyGameNamesVersion!=="2026-12-27-3"||
     !window.galaxyGameNames||Object.keys(window.galaxyGameNames).length<5000){
   throw new Error("The game-name map did not initialize.");
  }
  if(!window.__galaxyUgsGameScriptLoaded){
   await loadExternalScript("https://cdn.jsdelivr.net/gh/2321564369/galaxy-v2.0@be5cc718a9430fccfe0443a8a88c9c4e29faef09/other/ugs/game.js");
   if(!window.__galaxyUgsGameScriptLoaded)throw new Error("Galaxy UGS game script loaded but did not initialize.");
  }
  if(typeof window.generateAllSections!=="function"){
   throw new Error("UGS scripts loaded, but the directory generator is unavailable.");
  }
  // Always rebuild AFTER the name map is available. The game script's
  // observer may have generated the directory earlier with fallback IDs.
  container.innerHTML="";
  sidebar.innerHTML="";
  window.__galaxyUgsRenderedContainer=container;
  window.__galaxyUgsDirectoryGenerated=false;
  window.generateAllSections();
  // Apply the map to all game buttons. Older cached game.js copies do not
  // add data-game-id, so use the original button value as the fallback ID.
  const nameMap=window.galaxyGameNames;
  const gameButtons=container.querySelectorAll('input[type="button"]');
  let matchedNameCount=0;
  gameButtons.forEach(button=>{
   const id=button.dataset.gameId||button.value;
   if(nameMap&&nameMap[id]){
    button.value=nameMap[id];
    button.dataset.galaxyReadableName="true";
    matchedNameCount++;
   }
  });
  const nameStatus=document.getElementById("ugsNameStatus");
  if(nameStatus){
   nameStatus.textContent="Name map "+window.__galaxyGameNamesVersion+" · "+Object.keys(nameMap).length.toLocaleString()+" entries · matched "+matchedNameCount.toLocaleString()+" buttons.";
  }
  window.__galaxyUgsDirectoryGenerated=true;
  if(!container.querySelector(".letter-section")){
   throw new Error("UGS did not create any game sections.");
  }
  container.dataset.ugsLoaded="true";
  window.__galaxyUgsReady=true;
 }catch(error){
  console.error("UGS directory failed to load:",error);
  container.innerHTML='<p class="empty-message">UGS files could not load: '+String(error.message).replace(/[<>&"]/g,'')+'</p>';
 }finally{
  window.__galaxyUgsLoading=false;
 }
}
function wireAppCards(returnPage){
 app.querySelectorAll("[data-app-url]").forEach(b=>b.addEventListener("click",()=>{
  const title=b.closest(".apps-tile")?.querySelector("h3")?.textContent||b.querySelector("b")?.textContent||"Galaxy app";
  openGame(b.dataset.appUrl,title);
 }));
}
async function openGame(url,title){
 // Open the blank tab synchronously inside the click handler so popup blockers allow it.
 const gameWindow=window.open("about:blank","_blank");
 if(!gameWindow){alert("Popup blocked. Allow popups for Galaxy, then try again.");return}
 try{
  gameWindow.document.open();
  gameWindow.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Loading '+title.replace(/[<>&"]/g,'')+'…</title><style>html,body{margin:0;width:100%;height:100%;background:#080711;color:#e9e2f7;font:14px system-ui;display:grid;place-items:center}</style></head><body>Loading '+title.replace(/[<>&"]/g,'')+'…</body></html>');
  gameWindow.document.close();
  const response=await fetch(url,{cache:"no-store"});
  if(!response.ok)throw new Error("HTTP "+response.status);
  let content=await response.text();
  const baseUrl=new URL(".",url).href;
  const baseTag='<base href="'+baseUrl+'">';
  if(/<head(\s[^>]*)?>/i.test(content)){
   if(/<base\b/i.test(content)){
    // Hollow Knight is fetched from GitHub raw to avoid stale CDN HTML;
    // keep its original game-asset base URL intact.
    if(title!=="Hollow Knight")content=content.replace(/<base\b[^>]*>/i,baseTag);
   }else content=content.replace(/<head(\s[^>]*)?>/i,match=>match+baseTag);
  }else{
   content='<!DOCTYPE html><html><head><meta charset="utf-8">'+baseTag+'<title>'+title.replace(/[<>&"]/g,'')+'</title></head><body>'+content+'</body></html>';
  }
  gameWindow.document.open();
  gameWindow.document.write(content);
  gameWindow.document.close();
  gameWindow.document.title=title;
 }catch(error){
  console.error("Galaxy game launch failed:",error);
  if(!gameWindow.closed){
   gameWindow.document.open();
   gameWindow.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Could not launch game</title><style>body{font:16px system-ui;background:#080711;color:#eee;padding:40px}code{color:#c7a7ff}</style></head><body><h2>Could not launch '+title.replace(/[<>&"]/g,'')+'</h2><p>'+String(error.message).replace(/[<>&"]/g,'')+'</p><p>Try refreshing Galaxy and launching again.</p></body></html>');
   gameWindow.document.close();
  }
 }
}
async function openEmbedded(url,title,returnPage){
 app.innerHTML='<main class="page-shell"><button class="back-btn" id="embeddedBack">← Back</button><h1 class="page-title">'+title+'</h1><iframe class="embed-frame" title="'+title+'" src="'+url+'" allow="fullscreen; autoplay; clipboard-read; clipboard-write" referrerpolicy="no-referrer"></iframe></main>';
 document.getElementById("embeddedBack").addEventListener("click",()=>loadPage(returnPage));
}
applyLowPowerMode();
document.getElementById("lowPowerToggle").addEventListener("click",()=>{
 lowPowerMode=!lowPowerMode;
 try{localStorage.setItem(LOW_POWER_KEY,String(lowPowerMode))}catch(e){}
 applyLowPowerMode();
});
document.querySelectorAll(".nav [data-page]").forEach(b=>b.addEventListener("click",()=>loadPage(b.dataset.page)));
document.querySelectorAll("[data-page]:not(.nav [data-page])").forEach(b=>b.addEventListener("click",e=>{e.preventDefault();loadPage(b.dataset.page)}));

window.addEventListener("hashchange",()=>{const p=location.hash.slice(1);if(p)loadPage(p)});
loadPage("home");
