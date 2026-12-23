/* Scaffale: Insieme (bacheca, club, eventi, prestiti) */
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
   +'#spazi .msg{color:var(--mute,#999);font-size:14px}#spazi .lnk{background:none;border:0;color:var(--mute,#999);font:inherit;font-size:13px;min-height:36px;text-decoration:underline}';
  var C,box,host,css,tab='bacheca',sub=null,nick=null,token=0;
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
  function alive(){return !!box&&box.isConnected}
  function shell(title,back){
    if(!css){css=el('style');css.textContent=CSS;document.head.appendChild(css)}
    if(!alive()){box=el('div');box.id='spazi';host.textContent='';host.appendChild(box)}
    box.textContent='';
    var w=el('div','w');box.appendChild(w);
    if(!title){var home=el('div','in-home');w.appendChild(home);return home}
    var hd=el('div','sphd');
    if(back){var bk=btn('\u2190',back,'pill ic');bk.setAttribute('aria-label','Indietro');hd.appendChild(bk)}
    hd.appendChild(el('h3','',title));w.appendChild(hd);
    var hold=el('div','spbody'),body=el('div');hold.appendChild(body);w.appendChild(hold);
    box.top=el('div','sptop');w.insertBefore(box.top,hold);if(window.Pager)window.Pager(body);return body;
  }
  /* collegamento a Discord: se non è configurato non succede niente */
  async function dc(action,extra){
    try{var r=await C.SB.functions.invoke('discord',{body:Object.assign({action:action},extra||{})});
      if(r.error){var m=null;try{m=(await r.error.context.json()).error}catch(e){}return{error:m||'Discord non risponde'}}
      return r.data||{on:false}}catch(e){return{error:'Discord non risponde'}}
  }
  function askNick(){
    var w=shell('Insieme',nick?function(){go('bacheca')}:null);w.appendChild(el('p','','Scegli il nome che vedranno gli altri. La tua email resta nascosta.'));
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
      var v=({tema:[themeView,'Il tema'],anno:[yearView,'Il nostro anno'],club:[clubView,'Club'],proposte:[proposals,'Prossimo titolo'],evento:[eventForm,'Nuovo evento'],discord:[discordView,'Discord'],novita:[newsView,'Dagli amici']})[sub.v];
      w=shell(v[1],function(){go(tab)});v[0](w,live,my).catch(fail);return;
    }
    if(tab==='bacheca'){w=shell();board(w,live).catch(fail);return}
    var p={club:[clubs,'Club'],eventi:[events,'Eventi'],prestiti:[loans,'Prestiti']}[tab];
    w=shell(p[1],function(){go('bacheca')});p[0](w,live,my).catch(fail);
  }

  /* ---------- bacheca ---------- */
  function thumb(title){
    var k=String(title||'').toLowerCase().trim(),it=C.items().filter(function(i){return String(i.title||'').toLowerCase().trim()===k&&i.cover})[0];
    if(it){var im=el('img','in-cv');im.src=it.cover;im.alt='';im.onerror=function(){im.replaceWith(el('span','in-cv',k.charAt(0).toUpperCase()))};return im}
    return el('span','in-cv',String(title||'?').charAt(0).toUpperCase());
  }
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
  async function board(w,live){
    var t=weekly(),h=el('section','in-c in-hero'),tx=el('div','in-htx');h.appendChild(tx);
    tx.appendChild(el('span','in-k','Tema della settimana \u00b7 '+t.s.name));tx.appendChild(el('span','in-t',t.text));
    var count=el('div','in-s','Scade domenica');tx.appendChild(count);
    tx.appendChild(btn('Rispondi',function(){go('bacheca',{v:'tema'})},'pill p'));w.appendChild(h);if(C.atmo)C.atmo(h);
    var sec=el('div','in-sec');sec.appendChild(el('span','in-k','Dagli amici'));
    var all=btn('Tutte',function(){go('bacheca',{v:'novita'})},'lnk');all.hidden=true;sec.appendChild(all);w.appendChild(sec);
    var feed=el('div','in-feed');feed.appendChild(el('p','msg','Carico\u2026'));w.appendChild(feed);
    var tiles=el('nav','in-tiles'),subs={};
    [['club','Club','\ud83d\udcda'],['eventi','Eventi','\ud83d\udcc5'],['prestiti','Prestiti','\ud83e\udd1d']].forEach(function(x){
      var b=btn('',function(){go(x[0])},'in-tile');b.appendChild(el('span','in-ic',x[2]));b.appendChild(el('b','',x[1]));subs[x[0]]=el('small','',' ');b.appendChild(subs[x[0]]);tiles.appendChild(b)});
    w.appendChild(tiles);
    var ft=el('div','in-foot');
    ft.appendChild(btn('Discord',function(){go('bacheca',{v:'discord'})},'lnk'));
    ft.appendChild(btn('Il nostro '+new Date().getFullYear(),function(){go('bacheca',{v:'anno'})},'lnk'));
    ft.appendChild(btn(nick,askNick,'lnk'));w.appendChild(ft);
    C.SB.from('theme_posts').select('id').eq('space',t.s.id).eq('week',t.week).limit(100).then(function(r){if(live()&&!r.error){var n=(r.data||[]).length;count.textContent=(n===1?'1 risposta':n+' risposte')+' \u00b7 scade domenica'}});
    C.SB.from('clubs').select('id,closed').then(function(r){if(live()&&!r.error){var n=(r.data||[]).filter(function(c){return !c.closed}).length;subs.club.textContent=n===1?'1 aperto':n+' aperti'}});
    C.SB.from('events').select('id').gte('starts_at',new Date(Date.now()-864e5).toISOString()).then(function(r){if(live()&&!r.error){var n=(r.data||[]).length;var say=function(k){subs.eventi.textContent=k===1?'1 in arrivo':k+' in arrivo'};say(n);dc('events').then(function(d){if(live()&&d.events)say(n+d.events.length)})}});
    C.SB.from('loan_requests').select('id,status').then(function(r){if(live()&&!r.error){var n=(r.data||[]).filter(function(x){return x.status==='pending'}).length;subs.prestiti.textContent=n?n+' in attesa':'tra amici'}});
    var r=await C.SB.rpc('home_feed');if(!live())return;feed.textContent='';
    if(r.error){feed.appendChild(el('p','msg','Non riesco a caricare le novit\u00e0.'));return}
    var cards=feedCards(r.data);
    if(!cards.length){feed.appendChild(el('p','msg','Niente di nuovo negli ultimi 30 giorni.'));return}
    cards.slice(0,8).forEach(function(a){feed.appendChild(a)});
    function trim(){while(feed.children.length>1&&feed.scrollHeight>feed.clientHeight+1)feed.removeChild(feed.lastChild);all.hidden=feed.children.length>=cards.length}
    requestAnimationFrame(trim);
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
    h.appendChild(el('span','in-k','Tema della settimana \u00b7 '+s.name));h.appendChild(el('span','in-t',t.text));w.appendChild(h);
    var ta=el('textarea');ta.rows=3;ta.maxLength=800;ta.placeholder='La tua risposta';w.appendChild(ta);
    var sel=el('select');sel.appendChild(new Option('Allega un titolo (facoltativo)',''));
    C.items().filter(function(i){return s.cats?s.cats.indexOf(i.cat)>=0:['libri','manga','film','serie'].indexOf(i.cat)<0}).map(function(i){return String(i.title||'').slice(0,200)}).filter(Boolean).sort(function(a,b){return a.localeCompare(b,'it')}).forEach(function(n){sel.appendChild(new Option(n,n))});
    w.appendChild(sel);
    var l=el('label','sp1'),ck=el('input');ck.type='checkbox';l.appendChild(ck);l.appendChild(el('span','','Contiene spoiler'));w.appendChild(l);
    var m=el('p','msg'),send=btn('Pubblica',async function(){
      var v=ta.value.trim();if(!v){m.textContent='Scrivi qualcosa prima di pubblicare.';return}
      send.disabled=true;
      var r=await C.SB.from('theme_posts').insert({space:s.id,week:t.week,body:v,ref:sel.value||null,spoiler:ck.checked});
      if(r.error){send.disabled=false;m.textContent=roErr(r,'Non pubblicato, riprova.');return}
      if(live())draw();
    },'pill p in-wide');
    w.appendChild(send);w.appendChild(m);
    if(C.owner){var pub=btn('Pubblica il tema su Discord',async function(){pub.disabled=true;var r=await dc('theme',{week:t.week,text:t.text});pub.textContent=r.error?r.error:!r.on?'Discord non ancora attivo':r.already?'Gi\u00e0 pubblicato':'Pubblicato su Discord \u2713'},'lnk');w.appendChild(pub)}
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
  async function clubs(w,live){
    var wait=el('p','msg','Carico\u2026');w.appendChild(wait);
    var all=need(await C.SB.from('clubs').select('*').order('created_at',{ascending:false}));if(!live())return;
    var open=all.filter(function(c){return !c.closed}),done=all.filter(function(c){return c.closed});
    var pr=await Promise.all(open.map(function(c){return C.SB.from('club_progress').select('user_id,done,profiles(nick)').eq('club_id',c.id)}));
    if(!live())return;wait.remove();
    if(!open.length)w.appendChild(el('p','msg','Nessun club aperto. Proponete un titolo e votate.'));
    open.forEach(function(c,i){
      var P=pr[i].data||[],me=(P.filter(function(p){return p.user_id===C.UID})[0]||{}).done||0;
      var a=card1('in-club'),top=el('div','in-ln'),g=el('div','in-g');
      a.appendChild(el('span','in-k',space(c.space).name));top.style.marginTop='10px';
      top.appendChild(thumb(c.title));g.appendChild(el('div','in-n',c.title));
      g.appendChild(el('div','in-s',(me?'Sei a '+c.unit+' '+Math.min(me,c.total)+' di '+c.total:'Non hai ancora iniziato')+(c.deadline?' \u00b7 entro il '+day(c.deadline):'')));
      var bar=el('div','bar'),tr=el('i'),f=el('em');f.style.width=Math.min(100,me/c.total*100)+'%';tr.appendChild(f);bar.appendChild(tr);g.appendChild(bar);
      top.appendChild(g);a.appendChild(top);
      var ft=el('div','in-ln in-sp');ft.appendChild(avatars(P.map(who)));ft.appendChild(btn('Apri',function(){go('club',{v:'club',c:c})},'pill p'));a.appendChild(ft);w.appendChild(a)});
    w.appendChild(btn(C.owner?'+ Nuovo club':'Proponi il prossimo titolo',function(){go('club',{v:'proposte'})},'pill in-wide'));
    if(done.length){w.appendChild(el('span','in-k','Archivio'));done.forEach(function(c){var b=btn(c.title,function(){go('club',{v:'club',c:c})},'pill in-wide');w.appendChild(b)})}
  }
  async function clubView(w,live,my){var a=card(sub.c,my,false,!!sub.c.closed);w.appendChild(a)}
  var prop='book';
  async function proposals(w,live){
    var s=space(prop),row=el('div','tabs');
    S.forEach(function(x){var b=btn(x.name,function(){prop=x.id;draw()});b.setAttribute('aria-pressed',String(x.id===prop));row.appendChild(b)});box.top.appendChild(row);
    var q=await Promise.all([
      C.SB.from('club_options').select('id,user_id,title,profiles(nick)').eq('space',s.id).order('created_at',{ascending:true}),
      C.SB.from('club_votes').select('user_id,option_id').eq('space',s.id)]);
    var opts=need(q[0]),votes=need(q[1]);if(!live())return;
    var v=el('section','in-c'),m=el('p','msg');v.appendChild(el('span','in-k','Si vota \u00b7 '+s.name));
    if(!opts.length)v.appendChild(el('p','msg','Ancora nessuna proposta.'));
    opts.forEach(function(o){
      var n=votes.filter(function(x){return x.option_id===o.id}).length,mine=votes.some(function(x){return x.option_id===o.id&&x.user_id===C.UID});
      var r1=el('div','post'),h=el('div','who');h.appendChild(el('span','',o.title));
      var b=btn((mine?'\u2713 ':'')+'Vota \u00b7 '+n,async function(){
        var r=mine?await C.SB.from('club_votes').delete().eq('space',s.id).eq('user_id',C.UID):await C.SB.from('club_votes').upsert({space:s.id,user_id:C.UID,option_id:o.id},{onConflict:'space,user_id'});
        if(r.error){m.textContent='Voto non salvato.';return}draw()},mine?'pill p':'pill');
      b.setAttribute('aria-pressed',String(mine));h.appendChild(b);r1.appendChild(h);
      r1.appendChild(el('div','ref','Proposto da '+who(o)));
      if(o.user_id===C.UID||C.owner)r1.appendChild(twice('Togli',async function(){var r=await C.SB.from('club_options').delete().eq('id',o.id);if(r.error){m.textContent='Non rimosso.';return}draw()}));
      v.appendChild(r1);
    });
    var pi=input('text','Proponi un titolo');pi.maxLength=200;pi.style.marginTop='10px';v.appendChild(pi);
    v.appendChild(btn('Proponi',async function(){var t=pi.value.trim();if(!t)return;var r=await C.SB.from('club_options').insert({space:s.id,title:t});if(r.error){m.textContent=roErr(r,'Proposta non salvata.');return}draw()},'pill p in-wide'));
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
    var t=inp('text','Cosa (es. serata film)',120);w.appendChild(el('span','in-k','Quando'));var d=inp('datetime-local','Quando'),p=inp('text','Dove (facoltativo)',160);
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
    var t=input('text','Titolo',best&&n(best)?best.title:'');t.maxLength=200;t.style.marginTop='8px';
    var u=el('select');u.setAttribute('aria-label','Si avanza per');['pagina','capitolo','volume','episodio','minuto','traccia'].forEach(function(x){u.appendChild(new Option('Si avanza per '+x,x))});u.value=UNITS[s.id];
    var tot=input('number','Totale (es. 320 pagine, 10 episodi)');tot.min=1;tot.max=100000;
    f.appendChild(t);f.appendChild(u);f.appendChild(tot);f.appendChild(el('small','','Scadenza (facoltativa)'));
    var d=input('date');d.setAttribute('aria-label','Scadenza');f.appendChild(d);
    var m=el('p','msg'),go1=btn('Apri il club',async function(){
      var k=parseInt(tot.value,10);if(!t.value.trim()||!(k>=1&&k<=100000)){m.textContent='Servono titolo e totale.';return}
      go1.disabled=true;
      var r=await C.SB.from('clubs').insert({space:s.id,title:t.value.trim(),unit:u.value,total:k,deadline:d.value||null}).select('id');
      if(r.error){go1.disabled=false;m.textContent='Club non creato.';return}if(r.data&&r.data[0])dc('club_open',{club_id:r.data[0].id});go('club')},'pill p in-wide');
    f.appendChild(go1);f.appendChild(m);return f;
  }
  function party(){
    if(document.documentElement.classList.contains('lite')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    for(var n=0;n<70;n++){var p=el('i');p.style.cssText='position:fixed;z-index:70;top:-12px;width:8px;height:12px;pointer-events:none;left:'+Math.random()*100+'vw;background:hsl('+Math.floor(Math.random()*360)+' 80% 62%)';document.body.appendChild(p);
      var a=p.animate([{transform:'translate(0,0) rotate(0)'},{transform:'translate('+(Math.random()*120-60)+'px,'+(innerHeight+40)+'px) rotate('+(Math.random()*900-450)+'deg)'}],{duration:1600+Math.random()*1400,easing:'cubic-bezier(.2,.6,.6,1)'});a.onfinish=(function(x){return function(){x.remove()}})(p)}
  }
  function card(c,my,fold,closed){
    var a=el('article','in-c');
    a.appendChild(el('b','',c.title));
    a.appendChild(el('small','',c.total+' '+(c.total===1?c.unit:({pagina:'pagine',capitolo:'capitoli',volume:'volumi',episodio:'episodi',minuto:'minuti',traccia:'tracce'})[c.unit])+(c.deadline?' \u00b7 entro il '+day(c.deadline):'')));
    var body=el('div');
    a.appendChild(body);fill();
    async function fill(){
      body.textContent='';body.appendChild(el('p','msg','Carico\u2026'));
      var q=await Promise.all([
        C.SB.from('club_progress').select('user_id,done,profiles(nick)').eq('club_id',c.id),
        C.SB.from('club_posts').select('id,user_id,at,body,profiles(nick)').eq('club_id',c.id).order('at',{ascending:true}),
        C.SB.rpc('club_post_count',{c:c.id})]);
      if(my!==token)return;
      body.textContent='';
      if(q[0].error||q[1].error){body.appendChild(el('p','msg','Non riesco a caricare il club.'));return}
      var prog=q[0].data,posts=q[1].data,mine=(prog.filter(function(p){return p.user_id===C.UID})[0]||{}).done||0;
      prog.forEach(function(p){
        var r=el('div','bar');r.appendChild(el('span','',who(p)+' \u00b7 '+c.unit+' '+p.done));var tr=el('i'),f=el('em');f.style.width=Math.min(100,p.done/c.total*100)+'%';tr.appendChild(f);r.appendChild(tr);body.appendChild(r)});
      var m=el('p','msg');
      if(!closed){
        var row=el('div','row'),i=input('number','Dove sei arrivato ('+c.unit+')',mine||'');i.min=0;i.max=c.total;row.appendChild(i);
        row.appendChild(btn('Aggiorna',async function(){
          var k=parseInt(i.value,10);if(!(k>=0&&k<=c.total)){m.textContent='Scrivi un numero da 0 a '+c.total+'.';return}
          var r=await C.SB.from('club_progress').upsert({club_id:c.id,user_id:C.UID,done:k,updated_at:new Date().toISOString()},{onConflict:'club_id,user_id'});
          if(r.error){m.textContent='Non salvato.';return}if(k!==mine)dc('club_progress',{club_id:c.id});if(k===c.total&&mine<c.total)party();fill()}));
        body.appendChild(row);
      }
      posts.forEach(function(p){
        var x=el('div','post'),h=el('div','who');h.appendChild(el('span','',who(p)+' \u00b7 '+c.unit+' '+p.at));
        if(p.user_id===C.UID||C.owner)h.appendChild(twice('Elimina',async function(){var r=await C.SB.from('club_posts').delete().eq('id',p.id);if(r.error){m.textContent='Non eliminato.';return}fill()}));
        x.appendChild(h);x.appendChild(el('p','',p.body));body.appendChild(x)});
      var hid=(q[2].data||0)-posts.length;
      if(hid>0)body.appendChild(el('p','msg','\ud83d\udd12 '+(hid===1?'1 commento più avanti di te':hid+' commenti più avanti di te')+'.'));
      if(!closed){
        var ta=el('textarea');ta.rows=2;ta.maxLength=800;ta.placeholder='Commento fino a '+c.unit+' '+mine+': lo vede chi ci è arrivato';ta.setAttribute('aria-label','Commento');body.appendChild(ta);
        var send=btn('Commenta',async function(){
          var t=ta.value.trim();if(!t)return;send.disabled=true;
          var r=await C.SB.from('club_posts').insert({club_id:c.id,at:mine,body:t}).select('id');
          if(r.error){send.disabled=false;m.textContent=r.error.code==='42501'?'Il tuo account è in sola lettura.':'Non pubblicato.';return}if(r.data&&r.data[0])dc('club_send',{club_id:c.id,post_id:r.data[0].id});fill()},'pill p');
        body.appendChild(send);
      }
      if(!closed){
        var dl=el('div','row'),open=btn('Apri su Discord',async function(){
          open.disabled=true;open.textContent='Collego\u2026';var r=await dc('club_open',{club_id:c.id});if(!open.isConnected)return;
          if(!r.url){open.disabled=false;open.textContent='Riprova';m.textContent=r.error||'Discord non ancora attivo';return}
          var k=el('a','pill p in-wide','Vai alla discussione \u2197');k.href=r.url;k.target='_blank';k.rel='noopener';k.style.textDecoration='none';k.style.textAlign='center';open.replaceWith(k)},'pill in-wide');
        dl.appendChild(open);body.appendChild(dl);body.appendChild(m);
      }
      var dm=btn('Messaggi da Discord (possibili spoiler)',async function(){
        dm.disabled=true;var r=await dc('club_read',{club_id:c.id});if(!dm.isConnected)return;
        if(r.error||!r.on){dm.textContent=r.error||'Discord non ancora attivo';return}
        var list=el('div');(r.messages||[]).forEach(function(p){var x=el('div','post'),h=el('div','who');h.appendChild(el('span','',p.who+' \u00b7 '+ago(p.at)));x.appendChild(h);x.appendChild(el('p','',p.text));list.appendChild(x)});
        if(!list.firstChild)list.appendChild(el('p','msg','Nessun messaggio scritto su Discord.'));dm.replaceWith(list)},'lnk');
      body.appendChild(dm);
      if(C.owner){
        if(!closed)body.appendChild(twice('Chiudi il club (va in archivio)',async function(){var r=await C.SB.from('clubs').update({closed:true}).eq('id',c.id);if(r.error){m.textContent='Non chiuso.';return}go('club')}));
        body.appendChild(twice('Elimina il club',async function(){var r=await C.SB.from('clubs').delete().eq('id',c.id);if(r.error){m.textContent='Non eliminato.';return}go('club')}));
      }
      body.appendChild(m);
    }
    return a;
  }
  window.Spazi={open:async function(h,ctx){
    host=h;C=ctx;tab='bacheca';sub=null;box=null;var w=shell('Insieme');w.appendChild(el('p','msg','Carico\u2026'));var mine=box;
    var a=await C.SB.from('profiles').select('nick').eq('user_id',C.UID),o=await C.SB.rpc('is_owner');
    C.owner=o&&o.data===true;
    if(box!==mine||!alive())return;
    if(a.error){w.lastChild.textContent='Non riesco a collegarmi. Riprova tra poco.';return}
    nick=a.data&&a.data[0]?a.data[0].nick:null;
    if(nick)draw();else askNick();
  }};
})();
