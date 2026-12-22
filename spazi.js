/* Scaffale: Spazi (tema della settimana) */
(function(){
  var S=[
   {id:'book',name:'BookSpace',cats:['libri'],themes:['Un libro che ti ha tenuto sveglio','Il finale che non ti aspettavi','Un libro da regalare a chiunque','Un classico che ti ha sorpreso','La frase che hai sottolineato','Un libro iniziato e mai finito','Il personaggio che vorresti conoscere','Una copertina che ti ha convinto','Un libro letto in un giorno','Il libro che rileggeresti oggi','Un esordio da scoprire','Un libro che parla di casa','La tua prossima lettura']},
   {id:'cinema',name:'CinemaSpace',cats:['film','serie'],themes:['Il film che rivedi sempre','Una serie finita troppo presto','La scena che non dimentichi','Un film sotto le due ore che vale tanto','Il cattivo più riuscito','Un film visto per caso','La colonna sonora che resta','Un film per una sera di pioggia','L\u2019episodio perfetto','Un regista da recuperare','Il film che ti ha fatto cambiare idea','Una commedia che funziona ancora','Cosa guardi stasera']},
   {id:'music',name:'MusicSpace',cats:null,themes:['Il disco che ascolti dall\u2019inizio alla fine','La traccia uno migliore','Un album da viaggio in macchina','La copertina più bella che hai','Il disco della tua adolescenza','Un album da ascoltare di notte','La canzone nascosta','Un disco che hai capito dopo','Un live che vale più dello studio','Il vinile da mettere con gli amici','Un artista scoperto quest\u2019anno','Un album triste che fa bene','Il prossimo disco che vuoi']},
   {id:'manga',name:'MangaSpace',cats:['manga'],themes:['La serie da cui iniziare','Il volume che ti ha spezzato','Il disegno più bello','Un manga breve ma perfetto','Il rivale migliore','Una serie che aspetti di continuare','La splash page che ricordi','Un manga senza combattimenti','Il mentore preferito','Un finale che difendi','Una serie sottovalutata','L\u2019anime o il manga?','Il prossimo volume da comprare']}];
  var CSS='#spazi{position:fixed;inset:0;z-index:60;background:var(--bg,#111);color:var(--ink,#eee);overflow-y:auto;padding:calc(env(safe-area-inset-top) + 14px) 16px calc(env(safe-area-inset-bottom) + 24px)}#spazi[hidden]{display:none}#spazi .w{max-width:620px;margin:0 auto}#spazi .sphd{display:flex;align-items:center;justify-content:space-between;gap:10px}#spazi h3{margin:0;font-size:22px}#spazi .tabs{display:flex;flex-wrap:wrap;gap:6px;margin:14px 0}#spazi .tabs button[aria-pressed=true]{background:var(--ink,#eee);color:var(--bg,#111)}#spazi .theme{background:linear-gradient(160deg,color-mix(in srgb,var(--acc) 22%,transparent),transparent 70%);border:1.5px solid color-mix(in srgb,var(--acc) 55%,transparent);border-radius:18px;padding:16px;margin-bottom:12px}#spazi .theme small{color:var(--mute,#999)}#spazi .theme b{display:block;font-size:21px;line-height:1.25;margin-top:4px}#spazi textarea,#spazi select,#spazi input[type=text]{width:100%;box-sizing:border-box;font:inherit;font-size:16px;color:inherit;background:transparent;border:1.5px solid var(--soft,#444);border-radius:12px;padding:10px;margin-bottom:8px}#spazi select option{color:#111}#spazi label.sp1{display:flex;flex-direction:row;writing-mode:horizontal-tb;gap:8px;align-items:center;margin-bottom:10px;font-size:14px}#spazi .post{border-top:1px solid var(--soft,#444);padding:12px 0;overflow-wrap:anywhere}#spazi .post .who{display:flex;justify-content:space-between;align-items:center;gap:8px;font-weight:600}#spazi .post .ref{color:var(--mute,#999);font-size:14px}#spazi .post p{margin:6px 0 0;white-space:pre-wrap}#spazi label.sp1 input{width:20px;height:20px;margin:0;flex:none}#spazi label.sp1 span{white-space:normal;min-width:0;flex:1;position:static;transform:none;writing-mode:horizontal-tb;font-family:inherit}#spazi .row{display:flex;gap:8px;align-items:flex-start;margin-top:10px}#spazi .row input{flex:1;min-width:0}#spazi .bar{margin-top:8px;font-size:14px}#spazi .bar i{display:block;height:6px;border-radius:9px;background:var(--soft,#444);overflow:hidden;margin-top:3px}#spazi .bar em{display:block;height:100%;background:var(--ink,#eee)}#spazi input[type=number],#spazi input[type=date]{width:100%;box-sizing:border-box;font:inherit;font-size:16px;color:inherit;background:transparent;border:1.5px solid var(--soft,#444);border-radius:12px;padding:10px;margin-bottom:8px}#spazi article>small{display:block}#spazi .post{animation:spin2 .35s ease-out both}@keyframes spin2{from{opacity:0;transform:translateY(8px)}}#spazi .bar em{background:var(--acc)}#spazi .msg{color:var(--mute,#999);font-size:14px}#spazi .lnk{background:none;border:0;color:var(--mute,#999);font:inherit;font-size:13px;min-height:32px;text-decoration:underline}';
  var C,box,cur=0,view='tema',nick=null,token=0;
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function btn(x,fn,c){var b=el('button',c||'pill',x);b.type='button';b.onclick=fn;return b}
  function monday(){var d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d}
  function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  function weekNo(d){return Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,0,5))/6048e5)}
  function close(){box.hidden=true;document.body.style.overflow='';token++}
  function shell(){
    if(!box){
      var st=el('style');st.textContent=CSS;document.head.appendChild(st);
      box=el('div');box.id='spazi';box.setAttribute('role','dialog');box.setAttribute('aria-label','Spazi');document.body.appendChild(box);
      document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!box.hidden)close()});
    }
    box.hidden=false;document.body.style.overflow='hidden';box.textContent='';
    var w=el('div','w'),hd=el('div','sphd');hd.appendChild(el('h3','','Spazi'));
    var x=btn('\u2715',close,'pill ic');x.setAttribute('aria-label','Chiudi');hd.appendChild(x);w.appendChild(hd);
    var hold=el('div','spbody'),body=el('div');hold.appendChild(body);w.appendChild(hold);box.appendChild(w);
    box.top=el('div','sptop');w.insertBefore(box.top,hold);if(window.Pager)window.Pager(body);return body;
  }
  function askNick(){
    var w=shell();w.appendChild(el('p','','Scegli il nome che vedranno gli altri. La tua email resta nascosta.'));
    var i=el('input');i.type='text';i.maxLength=24;i.value=nick||'';i.placeholder='Nickname';w.appendChild(i);
    var m=el('p','msg');
    w.appendChild(btn('Salva',async function(){
      var v=i.value.trim();if(v.length<2){m.textContent='Servono almeno 2 caratteri.';return}
      var r=await C.SB.from('profiles').upsert({user_id:C.UID,nick:v});
      if(r.error){m.textContent=r.error.code==='23505'?'Nome già preso, scegline un altro.':'Non salvato, riprova.';return}
      nick=v;draw();
    },'pill p'));
    w.appendChild(m);
  }
  async function draw(){
    var my=++token,s=S[cur]||S[0],mon=monday(),week=iso(mon),theme=s.themes[((weekNo(mon)%s.themes.length)+s.themes.length)%s.themes.length];
    var w=shell(),tabs=el('div','tabs');box.style.setProperty('--acc',{book:'#c9a45c',cinema:'#d0605e',music:'#5fb3a8',manga:'#a98bd9'}[s.id]);
    S.forEach(function(x,i){var b=btn(x.name,function(){cur=i;draw()});b.setAttribute('aria-pressed',String(i===cur));tabs.appendChild(b)});
    var hb=btn('Casa',function(){cur=4;draw()});hb.setAttribute('aria-pressed',String(cur===4));tabs.insertBefore(hb,tabs.firstChild);box.top.appendChild(tabs);
    if(cur===4){box.style.setProperty('--acc','#c9a45c');return casa(w,my)}
    var sub=el('div','tabs');[['tema','Tema'],['club','Club']].forEach(function(v){var b=btn(v[1],function(){view=v[0];draw()});b.setAttribute('aria-pressed',String(view===v[0]));sub.appendChild(b)});box.top.appendChild(sub);
    if(view==='club')return clubs(w,s,my);
    var t=el('div','theme');t.appendChild(el('small','','Tema della settimana dal '+mon.toLocaleDateString('it-IT',{day:'numeric',month:'long'})));t.appendChild(el('b','',theme));w.appendChild(t);
    var ta=el('textarea');ta.rows=3;ta.maxLength=800;ta.placeholder='La tua risposta';w.appendChild(ta);
    var sel=el('select');sel.appendChild(new Option('Allega un titolo dalla tua collezione (facoltativo)',''));
    C.items().filter(function(i){return s.cats?s.cats.indexOf(i.cat)>=0:['libri','manga','film','serie'].indexOf(i.cat)<0}).map(function(i){return String(i.title||'').slice(0,200)}).filter(Boolean).sort(function(a,b){return a.localeCompare(b,'it')}).forEach(function(n){sel.appendChild(new Option(n,n))});
    w.appendChild(sel);
    var l=el('label','sp1'),ck=el('input');ck.type='checkbox';l.appendChild(ck);l.appendChild(el('span','','Contiene spoiler'));w.appendChild(l);
    var m=el('p','msg'),send=btn('Pubblica',async function(){
      var v=ta.value.trim();if(!v){m.textContent='Scrivi qualcosa prima di pubblicare.';return}
      send.disabled=true;
      var r=await C.SB.from('theme_posts').insert({space:s.id,week:week,body:v,ref:sel.value||null,spoiler:ck.checked});
      if(r.error){send.disabled=false;m.textContent=r.error.code==='42501'?'Il tuo account è in sola lettura.':'Non pubblicato, riprova.';return}
      if(my===token)draw();
    },'pill p');
    w.appendChild(send);var me=btn('Cambia nickname ('+nick+')',askNick,'lnk');w.appendChild(me);w.appendChild(m);
    var list=el('div');list.appendChild(el('p','msg','Carico\u2026'));w.appendChild(list);
    var r=await C.SB.from('theme_posts').select('id,user_id,body,ref,spoiler,created_at,profiles(nick)').eq('space',s.id).eq('week',week).order('created_at',{ascending:false}).limit(100);
    if(my!==token)return;
    list.textContent='';
    if(r.error){list.appendChild(el('p','msg','Non riesco a caricare le risposte.'));return}
    if(!r.data.length)list.appendChild(el('p','msg','Ancora nessuna risposta: inizia tu.'));
    r.data.forEach(function(p){
      var a=el('article','post'),h=el('div','who');h.appendChild(el('span','',(p.profiles&&p.profiles.nick)||'?'));
      if(p.user_id===C.UID||C.owner){var sure=false,d=btn('Elimina',async function(){
        if(!sure){sure=true;d.textContent='Confermi?';return}
        var q=await C.SB.from('theme_posts').delete().eq('id',p.id);if(q.error){d.textContent='Errore';return}a.remove()},'lnk');h.appendChild(d)}
      a.appendChild(h);
      if(p.ref)a.appendChild(el('div','ref',p.ref));
      if(p.spoiler){var sb=btn('Spoiler: tocca per leggere',function(){sb.replaceWith(el('p','',p.body))},'lnk');a.appendChild(sb)}
      else a.appendChild(el('p','',p.body));
      list.appendChild(a);
    });
  }
  var UNITS={book:'pagina',cinema:'episodio',music:'traccia',manga:'volume'};
  function input(type,ph,val){var i=el('input');i.type=type;if(ph){i.placeholder=ph;i.setAttribute('aria-label',ph)}if(val!=null)i.value=val;return i}
  function twice(label,fn){var sure=false,b=btn(label,function(){if(!sure){sure=true;b.textContent='Confermi?';return}fn(b)},'lnk');return b}
  function day(v){return new Date(v+'T12:00:00').toLocaleDateString('it-IT',{day:'numeric',month:'long'})}
  function who(p){return (p.profiles&&p.profiles.nick)||'?'}
  async function clubs(w,s,my){
    var wait=el('p','msg','Carico\u2026');w.appendChild(wait);
    var q=await Promise.all([
      C.SB.from('clubs').select('*').eq('space',s.id).order('created_at',{ascending:false}),
      C.SB.from('club_options').select('id,user_id,title,profiles(nick)').eq('space',s.id).order('created_at',{ascending:true}),
      C.SB.from('club_votes').select('user_id,option_id').eq('space',s.id)]);
    if(my!==token)return;
    if(q.some(function(r){return r.error})){wait.textContent='Non riesco a caricare i club.';return}
    wait.remove();
    var all=q[0].data,opts=q[1].data,votes=q[2].data;
    var open=all.filter(function(c){return !c.closed}),done=all.filter(function(c){return c.closed});
    if(!open.length)w.appendChild(el('p','msg','Nessun club aperto. Proponete un titolo e votate.'));
    open.forEach(function(c){w.appendChild(card(c,my))});
    // votazione
    var v=el('section','theme');v.appendChild(el('small','','Il prossimo titolo'));
    var m=el('p','msg');
    opts.forEach(function(o){
      var n=votes.filter(function(x){return x.option_id===o.id}).length,mine=votes.some(function(x){return x.option_id===o.id&&x.user_id===C.UID});
      var row=el('div','post'),h=el('div','who');h.appendChild(el('span','',o.title));
      var b=btn((mine?'\u2713 ':'')+'Vota \u00b7 '+n,async function(){
        var r=mine?await C.SB.from('club_votes').delete().eq('space',s.id).eq('user_id',C.UID):await C.SB.from('club_votes').upsert({space:s.id,user_id:C.UID,option_id:o.id},{onConflict:'space,user_id'});
        if(r.error){m.textContent='Voto non salvato.';return}draw()});
      b.setAttribute('aria-pressed',String(mine));h.appendChild(b);row.appendChild(h);
      row.appendChild(el('div','ref','Proposto da '+who(o)));
      if(o.user_id===C.UID||C.owner)row.appendChild(twice('Togli',async function(){var r=await C.SB.from('club_options').delete().eq('id',o.id);if(r.error){m.textContent='Non rimosso.';return}draw()}));
      v.appendChild(row);
    });
    var pi=input('text','Proponi un titolo');pi.maxLength=200;pi.style.marginTop='10px';v.appendChild(pi);
    v.appendChild(btn('Proponi',async function(){var t=pi.value.trim();if(!t)return;var r=await C.SB.from('club_options').insert({space:s.id,title:t});if(r.error){m.textContent=r.error.code==='42501'?'Il tuo account è in sola lettura.':'Proposta non salvata.';return}draw()}));
    v.appendChild(m);w.appendChild(v);
    if(C.owner)w.appendChild(newClub(s,opts,votes));
    if(done.length){var ar=el('section','theme');ar.appendChild(el('small','','Archivio'));done.forEach(function(c){ar.appendChild(card(c,my,true))});w.appendChild(ar)}
  }
  function newClub(s,opts,votes){
    var f=el('section','theme');f.appendChild(el('small','','Apri un club'));
    function n(o){return votes.filter(function(x){return x.option_id===o.id}).length}
    var best=opts.slice().sort(function(a,b){return n(b)-n(a)})[0];
    var t=input('text','Titolo',best&&n(best)?best.title:'');t.maxLength=200;t.style.marginTop='8px';
    var u=el('select');u.setAttribute('aria-label','Si avanza per');['pagina','capitolo','volume','episodio','minuto','traccia'].forEach(function(x){u.appendChild(new Option('Si avanza per '+x,x))});u.value=UNITS[s.id];
    var tot=input('number','Totale (es. 320 pagine, 10 episodi)');tot.min=1;tot.max=100000;
    f.appendChild(t);f.appendChild(u);f.appendChild(tot);f.appendChild(el('small','','Scadenza (facoltativa)'));
    var d=input('date');d.setAttribute('aria-label','Scadenza');f.appendChild(d);
    var m=el('p','msg'),go=btn('Apri il club',async function(){
      var k=parseInt(tot.value,10);if(!t.value.trim()||!(k>=1&&k<=100000)){m.textContent='Servono titolo e totale.';return}
      go.disabled=true;
      var r=await C.SB.from('clubs').insert({space:s.id,title:t.value.trim(),unit:u.value,total:k,deadline:d.value||null});
      if(r.error){go.disabled=false;m.textContent='Club non creato.';return}draw()},'pill p');
    f.appendChild(go);f.appendChild(m);return f;
  }
  function party(){
    if(document.documentElement.classList.contains('lite')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    for(var n=0;n<70;n++){var p=el('i');p.style.cssText='position:fixed;z-index:70;top:-12px;width:8px;height:12px;pointer-events:none;left:'+Math.random()*100+'vw;background:hsl('+Math.floor(Math.random()*360)+' 80% 62%)';document.body.appendChild(p);
      var a=p.animate([{transform:'translate(0,0) rotate(0)'},{transform:'translate('+(Math.random()*120-60)+'px,'+(innerHeight+40)+'px) rotate('+(Math.random()*900-450)+'deg)'}],{duration:1600+Math.random()*1400,easing:'cubic-bezier(.2,.6,.6,1)'});a.onfinish=(function(x){return function(){x.remove()}})(p)}
  }
  function card(c,my,closed){
    var a=el('article',closed?'post':'theme');
    a.appendChild(el('b','',c.title));
    a.appendChild(el('small','',c.total+' '+(c.total===1?c.unit:({pagina:'pagine',capitolo:'capitoli',volume:'volumi',episodio:'episodi',minuto:'minuti',traccia:'tracce'})[c.unit])+(c.deadline?' \u00b7 entro il '+day(c.deadline):'')));
    var body=el('div');
    if(closed){var o=btn('Apri la discussione',function(){o.remove();fill()},'lnk');a.appendChild(o);a.appendChild(body)}else{a.appendChild(body);fill()}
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
          if(r.error){m.textContent='Non salvato.';return}if(k===c.total&&mine<c.total)party();fill()}));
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
          var r=await C.SB.from('club_posts').insert({club_id:c.id,at:mine,body:t});
          if(r.error){send.disabled=false;m.textContent=r.error.code==='42501'?'Il tuo account è in sola lettura.':'Non pubblicato.';return}fill()},'pill p');
        body.appendChild(send);
      }
      if(C.owner){
        if(!closed)body.appendChild(twice('Chiudi il club (va in archivio)',async function(){var r=await C.SB.from('clubs').update({closed:true}).eq('id',c.id);if(r.error){m.textContent='Non chiuso.';return}draw()}));
        body.appendChild(twice('Elimina il club',async function(){var r=await C.SB.from('clubs').delete().eq('id',c.id);if(r.error){m.textContent='Non eliminato.';return}draw()}));
      }
      body.appendChild(m);
    }
    return a;
  }
  function casa(w,my){
    var go=function(){if(my===token)window.Casa.render(w,C,function(){return my===token&&!box.hidden})};
    if(window.Casa)return go();
    var sc=el('script');sc.src='casa.js';sc.onload=go;sc.onerror=function(){sc.remove();w.appendChild(el('p','msg','Non riesco a caricare: controlla la connessione.'))};document.body.appendChild(sc);
  }
  window.Spazi={open:async function(ctx){
    C=ctx;var w=shell();w.appendChild(el('p','msg','Carico\u2026'));
    var a=await C.SB.from('profiles').select('nick').eq('user_id',C.UID),o=await C.SB.rpc('is_owner');
    C.owner=o&&o.data===true;
    if(box.hidden)return;
    if(a.error){w.lastChild.textContent='Non riesco a collegarmi. Riprova tra poco.';return}
    nick=a.data&&a.data[0]?a.data[0].nick:null;
    if(nick)draw();else askNick();
  }};
})();
