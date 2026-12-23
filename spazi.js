/* Scaffale: Club (club, eventi, tema, prestiti) */
(function(){
  var S=[
   {id:'book',name:'Libri',cats:['libri'],themes:['Un libro che ti ha tenuto sveglio','Il finale che non ti aspettavi','Un libro da regalare a chiunque','Un classico che ti ha sorpreso','La frase che hai sottolineato','Un libro iniziato e mai finito','Il personaggio che vorresti conoscere','Una copertina che ti ha convinto','Un libro letto in un giorno','Il libro che rileggeresti oggi','Un esordio da scoprire','Un libro che parla di casa','La tua prossima lettura']},
   {id:'cinema',name:'Film',cats:['film','serie'],themes:['Il film che rivedi sempre','Una serie finita troppo presto','La scena che non dimentichi','Un film sotto le due ore che vale tanto','Il cattivo più riuscito','Un film visto per caso','La colonna sonora che resta','Un film per una sera di pioggia','L\u2019episodio perfetto','Un regista da recuperare','Il film che ti ha fatto cambiare idea','Una commedia che funziona ancora','Cosa guardi stasera']},
   {id:'music',name:'Musica',cats:null,themes:['Il disco che ascolti dall\u2019inizio alla fine','La traccia uno migliore','Un album da viaggio in macchina','La copertina più bella che hai','Il disco della tua adolescenza','Un album da ascoltare di notte','La canzone nascosta','Un disco che hai capito dopo','Un live che vale più dello studio','Il vinile da mettere con gli amici','Un artista scoperto quest\u2019anno','Un album triste che fa bene','Il prossimo disco che vuoi']},
   {id:'manga',name:'Manga',cats:['manga'],themes:['La serie da cui iniziare','Il volume che ti ha spezzato','Il disegno più bello','Un manga breve ma perfetto','Il rivale migliore','Una serie che aspetti di continuare','La splash page che ricordi','Un manga senza combattimenti','Il mentore preferito','Un finale che difendi','Una serie sottovalutata','L\u2019anime o il manga?','Il prossimo volume da comprare']}];
  var CSS='#spazi{flex:1;min-height:0;color:var(--ink,#eee)}'
   +'#spazi .sphd{display:flex;align-items:center;gap:10px}#spazi h3{margin:0;flex:1;min-width:0;font:700 34px/1.1 "Instrument Serif",Georgia,serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
   +'#spazi .tabs{display:flex;gap:6px;margin:10px 0 4px}#spazi .tabs .pill{flex:1;min-width:0;padding:0 4px;font-size:14px}#spazi .tabs button[aria-pressed=true]{background:var(--ink,#eee);color:var(--bg,#111);border-color:var(--ink,#eee)}'
   +'#spazi .in-c{background:var(--card,#211b14);border:1px solid var(--soft,#444);border-radius:18px;padding:14px;overflow-wrap:anywhere}#spazi .in-hero{background:linear-gradient(150deg,color-mix(in srgb,var(--accent,#c9a45c) 22%,var(--card,#211b14)),var(--card,#211b14) 75%)}'
   +'#spazi .in-k{display:block;font-size:11px;letter-spacing:.14em;text-transform:uppercase;font-weight:700;color:var(--mute,#999)}#spazi .in-t{display:block;font:700 26px/1.12 "Instrument Serif",Georgia,serif;margin:6px 0}'
   +'#spazi .in-s{font-size:13px;color:var(--mute,#999)}#spazi .in-n{font-weight:600;font-size:15px}'
   +'#spazi .in-ln{display:flex;gap:12px;align-items:center}#spazi .in-ln>.in-g{flex:1;min-width:0}#spazi .in-sp{justify-content:space-between;margin-top:12px}'
   +'#spazi .in-cv{width:44px;height:64px;border-radius:7px;flex:none;object-fit:cover;display:grid;place-items:center;font:700 22px "Instrument Serif",Georgia,serif;background:var(--soft,#444)}'
   +'#spazi .in-avs{display:flex;padding-right:8px}#spazi .in-av{width:30px;height:30px;border-radius:50%;margin-right:-8px;display:grid;place-items:center;font-size:12px;font-weight:700;background:color-mix(in srgb,var(--accent,#c9a45c) 35%,var(--card,#211b14));border:2px solid var(--card,#211b14)}'
   +'#spazi .in-date{width:52px;flex:none;text-align:center}#spazi .in-date b{display:block;font:700 32px/1 "Instrument Serif",Georgia,serif}'
   +'#spazi .in-wide{display:block;width:100%}'
   +'#spazi textarea,#spazi select,#spazi input{width:100%;box-sizing:border-box;font:inherit;font-size:16px;color:inherit;background:transparent;border:1.5px solid var(--soft,#444);border-radius:12px;padding:10px;margin-bottom:8px}#spazi select option{color:#111}'
   +'#spazi label.sp1{display:flex;flex-direction:row;writing-mode:horizontal-tb;gap:8px;align-items:center;margin-bottom:10px;font-size:14px}#spazi label.sp1 input{width:20px;height:20px;margin:0;flex:none}#spazi label.sp1 span{white-space:normal;min-width:0;flex:1;position:static;transform:none;writing-mode:horizontal-tb;font-family:inherit}'
   +'#spazi .post{border-top:1px solid var(--soft,#444);padding:12px 0;overflow-wrap:anywhere;animation:spin2 .35s ease-out both}@keyframes spin2{from{opacity:0;transform:translateY(8px)}}#spazi .post .who{display:flex;justify-content:space-between;align-items:center;gap:8px;font-weight:600}#spazi .post .ref{color:var(--mute,#999);font-size:14px}#spazi .post p{margin:6px 0 0;white-space:pre-wrap}'
   +'#spazi .row{display:flex;gap:8px;align-items:flex-start;margin-top:10px}#spazi .row input{flex:1;min-width:0}#spazi .bar{margin-top:8px;font-size:13px}#spazi .bar i{display:block;height:6px;border-radius:9px;background:var(--soft,#444);overflow:hidden;margin-top:3px}#spazi .bar em{display:block;height:100%;background:var(--accent,#c9a45c)}'
   +'#spazi article>small{display:block;color:var(--mute,#999)}#spazi article>b{display:block;font:700 24px/1.15 "Instrument Serif",Georgia,serif}'
   +'#spazi .in-me{flex:none;min-height:34px;padding:0 14px;border-radius:999px;border:1px solid var(--soft,#444);background:transparent;color:var(--mute,#999);font:inherit;font-size:13px}'
   +'#spazi .in-seg{display:flex;gap:4px;padding:4px;margin:2px 0 6px;border-radius:999px;background:var(--card,#211b14);border:1px solid var(--soft,#444)}#spazi .in-sg{flex:1;min-width:0;min-height:40px;border:0;border-radius:999px;background:transparent;color:var(--mute,#999);font:600 14px/1 inherit;font-family:inherit;cursor:pointer}#spazi .in-sg[aria-pressed=true]{background:var(--ink,#eee);color:var(--bg,#111)}'
   +'#spazi .in-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));gap:12px}'
   +'#spazi .in-det{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:12px;align-items:start}#spazi .in-det .in-cv{width:76px;height:110px;border-radius:10px}'
   +'#spazi .in-dc{flex-wrap:wrap}#spazi .in-dc>*{flex:1 1 150px;text-align:center;text-decoration:none;display:flex;align-items:center;justify-content:center}#spazi .row>.pill{flex:none}#spazi .in-dc>.pill{flex:1 1 150px}'
   +'.a-app[data-v=spazi] #spazi{align-self:stretch;width:100%}#spazi .w{width:100%}#spazi .sphd,#spazi .sptop,#spazi .spbody,#spazi .w>.pgn{width:100%}#spazi .in-hero{position:relative;overflow:hidden;min-height:170px;display:flex;flex-direction:column;justify-content:flex-end;border-radius:20px}'
   +'@media(min-width:900px){#spazi .in-det{grid-template-columns:minmax(0,1fr) minmax(0,1.2fr)}#spazi .in-seg{align-self:flex-start;min-width:460px}#spazi .sptop{display:flex;justify-content:center}}@media(max-width:899px){#spazi .sptop .in-seg{width:100%}}'
   +'#spazi .w{max-width:1120px;margin:0 auto}'
   +'#spazi .in-stage{display:grid;gap:14px}@media(min-width:900px){#spazi .in-stage.in-2{grid-template-columns:1fr 1fr}}'
   +'#spazi .in-club{position:relative;isolation:isolate;overflow:hidden;display:flex;gap:clamp(14px,2.4vw,28px);align-items:center;padding:clamp(14px,2.4vw,26px);min-width:0;border-radius:26px;border:1px solid var(--soft,#444);background:linear-gradient(135deg,color-mix(in srgb,var(--accent,#c9a45c) 34%,var(--card,#211b14)),var(--card,#211b14) 80%);box-shadow:0 18px 40px -22px rgba(0,0,0,.55)}'
   +'#spazi .in-bg{position:absolute;inset:-40px;z-index:-2;background-size:cover;background-position:center;filter:blur(34px) saturate(1.4)}#spazi .in-bg~*{position:relative}#spazi .in-club:has(.in-bg)::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,color-mix(in srgb,var(--card,#211b14) 62%,transparent),color-mix(in srgb,var(--card,#211b14) 88%,transparent))}'
   +'#spazi .in-club>.in-cv{width:clamp(92px,26vw,170px);height:auto;aspect-ratio:2/3;border-radius:12px;box-shadow:0 18px 30px -12px rgba(0,0,0,.6);cursor:pointer;align-self:center}#spazi .in-stage.in-2 .in-club>.in-cv{width:clamp(92px,12vw,140px)}'
   +'#spazi .in-club>.in-g{display:flex;flex-direction:column;gap:7px;flex:1;min-width:0}#spazi .in-ct{font:700 clamp(28px,4.4vw,46px)/1.02 "Instrument Serif",Georgia,serif;overflow-wrap:anywhere}'
   +'#spazi .in-ppl{display:flex;flex-direction:column;gap:6px;max-width:460px}#spazi .in-who{display:flex;align-items:center;gap:8px;font-size:13px}#spazi .in-who span{width:72px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#spazi .in-who i{flex:1;height:8px;border-radius:9px;background:color-mix(in srgb,var(--ink,#eee) 14%,transparent);overflow:hidden}#spazi .in-who em{display:block;height:100%;border-radius:9px;background:var(--accent,#c9a45c)}#spazi .in-who b{width:38px;text-align:right}'
   +'#spazi .in-bt{display:flex;flex-wrap:wrap;gap:8px;margin-top:4px}'
   +'#spazi .in-empty{text-align:center;padding:34px 14px}'
   +'#spazi .in-cols{display:grid;gap:14px;margin-top:14px;align-items:start}@media(min-width:900px){#spazi .in-cols{grid-template-columns:1fr 1fr}}'
   +'#spazi .in-box{min-width:0;display:flex;flex-direction:column;gap:8px}#spazi .in-sec{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:44px}'
   +'#spazi .in-shelf{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}#spazi .in-pp{display:flex;flex-direction:column;gap:3px;min-width:0;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}#spazi .in-pp .in-cv{width:100%;height:auto;aspect-ratio:2/3;border-radius:10px}#spazi .in-pt{font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
   +'@media(min-width:900px){#spazi .sptop .tabs{width:460px}#spazi .in-shelf{grid-template-columns:repeat(4,minmax(0,92px))}#spazi .in-club{padding:18px 22px}#spazi .in-stage .in-club>.in-cv{width:124px}#spazi .in-club>.in-g{gap:5px}#spazi .in-ct{font-size:34px}#spazi .in-cols{margin-top:8px}#spazi .in-box .in-c{padding:8px 12px}#spazi .in-box .in-cv{width:34px;height:48px;font-size:9px}#spazi .in-box .in-pp .in-cv{width:100%;height:auto;font-size:14px}#spazi .in-foot{margin-top:8px}}'
   +'#spazi .in-recs:not(:empty){margin-top:14px}#spazi .in-recs .in-bt{align-items:center;margin-top:6px}'
   +'#spazi .in-foot{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:14px}'
   +'.in-ph{display:grid;place-items:center;overflow:hidden;padding:6px;box-sizing:border-box;text-align:center;background:linear-gradient(160deg,color-mix(in srgb,var(--accent,#c9a45c) 80%,#000),color-mix(in srgb,var(--accent,#c9a45c) 40%,#000))!important;color:#fff;font:700 clamp(13px,2vw,22px)/1.1 "Instrument Serif",Georgia,serif}.in-ph>span{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}'
   +'.in-mini{width:34px!important;height:50px!important;flex:none;border-radius:6px!important;object-fit:cover;padding:2px!important;font-size:8px!important}#spazi .post .who .in-g{flex:1;min-width:0}'
   +'.in-sug{position:fixed;z-index:90;overflow-y:auto;overscroll-behavior:contain;background:var(--card,#211b14);color:var(--ink,#eee);border:1.5px solid var(--soft,#444);border-radius:14px;box-shadow:0 18px 40px -12px rgba(0,0,0,.55);padding:4px}'
   +'.in-opt{display:flex;gap:10px;align-items:center;width:100%;padding:6px;border:0;border-radius:10px;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}.in-opt:hover,.in-opt[aria-selected=true]{background:color-mix(in srgb,var(--ink,#eee) 10%,transparent)}.in-opt .in-g{display:flex;flex-direction:column;min-width:0}.in-opt .in-g>*{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.in-opt .in-g>span{font-size:12px;color:var(--mute,#999)}.in-wait{margin:8px;font-size:13px;color:var(--mute,#999)}'
   +'#spazi .msg{color:var(--mute,#999);font-size:14px}#spazi .lnk{background:none;border:0;color:var(--mute,#999);font:inherit;font-size:13px;min-height:36px;text-decoration:underline}';
  var TABS=[['club','Club'],['eventi','Eventi'],['tema','Tema'],['prestiti','Prestiti']];
  var C,box,host,css,tab='club',sub=null,nick=null,token=0;
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function btn(x,fn,c){var b=el('button',c||'pill',x);b.type='button';b.onclick=fn;return b}
  function monday(){var d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d}
  function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  function weekNo(d){return Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,0,5))/6048e5)}
  function mod(n,m){return((n%m)+m)%m}
  /* un tema solo a settimana: gli ambiti si alternano */
  function weekly(){var mon=monday(),n=weekNo(mon),s=S[mod(n,S.length)];return{s:s,week:iso(mon),text:s.themes[mod(n,s.themes.length)]}}
  function space(id){return S.filter(function(x){return x.id===id})[0]||S[0]}
  function when(v){return new Date(v).toLocaleString('it-IT',{weekday:'short',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})}
  function ago(v){var a=new Date(v),b=new Date();a.setHours(0,0,0,0);b.setHours(0,0,0,0);var n=Math.round((b-a)/864e5);return n<=0?'oggi':n===1?'ieri':n+' giorni fa'}
  function need(r){if(r.error)throw r.error;return r.data||[]}
  function roErr(r,t){return r.error.code==='42501'?'Il tuo account è in sola lettura.':t}
  function card1(cls){return el('div','in-c'+(cls?' '+cls:''))}
  function avatars(list){var a=el('div','in-avs');list.slice(0,5).forEach(function(n){var x=el('span','in-av',String(n||'?').charAt(0).toUpperCase());x.title=n;a.appendChild(x)});if(list.length>5)a.appendChild(el('span','in-av','+'+(list.length-5)));return a}
  function go(t,s){tab=t;sub=s||null;draw()}
  /* un livello indietro (tasto Esc): false se non c'è dove tornare */
  function back(){
    if(!alive()||!nick)return false;noSug();
    if(sub){go(tab);return true}
    if(tab!=='club'){go('club');return true}
    return false;
  }
  function alive(){return !!box&&box.isConnected}
  function shell(title,back){
    if(!css){css=el('style');css.textContent=CSS;document.head.appendChild(css)}
    if(!alive()){box=el('div');box.id='spazi';host.textContent='';host.appendChild(box)}
    box.textContent='';noSug();
    var w=el('div','w');box.appendChild(w);
    var hd=el('div','sphd');
    if(back){var bk=btn('\u2190',back,'pill ic');bk.setAttribute('aria-label','Indietro');hd.appendChild(bk)}
    hd.appendChild(el('h3','',title));
    if(!back&&nick)hd.appendChild(btn(nick,askNick,'in-me'));
    w.appendChild(hd);
    box.top=el('div','sptop');w.appendChild(box.top);
    if(!back&&nick){var nv=el('nav','in-seg');TABS.forEach(function(x){var b=btn(x[1],function(){go(x[0])},'in-sg');b.setAttribute('aria-pressed',String(tab===x[0]));nv.appendChild(b)});box.top.appendChild(nv)}
    var hold=el('div','spbody'),body=el('div');hold.appendChild(body);w.appendChild(hold);if(window.Pager)window.Pager(body);return body;
  }
  /* collegamento a Discord: se non è configurato non succede niente */
  async function dc(action,extra){
    try{var r=await C.SB.functions.invoke('discord',{body:Object.assign({action:action},extra||{})});
      if(r.error){var m=null;try{m=(await r.error.context.json()).error}catch(e){}return{error:m||'Discord non risponde'}}
      return r.data||{on:false}}catch(e){return{error:'Discord non risponde'}}
  }
  function askNick(){
    var w=shell('Il tuo nickname',nick?function(){go(tab)}:null);w.appendChild(el('p','','Scegli il nome che vedranno gli altri. La tua email resta nascosta.'));
    var i=el('input');i.type='text';i.maxLength=24;i.value=nick||'';i.placeholder='Nickname';w.appendChild(i);
    var m=el('p','msg');
    w.appendChild(btn('Salva',async function(){
      var v=i.value.trim();if(v.length<2){m.textContent='Servono almeno 2 caratteri.';return}
      var r=await C.SB.from('profiles').upsert({user_id:C.UID,nick:v});
      if(r.error){m.textContent=r.error.code==='23505'?'Nome già preso, scegline un altro.':'Non salvato, riprova.';return}
      nick=v;draw();
    },'pill p in-wide'));
    w.appendChild(m);
  }
  function draw(){
    var my=++token,live=function(){return my===token&&alive()},w;
    function fail(){if(live())w.appendChild(el('p','msg','Non riesco a caricare. Riprova.'))}
    if(sub){
      var v=({anno:[yearView,'Il nostro anno'],club:[clubView,'Club'],proposte:[proposals,'Prossimo titolo'],evento:[eventForm,'Nuovo evento'],discord:[discordView,'Discord'],novita:[newsView,'Dagli amici']})[sub.v];
      w=shell(v[1],function(){go(tab)});v[0](w,live,my).catch(fail);return;
    }
    var p={club:clubs,eventi:events,tema:themeView,prestiti:loans}[tab];
    w=shell('Club');p(w,live,my).catch(fail);
  }

  /* ---------- titoli suggeriti: prima i tuoi, poi quelli online ---------- */
  var SCATS={book:['libri'],cinema:['film','serie'],music:['cd','vinili'],manga:['manga']};
  var ALL=['book','cinema','music','manga'];
  function norm(v){return String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()}
  function web(u){return /^https:\/\//.test(u||'')?u:null}
  function noSug(){[].forEach.call(document.querySelectorAll('.in-sug'),function(e){e.remove()})}
  function suggest(i,spaces,onPick){
    var pop=null,t=0,seq=0,sel=-1;
    i.autocomplete='off';i.setAttribute('aria-autocomplete','list');
    function close(){seq++;clearTimeout(t);if(pop){pop.remove();pop=null}}
    function place(){
      if(!pop)return;var r=i.getBoundingClientRect(),vv=window.visualViewport,H=vv?vv.height+vv.offsetTop:innerHeight,below=H-r.bottom-10,up=below<180&&r.top>below;
      pop.style.left=r.left+'px';pop.style.width=r.width+'px';pop.style.maxHeight=Math.max(120,Math.min(330,up?r.top-10:below))+'px';
      pop.style.top=up?'auto':(r.bottom+4)+'px';pop.style.bottom=up?(innerHeight-r.top+4)+'px':'auto';
    }
    function local(k){
      var cats=[];spaces().forEach(function(s){cats=cats.concat(SCATS[s])});
      return C.items().filter(function(x){return cats.indexOf(x.cat)>=0&&norm(x.title+' '+(x.credit||'')).indexOf(k)>=0})
        .sort(function(a,b){return (norm(b.title).indexOf(k)===0)-(norm(a.title).indexOf(k)===0)||String(a.title).localeCompare(b.title,'it')})
        .slice(0,6).map(function(x){return{title:x.title,credit:x.credit,year:x.year,cover:web(x.cover),mine:true,cat:x.cat}});
    }
    function paint(list,busy){
      if(document.activeElement!==i&&!(pop&&pop.contains(document.activeElement))){close();return}
      if(!pop){noSug();pop=el('div','in-sug');pop.setAttribute('role','listbox');document.body.appendChild(pop)}
      pop.textContent='';sel=-1;
      list.forEach(function(r){
        var b=btn('',function(){i.value=String(r.title).slice(0,i.maxLength>0?i.maxLength:200);close();if(onPick)onPick(r)},'in-opt');b.setAttribute('role','option');
        b.onmousedown=function(e){e.preventDefault()};
        b.appendChild(cover(r.title,r.cover,'in-mini'));
        var g=el('span','in-g');g.appendChild(el('b','',r.title));g.appendChild(el('span','',[r.credit,r.year,r.mine?'ce l\u2019hai':null].filter(Boolean).join(' \u00b7 ')));b.appendChild(g);pop.appendChild(b)});
      if(busy)pop.appendChild(el('p','in-wait','Cerco online\u2026'));else if(!list.length)pop.appendChild(el('p','in-wait','Nessun titolo trovato: puoi scriverlo a mano.'));
      place();
    }
    function run(){
      var v=i.value.trim(),k=norm(v),my=++seq;clearTimeout(t);
      if(!k){var l=local('');if(l.length)paint(l,false);else if(pop){pop.remove();pop=null}return}
      var mine=local(k),go=v.length>=2&&!!C.search;paint(mine,go);
      if(go)t=setTimeout(async function(){
        var cats=[];spaces().forEach(function(s){cats=cats.concat(s==='music'?['cd']:SCATS[s])});
        var res=await Promise.allSettled(cats.map(function(c){return C.search(c,v).then(function(l){return l.slice(0,cats.length>2?3:6).map(function(r){r.cat=c;return r})})}));
        if(my!==seq||!i.isConnected)return;
        var seen={};mine.forEach(function(r){seen[norm(r.title)]=1});var all=mine.slice(),cols=res.map(function(r){return r.value||[]});
        for(var n=0;n<6;n++)cols.forEach(function(c){var r=c[n];if(r&&!seen[norm(r.title)]){seen[norm(r.title)]=1;r.cover=web(r.cover);all.push(r)}});
        paint(all.slice(0,12),false);
      },400);
    }
    i.addEventListener('input',function(){if(onPick)onPick(null);run()});
    i.addEventListener('focus',run);
    i.addEventListener('blur',function(){setTimeout(function(){if(!pop||!pop.contains(document.activeElement))close()},150)});
    i.addEventListener('keydown',function(e){
      if(!pop||!pop.isConnected)return;var o=pop.querySelectorAll('.in-opt');
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!o.length)return;sel=(sel+(e.key==='ArrowDown'?1:-1)+o.length)%o.length;[].forEach.call(o,function(b,n){b.setAttribute('aria-selected',String(n===sel))});o[sel].scrollIntoView({block:'nearest'})}
      else if(e.key==='Enter'&&sel>=0&&o[sel]){e.preventDefault();o[sel].click()}
    });
  }
  /* copertina: quella salvata, la tua, oppure un segnaposto col titolo */
  function mineCover(title){var k=norm(title),it=C.items().filter(function(i){return norm(i.title)===k&&i.cover})[0];return it?it.cover:null}
  function cover(title,url,cls){
    var src=web(url)||mineCover(title);
    function blank(){var s=el('span','in-cv in-ph '+(cls||''));s.appendChild(el('span','',String(title||'?')));return s}
    if(!src)return blank();
    var im=el('img','in-cv '+(cls||''));im.src=src;im.alt='';im.onerror=function(){im.replaceWith(blank())};return im;
  }
  /* ---------- bacheca ---------- */
  function thumb(title,url){return cover(title,url)}
  function feedCards(data){
    var out=[];(data||[]).forEach(function(x){
      var who=x.nick||'Qualcuno',T={tema:[who+' ha risposto al tema',space(x.what).name],commento:[who+' ha commentato «'+x.what+'»','Nel club'],proposta:[who+' propone «'+x.what+'»','Prossimo titolo'],club:['Nuovo club: «'+x.what+'»','Club'],evento:[who+' organizza «'+x.what+'»','Evento'],titolo:[who+' ha aggiunto «'+x.what+'»','Nuovo titolo']}[x.kind];
      if(!T)return;
      var a=card1('in-ln'),g=el('div','in-g');a.appendChild(x.kind==='tema'?el('span','in-cv','\u201c'):x.kind==='evento'?el('span','in-cv','\u2605'):thumb(x.what));
      g.appendChild(el('div','in-n',T[0]));g.appendChild(el('div','in-s',T[1]+' \u00b7 '+ago(x.at)));a.appendChild(g);out.push(a)});
    return out;
  }
  async function newsView(w,live){
    var r=await C.SB.rpc('home_feed');if(!live())return;
    feedCards(need(r)).forEach(function(a){w.appendChild(a)});
  }
  async function discordView(w,live){
    var wait=el('p','msg','Controllo\u2026');w.appendChild(wait);
    var s=await dc('status');if(!live())return;wait.remove();
    var c=card1(),m=el('p','msg');w.appendChild(c);
    if(s.error){c.appendChild(el('div','in-n',s.error));return}
    if(!s.on){c.appendChild(el('div','in-n','Non ancora attivo'));c.appendChild(el('p','in-s','Manca il bot: l\u2019amministratore deve aggiungere il token e l\u2019ID del server.'));return}
    if(s.ready){c.appendChild(el('div','in-n','Collegato \u2713'));c.appendChild(el('p','in-s','Club, avanzamenti, commenti ed eventi arrivano sul server. I prestiti restano solo qui.'));return}
    c.appendChild(el('div','in-n','Bot collegato, server da preparare'));
    if(!C.owner){c.appendChild(el('p','in-s','Ci pensa l\u2019amministratore.'));return}
    var go1=btn('Crea i canali',async function(){go1.disabled=true;m.textContent='Creo i canali\u2026';var r=await dc('setup');if(r.error){go1.disabled=false;m.textContent=r.error;return}draw()},'pill p in-wide');
    c.appendChild(go1);c.appendChild(m);
  }
  async function themeView(w,live){
    var t=weekly(),s=t.s,h=card1('in-hero');
    h.appendChild(el('span','in-k','Tema della settimana \u00b7 '+s.name));h.appendChild(el('span','in-t',t.text));h.appendChild(el('span','in-s','Scade domenica'));w.appendChild(h);if(C.atmo)C.atmo(h);
    var ta=el('textarea');ta.rows=3;ta.maxLength=800;ta.placeholder='La tua risposta';w.appendChild(ta);
    var sel=input('text','Allega un titolo (facoltativo)');sel.maxLength=200;w.appendChild(sel);suggest(sel,function(){return[s.id]});
    var l=el('label','sp1'),ck=el('input');ck.type='checkbox';l.appendChild(ck);l.appendChild(el('span','','Contiene spoiler'));w.appendChild(l);
    var m=el('p','msg'),send=btn('Pubblica',async function(){
      var v=ta.value.trim();if(!v){m.textContent='Scrivi qualcosa prima di pubblicare.';return}
      send.disabled=true;
      var r=await C.SB.from('theme_posts').insert({space:s.id,week:t.week,body:v,ref:sel.value.trim()||null,spoiler:ck.checked}).select('id');
      if(r.error){send.disabled=false;m.textContent=roErr(r,'Non pubblicato, riprova.');return}
      if(r.data&&r.data[0])dc('theme_send',{post_id:r.data[0].id});
      if(live())draw();
    },'pill p in-wide');
    w.appendChild(send);w.appendChild(m);
    var list=el('div');list.appendChild(el('p','msg','Carico\u2026'));w.appendChild(list);
    var r=await C.SB.from('theme_posts').select('id,user_id,body,ref,spoiler,created_at,profiles(nick)').eq('space',s.id).eq('week',t.week).order('created_at',{ascending:false}).limit(100);
    if(!live())return;list.textContent='';
    if(r.error){list.appendChild(el('p','msg','Non riesco a caricare le risposte.'));return}
    if(!r.data.length)list.appendChild(el('p','msg','Ancora nessuna risposta: inizia tu.'));
    r.data.forEach(function(p){
      var a=el('article','post'),h=el('div','who');h.appendChild(el('span','',(p.profiles&&p.profiles.nick)||'?'));
      if(p.user_id===C.UID||C.owner)h.appendChild(twice('Elimina',async function(d){var q=await C.SB.from('theme_posts').delete().eq('id',p.id);if(q.error){d.textContent='Errore';return}a.remove()}));
      a.appendChild(h);
      if(p.ref)a.appendChild(el('div','ref',p.ref));
      if(p.spoiler){var sb=btn('Spoiler: tocca per leggere',function(){sb.replaceWith(el('p','',p.body))},'lnk');a.appendChild(sb)}
      else a.appendChild(el('p','',p.body));
      list.appendChild(a);
    });
  }
  async function yearView(w,live){
    var y=new Date().getFullYear(),d=need(await C.SB.rpc('group_recap',{y:y}));if(!live())return;
    var line=function(r){return r.answers+' risposte \u00b7 '+r.comments+' commenti'+(r.added!=null?' \u00b7 '+r.added+' titoli aggiunti':'')};
    if(!d.length)w.appendChild(el('p','msg','Ancora niente da raccontare.'));
    d.forEach(function(r){var p=card1('in-ln'),g=el('div','in-g');p.appendChild(avatars([r.nick]));g.appendChild(el('div','in-n',r.nick));g.appendChild(el('div','in-s',line(r)));p.appendChild(g);w.appendChild(p)});
    w.appendChild(btn('Salva come immagine',function(){
      var c=el('canvas'),n=Math.min(d.length,12);c.width=1080;c.height=300+n*130;var g=c.getContext('2d');
      g.fillStyle='#16130f';g.fillRect(0,0,c.width,c.height);g.fillStyle='#f2ebdd';g.font='bold 76px Georgia,serif';g.fillText('Il nostro '+y,70,150);
      d.slice(0,n).forEach(function(r,i){var yy=270+i*130;g.fillStyle='#f2ebdd';g.font='bold 44px sans-serif';g.fillText(r.nick,70,yy);g.fillStyle='#b5a993';g.font='32px sans-serif';g.fillText(line(r),70,yy+48)});
      c.toBlob(function(b){var a=el('a');a.href=URL.createObjectURL(b);a.download='scaffale-'+y+'.png';document.body.appendChild(a);a.click();a.remove()});
    },'pill p in-wide'));
  }

  var UNITS={book:'pagina',cinema:'episodio',music:'traccia',manga:'volume'};
  function input(type,ph,val){var i=el('input');i.type=type;if(ph){i.placeholder=ph;i.setAttribute('aria-label',ph)}if(val!=null)i.value=val;return i}
  function twice(label,fn){var sure=false,b=btn(label,function(){if(!sure){sure=true;b.textContent='Confermi?';return}fn(b)},'lnk');return b}
  function day(v){return new Date(v+'T12:00:00').toLocaleDateString('it-IT',{day:'numeric',month:'long'})}
  function who(p){return (p.profiles&&p.profiles.nick)||'?'}
  /* ---------- club ---------- */
  function kind(c){return space(c.space).name}
  async function clubs(w,live){
    var wait=el('p','msg','Carico\u2026');w.appendChild(wait);
    var all=need(await C.SB.from('clubs').select('*').order('created_at',{ascending:false}));if(!live())return;
    var open=all.filter(function(c){return !c.closed}),done=all.filter(function(c){return c.closed});
    var q=await Promise.all(open.map(function(c){return C.SB.from('club_progress').select('user_id,done,profiles(nick)').eq('club_id',c.id)}).concat([
      C.SB.from('club_options').select('*').order('created_at',{ascending:false}).limit(40),
      C.SB.from('club_votes').select('user_id,space,option_id')]));
    if(!live())return;wait.remove();
    var opts=(q[open.length].data)||[],votes=(q[open.length+1].data)||[];
    var stage=el('div','in-stage'+(open.length>1?' in-2':''));
    open.forEach(function(c,i){stage.appendChild(hero(c,q[i].data||[]))});
    if(!open.length){var e=el('section','in-c in-empty');e.appendChild(el('span','in-t','Nessun club aperto'));e.appendChild(el('span','in-s','Proponi un titolo, gli altri votano e si parte.'));stage.appendChild(e)}
    w.appendChild(stage);
    var recs=el('section','in-box in-recs');w.appendChild(recs);received(recs,live);
    var cols=el('div','in-cols');w.appendChild(cols);
    /* prossimi titoli */
    var nx=el('section','in-box'),hd=el('div','in-sec');hd.appendChild(el('span','in-k','Prossimi titoli'));
    hd.appendChild(btn(C.owner?'+ Nuovo club':'+ Proponi',function(){go('club',{v:'proposte'})},'pill p'));nx.appendChild(hd);
    function count(o){return votes.filter(function(v){return v.option_id===o.id}).length}
    var top=opts.slice().sort(function(a,b){return count(b)-count(a)}).slice(0,4);
    if(top.length){var sh=el('div','in-shelf');top.forEach(function(o){
      var b=btn('',function(){prop=o.space;go('club',{v:'proposte'})},'in-pp');b.appendChild(cover(o.title,o.cover));b.appendChild(el('span','in-pt',o.title));var n=count(o);b.appendChild(el('span','in-s',n===1?'1 voto':n+' voti'));sh.appendChild(b)});nx.appendChild(sh)}
    else nx.appendChild(el('p','msg','Ancora nessuna proposta in votazione.'));
    cols.appendChild(nx);
    var more=el('section','in-box');cols.appendChild(more);
    var mh=el('div','in-sec');mh.appendChild(el('span','in-k','Dagli amici'));more.appendChild(mh);
    var ft=el('div','in-foot');
    ft.appendChild(btn('Discord',function(){go('club',{v:'discord'})},'pill'));
    ft.appendChild(btn('Il nostro '+new Date().getFullYear(),function(){go('club',{v:'anno'})},'pill'));
    done.forEach(function(c){ft.appendChild(btn('\u2713 '+c.title,function(){go('club',{v:'club',c:c})},'pill'))});
    w.appendChild(ft);
    var r=await C.SB.rpc('home_feed');if(!live())return;
    var cards=r.error?[]:feedCards(r.data);
    if(!cards.length){more.appendChild(el('p','msg','Ancora niente di nuovo.'));return}
    if(cards.length>3)mh.appendChild(btn('Tutte',function(){go('club',{v:'novita'})},'lnk'));
    cards.slice(0,3).forEach(function(a){more.appendChild(a)});
  }
  /* ---------- consigli ricevuti ---------- */
  async function received(host,live){
    var q=await Promise.all([C.SB.from('recommendations').select('*').eq('to_id',C.UID).order('created_at',{ascending:false}).limit(12),C.SB.from('profiles').select('user_id,nick')]);
    if(!live()||q[0].error||!(q[0].data||[]).length)return;
    var names={};(q[1].data||[]).forEach(function(p){names[p.user_id]=p.nick});
    try{localStorage.setItem('recSeen',q[0].data[0].created_at)}catch(e){}
    var hd=el('div','in-sec');hd.appendChild(el('span','in-k','Consigliati a te'));host.appendChild(hd);
    var g=el('div','in-grid');host.appendChild(g);
    q[0].data.forEach(function(r){
      var a=el('div','in-c in-ln'),t=el('div','in-g');a.appendChild(cover(r.title,r.cover,'in-mini'));a.appendChild(t);
      t.appendChild(el('div','in-n',r.title));t.appendChild(el('div','in-s','Da '+(names[r.from_id]||'un amico')+(r.note?': \u00ab'+r.note+'\u00bb':'')));
      var bt=el('div','in-bt');t.appendChild(bt);
      if(C.has(r.cat,r.title))bt.appendChild(el('span','in-s','Gi\u00e0 in collezione'));
      else{var add=btn('+ Desideri',function(){add.disabled=true;C.wish(r).then(function(){add.textContent='Nei desideri \u2713'},function(){add.disabled=false;add.textContent='Riprova'})},'pill p');bt.appendChild(add)}
      var rm=btn('Togli',async function(){rm.disabled=true;var d=await C.SB.from('recommendations').delete().eq('id',r.id);if(d.error){rm.disabled=false;return}a.remove();if(!g.firstChild)host.textContent=''},'lnk');bt.appendChild(rm);
      g.appendChild(a)});
  }
  /* la scheda grande di un club in corso */
  function hero(c,P){
    var me=(P.filter(function(p){return p.user_id===C.UID})[0]||{}).done||0,pc=Math.min(100,Math.round(me/c.total*100));
    var a=el('article','in-club'),src=web(c.cover)||mineCover(c.title);
    if(src){var bg=el('span','in-bg');bg.style.backgroundImage='url("'+String(src).replace(/["\\\n]/g,'')+'")';a.appendChild(bg)}
    var cv=cover(c.title,c.cover);cv.onclick=openIt;a.appendChild(cv);
    function openIt(){go('club',{v:'club',c:c})}
    var g=el('div','in-g');a.appendChild(g);
    var late=c.deadline&&new Date(c.deadline+'T23:59:59')<new Date();
    g.appendChild(el('span','in-k',kind(c)+(c.deadline?' \u00b7 '+(late?'scaduto il ':'entro il ')+day(c.deadline):'')));
    g.appendChild(el('span','in-ct',c.title));
    var ppl=el('div','in-ppl');P.slice().sort(function(x,y){return y.done-x.done}).slice(0,3).forEach(function(p){
      var r=el('div','in-who');r.appendChild(el('span','',who(p)));var tr=el('i'),f=el('em');f.style.width=Math.min(100,p.done/c.total*100)+'%';tr.appendChild(f);r.appendChild(tr);r.appendChild(el('b','',Math.min(100,Math.round(p.done/c.total*100))+'%'));ppl.appendChild(r)});
    if(!P.length)ppl.appendChild(el('span','in-s','Ancora nessuno \u00e8 partito.'));
    if(P.length>3)ppl.appendChild(el('span','in-s','e altri '+(P.length-3)));
    g.appendChild(ppl);
    g.appendChild(el('span','in-s',me?'Sei a '+c.unit+' '+Math.min(me,c.total)+' di '+c.total+' ('+pc+'%)':'Non hai ancora iniziato'));
    var bt=el('div','in-bt');bt.appendChild(btn('Entra',openIt,'pill p in-hb'));
    if(me<c.total){var plus=btn('+1 '+c.unit,async function(){
      plus.disabled=true;var r=await C.SB.from('club_progress').upsert({club_id:c.id,user_id:C.UID,done:me+1,updated_at:new Date().toISOString()},{onConflict:'club_id,user_id'});
      if(r.error){plus.disabled=false;plus.textContent='Non salvato';return}dc('club_progress',{club_id:c.id});if(me+1===c.total)party();draw()},'pill in-hb');bt.appendChild(plus)}
    g.appendChild(bt);return a;
  }
  async function clubView(w,live,my){var a=card(sub.c,my,false,!!sub.c.closed);w.appendChild(a)}
  var prop='book';
  async function proposals(w,live){
    var s=space(prop),row=el('div','tabs');
    S.forEach(function(x){var b=btn(x.name,function(){prop=x.id;draw()});b.setAttribute('aria-pressed',String(x.id===prop));row.appendChild(b)});box.top.appendChild(row);
    var q=await Promise.all([
      C.SB.from('club_options').select('id,user_id,title,cover,profiles(nick)').eq('space',s.id).order('created_at',{ascending:true}),
      C.SB.from('club_votes').select('user_id,option_id').eq('space',s.id)]);
    var opts=need(q[0]),votes=need(q[1]);if(!live())return;
    var v=el('section','in-c'),m=el('p','msg');v.appendChild(el('span','in-k','Si vota \u00b7 '+s.name));
    if(!opts.length)v.appendChild(el('p','msg','Ancora nessuna proposta.'));
    opts.forEach(function(o){
      var n=votes.filter(function(x){return x.option_id===o.id}).length,mine=votes.some(function(x){return x.option_id===o.id&&x.user_id===C.UID});
      var r1=el('div','post'),h=el('div','who');h.appendChild(cover(o.title,o.cover,'in-mini'));h.appendChild(el('span','in-g',o.title));
      var b=btn((mine?'\u2713 ':'')+'Vota \u00b7 '+n,async function(){
        var r=mine?await C.SB.from('club_votes').delete().eq('space',s.id).eq('user_id',C.UID):await C.SB.from('club_votes').upsert({space:s.id,user_id:C.UID,option_id:o.id},{onConflict:'space,user_id'});
        if(r.error){m.textContent='Voto non salvato.';return}draw()},mine?'pill p':'pill');
      b.setAttribute('aria-pressed',String(mine));h.appendChild(b);r1.appendChild(h);
      r1.appendChild(el('div','ref','Proposto da '+who(o)));
      if(o.user_id===C.UID||C.owner)r1.appendChild(twice('Togli',async function(){var r=await C.SB.from('club_options').delete().eq('id',o.id);if(r.error){m.textContent='Non rimosso.';return}draw()}));
      v.appendChild(r1);
    });
    var pi=input('text','Proponi un titolo: inizia a scrivere'),pc=null;pi.maxLength=200;pi.style.marginTop='10px';v.appendChild(pi);suggest(pi,function(){return[s.id]},function(r){pc=r?r.cover:null});
    v.appendChild(btn('Proponi',async function(){var t=pi.value.trim();if(!t)return;var r=await C.SB.from('club_options').insert({space:s.id,title:t,cover:pc||web(mineCover(t))});if(r.error){m.textContent=roErr(r,'Proposta non salvata.');return}draw()},'pill p in-wide'));
    v.appendChild(m);w.appendChild(v);
    if(C.owner)w.appendChild(newClub(s,opts,votes));
  }

  /* ---------- eventi ---------- */
  function ics(ev){
    function f(d){return d.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'}
    function x(v){return String(v||'').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/([,;])/g,'\\$1')}
    var a=new Date(ev.starts_at),z=new Date(a.getTime()+72e5);
    var t=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Scaffale//IT','BEGIN:VEVENT','UID:'+ev.id+'@scaffale','DTSTAMP:'+f(new Date()),'DTSTART:'+f(a),'DTEND:'+f(z),'SUMMARY:'+x(ev.title),'LOCATION:'+x(ev.place),'END:VEVENT','END:VCALENDAR'].join('\r\n');
    var l=el('a');l.href=URL.createObjectURL(new Blob([t],{type:'text/calendar'}));l.download='evento.ics';document.body.appendChild(l);l.click();l.remove();
  }
  async function events(w,live){
    var wait=el('p','msg','Carico\u2026');w.appendChild(wait);
    var q=await Promise.all([C.SB.from('events').select('id,user_id,title,starts_at,place,profiles!events_user_id_fkey(nick)').gte('starts_at',new Date(Date.now()-864e5).toISOString()).order('starts_at',{ascending:true}),C.SB.from('event_rsvps').select('event_id,user_id,profiles(nick)')]);
    var ev=need(q[0]),rs=need(q[1]);if(!live())return;wait.remove();var m=el('p','msg');
    var none=el('p','msg','Nessun evento in programma.');if(!ev.length)w.appendChild(none);
    ev.forEach(function(e){
      var d=new Date(e.starts_at),a=el('article','in-c'),top=el('div','in-ln'),dt=el('div','in-date'),g=el('div','in-g');
      var going=rs.filter(function(r){return r.event_id===e.id}),mine=going.some(function(r){return r.user_id===C.UID});
      dt.appendChild(el('span','in-k',d.toLocaleDateString('it-IT',{month:'short'})));dt.appendChild(el('b','',String(d.getDate())));
      g.appendChild(el('div','in-n',e.title));g.appendChild(el('div','in-s',d.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'})+(e.place?' \u00b7 '+e.place:'')+(e.profiles?' \u00b7 organizza '+e.profiles.nick:'')));
      top.appendChild(dt);top.appendChild(g);a.appendChild(top);
      var ft=el('div','in-ln in-sp');ft.appendChild(going.length?avatars(going.map(who)):el('span','in-s','Ancora nessuno'));
      ft.appendChild(btn(mine?'\u2713 Partecipo':'Partecipo',async function(){var r=mine?await C.SB.from('event_rsvps').delete().eq('event_id',e.id).eq('user_id',C.UID):await C.SB.from('event_rsvps').insert({event_id:e.id});if(r.error){m.textContent='Non salvato.';return}draw()},mine?'pill':'pill p'));
      a.appendChild(ft);a.appendChild(btn('Nel calendario',function(){ics(e)},'lnk'));
      if(e.user_id===C.UID||C.owner)a.appendChild(twice('Elimina',async function(){var r=await C.SB.from('events').delete().eq('id',e.id);if(r.error){m.textContent='Non eliminato.';return}draw()}));
      w.appendChild(a)});
    var add=btn('+ Nuovo evento',function(){go('eventi',{v:'evento'})},'pill in-wide');w.appendChild(add);w.appendChild(m);
    dc('events').then(function(r){
      if(!live()||!r.events||!r.events.length)return;none.remove();
      r.events.forEach(function(e){
        var d=new Date(e.starts_at),a=el('article','in-c'),top=el('div','in-ln'),dt=el('div','in-date'),g=el('div','in-g');
        dt.appendChild(el('span','in-k',d.toLocaleDateString('it-IT',{month:'short'})));dt.appendChild(el('b','',String(d.getDate())));
        g.appendChild(el('div','in-n',e.title));g.appendChild(el('div','in-s',d.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'})+(e.place?' \u00b7 '+e.place:'')+' \u00b7 da Discord'));
        top.appendChild(dt);top.appendChild(g);a.appendChild(top);
        var ft=el('div','in-ln in-sp');ft.appendChild(btn('Nel calendario',function(){ics(e)},'lnk'));
        ft.appendChild(btn('Apri su Discord',function(){window.open(e.url,'_blank','noopener')},'pill p'));a.appendChild(ft);w.insertBefore(a,add)});
    });
  }
  async function eventForm(w){
    var m=el('p','msg');
    function inp(type,label,max){var i=input(type,label);if(max)i.maxLength=max;w.appendChild(i);return i}
    var t=inp('text','Cosa (es. serata film o un titolo)',120);suggest(t,function(){return ALL});w.appendChild(el('span','in-k','Quando'));var d=inp('datetime-local','Quando'),p=inp('text','Dove (facoltativo)',160);
    w.appendChild(btn('Crea evento',async function(){var x=new Date(d.value);if(!t.value.trim()||isNaN(x)){m.textContent='Servono titolo e data.';return}
      var r=await C.SB.from('events').insert({title:t.value.trim(),starts_at:x.toISOString(),place:p.value.trim()||null}).select('id');if(r.error){m.textContent=roErr(r,'Evento non creato.');return}if(r.data&&r.data[0])dc('event',{event_id:r.data[0].id});go('eventi')},'pill p in-wide'));
    w.appendChild(m);
  }

  /* ---------- prestiti ---------- */
  async function loans(body,live){
    var q=await Promise.all([C.SB.from('profiles').select('user_id,nick,share_titles'),C.SB.from('loan_requests').select('*').order('created_at',{ascending:false}).limit(50),C.SB.rpc('lend_catalog')]);
    var prof=need(q[0]),req=need(q[1]),cat=need(q[2]);if(!live())return;var m=el('p','msg');
    var me=prof.filter(function(p){return p.user_id===C.UID})[0]||{},name=function(id){var p=prof.filter(function(x){return x.user_id===id})[0];return p?p.nick:'?'};
    var l=el('label','sp1'),ck=el('input');ck.type='checkbox';ck.checked=!!me.share_titles;l.appendChild(ck);l.appendChild(el('span','','Mostra i miei titoli agli altri (prestiti e novità). Note, prezzi e voti restano privati.'));
    ck.onchange=async function(){var r=await C.SB.from('profiles').update({share_titles:ck.checked}).eq('user_id',C.UID);if(r.error){ck.checked=!ck.checked;m.textContent='Non salvato.'}};
    body.appendChild(l);body.appendChild(m);
    var LAB={pending:'in attesa',accepted:'in prestito',declined:'rifiutata',returned:'restituito',cancelled:'annullata'};
    req.filter(function(r){return r.status==='pending'||r.status==='accepted'}).forEach(function(r){
      var mine=r.owner_id===C.UID,a=el('div','in-c');a.appendChild(el('div','',mine?name(r.requester_id)+' ti chiede «'+r.title+'»':'Hai chiesto «'+r.title+'» a '+name(r.owner_id)));a.appendChild(el('div','ref',LAB[r.status]));
      function act(t,s){a.appendChild(btn(t,async function(){var x=await C.SB.rpc('answer_loan',{p_id:r.id,p_status:s});if(x.error||x.data!==true){m.textContent='Non salvato.';return}draw()}))}
      if(mine&&r.status==='pending'){act('Presto','accepted');act('No','declined')}
      if(mine&&r.status==='accepted')act('È tornato','returned');
      if(!mine&&r.status==='pending')act('Annulla','cancelled');
      body.appendChild(a)});
    var norm=function(s){return String(s||'').toLowerCase().trim()},have={};C.items().forEach(function(i){have[i.cat+'|'+norm(i.title)]=1});
    var s=el('input');s.type='text';s.placeholder='Cerca tra i titoli degli altri';s.setAttribute('aria-label',s.placeholder);body.appendChild(s);
    var list=el('div');body.appendChild(list);
    function fill(){list.textContent='';var k=norm(s.value),rows=cat.filter(function(x){return !k||norm(x.title+' '+x.credit+' '+x.nick).indexOf(k)>=0});
      if(!cat.length)list.appendChild(el('p','msg','Nessuno ha ancora condiviso i propri titoli.'));
      rows.slice(0,60).forEach(function(x){var a=el('div','in-c'),h=el('div','in-ln'),g=el('div','in-g');h.appendChild(thumb(x.title));h.appendChild(g);g.appendChild(el('div','in-n',x.title));
        var asked=req.some(function(r){return r.piece_id===x.id&&r.requester_id===C.UID&&(r.status==='pending'||r.status==='accepted')});
        var b=btn(asked?'Chiesto':'Chiedi',async function(){b.disabled=true;var r=await C.SB.rpc('request_loan',{p_piece:x.id});if(r.error||r.data!==true){b.disabled=false;m.textContent='Richiesta non inviata.';return}draw()});b.disabled=asked;h.appendChild(b);a.appendChild(h);
        g.appendChild(el('div','in-s',x.nick+(x.credit?' \u00b7 '+x.credit:'')+(have[x.cat+'|'+norm(x.title)]?' \u00b7 ce l\u2019hai anche tu':'')));list.appendChild(a)});
      if(rows.length>60)list.appendChild(el('p','msg','Altri '+(rows.length-60)+': scrivi per filtrare.'))}
    s.oninput=fill;fill();
  }
  function newClub(s,opts,votes){
    var f=el('section','in-c');f.appendChild(el('span','in-k','Apri un club'));
    function n(o){return votes.filter(function(x){return x.option_id===o.id}).length}
    var best=opts.slice().sort(function(a,b){return n(b)-n(a)})[0];
    var t=input('text','Titolo: inizia a scrivere',best&&n(best)?best.title:''),tc=best&&n(best)?best.cover:null;t.maxLength=200;t.style.marginTop='8px';suggest(t,function(){return[s.id]},function(r){tc=r?r.cover:null});
    var u=el('select');u.setAttribute('aria-label','Si avanza per');['pagina','capitolo','volume','episodio','minuto','traccia'].forEach(function(x){u.appendChild(new Option('Si avanza per '+x,x))});u.value=UNITS[s.id];
    var tot=input('number','Totale (es. 320 pagine, 10 episodi)');tot.min=1;tot.max=100000;
    f.appendChild(t);f.appendChild(u);f.appendChild(tot);f.appendChild(el('small','','Scadenza (facoltativa)'));
    var d=input('date');d.setAttribute('aria-label','Scadenza');f.appendChild(d);
    var m=el('p','msg'),go1=btn('Apri il club',async function(){
      var k=parseInt(tot.value,10);if(!t.value.trim()||!(k>=1&&k<=100000)){m.textContent='Servono titolo e totale.';return}
      go1.disabled=true;
      var r=await C.SB.from('clubs').insert({space:s.id,title:t.value.trim(),unit:u.value,total:k,deadline:d.value||null,cover:tc||web(mineCover(t.value.trim()))}).select('id');
      if(r.error){go1.disabled=false;m.textContent='Club non creato.';return}if(r.data&&r.data[0])dc('club_open',{club_id:r.data[0].id});go('club')},'pill p in-wide');
    f.appendChild(go1);f.appendChild(m);return f;
  }
  function party(){
    if(document.documentElement.classList.contains('lite')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    for(var n=0;n<70;n++){var p=el('i');p.style.cssText='position:fixed;z-index:70;top:-12px;width:8px;height:12px;pointer-events:none;left:'+Math.random()*100+'vw;background:hsl('+Math.floor(Math.random()*360)+' 80% 62%)';document.body.appendChild(p);
      var a=p.animate([{transform:'translate(0,0) rotate(0)'},{transform:'translate('+(Math.random()*120-60)+'px,'+(innerHeight+40)+'px) rotate('+(Math.random()*900-450)+'deg)'}],{duration:1600+Math.random()*1400,easing:'cubic-bezier(.2,.6,.6,1)'});a.onfinish=(function(x){return function(){x.remove()}})(p)}
  }
  function card(c,my,fold,closed){
    var a=el('div','in-det'),L=el('section','in-c'),R=el('section','in-c');a.appendChild(L);a.appendChild(R);
    var head=el('div','in-ln'),g=el('div','in-g');head.appendChild(thumb(c.title,c.cover));
    g.appendChild(el('span','in-k',kind(c)));g.appendChild(el('span','in-t',c.title));
    g.appendChild(el('span','in-s',c.total+' '+(c.total===1?c.unit:({pagina:'pagine',capitolo:'capitoli',volume:'volumi',episodio:'episodi',minuto:'minuti',traccia:'tracce'})[c.unit])+(c.deadline?' \u00b7 entro il '+day(c.deadline):'')));
    head.appendChild(g);L.appendChild(head);
    var lb=el('div'),rb=el('div'),m=el('p','msg');L.appendChild(lb);L.appendChild(m);R.appendChild(el('span','in-k','Discussione'));R.appendChild(rb);fill();
    async function fill(){
      lb.textContent='';rb.textContent='';rb.appendChild(el('p','msg','Carico\u2026'));
      var q=await Promise.all([
        C.SB.from('club_progress').select('user_id,done,profiles(nick)').eq('club_id',c.id),
        C.SB.from('club_posts').select('id,user_id,at,body,profiles(nick)').eq('club_id',c.id).order('at',{ascending:true}),
        C.SB.rpc('club_post_count',{c:c.id})]);
      if(my!==token)return;
      lb.textContent='';rb.textContent='';
      if(q[0].error||q[1].error){rb.appendChild(el('p','msg','Non riesco a caricare il club.'));return}
      var prog=q[0].data,posts=q[1].data,mine=(prog.filter(function(p){return p.user_id===C.UID})[0]||{}).done||0;
      prog.forEach(function(p){
        var r=el('div','bar');r.appendChild(el('span','',who(p)+' \u00b7 '+c.unit+' '+p.done));var tr=el('i'),f=el('em');f.style.width=Math.min(100,p.done/c.total*100)+'%';tr.appendChild(f);r.appendChild(tr);lb.appendChild(r)});
      async function save(k){
        if(!(k>=0&&k<=c.total)){m.textContent='Scrivi un numero da 0 a '+c.total+'.';return}
        var r=await C.SB.from('club_progress').upsert({club_id:c.id,user_id:C.UID,done:k,updated_at:new Date().toISOString()},{onConflict:'club_id,user_id'});
        if(r.error){m.textContent='Non salvato.';return}if(k!==mine)dc('club_progress',{club_id:c.id});if(k===c.total&&mine<c.total)party();m.textContent='';fill()}
      if(!closed){
        var row=el('div','row'),i=input('number','Dove sei ('+c.unit+')',mine||'');i.min=0;i.max=c.total;row.appendChild(i);
        row.appendChild(btn('Aggiorna',function(){save(parseInt(i.value,10))},'pill p'));
        if(mine<c.total)row.appendChild(btn('+1',function(){save(mine+1)}));
        lb.appendChild(row);
      }
      if(!posts.length)rb.appendChild(el('p','msg','Ancora nessun commento.'));
      posts.forEach(function(p){
        var x=el('div','post'),h=el('div','who');h.appendChild(el('span','',who(p)+' \u00b7 '+c.unit+' '+p.at));
        if(p.user_id===C.UID||C.owner)h.appendChild(twice('Elimina',async function(){var r=await C.SB.from('club_posts').delete().eq('id',p.id);if(r.error){m.textContent='Non eliminato.';return}fill()}));
        x.appendChild(h);x.appendChild(el('p','',p.body));rb.appendChild(x)});
      var hid=(q[2].data||0)-posts.length;
      if(hid>0)rb.appendChild(el('p','msg','\ud83d\udd12 '+(hid===1?'1 commento pi\u00f9 avanti di te':hid+' commenti pi\u00f9 avanti di te')+'.'));
      if(!closed){
        var ta=el('textarea');ta.rows=2;ta.maxLength=800;ta.placeholder='Commento fino a '+c.unit+' '+mine+': lo vede chi ci \u00e8 arrivato';ta.setAttribute('aria-label','Commento');rb.appendChild(ta);
        var send=btn('Commenta',async function(){
          var t=ta.value.trim();if(!t)return;send.disabled=true;
          var r=await C.SB.from('club_posts').insert({club_id:c.id,at:mine,body:t}).select('id');
          if(r.error){send.disabled=false;m.textContent=r.error.code==='42501'?'Il tuo account \u00e8 in sola lettura.':'Non pubblicato.';return}if(r.data&&r.data[0])dc('club_send',{club_id:c.id,post_id:r.data[0].id});fill()},'pill p in-wide');
        rb.appendChild(send);
      }
      var row2=el('div','row in-dc');
      var dm=btn('Leggi da Discord (spoiler)',async function(){
        dm.disabled=true;var r=await dc('club_read',{club_id:c.id});if(!dm.isConnected)return;
        if(r.error||!r.on){dm.textContent=r.error||'Discord non ancora attivo';return}
        var list=el('div');(r.messages||[]).forEach(function(p){var x=el('div','post'),h=el('div','who');h.appendChild(el('span','',p.who+' \u00b7 '+ago(p.at)));x.appendChild(h);x.appendChild(el('p','',p.text));list.appendChild(x)});
        if(!list.firstChild)list.appendChild(el('p','msg','Nessun messaggio scritto su Discord.'));rb.appendChild(list);dm.remove()});
      if(!closed){var open=btn('Apri su Discord',async function(){
          open.disabled=true;open.textContent='Collego\u2026';var r=await dc('club_open',{club_id:c.id});if(!open.isConnected)return;
          if(!r.url){open.disabled=false;open.textContent='Riprova';m.textContent=r.error||'Discord non ancora attivo';return}
          var k=el('a','pill p','Vai alla discussione \u2197');k.href=r.url;k.target='_blank';k.rel='noopener';open.replaceWith(k)});
        row2.appendChild(open)}
      row2.appendChild(dm);rb.appendChild(row2);
      if(C.owner){
        if(!closed)lb.appendChild(twice('Chiudi il club (va in archivio)',async function(){var r=await C.SB.from('clubs').update({closed:true}).eq('id',c.id);if(r.error){m.textContent='Non chiuso.';return}go('club')}));
        lb.appendChild(twice('Elimina il club',async function(){var r=await C.SB.from('clubs').delete().eq('id',c.id);if(r.error){m.textContent='Non eliminato.';return}go('club')}));
      }
    }
    return a;
  }
  window.Spazi={back:back,open:async function(h,ctx){
    host=h;C=ctx;tab='club';sub=null;box=null;var w=shell('Club');w.appendChild(el('p','msg','Carico\u2026'));var mine=box;
    var a=await C.SB.from('profiles').select('nick').eq('user_id',C.UID),o=await C.SB.rpc('is_owner');
    C.owner=o&&o.data===true;
    if(box!==mine||!alive())return;
    if(a.error){w.lastChild.textContent='Non riesco a collegarmi. Riprova tra poco.';return}
    nick=a.data&&a.data[0]?a.data[0].nick:null;
    if(nick){draw();if(C.owner){var t=weekly();dc('theme',{week:t.week,text:t.text})}}else askNick();
  }};
})();
