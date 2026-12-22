/* Scaffale: Casa (novità, eventi, prestiti, riepilogo dell'anno) */
(function(){
  var view='novita';
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function btn(x,fn,c){var b=el('button',c||'pill',x);b.type='button';b.onclick=fn;return b}
  function when(v){return new Date(v).toLocaleString('it-IT',{weekday:'short',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})}
  var SPACE={book:'BookSpace',cinema:'CinemaSpace',music:'MusicSpace',manga:'MangaSpace'};
  function twice(label,fn){var s=false,b=btn(label,function(){if(!s){s=true;b.textContent='Confermi?';return}fn()},'lnk');return b}
  function ics(ev){
    function f(d){return d.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'}
    function x(v){return String(v||'').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/([,;])/g,'\\$1')}
    var a=new Date(ev.starts_at),z=new Date(a.getTime()+72e5);
    var t=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Scaffale//IT','BEGIN:VEVENT','UID:'+ev.id+'@scaffale','DTSTAMP:'+f(new Date()),'DTSTART:'+f(a),'DTEND:'+f(z),'SUMMARY:'+x(ev.title),'LOCATION:'+x(ev.place),'END:VEVENT','END:VCALENDAR'].join('\r\n');
    var l=el('a');l.href=URL.createObjectURL(new Blob([t],{type:'text/calendar'}));l.download='evento.ics';document.body.appendChild(l);l.click();l.remove();
  }
  window.Casa={render:async function(w,C,alive){
    var body=el('div'),sub=el('div','tabs'),run=0;
    [['novita','Novità'],['eventi','Eventi'],['prestiti','Prestiti'],['anno','Il nostro anno']].forEach(function(v){
      var b=btn(v[1],function(){view=v[0];[].forEach.call(sub.children,function(c){c.setAttribute('aria-pressed',String(c===b))});show()});b.setAttribute('aria-pressed',String(view===v[0]));sub.appendChild(b)});
    w.appendChild(sub);w.appendChild(body);
    function show(){var my=++run;body.textContent='';body.appendChild(el('p','msg','Carico\u2026'));
      var live=function(){return alive()&&my===run};
      ({novita:news,eventi:events,prestiti:loans,anno:year})[view](live).catch(function(){if(live()){body.textContent='';body.appendChild(el('p','msg','Non riesco a caricare. Riprova.'))}})}
    function need(r){if(r.error)throw r.error;return r.data||[]}
    async function news(live){
      var d=need(await C.SB.rpc('home_feed'));if(!live())return;body.textContent='';
      if(!d.length)body.appendChild(el('p','msg','Niente di nuovo negli ultimi 30 giorni.'));
      d.forEach(function(n){
        var who=n.nick||'Qualcuno',t={tema:who+' ha risposto al tema in '+(SPACE[n.what]||'uno Spazio'),commento:who+' ha commentato nel club «'+n.what+'»',proposta:who+' propone «'+n.what+'»',club:'Nuovo club: «'+n.what+'»',evento:who+' organizza «'+n.what+'»',titolo:who+' ha aggiunto «'+n.what+'»'}[n.kind];
        if(!t)return;var p=el('div','post');p.appendChild(el('div','',t));p.appendChild(el('div','ref',when(n.at)));body.appendChild(p)});
    }
    async function events(live){
      var q=await Promise.all([C.SB.from('events').select('id,user_id,title,starts_at,place,profiles!events_user_id_fkey(nick)').gte('starts_at',new Date(Date.now()-864e5).toISOString()).order('starts_at',{ascending:true}),C.SB.from('event_rsvps').select('event_id,user_id,profiles(nick)')]);
      var ev=need(q[0]),rs=need(q[1]);if(!live())return;body.textContent='';var m=el('p','msg');
      if(!ev.length)body.appendChild(el('p','msg','Nessun evento in programma.'));
      ev.forEach(function(e){
        var a=el('article','theme'),go=rs.filter(function(r){return r.event_id===e.id}),mine=go.some(function(r){return r.user_id===C.UID});
        a.appendChild(el('b','',e.title));a.appendChild(el('small','',when(e.starts_at)+(e.place?' \u00b7 '+e.place:'')));
        a.appendChild(el('p','msg',go.length?'Partecipano: '+go.map(function(r){return (r.profiles&&r.profiles.nick)||'?'}).join(', '):'Ancora nessuno'));
        var j=btn(mine?'\u2713 Partecipo':'Partecipo',async function(){var r=mine?await C.SB.from('event_rsvps').delete().eq('event_id',e.id).eq('user_id',C.UID):await C.SB.from('event_rsvps').insert({event_id:e.id});if(r.error){m.textContent='Non salvato.';return}show()});
        a.appendChild(j);a.appendChild(btn('Nel calendario',function(){ics(e)},'lnk'));
        if(e.user_id===C.UID||C.owner)a.appendChild(twice('Elimina',async function(){var r=await C.SB.from('events').delete().eq('id',e.id);if(r.error){m.textContent='Non eliminato.';return}show()}));
        body.appendChild(a)});
      var f=el('section','theme');f.appendChild(el('small','','Organizza una serata'));
      function inp(type,label,max){var i=el('input');i.type=type;i.placeholder=label;i.setAttribute('aria-label',label);if(max)i.maxLength=max;f.appendChild(i);return i}
      var t=inp('text','Cosa (es. serata film)',120),d=inp('datetime-local','Quando'),p=inp('text','Dove (facoltativo)',160);
      f.appendChild(btn('Crea evento',async function(){var x=new Date(d.value);if(!t.value.trim()||isNaN(x)){m.textContent='Servono titolo e data.';return}
        var r=await C.SB.from('events').insert({title:t.value.trim(),starts_at:x.toISOString(),place:p.value.trim()||null});if(r.error){m.textContent='Evento non creato.';return}show()},'pill p'));
      body.appendChild(f);body.appendChild(m);
    }
    async function loans(live){
      var q=await Promise.all([C.SB.from('profiles').select('user_id,nick,share_titles'),C.SB.from('loan_requests').select('*').order('created_at',{ascending:false}).limit(50),C.SB.rpc('lend_catalog')]);
      var prof=need(q[0]),req=need(q[1]),cat=need(q[2]);if(!live())return;body.textContent='';var m=el('p','msg');
      var me=prof.filter(function(p){return p.user_id===C.UID})[0]||{},name=function(id){var p=prof.filter(function(x){return x.user_id===id})[0];return p?p.nick:'?'};
      var l=el('label','sp1'),ck=el('input');ck.type='checkbox';ck.checked=!!me.share_titles;l.appendChild(ck);l.appendChild(el('span','','Mostra i miei titoli agli altri (prestiti e novità). Note, prezzi e voti restano privati.'));
      ck.onchange=async function(){var r=await C.SB.from('profiles').update({share_titles:ck.checked}).eq('user_id',C.UID);if(r.error){ck.checked=!ck.checked;m.textContent='Non salvato.'}};
      body.appendChild(l);body.appendChild(m);
      var LAB={pending:'in attesa',accepted:'in prestito',declined:'rifiutata',returned:'restituito',cancelled:'annullata'};
      req.filter(function(r){return r.status==='pending'||r.status==='accepted'}).forEach(function(r){
        var mine=r.owner_id===C.UID,a=el('div','post');a.appendChild(el('div','',mine?name(r.requester_id)+' ti chiede «'+r.title+'»':'Hai chiesto «'+r.title+'» a '+name(r.owner_id)));a.appendChild(el('div','ref',LAB[r.status]));
        function act(t,s){a.appendChild(btn(t,async function(){var x=await C.SB.rpc('answer_loan',{p_id:r.id,p_status:s});if(x.error||x.data!==true){m.textContent='Non salvato.';return}show()}))}
        if(mine&&r.status==='pending'){act('Presto','accepted');act('No','declined')}
        if(mine&&r.status==='accepted')act('È tornato','returned');
        if(!mine&&r.status==='pending')act('Annulla','cancelled');
        body.appendChild(a)});
      var norm=function(s){return String(s||'').toLowerCase().trim()},have={};C.items().forEach(function(i){have[i.cat+'|'+norm(i.title)]=1});
      var s=el('input');s.type='text';s.placeholder='Cerca tra i titoli degli altri';s.setAttribute('aria-label',s.placeholder);body.appendChild(s);
      var list=el('div');body.appendChild(list);
      function draw(){list.textContent='';var k=norm(s.value),rows=cat.filter(function(x){return !k||norm(x.title+' '+x.credit+' '+x.nick).indexOf(k)>=0});
        if(!cat.length)list.appendChild(el('p','msg','Nessuno ha ancora condiviso i propri titoli.'));
        rows.slice(0,60).forEach(function(x){var a=el('div','post'),h=el('div','who');h.appendChild(el('span','',x.title));
          var asked=req.some(function(r){return r.piece_id===x.id&&r.requester_id===C.UID&&(r.status==='pending'||r.status==='accepted')});
          var b=btn(asked?'Chiesto':'Chiedi',async function(){b.disabled=true;var r=await C.SB.rpc('request_loan',{p_piece:x.id});if(r.error||r.data!==true){b.disabled=false;m.textContent='Richiesta non inviata.';return}show()});b.disabled=asked;h.appendChild(b);a.appendChild(h);
          a.appendChild(el('div','ref',x.nick+(x.credit?' \u00b7 '+x.credit:'')+(have[x.cat+'|'+norm(x.title)]?' \u00b7 ce l\u2019hai anche tu':'')));list.appendChild(a)});
        if(rows.length>60)list.appendChild(el('p','msg','Altri '+(rows.length-60)+': scrivi per filtrare.'))}
      s.oninput=draw;draw();
    }
    async function year(live){
      var y=new Date().getFullYear(),d=need(await C.SB.rpc('group_recap',{y:y}));if(!live())return;body.textContent='';
      var line=function(r){return r.answers+' risposte \u00b7 '+r.comments+' commenti'+(r.added!=null?' \u00b7 '+r.added+' titoli aggiunti':'')};
      var t=el('section','theme');t.appendChild(el('small','','Il nostro '+y));d.forEach(function(r){var p=el('div','post');p.appendChild(el('b','',r.nick));p.appendChild(el('div','ref',line(r)));t.appendChild(p)});body.appendChild(t);
      body.appendChild(btn('Salva come immagine',function(){
        var c=el('canvas'),n=Math.min(d.length,12);c.width=1080;c.height=300+n*130;var g=c.getContext('2d');
        g.fillStyle='#16130f';g.fillRect(0,0,c.width,c.height);g.fillStyle='#f2ebdd';g.font='bold 76px Georgia,serif';g.fillText('Il nostro '+y,70,150);
        d.slice(0,n).forEach(function(r,i){var yy=270+i*130;g.fillStyle='#f2ebdd';g.font='bold 44px sans-serif';g.fillText(r.nick,70,yy);g.fillStyle='#b5a993';g.font='32px sans-serif';g.fillText(line(r),70,yy+48)});
        c.toBlob(function(b){var a=el('a');a.href=URL.createObjectURL(b);a.download='scaffale-'+y+'.png';document.body.appendChild(a);a.click();a.remove()});
      },'pill p'));
    }
    show();
  }};
})();
