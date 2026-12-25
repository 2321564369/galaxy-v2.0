(function(){
  "use strict";
  if(window.__galaxyUgsObserver)window.__galaxyUgsObserver.disconnect();
  if(window.__galaxyUgsInterval)clearInterval(window.__galaxyUgsInterval);
  if(window.__galaxyUgsPageObserver)window.__galaxyUgsPageObserver.disconnect();
  window.__galaxyUgsObserver=null;
  window.__galaxyUgsInterval=null;
  window.__galaxyUgsPageObserver=null;

  // ==========================================
  // 1. APPS LIST & LAUNCHER
  // ==========================================
  var APPS = [
    { 
      title: "G-Music", 
      url: "https://cdn.jsdelivr.net/gh/2321564369/galaxy-v2.0@main/apps/music.html" 
    },
    { 
      title: "G-Tube", 
      url: "https://cdn.jsdelivr.net/gh/2321564369/galaxy-v2.0@main/apps/tube.html" 
    }
  ];

  function renderApps() {
    var container = document.getElementById('apps-container');
    if (!container) return;
    
    APPS.forEach(function(app) {
      var btn = document.createElement('input');
      btn.type = 'button';
      btn.value = app.title;
      btn.onclick = function() { launchLocalApp(app.url); };
      container.appendChild(btn);
    });
  }

  async function launchLocalApp(url) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const content = await res.text();
      const t = content.trim();
      const isFull = /^<!DOCTYPE\s+html/i.test(t) || /^<html/i.test(t) || (t.includes("<head") && t.includes("<body"));
      
      const w = window.open("about:blank", "_blank");
      if (!w) { alert("Popup blocked! Allow popups for this site."); return; }
      
      const baseUrl = new URL(".", url).href;
      const withBase = isFull
        ? (/<head[^>]*>/i.test(content) && !/<base[ >]/i.test(content)
            ? content.replace(/<head[^>]*>/i, match => match + '<base href="' + baseUrl + '">')
            : content)
        : "<!DOCTYPE html><html><head><meta charset=\"UTF-8\"><base href=\"" + baseUrl + "\"><title>" + url.split('/').pop() + "</title><style>body{margin:0;background:#000;display:flex;justify-content:center;align-items:center;min-height:100vh;}*{box-sizing:border-box;}</style></head><body>" + content + "</body></html>";
      const html = withBase;
      
      w.document.open(); 
      w.document.write(html); 
      w.document.close();
    } catch (err) {
      console.error(err);
      alert("Failed to load app: " + err.message);
    }
  }

  // ==========================================
  // 2. FEATURED GAMES (Games Tab)
  // ==========================================
  var FEATURED_GAMES = [
    { 
      title: "Cookie Clicker", 
      url: "https://raw.githubusercontent.com/2321564369/galaxy-v2.0/refs/heads/main/local-multy/cookie-clicker/cookie3.html", 
      base: "https://cdn.jsdelivr.net/gh/2321564369/galaxy-v2.0@main/local-multy/cookie-clicker/" 
    },
    { 
      title: "Stone Grass Simulator", 
      id: "clgrassmowing" 
    },
    { 
      title: "8 Ball Classic", 
      id: "cl8ballclassic" 
    }
  ];

  var CL_PREFIX = /^cl(?![aeiou])/;

  var SMART = {
    enabled: true,
    minLength: 4,
    protectedWords: new Set(["minecraft","starcraft","warcraft","overwatch","fortnite","roblox","terraria","pokemon","zelda","mario","sonic","doom","halo","portal","skyrim","fallout","bioshock","bloodborne","cuphead","undertale","deltarune","metroid","earthbound"]),
    smallWords: new Set(["a","an","and","as","at","but","by","for","from","if","in","into","of","on","onto","or","the","to","vs","with"]),
    allowedSmallWords: new Set(["a","an","as","at","be","by","do","go","he","hi","if","in","is","it","me","my","no","of","on","or","so","to","up","us","we","vs"])
  };

  var BASE_WORDS = ("the be to of and a in that have it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us is are was were been has had did does doing gone went came got made took saw knew thought said told found gave used worked called tried asked needed felt became left put meant kept let began seemed helped talked turned started showed heard played ran moved lived believed held brought happened wrote sat stood lost paid met included continued set learned changed led understood watched followed stopped created spoke read allowed added spent grew opened walked won offered remembered loved considered appeared bought waited served died sent expected built stayed fell cut reached killed remained suggested raised passed sold required reported decided pulled returned explained hoped developed carried broke received agreed supported hit produced ate covered caught drew chose caused pointed listened realized placed closed involved increased reduced improved tested wore game games play player world war peace love life clock tower fall rise king queen lord ring soul souls fire ice water earth wind sky land sea ocean planet galaxy universe hero villain legend story quest dungeon dragon knight sword shield magic power force strike fight battle arena race speed turbo drift rally soccer football basketball golf tennis pool chess card board puzzle block cube ball run jump dash climb fly swim drive ride shoot gun blade claw fang beast monster ghost zombie alien robot ninja pirate cowboy samurai warrior wizard witch demon angel god devil dead death dark light star stars space craft mine minute minutes till until dawn dusk night morning evening dream dreams nightmare sleep wake alive survive survival escape prison jail island city town village castle fort base camp home house room door key lock secret hidden lost found begin end final last first old young big small little long short high low fast slow hot cold hard soft easy fear hope faith trust truth lie real fake science tech cyber neon retro pixel voxel indie mega ultra super hyper micro nano alpha beta omega prime zero one two three four five six seven eight nine ten hundred thousand million billion infinite infinity eternal forever never always again once twice double triple single multi online offline network server client cloud data code hack hacker virus glitch error bug patch update mod mods dlc edition remaster remake collection bundle pack volume chapter episode part act scene stage level zone area map mode mission objective goal target enemy boss minion mob npc ally friend foe team squad crew gang clan guild party group solo duo trio raid pvp pve deathmatch capture flag hill point score combo streak kill assist respawn loot drop item gear weapon armor axe bow arrow ammo bullet bullets shell bomb grenade rocket laser plasma beam ray blast explosion lightning thunder storm rain snow rock stone metal steel iron gold silver bronze copper crystal gem diamond ruby emerald sapphire pearl coin cash money treasure chest crate box bag inventory slot stack build destroy break place dig chop fish farm plant grow harvest cook eat drink rest heal cure poison disease curse bless spell mana energy health stamina strength agility intelligence wisdom charisma luck skill talent ability exp xp lore myth anti pro giga tera pico mini maxi macro meta elden nier automata ragnarok kombat shooting shooter minutes minute burger editor rooms room enemies cookie clicker stone grass simulator").split(/\s+/);

  var dict = new Set(BASE_WORDS);
  var spaceCache = new Map();
  var DICT_KEY = "galaxy-wordlist-v3";

  function loadBigDictionary(){
    try {
      var cached = localStorage.getItem(DICT_KEY);
      if (cached) {
        cached.split("\n").forEach(function(w){ w = w.trim().toLowerCase(); if (w) dict.add(w); });
        spaceCache.clear();
      }
    } catch(e){}
    if (typeof fetch !== "function") return;
    fetch("https://cdn.jsdelivr.net/gh/first20hours/google-10000-english@master/google-10000-english-no-swears.txt")
      .then(function(r){ if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); })
      .then(function(text){
        var words = text.split(/\r?\n/).map(function(w){ return w.trim().toLowerCase(); }).filter(Boolean);
        words.forEach(function(w){ dict.add(w); });
        try { localStorage.setItem(DICT_KEY, words.join("\n")); } catch(e){}
        spaceCache.clear();
        cleanGalaxyNames(document);
      }).catch(function(err){});
  }

  function isWord(w){
    if (/^\d+$/.test(w)) return true;
    if (w.length <= 2) return SMART.allowedSmallWords.has(w);
    if (dict.has(w)) return true;
    if (w.endsWith('ing') && dict.has(w.slice(0, -3))) return true;
    if (w.endsWith('ed') && dict.has(w.slice(0, -2))) return true;
    if (w.endsWith('er') && dict.has(w.slice(0, -2))) return true;
    if (w.endsWith('ies') && dict.has(w.slice(0, -3) + 'y')) return true;
    if (w.endsWith('es') && dict.has(w.slice(0, -2))) return true;
    if (w.endsWith('s') && dict.has(w.slice(0, -1))) return true;
    return false;
  }

  function segmentWord(word) {
    if (word.length < 3) return isWord(word) ? [word] : null;
    var n = word.length;
    var dp = new Array(n + 1).fill(null);
    dp[0] = { total: 0, parts: [] };
    var WORD_COST = 1e8;
    for (var i = 1; i <= n; i++) {
      for (var j = 0; j < i; j++) {
        if (!dp[j]) continue;
        var w = word.slice(j, i);
        if (!isWord(w)) continue;
        var total = dp[j].total + (w.length * w.length - WORD_COST);
        if (!dp[i] || total > dp[i].total) {
          dp[i] = { total: total, parts: dp[j].parts.concat([w]) };
        }
      }
    }
    return dp[n] ? dp[n].parts : null;
  }

  function smartSpaceWord(token) {
    if (!SMART.enabled) return token;
    if (typeof token !== "string" || !token) return token;
    if (spaceCache.has(token)) return spaceCache.get(token);
    // Fixed the corrupted regex replacements here
    let text = token.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/([A-Z])([A-Z][a-z])/g, '$1 $2').replace(/(\d)([a-zA-Z])/g, '$1 $2').replace(/([a-zA-Z])(\d)/g, '$1 $2');
    let rawChunks = text.split(/\s+/).filter(Boolean);
    let words = [];
    for (let chunk of rawChunks) {
        if (/^\d+$/.test(chunk) || /^\d+[dD]$/.test(chunk)) {
            words.push(chunk);
        } else {
            const lower = chunk.toLowerCase();
            if (lower.length >= 4 && !SMART.protectedWords.has(lower)) {
                const seg = segmentWord(lower);
                if (seg && seg.length > 1) words.push(...seg);
                else words.push(chunk);
            } else words.push(chunk);
        }
    }
    let merged = [];
    for (let i = 0; i < words.length; i++) {
        if (i + 2 < words.length && /^\d+$/.test(words[i]) && /^(v|vs|on)$/i.test(words[i+1]) && /^\d+$/.test(words[i+2])) {
            merged.push(words[i] + words[i+1].toLowerCase() + words[i+2]);
            i += 2;
        } else merged.push(words[i]);
    }
    const result = merged.map((w, idx) => {
        if (/^\d+$/.test(w)) return w;
        if (/^\d+[dD]$/.test(w)) return w.toUpperCase();
        const lower = w.toLowerCase();
        if (idx > 0 && SMART.smallWords.has(lower)) return lower;
        return lower.charAt(0).toUpperCase() + lower.slice(1);
    }).join(" ");
    spaceCache.set(token, result);
    return result;
  }

  function cleanName(value){
    if (typeof value !== "string" || !value) return value;
    var stripped = value.replace(CL_PREFIX, "").trim();
    if (!stripped) stripped = value;
    return smartSpaceWord(stripped);
  }

  function cleanGalaxyNames(root){
    (root || document).querySelectorAll('#sections-container input[type="button"], #sections-container button').forEach(function(el){
      if (el.tagName === "INPUT") {
        var v = cleanName(el.value);
        if (v !== el.value) el.value = v;
      } else {
        var t = cleanName(el.textContent);
        if (t !== el.textContent) el.textContent = t;
      }
    });
  }

  function loadGameFile(game) {
    let fileUrl = game.url;
    let baseUrl = game.base;
    if (!fileUrl && game.id) {
      const normalized = game.id.includes(".") ? game.id : game.id + ".html";
      // Fixed the corrupted template literal here
      fileUrl = `https://cdn.jsdelivr.net/gh/bubbls/ugs-singlefile/UGS-Files/${encodeURIComponent(normalized)}?t=${Date.now()}`;
    }
    if (!fileUrl) return;
    fetch(fileUrl).then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); }).then(text => {
        const newWin = window.open("about:blank", "_blank");
        if (newWin) {
          const content = text.trim();
          const isFull = /^<!DOCTYPE\s+html/i.test(content) || /^<html/i.test(content) || (content.includes("<head") && content.includes("<body"));
          let html = "";
          if (isFull) {
            html = content;
            if (baseUrl && !content.includes('<base ')) {
              if (/<head(\s[^>]*)?>/i.test(html)) html = html.replace(/<head(\s[^>]*)?>/i, m => m + `<base href="${baseUrl}">`);
              else html = `<base href="${baseUrl}">` + html;
            }
          } else {
            html = "<!DOCTYPE html><html><head><meta charset=\"UTF-8\">" + (baseUrl ? `<base href="${baseUrl}">` : "") + "<title>Galaxy Game</title><style>body{margin:0;background:#000;display:flex;justify-content:center;align-items:center;min-height:100vh;}*{box-sizing:border-box;}</style></head><body>" + content + "</body></html>";
          }
          newWin.document.open(); newWin.document.write(html); newWin.document.close();
        }
      }).catch(err => { alert("Failed to load game: " + err.message); });
  }

  function injectFeaturedGames() {
    const container = document.getElementById('sections-container');
    const sidebar = document.getElementById('sidebar');
    if (!container || !sidebar || document.getElementById('section-featured')) return;
    const section = document.createElement('div');
    section.className = 'letter-section';
    section.id = 'section-featured';
    const header = document.createElement('div');
    header.className = 'letter-header';
    header.textContent = '★ Featured';
    section.appendChild(header);
    const buttonsContainer = document.createElement('div');
    buttonsContainer.className = 'buttons-container';
    FEATURED_GAMES.forEach(game => {
      const btn = document.createElement('input');
      btn.type = 'button';
      btn.value = game.title ? game.title : cleanName(game.id);
      btn.onclick = () => loadGameFile(game);
      btn.style.width = '100%'; btn.style.height = '100%';
      buttonsContainer.appendChild(btn);
    });
    section.appendChild(buttonsContainer);
    container.insertBefore(section, container.firstChild);
    const sideBtn = document.createElement('button');
    sideBtn.className = 'sidebar-btn';
    sideBtn.textContent = '★';
    sideBtn.onclick = () => section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    sidebar.insertBefore(sideBtn, sidebar.firstChild);
  }

  var activeDirectoryContainer = null;

  function attachToGamesPage() {
    var container = document.getElementById("sections-container");
    if (!container) return;

    var search = document.getElementById("searchInput");
    var loadButton = document.getElementById("lolbutton");

    if (loadButton && loadButton.dataset.galaxyUgsLoadBound !== "true") {
      loadButton.dataset.galaxyUgsLoadBound = "true";
      loadButton.addEventListener("click", function(){
        if (typeof loadUgsDirectory === "function") loadUgsDirectory();
      });
    }

    if (search && search.dataset.galaxyUgsCleanBound !== "true") {
      search.dataset.galaxyUgsCleanBound = "true";
      search.addEventListener("input", function(){ cleanGalaxyNames(container); });
    }

    cleanGalaxyNames(container);
    renderApps();

    if (container === activeDirectoryContainer) {
      if (container.querySelector(".letter-section") && !document.getElementById("section-featured")) {
        injectFeaturedGames();
      }
      return;
    }

    if (window.__galaxyUgsObserver) window.__galaxyUgsObserver.disconnect();
    activeDirectoryContainer = container;

    var directoryObserver = new MutationObserver(function(){
      cleanGalaxyNames(container);
      if (container.querySelector(".letter-section") && !document.getElementById("section-featured")) {
        injectFeaturedGames();
      }
    });
    directoryObserver.observe(container, {
      childList: true,
      subtree: true,
      attributes: true,
      characterData: true,
      attributeFilter: ["value", "title", "aria-label"]
    });
    window.__galaxyUgsObserver = directoryObserver;

    if (container.querySelector(".letter-section") && !document.getElementById("section-featured")) {
      injectFeaturedGames();
    }
  }

  // This integration is loaded by the root file before the SPA creates
  // the Games page, so re-attach whenever the SPA inserts a new instance.
  if (window.MutationObserver && document.documentElement) {
    window.__galaxyUgsPageObserver = new MutationObserver(attachToGamesPage);
    window.__galaxyUgsPageObserver.observe(document.documentElement, { childList: true, subtree: true });
  }
  attachToGamesPage();

  window.__galaxyUgsInterval = setInterval(function(){
    var container = document.getElementById("sections-container");
    cleanGalaxyNames(container || document);
    if (container && container.querySelector(".letter-section") && !document.getElementById("section-featured")) {
      injectFeaturedGames();
    }
  }, 500);

  loadBigDictionary();
  window.__galaxyUgsIntegrationLoaded = true;
})();
