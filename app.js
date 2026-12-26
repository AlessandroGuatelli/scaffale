  var SB_URL='https://jfgfysvunjghcfmneapr.supabase.co',SB_KEY='sb_publishable_tcYIJASW7MYrCf_-BKiFhg_yH9ZUuGn';
  var SPID='0b078406740c43b7bade33f3a1b186ad',SPRED=location.origin+location.pathname,SPSC='streaming user-read-email user-read-private user-modify-playback-state user-read-playback-state';
  var PUB=(new URLSearchParams(location.search)).get('g')||'';if(PUB)document.documentElement.classList.add('pub');
  var SB=window.supabase.createClient(SB_URL,SB_KEY),UID=null,CACHE=new Map(),SUBS=[];
  function coverUrl(id){
    if(!id)return '';
    if(/^https?:/.test(id))return id;
    return SB_URL+'/storage/v1/object/public/covers/'+String(id).split('/').map(encodeURIComponent).join('/');
  }
  var XKEYS=['saga','pages','pageNow','publisher','genre','quotes','vTot','vOwn','vRead','note','dStart','dEnd','sSeason','sEp','platform','cond','price','value','favT','loanTo','loanDate','tags','tk','tkd','trl','gig','fav'];
  function toRow(id,d){var ex={};XKEYS.forEach(function(k){var v=d[k];if(v==null||v===''||(Array.isArray(v)&&!v.length))return;ex[k]=v});return {extra:ex,id:id,cat:d.cat,title:d.title,credit:d.credit||'',year:d.year||null,status:d.status||null,prog:d.prog||'todo',rating:d.rating||null,plays:d.plays||0,cover:d.coverId||null,spotify_url:d.spotifyUrl||null,created_at:new Date(d.createdAt||Date.now()).toISOString()}}
  function fromRow(r){var o={id:r.id,cat:r.cat,title:r.title,credit:r.credit||'',status:r.status,prog:r.prog,plays:r.plays||0,createdAt:Date.parse(r.created_at)};if(r.year)o.year=r.year;if(r.rating)o.rating=r.rating;if(r.cover)o.coverId=r.cover;if(r.spotify_url)o.spotifyUrl=r.spotify_url;if(r.extra&&typeof r.extra==='object')XKEYS.forEach(function(k){if(r.extra[k]!=null)o[k]=r.extra[k]});return o}
  function emit(){var snap={docs:Array.from(CACHE.values()).map(function(it){return {id:it.id,data:function(){var o=Object.assign({},it);delete o.id;return o}}})};SUBS.forEach(function(f){f(snap)})}
  async function loadAll(){
    var r;
    if(PUB){r=await SB.rpc('public_gallery',{t:PUB});if(r.error)throw r.error;CACHE.clear();(r.data||[]).forEach(function(x){CACHE.set(x.id,fromRow(x))});return}
    try{r=await SB.from('pieces').select('*').limit(2000)}catch(e){r={error:e}}
    if(r.error){
      var raw=null;try{raw=JSON.parse(localStorage.getItem('pieces_cache_'+UID)||'null')}catch(e){}
      if(raw&&raw.length){CACHE.clear();raw.forEach(function(x){CACHE.set(x.id,fromRow(x))});OFFLINE=true;pendApply();return}
      throw r.error;
    }
    OFFLINE=false;CACHE.clear();r.data.forEach(function(x){CACHE.set(x.id,fromRow(x))});
    try{localStorage.setItem('pieces_cache_'+UID,JSON.stringify(r.data))}catch(e){}
    pendApply();
  }
  var OFFLINE=false;
  /* ---------- modifiche rapide: restano in coda finché il server non le conferma ---------- */
  var PEND={},PUID=null,PSEQ=0,PCHAIN=Promise.resolve(),TOAST=null;
  function pendLoad(){if(PUID===UID)return;PUID=UID;try{PEND=JSON.parse(localStorage.getItem('pend_'+UID)||'{}')||{}}catch(e){PEND={}}}
  function pendStore(){try{if(Object.keys(PEND).length)localStorage.setItem('pend_'+UID,JSON.stringify(PEND));else localStorage.removeItem('pend_'+UID)}catch(e){}}
  function toast(text,retry){
    if(!TOAST){
      if(!text)return;
      TOAST=document.createElement('div');TOAST.setAttribute('role','status');
      TOAST.style.cssText='position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 10px);z-index:200;max-width:520px;margin:0 auto;padding:10px 14px;border-radius:14px;border:1.5px solid #E5C07B;background:#211b14;color:#F2EBDD;font-size:14px;display:flex;gap:10px;align-items:center;justify-content:space-between';
      document.body.appendChild(TOAST);
    }
    TOAST.textContent='';TOAST.style.display=text?'flex':'none';if(!text)return;
    var t=document.createElement('span');t.textContent=text;TOAST.appendChild(t);
    var b=document.createElement('button');b.type='button';b.textContent=retry?'Riprova':'Chiudi';
    b.style.cssText='flex:none;background:none;border:1px solid currentColor;border-radius:999px;padding:6px 12px;color:inherit';
    b.onclick=function(){TOAST.style.display='none';if(retry)pendFlush()};TOAST.appendChild(b);
  }
  async function pendSend(id){
    var p=PEND[id];if(!p)return;
    var ok=false,gone=false;
    try{
      var ses=(await SB.auth.getSession()).data.session;
      if(ses&&ses.user.id===UID){
        /* update e non upsert: un titolo eliminato altrove non deve ricomparire */
        var r=await SB.from('pieces').update(p.row).eq('id',id).select('id');
        if(!r.error){if(r.data&&r.data.length)ok=true;else gone=true}
      }
    }catch(e){}
    if(!PEND[id]||PEND[id].n!==p.n)return;
    if(ok||gone){delete PEND[id];pendStore()}
    if(gone)toast('Una modifica non è stata salvata: il titolo non c\u2019è più o non puoi modificarlo.');
    else if(!ok)toast('Modifica non ancora salvata. Riprovo appena torna la connessione.',true);
    else if(!Object.keys(PEND).length)toast('');
  }
  function pendQueue(id){PCHAIN=PCHAIN.then(function(){return pendSend(id)}).catch(function(){});return PCHAIN}
  function pendFlush(){if(PUB||!UID)return PCHAIN;pendLoad();Object.keys(PEND).forEach(pendQueue);return PCHAIN}
  function pendDone(id){pendLoad();if(!PEND[id])return;delete PEND[id];pendStore();if(!Object.keys(PEND).length)toast('')}
  function pendApply(){pendLoad();Object.keys(PEND).forEach(function(id){if(CACHE.has(id))CACHE.set(id,fromRow(PEND[id].row))});pendFlush()}
  window.addEventListener('online',function(){pendFlush()});
  setInterval(function(){if(!document.hidden&&Object.keys(PEND).length)pendFlush()},30000);
  /* via dal dispositivo le chiavi e le copie dell'account che esce (le modifiche in coda restano, legate al suo id) */
  function wipeLocal(){try{Object.keys(localStorage).forEach(function(k){if(/^(k_|sp_|nov_|pieces_cache_)/.test(k)||k==='goals'||k==='dgtoken'||k==='recSeen')localStorage.removeItem(k)})}catch(e){}}
  if('serviceWorker' in navigator&&location.protocol==='https:'){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})})}
  var dbShim={
    doc:function(path){var id=path.split('/')[1];return {
      set:async function(d){await PCHAIN;var row=toRow(id,d),r=await SB.from('pieces').upsert(row,{onConflict:'id'});if(r.error){if(String(r.error.message).indexOf('limite titoli')>=0)toast('Hai raggiunto il limite di titoli impostato dall\u2019amministratore.');throw r.error}pendDone(id);CACHE.set(id,fromRow(row));emit()},
      save:function(d){if(PUB)return Promise.resolve();pendLoad();var row=toRow(id,d);PEND[id]={n:Date.now()+'.'+(++PSEQ),row:row};pendStore();CACHE.set(id,fromRow(row));emit();return pendQueue(id)},
      delete:async function(){await PCHAIN;var r=await SB.from('pieces').delete().eq('id',id);if(r.error)throw r.error;pendDone(id);CACHE.delete(id);emit()}}},
    collection:function(){return {onSnapshot:function(ok,err){SUBS.push(ok);loadAll().then(emit,function(e){if(err)err(e)})}}}
  };
  var assetsShim={upload:async function(blob){var path=UID+'/'+Date.now()+'.jpg',r=await SB.storage.from('covers').upload(path,blob,{contentType:'image/jpeg'});if(r.error)throw r.error;return {id:path}}};
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&UID&&SUBS.length)loadAll().then(emit,function(){})});
  /* ritorno da Spotify */
  var SPREADY=(async function(){
    var q=new URLSearchParams(location.search),code=q.get('code');
    if(!code)return;
    history.replaceState(null,'',location.pathname);
    try{
      var r=await fetch('https://accounts.spotify.com/api/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:SPID,grant_type:'authorization_code',code:code,redirect_uri:SPRED,code_verifier:localStorage.getItem('sp_v')||''})});
      var j=await r.json();
      if(j.access_token){localStorage.setItem('sp_tok',JSON.stringify({a:j.access_token,r:j.refresh_token,e:Date.now()+j.expires_in*1000}));localStorage.setItem('sp_new','1')}
    }catch(e){}
  })();
  var INV='';try{INV=new URLSearchParams(location.search).get('invite');if(INV)localStorage.setItem('invite',INV)}catch(e){}
  async function isMember(){try{var r=await SB.rpc('is_member');return r.error?true:r.data!==false}catch(e){return true}}
  async function redeem(c){try{var r=await SB.rpc('redeem_invite',{c:c});return r.error?null:r.data===true}catch(e){return null}}
  async function memberGate(){
    if(await isMember()){try{localStorage.removeItem('invite')}catch(e){}return}
    var saved='';try{saved=localStorage.getItem('invite')||''}catch(e){}
    if(saved&&await redeem(saved)){try{localStorage.removeItem('invite')}catch(e){}return}
    await new Promise(function(res){
      var ov=document.getElementById('gate'),inp=document.getElementById('gcode'),er=document.getElementById('gerr');ov.hidden=false;inp.value=saved;
      if(saved)er.textContent='Questo codice non è più valido. Chiedine uno nuovo.';
      SB.rpc('my_status').then(function(q){if(q&&q.data==='suspended'){er.textContent='Il tuo accesso è stato sospeso dall\u2019amministratore.';inp.disabled=true;document.getElementById('gok').disabled=true}},function(){});
      document.getElementById('gform').addEventListener('submit',async function(e){
        e.preventDefault();var v=inp.value.trim();if(!v)return;er.textContent='Controllo\u2026';
        var ok=await redeem(v);
        if(ok){try{localStorage.removeItem('invite')}catch(x){}ov.hidden=true;res()}
        else er.textContent=ok===false?'Codice non valido, già usato o scaduto.':'Non riesco a controllare il codice. Riprova.';
      });
      document.getElementById('gout').onclick=async function(){try{localStorage.removeItem('invite')}catch(e){}await SB.auth.signOut();wipeLocal();location.reload()};
      document.getElementById('gdel').onclick=function(){var b=this;if(!b.dataset.sure){b.dataset.sure='1';b.textContent='Tocca ancora per eliminare l\u2019account';return}deleteAccount(er)};
    });
  }
  async function deleteAccount(log){
    log.textContent='Elimino i tuoi dati\u2026';
    try{
      var bk=SB.storage.from('covers');
      for(var n=0;n<50;n++){var l=await bk.list(UID,{limit:100});if(l.error||!l.data||!l.data.length)break;var rm=await bk.remove(l.data.map(function(f){return UID+'/'+f.name}));if(rm.error)break}
      var r=await SB.rpc('delete_me');
      if(r.error){log.textContent=/owner/.test(r.error.message)?'Sei il proprietario dell\u2019app: il tuo account non si elimina da qui.':'Non sono riuscito a eliminare l\u2019account. Riprova.';return}
      try{await SB.auth.signOut({scope:'local'})}catch(e){}
      wipeLocal();try{localStorage.removeItem('invite');localStorage.removeItem('pend_'+UID)}catch(e){}PEND={};
      location.href=location.origin+location.pathname;
    }catch(e){log.textContent='Non sono riuscito a eliminare l\u2019account. Riprova.'}
  }
  var AUTH_READY=(async function(){
    if(PUB)return;
    var g=await SB.auth.getSession(),s=g.data.session;
    if(!s){
      /* sessione assente (uscita o scaduta): niente resti dell'account precedente */
      if(!g.error)wipeLocal();
      await new Promise(function(res){
        var ov=document.getElementById('auth'),er=document.getElementById('aerr');ov.hidden=false;
        function done(ses){UID=ses.user.id;ov.hidden=true;res()}
        async function go(up){
          var em=document.getElementById('aem').value.trim(),pw=document.getElementById('apw').value;
          if(!em||pw.length<6){er.textContent='Inserisci email o nickname e una password di almeno 6 caratteri.';return}
          if(em.indexOf('@')<0){if(up){er.textContent='Per creare un account con nickname usa «Ho un invito».';return}em=em.toLowerCase()+'@scaffale.invalid'}
          er.textContent='Un attimo…';
          var r=up?await SB.auth.signUp({email:em,password:pw,options:{emailRedirectTo:location.origin+location.pathname}}):await SB.auth.signInWithPassword({email:em,password:pw});
          if(r.error){er.textContent=r.error.message==='Invalid login credentials'?'Email o password errate.':r.error.message;return}
          if(r.data&&r.data.session){done(r.data.session)}else{er.textContent='Ti ho scritto una email: conferma l\u2019indirizzo e poi accedi.'}
        }
        document.getElementById('aform').addEventListener('submit',function(e){e.preventDefault();go(false)});
        document.getElementById('asu').onclick=function(){go(true)};
        var af=document.getElementById('aform'),nf=document.getElementById('nform'),ne=document.getElementById('nerr'),nk=document.getElementById('nok');
        function nickView(on){af.hidden=on;nf.hidden=!on}
        document.getElementById('ank').onclick=function(){nickView(true)};
        document.getElementById('nback').onclick=function(){nickView(false)};
        if(INV){document.getElementById('ncode').value=INV;nickView(true)}
        var WHY={code:'Codice non valido, già usato o scaduto.',nick:'Nickname: 3\u201320 caratteri, solo lettere, numeri, punto, trattino.',password:'La password deve avere da 8 a 72 caratteri.',taken:'Nickname già preso, scegline un altro.'};
        nf.addEventListener('submit',async function(e){
          e.preventDefault();
          var nick=document.getElementById('nnick').value.trim(),pw=document.getElementById('npw').value;
          nk.disabled=true;ne.textContent='Un attimo…';
          try{
            var r=await SB.functions.invoke('nick-signup',{body:{code:document.getElementById('ncode').value,nick:nick,password:pw}});
            if(r.error){var j=null;try{j=await r.error.context.json()}catch(x){}ne.textContent=WHY[j&&j.error]||'Non riuscito, riprova tra poco.';return}
            var l=await SB.auth.signInWithPassword({email:nick.toLowerCase()+'@scaffale.invalid',password:pw});
            if(l.error){ne.textContent='Account creato: torna indietro e accedi con il nickname.';return}
            localStorage.removeItem('invite');done(l.data.session);
          }finally{nk.disabled=false}
        });
        var gb=document.getElementById('agg');
        if(gb)gb.onclick=async function(){
          er.textContent='Ti porto su Google…';
          var r=await SB.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}});
          if(r.error)er.textContent=r.error.message;
        };
      });
    }else{UID=s.user.id}
    await memberGate();
  })();
  window.claude={use:async function(n){await AUTH_READY;if(n==='db')return dbShim;if(n==='assets')return assetsShim;throw new Error('no')}};
(function(){
  var CATS=[
    {id:'libri',name:'Libri',short:'Libri',credit:'Autore',ratio:'2 / 3',iw:'clamp(140px,38vw,215px)',
     pal:[['#2F4A3E','#F4F2EE'],['#7A2E2E','#F4F2EE'],['#2B3A55','#F4F2EE'],['#5A4630','#F4F2EE'],['#3E2F4F','#F4F2EE'],['#E9DCCB','#17171A']]},
    {id:'manga',name:'Manga',short:'Manga',credit:'Mangaka',ratio:'11 / 16',iw:'clamp(128px,35vw,196px)',
     pal:[['#2B2D42','#F2EBDD'],['#8D2B2B','#F2EBDD'],['#1F3B4D','#F2EBDD'],['#3F3A2E','#F2EBDD'],['#4A2A5B','#F2EBDD'],['#F1E4C8','#17171A']]},
    {id:'film',name:'Film',short:'Film',credit:'Regista',ratio:'2 / 3',iw:'clamp(140px,38vw,215px)',
     pal:[['#2B2118','#F2EBDD'],['#5A1F1F','#F2EBDD'],['#16283D','#F2EBDD'],['#3B3A1C','#F2EBDD'],['#1F1F24','#F2EBDD'],['#E8D9B5','#17171A']]},
    {id:'serie',name:'Serie TV',short:'Serie',credit:'Rete',ratio:'2 / 3',iw:'clamp(140px,38vw,215px)',
     pal:[['#123B3A','#F2EBDD'],['#4A1F3D','#F2EBDD'],['#27324F','#F2EBDD'],['#5A3A1A','#F2EBDD'],['#202B1E','#F2EBDD'],['#D9E3DA','#17171A']]},
    {id:'cd',name:'CD',short:'CD',credit:'Artista',ratio:'1 / 1',iw:'clamp(160px,44vw,250px)',
     pal:[['#DDE6DA','#17171A'],['#E9E3C9','#17171A'],['#D7E3EA','#17171A'],['#EBDDE6','#17171A'],['#F0DCC8','#17171A']]},
    {id:'vinili',name:'Vinili',short:'Vinili',credit:'Artista',ratio:'1 / 1',iw:'clamp(160px,44vw,250px)',
     pal:[['#E8C9C9','#17171A'],['#C9D6E8','#17171A'],['#E8E2C9','#17171A'],['#CFE8D3','#17171A'],['#2A2A2E','#F4F2EE']]},
    {id:'giochi',name:'Videogiochi',short:'Giochi',credit:'Studio',ratio:'3 / 4',iw:'clamp(136px,37vw,205px)',
     pal:[['#1D2A44','#F4F2EE'],['#2F1F4A','#F4F2EE'],['#123F33','#F4F2EE'],['#5A1E2A','#F4F2EE'],['#20242B','#F4F2EE'],['#DCE3F0','#17171A']]}
  ];
  var items=[],query='',stf='all',sortKey='title',mcp=null,db=null,assets=null,editing=null,coverId=null,ready=false,enter=true;
  var stages=[],activeId={},io=null,holdItem=null;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $=function(i){return document.getElementById(i)};
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}

  /* ---------- v2: icone, tema, colori ---------- */
  var IC_PLAY='<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',IC_PAUSE='<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
  var IC_DEV='<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>';
  var IC_SUN='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/></svg>';
  var IC_MOON='<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 019.5 4 8.5 8.5 0 1020 14.5z"/></svg>';
  var IC_EXIT='<svg viewBox="0 0 24 24"><path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/></svg>';
  function ink(c){var m=/(\d+)\D+(\d+)\D+(\d+)/.exec(c||'');if(!m)return '#F4F2EE';return (.299*m[1]+.587*m[2]+.114*m[3])>150?'#17171A':'#F4F2EE'}
  var thBtn=el('button','pill ic');thBtn.type='button';thBtn.id='thBtn';
  thBtn.setAttribute('aria-label','Colori e tema');thBtn.innerHTML=IC_SUN;thBtn.onclick=function(){window.Temi&&window.Temi.open()};
  document.querySelector('.tr').insertBefore(thBtn,document.getElementById('sBtn'));
  var rio=null;
  function revealAll(root,animate){
    var els=root.querySelectorAll('.rv');
    if(!animate||!('IntersectionObserver' in window)){for(var i=0;i<els.length;i++)els[i].classList.add('in');return}
    if(rio)rio.disconnect();
    rio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');rio.unobserve(e.target)}})},{threshold:.15});
    for(var j=0;j<els.length;j++)rio.observe(els[j]);
  }
  function cat(id){return CATS.filter(function(c){return c.id===id})[0]||CATS[0]}
  function hash(s){var h=0;for(var i=0;i<s.length;i++){h=(h*31+s.charCodeAt(i))|0}return Math.abs(h)}
  function colors(it){var c=cat(it.cat);var p=c.pal[hash(it.title+(it.credit||''))%c.pal.length];return {bg:p[0],fg:p[1]}}
  var tgf='all';
  function refreshTags(){
    var sel=$('tgf');if(!sel)return;var set={};items.forEach(function(i){(i.tags||[]).forEach(function(t){set[t]=1})});
    var ks=Object.keys(set).sort(function(a,b){return a.localeCompare(b,'it',{numeric:true})});
    if(tgf!=='all'&&!set[tgf])tgf='all';
    sel.textContent='';var o=document.createElement('option');o.value='all';o.textContent='Tutti i tag';sel.appendChild(o);
    ks.forEach(function(k){var x=document.createElement('option');x.value=k;x.textContent='#'+k;sel.appendChild(x)});sel.value=tgf;sel.hidden=!ks.length;
  }
  function visible(c){
    var q=query.trim().toLowerCase();
    return items.filter(function(i){
      return i.cat===c.id&&(tgf==='all'||(i.tags||[]).indexOf(tgf)>=0)&&(stf==='all'||(i.status||'own')===stf)&&(!q||(i.title+' '+(i.credit||'')).toLowerCase().indexOf(q)>=0)
    }).sort(function(a,b){
      var t=a.title.localeCompare(b.title,'it',{numeric:true});
      if(sortKey==='credit')return (a.credit||'~').localeCompare(b.credit||'~','it',{numeric:true})||((a.year||0)-(b.year||0))||t;
      if(sortKey==='year')return ((b.year||0)-(a.year||0))||t;
      if(sortKey==='rating')return ((b.rating||0)-(a.rating||0))||t;
      if(sortKey==='recent')return ((b.createdAt||0)-(a.createdAt||0))||t;
      return t;
    });
  }

  /* ---------- extra: progresso, voto, link, anno, suono ---------- */
  var PROG={libri:['Da leggere','Lo sto leggendo','Letto'],giochi:['Da giocare','Ci sto giocando','Finito'],manga:['Da leggere','Lo sto leggendo','Letto'],film:['Da vedere','Lo sto guardando','Visto'],serie:['Da vedere','Lo sto guardando','Visto'],cd:['Da ascoltare','In ascolto','Ascoltato'],vinili:['Da ascoltare','In ascolto','Ascoltato']};
  var MESI=['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
  function fatti(c,n){var w=PROG[c][2].toLowerCase();return n===1?w:w.replace(/o$/,'i')}
  function stars(n){n=n|0;return n>0?'★★★★★'.slice(0,n)+'☆☆☆☆☆'.slice(0,5-n):''}
  function holdLine(it){return [it.credit,it.year,it.status==='wish'?'Lista desideri':''].filter(Boolean).join(' · ')}
  function infoLine(it){
    var p=[];if(it.credit)p.push(it.credit);if(it.year)p.push(it.year);if(it.rating)p.push(stars(it.rating));
    if(it.prog==='doing'||it.prog==='done')p.push(PROG[it.cat][it.prog==='doing'?1:2]);
    if(it.cat==='libri'&&it.pageNow&&it.prog!=='done')p.push('p. '+it.pageNow+(it.pages?'/'+it.pages:''));
    if(it.cat==='serie'&&it.sSeason&&it.prog!=='done')p.push('S'+it.sSeason+(it.sEp?' E'+it.sEp:''));
    if(it.cat==='manga'&&(it.vTot||it.vOwn||it.vRead))p.push('vol. '+(it.vRead||0)+(it.vTot?'/'+it.vTot:'')+' letti');
    if(it.status==='wish')p.push('Lista desideri');
    return p.join(' · ');
  }
  function linkFor(it){
    var q=encodeURIComponent((it.title+' '+(it.credit||'')).trim());
    if(it.cat==='cd'||it.cat==='vinili'){
      if(it.spotifyUrl&&/^https:\/\/open\.spotify\.com\/album\/[A-Za-z0-9]+$/.test(it.spotifyUrl))return it.spotifyUrl;
      return 'https://open.spotify.com/search/'+q;
    }
    return 'https://www.google.com/search?q='+q+'+'+encodeURIComponent({libri:'libro',manga:'manga',film:'film',serie:'serie tv',cd:'album cd',vinili:'vinile',giochi:'videogioco'}[it.cat]||'');
  }
  function setLink(a,it){a.href=linkFor(it);a.textContent='Scheda e recensioni';a.onclick=function(e){e.preventDefault();infoOpen(it)};if(a.id==='hInfo'||a.id==='hLink')a.classList.toggle('dup',CARD.open)}
  function infoOpen(it,into){
    function go(){if(into&&!into.isConnected)return;window.Info.open(it,{link:linkFor(it),tm:function(p,q){return getKey('tmdb').then(function(k){if(k)return tmReq(p,q);q=Object.assign({},q);return shared('tmdb',p,q).catch(function(){return null})})}},into)}
    if(window.Info)return go();
    var sc=document.createElement('script');sc.src='info.js';sc.onload=go;sc.onerror=function(){sc.remove();if(!into)window.open(linkFor(it),'_blank','noopener')};document.body.appendChild(sc);
  }
  function dataOf(it){var d={};Object.keys(it).forEach(function(k){if(k!=='id')d[k]=it[k]});return d}
  function miniCard(it,label){
    var b=el('button','mini');b.type='button';b.setAttribute('aria-label',label+': '+it.title);
    var cv=coverNode(it);cv.style.width='64px';cv.style.aspectRatio=cat(it.cat).ratio;cv.style.flex='none';cv.style.border='1.5px solid rgba(255,255,255,.25)';
    b.appendChild(cv);
    var t=el('div','mt');t.appendChild(el('span','ml',label));t.appendChild(el('b','',it.title));
    var s=[it.credit,it.year].filter(Boolean).join(' · ');if(s)t.appendChild(el('span','ms',s));
    b.appendChild(t);b.onclick=function(){openCard(it)};return b;
  }
  function homeRow(box,title,list){
    if(!list.length)return;
    box.appendChild(el('h4','hrh',title));
    var r=el('div','hrow');box.appendChild(r);
    list.forEach(function(it){
      var b=el('button','hri');b.type='button';b.setAttribute('aria-label',it.title+(it.credit?', '+it.credit:''));
      var cv=coverNode(it),rt=cat(it.cat).ratio;cv.style.aspectRatio=rt;var pr=String(rt).split('/');cv.style.setProperty('--r',String((+pr[0]||1)/(+pr[1]||1)));b.appendChild(cv);
      var im=cv.querySelector('img');if(im)im.loading='lazy';
      b.appendChild(el('span','hrt',it.title));
      b.onclick=function(){activeId[it.cat]=it.id;openCard(it)};
      r.appendChild(b);
    });
  }
  function renderDaily(){
    if(!PUB)return;
    var box=$('daily');box.textContent='';
    $('hero').classList.toggle('full',!!items.length);
    var own=items.filter(function(i){return (i.status||'own')==='own'});
    homeRow(box,'Adesso',items.filter(function(i){return i.prog&&i.prog!=='todo'&&i.prog!=='done'}).slice(0,12));
    homeRow(box,'Aggiunti di recente',items.filter(function(i){return i.createdAt}).sort(function(a,b){return b.createdAt-a.createdAt}).slice(0,12));
    var pool=own.length?own:items.slice();
    if(!pool.length)return;
    pool.sort(function(a,b){return a.id<b.id?-1:1});
    var d=new Date(),key=d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate();
    box.appendChild(miniCard(pool[hash(key)%pool.length],'Oggetto del giorno'));
  }
  var MESI=['GEN','FEB','MAR','APR','MAG','GIU','LUG','AGO','SET','OTT','NOV','DIC'];
  function buildMensola(){
    var st=el('section','stage ms');st.id='st-mensola';
    st.appendChild(el('div','shead','Mensola · libri e manga per mese'));
    var books=items.filter(function(i){return (i.cat==='libri'||i.cat==='manga')&&i.createdAt}).sort(function(a,b){return a.createdAt-b.createdAt});
    var row=el('div','spines');
    if(!books.length)row.appendChild(el('div','msnone','Aggiungi un libro o un manga per vederlo qui.'));
    var last='';
    books.forEach(function(it){
      var d=new Date(it.createdAt),mk=d.getFullYear()+'-'+d.getMonth();
      if(mk!==last){last=mk;var m=el('div','mon');m.appendChild(el('span','',MESI[d.getMonth()]+' '+String(d.getFullYear()).slice(2)));row.appendChild(m)}
      var h=hash(it.title+(it.credit||'')),col=colors(it);
      var b=el('button','spn');b.type='button';
      b.style.cssText='height:'+(70+h%27)+'%;width:'+(34+h%22)+'px;background-color:'+col.bg+';color:'+col.fg;
      if(it.coverId)domColor(it).then(function(c){if(c){b.style.backgroundColor=c;b.style.color=ink(c)}});
      b.setAttribute('aria-label',it.title+(it.credit?', '+it.credit:''));
      b.appendChild(el('span','sp1',it.title));if(it.credit)b.appendChild(el('span','sp2',it.credit));
      b.onclick=function(){openCard(it)};
      row.appendChild(b);
    });
    st.appendChild(row);st.appendChild(el('div','board wood'));
    var mv=el('div','mnav');[['\u2039',-1,'Indietro'],['\u203a',1,'Avanti']].forEach(function(a){var b=el('button','pill ic',a[0]);b.type='button';b.setAttribute('aria-label',a[2]);b.onclick=function(){row.scrollBy({left:a[1]*row.clientWidth*.8,behavior:reduce?'auto':'smooth'})};mv.appendChild(b)});
    mv.insertBefore(el('div','mhint','Tocca un dorso per prenderlo in mano'),mv.lastChild);st.appendChild(mv);
    return st;
  }
  var yearTab=0;
  function buildYear(){
    var Y=new Date().getFullYear();
    var st=el('section','stage yr');st.id='st-anno';
    var amb=el('div','amb');amb.style.setProperty('--amb','#2c3550');st.appendChild(amb);
    st.appendChild(el('div','bgword',String(Y)));
    st.appendChild(el('div','shead','Il tuo '+Y));
    var box=el('div','ybox');st.appendChild(box);
    if(!items.length){box.appendChild(el('p','yem','Aggiungi qualcosa alla collezione e qui vedrai il tuo anno.'));return st}
    var tabs=el('div','ytabs'),pans=el('div','ypans');box.appendChild(tabs);box.appendChild(pans);
    var list=[];
    function panel(name,title){
      var k=list.length,tb=el('button','a-tab',name),pn=el('section','yp');tb.type='button';
      pn.appendChild(el('h3','',title));tabs.appendChild(tb);pans.appendChild(pn);list.push([tb,pn]);
      tb.onclick=function(){yearTab=k;show()};return pn;
    }
    function show(){var k=Math.min(yearTab,list.length-1);list.forEach(function(x,i){x[0].setAttribute('aria-pressed',String(i===k));x[1].classList.toggle('on',i===k)})}
    function bar(to,label,n,mx){var r=el('div','br');r.appendChild(el('span','',label));var tr=el('div'),bi=el('i');bi.style.width=Math.round(n/mx*100)+'%';tr.appendChild(bi);r.appendChild(tr);r.appendChild(el('b','',String(n)));to.appendChild(r)}
    var mine=items.filter(function(i){return i.createdAt&&new Date(i.createdAt).getFullYear()===Y});
    var done=items.filter(function(i){return i.prog==='done'}).length;
    var rated=items.filter(function(i){return i.rating>0});
    var avg=rated.length?(rated.reduce(function(a,i){return a+i.rating},0)/rated.length).toFixed(1).replace('.',','):'–';
    var wish=items.filter(function(i){return i.status==='wish'}).length;

    var p1=panel('Numeri','In numeri'),g=el('div','ygrid');
    [[String(mine.length),'Aggiunti quest\'anno'],[String(done),'Finiti'],[avg,'Voto medio'],[String(wish),'In lista desideri']].forEach(function(c){
      var d=el('div','yc');d.appendChild(el('b','',c[0]));d.appendChild(el('span','',c[1]));g.appendChild(d);
    });
    p1.appendChild(g);
    var gl=el('div','goals');goalRows(gl);if(gl.firstChild)p1.appendChild(gl);
    if(!PUB){var sb=el('button','pill tlb','Strumenti');sb.type='button';sb.onclick=toolsOpen;p1.appendChild(sb)}

    var p2=panel('Scaffali','I tuoi scaffali'),bars=el('div','bars'),mx=1;
    CATS.forEach(function(c){mx=Math.max(mx,items.filter(function(i){return i.cat===c.id}).length)});
    CATS.forEach(function(c){bar(bars,c.name,items.filter(function(i){return i.cat===c.id}).length,mx)});
    p2.appendChild(bars);

    var dec={};items.forEach(function(i){if(i.year){var d=Math.floor(i.year/10)*10;dec[d]=(dec[d]||0)+1}});
    var dks=Object.keys(dec).map(Number).sort(function(x,y){return x-y});
    if(rated.length||dks.length){
      var p3=panel('Voti e anni',rated.length?'Voti e decenni':'Decenni');
      if(rated.length){
        var hb=el('div','bars'),hc=[0,0,0,0,0],hm=1;
        rated.forEach(function(i){hc[Math.min(5,i.rating)-1]++});hc.forEach(function(n){hm=Math.max(hm,n)});
        for(var sI=5;sI>=1;sI--)bar(hb,'\u2605'.repeat(sI),hc[sI-1],hm);
        p3.appendChild(hb);
      }
      if(dks.length){
        /* al massimo sei righe: i decenni più vecchi insieme */
        var rows=dks.map(function(d){return [d<1900?String(d):'Anni '+String(d).slice(2),dec[d]]});
        if(rows.length>6){var old=rows.splice(0,rows.length-5);rows.unshift(['Più vecchi',old.reduce(function(a,r){return a+r[1]},0)])}
        var dm=Math.max.apply(null,rows.map(function(r){return r[1]})),db2=el('div','bars');
        rows.forEach(function(r){bar(db2,r[0],r[1],dm)});p3.appendChild(db2);
      }
    }
    var rec=items.filter(function(i){return i.createdAt}).sort(function(x,y){return y.createdAt-x.createdAt}).slice(0,8);
    if(rec.length){
      var p4=panel('Ultimi','Ultimi aggiunti'),rw=el('div','yrec');
      rec.forEach(function(it){
        var rb=el('button','');rb.type='button';rb.dataset.id=it.id;rb.setAttribute('aria-label',it.title);
        var rc=coverNode(it);rc.style.aspectRatio=cat(it.cat).ratio;rb.appendChild(rc);
        rb.onclick=function(){openCard(it)};rw.appendChild(rb);
      });
      p4.appendChild(rw);
    }
    show();
    return st;
  }
  var AU={ctx:null,src:null,timer:0};
  function startCrackle(){
    try{
      var C=window.AudioContext||window.webkitAudioContext;if(!C)return;
      if(!AU.ctx)AU.ctx=new C();if(AU.ctx.resume)AU.ctx.resume();
      var ctx=AU.ctx,len=ctx.sampleRate*2,buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);
      for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*.5;
      var src=ctx.createBufferSource();src.buffer=buf;src.loop=true;
      var hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=2500;
      var lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=7000;
      var g=ctx.createGain();g.gain.value=.025;
      src.connect(hp);hp.connect(lp);lp.connect(g);g.connect(ctx.destination);src.start();
      AU.src=src;clearInterval(AU.timer);AU.timer=setInterval(pop,170);
    }catch(e){}
  }
  function pop(){
    try{
      if(!AU.ctx||Math.random()<.5)return;
      var ctx=AU.ctx,b=ctx.createBuffer(1,200,ctx.sampleRate),d=b.getChannelData(0);
      for(var i=0;i<200;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/25);
      var s=ctx.createBufferSource();s.buffer=b;var g=ctx.createGain();g.gain.value=.05+Math.random()*.2;s.connect(g);g.connect(ctx.destination);s.start();
    }catch(e){}
  }
  function stopCrackle(){clearInterval(AU.timer);try{if(AU.src)AU.src.stop()}catch(e){}AU.src=null}
  function countPlay(it){
    if(!it)return;it.plays=(it.plays||0)+1;
    if(db&&it.id){try{db.doc('pieces/'+it.id).save(dataOf(it))}catch(e){}}
  }

  /* ---------- copertina ---------- */
  function coverNode(it){
    var col=colors(it);
    var cv=el('div','cv');cv.dataset.cat=it.cat;cv.style.background=col.bg;cv.style.color=col.fg;
    if(it.coverId){var im=document.createElement('img');im.alt='';im.src=coverUrl(it.coverId);cv.appendChild(im);return cv}
    if(it.cat==='vinili'||it.cat==='cd'){
      var d=el('div','dk');d.style.cssText='right:-24%;top:20%;width:72%;aspect-ratio:1/1;'+(it.cat==='vinili'?'background:rgba(0,0,0,.8)':'border:1.5px solid currentColor;opacity:.45');cv.appendChild(d);
      var h=el('div','dk');h.style.cssText='right:2%;top:46%;width:20%;aspect-ratio:1/1;border:1.5px solid currentColor;opacity:.45';cv.appendChild(h);
    }
    if(it.cat==='libri'||it.cat==='manga')cv.appendChild(el('div','bk'));
    if(it.cat==='giochi')cv.appendChild(el('div','gm'));
    var ci=el('div','ci');ci.appendChild(el('div','gt',it.title));ci.appendChild(el('div','gc',it.credit||''));
    cv.appendChild(ci);return cv;
  }

  /* ---------- scaffali (coverflow) ---------- */
  var WIN=9;
  function fillIt(st,i){
    var b=st._its[i];if(!b||b._f)return;b._f=1;var it=st._list[i];
    b.appendChild(coverNode(it));
    if(it.status==='wish')b.appendChild(el('span','badge','Desideri'));
    if(!reduce&&window.matchMedia&&window.matchMedia('(hover:hover)').matches){
      b._pm=function(e){var cv=b.firstChild;if(!cv)return;var r=b.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;cv.style.transform='rotateX('+(-y*9).toFixed(1)+'deg) rotateY('+(x*12).toFixed(1)+'deg)';cv.style.setProperty('--mx',((x+.5)*100).toFixed(0)+'%');cv.style.setProperty('--my',((y+.5)*100).toFixed(0)+'%')};
      b._pl=function(){if(b.firstChild)b.firstChild.style.transform=''};
      b.addEventListener('pointermove',b._pm);b.addEventListener('pointerleave',b._pl);
    }
  }
  function emptyIt(st,i){
    var b=st._its[i];if(!b||!b._f)return;b._f=0;
    if(b._pm){b.removeEventListener('pointermove',b._pm);b.removeEventListener('pointerleave',b._pl)}
    b.textContent='';b.style.transform='';b.style.opacity='';
  }
  function updateFlow(st){
    var fl=st._flow,its=st._its,n=its.length;if(!n)return;
    var cx=fl.scrollLeft+fl.clientWidth/2,w0=its[0].offsetWidth,l0=its[0].offsetLeft;
    var stride=n>1?(its[1].offsetLeft-l0):(w0+18);if(stride<=0)stride=w0+18;
    var est=Math.round((cx-l0-w0/2)/stride);est=Math.max(0,Math.min(n-1,est));
    var lo=Math.max(0,est-WIN),hi=Math.min(n-1,est+WIN);
    if(st._lo!=null){
      for(var k=st._lo;k<=st._hi;k++)if((k<lo-4||k>hi+4)){emptyIt(st,k)}
    }
    st._lo=Math.min(st._lo==null?lo:st._lo,lo);st._hi=Math.max(st._hi==null?hi:st._hi,hi);
    if(st._hi-st._lo>WIN*6){st._lo=lo;st._hi=hi}
    var best=est,bd=1e9;
    for(var i=lo;i<=hi;i++){
      fillIt(st,i);
      var b=its[i];
      var o=(b.offsetLeft+b.offsetWidth/2-cx)/(b.offsetWidth+18);
      var a=Math.abs(o),sg=o<0?-1:1,m=Math.min(a,2);
      b.style.transform='perspective(900px) translateX('+(-sg*Math.min(a,1.6)*26)+'px) translateZ('+(-m*80)+'px) rotateY('+(-sg*Math.min(a,1.4)*40)+'deg) scale('+(1-m*.08)+')';
      b.style.zIndex=String(100-Math.round(a*10));
      b.style.opacity=String(1-Math.min(a,2.5)*.16);
      if(a<bd){bd=a;best=i}
    }
    setActive(st,best);
  }
  function setActive(st,i){
    if(st._act===i)return;st._act=i;
    var it=st._list[i];activeId[st._cat.id]=it.id;if(st._wasAct!=null&&SFX&&SFX.tick){SFX.tick();buzz(6)}st._wasAct=1;
    st._ti.textContent=it.title;
    st._su.textContent=infoLine(it);if(st._lnk)setLink(st._lnk,it)
    setAmb(st._amb,it);
  }
  function centerOn(st,i){
    var b=st._its[i];if(!b)return;
    st._flow.scrollTo({left:b.offsetLeft+b.offsetWidth/2-st._flow.clientWidth/2,behavior:reduce?'auto':'smooth'});
  }
  function is2d(){if(PUB)return true;var v=null;try{v=localStorage.getItem('vista')}catch(e){}return v?v==='2d':true}
  function setVista(v){try{localStorage.setItem('vista',v)}catch(e){}document.documentElement.classList.toggle('v2d',v==='2d');var b=$('vistaBtn');if(b){b.textContent=v==='2d'?'3D':'2D';b.title=v==='2d'?'Passa agli scaffali 3D':'Passa alla griglia 2D leggera';b.setAttribute('aria-label',b.title)}render()}
  function buildGrid(c,list,wrap){
    var st=el('section','stage s2d');st.id='st-'+c.id;
    st.style.setProperty('--iw',c.iw);st.style.setProperty('--ar',c.ratio);
    var all=items.filter(function(i){return i.cat===c.id}),dn=all.filter(function(i){return i.prog==='done'}).length;
    st.appendChild(el('div','shead rv',c.name+' · '+list.length+(list.length===1?' oggetto':' oggetti')+(dn?' · '+dn+' '+fatti(c.id,dn):'')));
    st._cat=c;st._flow=null;st._list=list;st._its=[];st._act=-1;
    var g=el('div','g2d');st.appendChild(g);
    if(!list.length){
      var e=el('button','ghost','+');e.type='button';e.setAttribute('aria-label','Aggiungi a '+c.name);e.onclick=function(){openForm(null,c.id)};if(!ready)e.disabled=true;g.appendChild(e);
    }else{
      var shown=0,STEP=60,more=null;
      var add=function(){
        var end=Math.min(list.length,shown+STEP);
        for(var i=shown;i<end;i++)(function(it){
          var b=el('button','g2'+(it.status==='wish'?' wish':''));b.type='button';
          b.setAttribute('aria-label',it.title+(it.credit?', '+it.credit:''));
          var cv=coverNode(it);b.appendChild(cv);
          var im=cv.querySelector('img');if(im)im.loading='lazy';
          b.appendChild(el('span','g2t',it.title+(it.cat==='manga'&&(it.vRead||it.vTot)?' \u00b7 vol. '+(it.vRead||0)+(it.vTot?'/'+it.vTot:''):'')));
          if(it.cat==='libri'&&it.pages&&it.pageNow&&it.prog!=='done'){var bar=el('i','g2p');bar.style.setProperty('--p',Math.min(100,Math.round(it.pageNow/it.pages*100))+'%');b.appendChild(bar)}
          if(it.status==='wish')b.appendChild(el('span','badge','Desideri'));
          if(it.loanTo)b.appendChild(el('span','badge lb','Prestato'));
          b.onclick=function(){activeId[c.id]=it.id;openCard(it)};
          g.insertBefore(b,more);
        })(list[i]);
        shown=end;
        if(more){more.hidden=shown>=list.length;more.textContent='Mostra altri ('+(list.length-shown)+')'}
      };
      more=el('button','pill g2m','Mostra altri');more.type='button';more.onclick=add;g.appendChild(more);
      add();
    }
    wrap.appendChild(st);return st;
  }
  function buildStages(){
    var wasEnter=enter;
    var wrap=$('stages');wrap.textContent='';stages=[];wrap.className=enter?'enter':'';
    var filtering=query.trim()||stf!=='all';
    var g2=is2d();document.documentElement.classList.toggle('v2d',g2);var vbb=$('vistaBtn');if(vbb){vbb.textContent=g2?'3D':'2D';vbb.title=g2?'Passa agli scaffali 3D':'Passa alla griglia 2D leggera';vbb.setAttribute('aria-label',vbb.title)}
    CATS.forEach(function(c){
      var list=visible(c);
      if(g2){stages.push(buildGrid(c,list,wrap));return}
      var st=el('section','stage');st.id='st-'+c.id;
      st.style.setProperty('--iw',c.iw);st.style.setProperty('--ar',c.ratio);
      var amb=el('div','amb');st.appendChild(amb);st.appendChild(el('div','atm atm-'+c.id));
      st.appendChild(el('div','bgword',c.short));
      var all=items.filter(function(i){return i.cat===c.id}),dn=all.filter(function(i){return i.prog==='done'}).length,rt=all.filter(function(i){return i.rating>0});
      var av=rt.length?(rt.reduce(function(x,i){return x+i.rating},0)/rt.length).toFixed(1).replace('.',','):'';
      st.appendChild(el('div','shead rv',c.name+' · '+list.length+(list.length===1?' oggetto':' oggetti')+(dn?' · '+dn+' '+fatti(c.id,dn):'')+(av?' · ★ '+av:'')));
      var fl=el('div','flow'),fw=el('div','fw');
      if(c.id==='libri'||c.id==='manga')fw.appendChild(el('div','board wood cfb'));
      fw.appendChild(fl);st.appendChild(fw);
      var info=el('div','info rv d1'),ti=el('div','ti'),su=el('div','su'),bt=el('div','bt');
      info.appendChild(ti);info.appendChild(su);info.appendChild(bt);st.appendChild(info);
      st._cat=c;st._flow=fl;st._ti=ti;st._su=su;st._amb=amb;st._list=list;st._its=[];st._act=-1;
      if(!list.length){
        var g=el('button','ghost','+');g.type='button';g.setAttribute('aria-label','Aggiungi a '+c.name);g.onclick=function(){openForm(null,c.id)};
        if(!ready||filtering)g.disabled=true;
        fl.appendChild(g);
        ti.textContent=filtering?'Nessun risultato':(ready?'Scaffale vuoto':'Caricamento…');
        su.textContent=(ready&&!filtering)?'Tocca + per mettere il primo.':'';
        amb.style.setProperty('--amb','#2a2a2e');
      }else{
        list.forEach(function(it,i){
          var b=el('button','it'+(it.status==='wish'?' wish':''));b.type='button';b.style.setProperty('--i',i);
          b.setAttribute('aria-label',it.title+(it.credit?', '+it.credit:''));
          b.onclick=function(){if(st._act===i)openCard(it);else centerOn(st,i)};
          fl.appendChild(b);st._its.push(b);
        });
        
        var eb=el('button','pill','Modifica');eb.type='button';eb.onclick=function(){openForm(st._list[st._act])};
        var lk=el('a','pill','');lk.target='_blank';lk.rel='noopener';st._lnk=lk;
        bt.appendChild(eb);bt.appendChild(lk);
        var l=el('button','arr l','‹');l.type='button';l.setAttribute('aria-label','Precedente');l.onclick=function(){centerOn(st,Math.max(0,st._act-1))};
        var r=el('button','arr r','›');r.type='button';r.setAttribute('aria-label','Successivo');r.onclick=function(){centerOn(st,Math.min(st._its.length-1,st._act+1))};
        st.appendChild(l);st.appendChild(r);
        var tick=false;
        fl.addEventListener('scroll',function(){if(tick)return;tick=true;requestAnimationFrame(function(){tick=false;updateFlow(st)})},{passive:true});
      }
      wrap.appendChild(st);stages.push(st);
    });
    stages.forEach(function(st){
      if(!st._its.length||!st._flow)return;
      var idx=0,aid=activeId[st._cat.id];
      st._list.forEach(function(it,i){if(it.id===aid)idx=i});
      var b=st._its[idx];
      st._flow.style.scrollBehavior='auto';
      st._flow.scrollLeft=b.offsetLeft+b.offsetWidth/2-st._flow.clientWidth/2;
      updateFlow(st);
    });
    var ms=buildMensola();wrap.appendChild(ms);
    var ye=buildYear();wrap.appendChild(ye);
    enter=false;revealAll(wrap,wasEnter);
    if(io)io.disconnect();
    if(!PUB){appRender();return}
    if('IntersectionObserver' in window){
      io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)markNav(e.target.id)})},{threshold:.55});
      stages.forEach(function(st){io.observe(st)});io.observe(ms);io.observe(ye);
    }
  }
  function markNav(id){
    var bs=$('nav').children;
    for(var i=0;i<bs.length;i++)bs[i].setAttribute('aria-current',String(bs[i].dataset.t===id));
  }
  function renderChrome(){
    var nav=$('nav');nav.textContent='';
    if(!PUB){appNav(nav);return}
    if(!PUB){var zb=el('button','','Club');zb.type='button';zb.onclick=spaziOpen;nav.appendChild(zb)}
    CATS.forEach(function(c){
      var n=items.filter(function(i){return i.cat===c.id}).length;
      var b=el('button','',c.short);b.type='button';b.appendChild(el('span','',String(n)));
      b.setAttribute('aria-current','false');b.dataset.t='st-'+c.id;
      b.onclick=function(){$('st-'+c.id).scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})};
      nav.appendChild(b);
    });
    var mb=el('button','','Mensola');mb.type='button';mb.setAttribute('aria-current','false');mb.dataset.t='st-mensola';
    mb.onclick=function(){var y=$('st-mensola');if(y)y.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})};
    nav.appendChild(mb);
    var ab=el('button','','Anno');ab.type='button';ab.setAttribute('aria-current','false');ab.dataset.t='st-anno';
    ab.onclick=function(){var y=$('st-anno');if(y)y.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})};
    nav.appendChild(ab);
    var box=$('stats');box.textContent='';
    CATS.forEach(function(c){
      var n=items.filter(function(i){return i.cat===c.id&&(i.status||'own')==='own'}).length;
      var b=el('button','stat');b.type='button';
      b.appendChild(el('b','',String(n)));b.appendChild(el('span','',c.name));
      b.onclick=function(){$('st-'+c.id).scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})};
      box.appendChild(b);
    });
  }
  function render(){items=items.filter(function(i){return CATS.some(function(c){return c.id===i.cat})});
    /* ridisegnare senza spostare chi sta scorrendo */
    var y=window.scrollY,bd=document.body;bd.style.minHeight=bd.scrollHeight+'px';
    refreshTags();renderChrome();renderDaily();buildStages();buildWall();watchScenes();
    if(y>0&&Math.abs(window.scrollY-y)>1)window.scrollTo({top:y,behavior:'instant'});
    requestAnimationFrame(function(){bd.style.minHeight=''});introMaybe()}

  /* ---------- contenuti lunghi a pagine, senza scorrere in verticale ---------- */
  // pagine calcolate sulle righe vere (niente colonne CSS: su iPhone tagliavano il testo)
  function makePager(host){
    host.classList.add('pgx');
    var nav=el('div','pgn'),pv=el('button','pill ic','\u2039'),lab=el('span'),nx=el('button','pill ic','\u203a');pv.type=nx.type='button';
    pv.setAttribute('aria-label','Pagina precedente');nx.setAttribute('aria-label','Pagina successiva');
    nav.appendChild(pv);nav.appendChild(lab);nav.appendChild(nx);host.parentNode.insertBefore(nav,host.nextSibling);
    var P=[[0,0]],cur=0,t,W=0;
    var ATOM='.in-club,.in-hb,.in-pp,.in-ln,button,input,select,textarea,img,canvas,svg,video,iframe,label,.kp,.post,li,.lrow2,.bar,.goal,.syrow,.sg';
    function boxes(){
      var base=host.getBoundingClientRect().top-host.scrollTop,B=[];
      function add(r){if(r.height>1&&r.width>0)B.push([r.top-base,r.bottom-base])}
      [].forEach.call(host.querySelectorAll(ATOM),function(e){add(e.getBoundingClientRect())});
      // un titoletto non resta mai da solo in fondo alla pagina
      [].forEach.call(host.querySelectorAll('h4,h5'),function(e){var r=e.getBoundingClientRect();if(r.height)B.push([r.top-base,r.bottom-base+56])});
      var w=document.createTreeWalker(host,NodeFilter.SHOW_TEXT),n,rg=document.createRange();
      while((n=w.nextNode())){if(!n.nodeValue.trim())continue;rg.selectNodeContents(n);[].forEach.call(rg.getClientRects(),add)}
      return B.sort(function(a,b){return a[0]-b[0]});
    }
    function show(){
      var H=host.clientHeight,p=P[cur];
      host.scrollTop=p[0];
      var cut=cur<P.length-1?Math.max(0,H-(p[1]-p[0])):0;
      host.style.clipPath=cut>1?'inset(0 0 '+Math.floor(cut)+'px 0)':'';
      nav.style.visibility=P.length>1?'visible':'hidden';lab.textContent=(cur+1)+' / '+P.length;pv.disabled=cur<=0;nx.disabled=cur>=P.length-1;
    }
    function fit(){
      var H=host.clientHeight;if(!H||!host.clientWidth)return;
      var keep=P[cur]?P[cur][0]:0;if(host.clientWidth!==W){W=host.clientWidth;keep=0}
      host.style.setProperty('--pgpad','0px');host.style.clipPath='';
      var total=host.scrollHeight,B=boxes(),s=0,guard=0;P=[];
      while(total-s>H+2&&guard++<60){
        var end=s+H,again=true;
        while(again){again=false;for(var i=0;i<B.length;i++){var b=B[i];if(b[0]<end&&b[1]>end+1&&b[0]>s+H*.35){end=b[0];again=true}}}
        P.push([s,end]);s=end;
      }
      P.push([s,total]);
      host.style.setProperty('--pgpad',H+'px');
      cur=0;for(var k=0;k<P.length;k++)if(P[k][0]<=keep+1)cur=k;
      show();
    }
    function go(d){var n=Math.max(0,Math.min(P.length-1,cur+d));if(n!==cur){cur=n;show()}}
    pv.onclick=function(){go(-1)};nx.onclick=function(){go(1)};
    var x0=null,y0;
    host.addEventListener('touchstart',function(e){var sx=e.target;while(sx&&sx!==host&&sx.scrollWidth<=sx.clientWidth+2)sx=sx.parentNode;x0=(sx&&sx!==host)||e.target.closest('input,textarea,select')?null:e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
    host.addEventListener('touchend',function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;
      if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3)go(dx<0?1:-1);else if(Math.abs(dy)>50&&Math.abs(dy)>Math.abs(dx)*1.3)go(dy<0?1:-1)},{passive:true});
    host.addEventListener('wheel',function(e){e.preventDefault();if(Math.abs(e.deltaY)>20&&!host._wl){go(e.deltaY>0?1:-1);host._wl=setTimeout(function(){host._wl=0},350)}},{passive:false});
    // il campo o il tasto che riceve il fuoco porta alla sua pagina
    host.addEventListener('focusin',function(e){var y=e.target.getBoundingClientRect().top-host.getBoundingClientRect().top+host.scrollTop;for(var k=P.length-1;k>=0;k--)if(P[k][0]<=y+1){cur=k;break}show()});
    function later(){clearTimeout(t);t=setTimeout(fit,30)}
    new MutationObserver(later).observe(host,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden','src']});
    host.addEventListener('load',later,true);
    if(window.ResizeObserver)new ResizeObserver(later).observe(host);
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(later);
    later();return nav;
  }
  window.Pager=makePager;

  /* ---------- app: home senza scorrimento, collezioni a pagine ---------- */
  var AV={view:'home',tab:0,page:0,box:null};
  if(!PUB)document.documentElement.classList.add('a1');
  function appNav(nav){
    [['home','Home'],['spazi','Club'],['mensola','Mensola'],['anno','Anno']].forEach(function(v){
      var b=el('button','',v[1]);b.type='button';b.dataset.t=v[0];
      b.setAttribute('aria-current',String(AV.view===v[0]||(v[0]==='home'&&!!cat0(AV.view))));
      b.onclick=v[0]==='spazi'?spaziOpen:function(){appGo(v[0])};nav.appendChild(b);
    });
  }
  function cat0(id){return CATS.filter(function(c){return c.id===id})[0]||null}
  function appGo(v){
    AV.view=v;AV.page=0;
    if(query&&$('sp').hidden){query='';$('q').value=''}
    setScene(cat0(v)?v:v==='home'?'hero':v);
    window.scrollTo(0,0);enter=false;renderChrome();appRender();
  }
  function appFiltering(){return !!query.trim()||stf!=='all'||tgf!=='all'}
  function appCover(it,cls){
    var b=el('button','a-it'+(cls?' '+cls:'')+(it.status==='wish'?' wish':''));b.type='button';b.dataset.id=it.id;
    b.setAttribute('aria-label',it.title+(it.credit?', '+it.credit:''));
    var cv=coverNode(it),rt=cat(it.cat).ratio;cv.style.aspectRatio=rt;var pr=String(rt).split('/');cv.style.setProperty('--r',String((+pr[0]||1)/(+pr[1]||1)));b.appendChild(cv);
    var im=cv.querySelector('img');if(im){im.loading='lazy';im.draggable=false}
    b.onclick=function(){activeId[it.cat]=it.id;openCard(it)};return b;
  }
  function appAdd(catId,label){var b=el('button','a-add');b.type='button';b.textContent='+';b.setAttribute('aria-label',label);b.disabled=!ready;b.onclick=function(){openForm(null,catId)};return b}
  /* vista 3D: si passa da uno scaffale all'altro con le linguette, scorrendo su/giù, con la rotella o le frecce */
  var C3=null,c3At=0;
  function c3Is(){return document.documentElement.classList.contains('a-stage')&&!!cat0(AV.view)&&$('hold').hidden&&$('ov').hidden&&!CARD.open}
  function c3Go(id,d){
    if(id===AV.view)return;appGo(id);
    var st=$('st-'+id);if(st&&!reduce&&st.animate)st.animate([{transform:'translateX('+(d*60)+'px)',opacity:0},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.2,.8,.2,1)'});
  }
  function c3Step(d){
    if(!c3Is()||Date.now()-c3At<450)return;c3At=Date.now();
    var i=CATS.indexOf(cat0(AV.view));c3Go(CATS[(i+d+CATS.length)%CATS.length].id,d);
  }
  /* gli oggetti si rimpiccioliscono quanto serve perché titolo e tasti stiano sopra il menu */
  function c3Fit(){
    var c=cat0(AV.view),st=c&&$('st-'+c.id);if(!st)return;
    var info=st.querySelector('.info'),nv=$('nav');if(!info||!nv)return;
    st.style.setProperty('--iw',c.iw);
    var limit=nv.getBoundingClientRect().top-6;
    for(var n=0;n<3;n++){
      var over=info.offsetTop+info.offsetHeight-limit,it=st.querySelector('.it,.ghost'),cv=it&&(it.querySelector('.cv')||it);
      if(over<=0||!it||!cv.offsetWidth)break;
      st.style.setProperty('--iw',Math.max(64,it.offsetWidth-Math.ceil(over/(cv.offsetHeight/cv.offsetWidth)))+'px');
    }
    if(st._its&&st._its.length){var b=st._its[Math.max(0,st._act)];st._flow.style.scrollBehavior='auto';st._flow.scrollLeft=b.offsetLeft+b.offsetWidth/2-st._flow.clientWidth/2;st._flow.style.scrollBehavior='';updateFlow(st)}
  }
  function c3Paint(){
    var on=document.documentElement.classList.contains('a-stage')&&!!cat0(AV.view);
    if(!C3){
      C3=el('nav','c3d');C3.setAttribute('aria-label','Scaffali');document.body.appendChild(C3);
      var x0,y0,inFlow=false,W=$('stages');
      W.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;y0=e.touches[0].clientY;inFlow=!!e.target.closest('.fw')},{passive:true});
      W.addEventListener('touchend',function(e){
        if(x0==null)return;var dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;
        if(Math.abs(dy)>60&&Math.abs(dy)>Math.abs(dx)*1.4)c3Step(dy<0?1:-1);
        else if(!inFlow&&Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.4)c3Step(dx<0?1:-1);
      },{passive:true});
      W.addEventListener('wheel',function(e){if(Math.abs(e.deltaY)>20&&Math.abs(e.deltaY)>Math.abs(e.deltaX))c3Step(e.deltaY>0?1:-1)},{passive:true});
      document.addEventListener('keydown',function(e){if((e.key==='ArrowUp'||e.key==='ArrowDown')&&c3Is()&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)){e.preventDefault();c3Step(e.key==='ArrowDown'?1:-1)}});
    }
    C3.hidden=!on;if(!on)return;
    C3.textContent='';
    CATS.forEach(function(k,i){
      var b=el('button','',k.short);b.type='button';b.setAttribute('aria-pressed',String(k.id===AV.view));
      b.onclick=function(){c3Go(k.id,i>CATS.indexOf(cat0(AV.view))?1:-1)};C3.appendChild(b);
    });
    requestAnimationFrame(c3Fit);
  }
  function appRender(){
    if(PUB)return;
    var box=AV.box,r=document.documentElement;
    if(!box){
      box=AV.box=el('main','a-app');box.id='a-app';document.body.insertBefore(box,$('stages'));
      var t;window.addEventListener('resize',function(){clearTimeout(t);t=setTimeout(function(){if(!r.classList.contains('kb')&&(cat0(AV.view)||appFiltering()))appRender()},200)});
    }
    var v=appFiltering()?'cerca':AV.view,c=cat0(v);
    var stage=v==='mensola'||v==='anno'||(c&&!is2d());
    r.classList.toggle('a-stage',!!stage);
    [].forEach.call($('stages').children,function(s){s.classList.toggle('a-cur',!!stage&&s.id==='st-'+v)});
    if(v==='spazi'&&box.dataset.v==='spazi'&&box.firstChild)return;
    box.textContent='';box.dataset.v=v;c3Paint();
    if(stage){
      var cur=stages.filter(function(s){return s._cat&&s._cat.id===v})[0];
      if(cur&&cur._its.length)requestAnimationFrame(function(){var i=Math.max(0,cur._act),b=cur._its[i];if(b){cur._flow.scrollLeft=b.offsetLeft+b.offsetWidth/2-cur._flow.clientWidth/2;updateFlow(cur)}});
      return;
    }
    if(v==='home')appHome(box);else if(v==='spazi')appSpazi(box);else appPages(box,c);
  }
  /* atmosfera dietro il riquadro in alto, in Home e in Insieme */
  var atmoQ=[];
  function atmo(host){
    if(PUB)return;
    if(window.Atmo)return window.Atmo.mount(host);
    atmoQ.push(host);if(atmoQ.length>1)return;
    var sc=document.createElement('script');sc.src='atmo.js';
    sc.onload=function(){atmoQ.splice(0).forEach(function(h){if(h.isConnected)window.Atmo.mount(h)})};
    sc.onerror=function(){sc.remove();atmoQ.length=0};document.body.appendChild(sc);
  }
  /* ---------- Esc: torna indietro di un livello ---------- */
  var escFrom=null;
  function escSeen(s){var l=document.querySelectorAll(s);for(var i=l.length-1;i>=0;i--)if(l[i].getClientRects().length&&getComputedStyle(l[i]).visibility!=='hidden')return l[i];return null}
  var ESC_OVER='#intro,#auth,#gate,#tools,#ov,#ov2,#cr,#hold,#kard,#info,#spm,.favov,.covpage,.cvm,.hmenu,.tmenu,.ov,[role=dialog],[role=alertdialog]';
  function escCovered(){
    if(escSeen(ESC_OVER)||document.documentElement.classList.contains('inroom'))return true;
    var t=document.elementFromPoint(innerWidth/2,innerHeight/2);
    return !!(t&&t!==document.body&&t!==document.documentElement&&!t.closest('.a-app,#nav,header,#sp,#stages,#hero,.dust,.grain,.lux,.c3d'));
  }
  window.addEventListener('keydown',function(e){
    if(e.key!=='Escape'||e.defaultPrevented)return;
    function mine(){e.preventDefault();e.stopImmediatePropagation()}
    var x=escSeen('.in-sug');if(x){x.remove();return mine()}
    x=escSeen('#sugg');if(x){x.hidden=true;return mine()}
    x=escSeen('.cvm');if(x){var c=x.querySelector('[aria-label=Chiudi]');if(c){c.click();return mine()}}
    if(escSeen('.favov.acq')){acqClose();return mine()}
    if(escSeen('.favov.per')){perClose();return mine()}
    if(escCovered()){
      /* chiuso un pannello aperto dalle impostazioni, si torna lì */
      var from=escFrom;
      if(from&&escSeen(from))setTimeout(function(){if(!escSeen(from)&&!escCovered()){escFrom=null;toolsOpen()}},0);
      return;
    }
    var f=document.activeElement;
    if(f&&/INPUT|TEXTAREA|SELECT/.test(f.tagName)&&f.id!=='q'){f.blur();return mine()}
    if(!$('sp').hidden){$('sBtn').click();if(query){query='';$('q').value='';buildStages()}return mine()}
    if(AV.view==='spazi'&&window.Spazi&&window.Spazi.back&&window.Spazi.back())return mine();
    if(AV.view!=='home'){appGo('home');return mine()}
  },true);
  function appSpazi(box){
    function draw(){if(box.isConnected&&box.dataset.v==='spazi')window.Spazi.open(box,{SB:SB,UID:UID,items:function(){return items},atmo:atmo,has:hasTitle,wish:addWish,search:function(c,t){return searchOnline(c,t,'','','')}})}
    if(window.Spazi)return draw();
    if(document.getElementById('spaziJs'))return;
    var sc=document.createElement('script');sc.id='spaziJs';sc.src='spazi.js';sc.onload=draw;
    sc.onerror=function(){sc.remove();box.textContent='Non riesco a caricare i club: controlla la connessione.'};document.body.appendChild(sc);
  }
  function appHome(box){
    var own=items.filter(function(i){return (i.status||'own')==='own'}),pool=(own.length?own:items).slice().sort(function(a,b){return a.id<b.id?-1:1});
    var hero=el('section','a-hero');box.appendChild(hero);atmo(hero);
    if(pool.length){
      var d=new Date(),it=pool[hash(d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate())%pool.length];
      var hc=appCover(it,'a-hc');hero.appendChild(hc);
      domColor(it).then(function(col){if(col)hero.style.setProperty('--hc',col)});
      var tx=el('div','a-htx');tx.appendChild(el('div','a-eye','Oggi dallo scaffale'));tx.appendChild(el('h2','',it.title));
      tx.appendChild(el('div','sub',[cat(it.cat).name,it.credit,PROG[it.cat]&&PROG[it.cat][it.prog==='doing'?1:it.prog==='done'?2:0].toLowerCase()].filter(Boolean).join(' \u00b7 ')));
      var op=el('button','pill a-open','Apri scheda');op.type='button';op.onclick=function(){openCard(it)};var br=el('div','a-btns');br.appendChild(op);tx.appendChild(br);
      if(!PUB){var fv=el('button','pill a-open a-fav','\u2665 Preferiti');fv.type='button';fv.onclick=favOpen;br.appendChild(fv)}hero.appendChild(tx);
    }else{
      var e=el('div','a-htx');e.appendChild(el('h2','',ready?'Lo scaffale ti aspetta':'Carico\u2026'));
      if(ready){var add=el('button','pill p','+ Aggiungi il primo');add.type='button';add.onclick=function(){openForm(null)};e.appendChild(add)}
      hero.appendChild(e);
    }
    var now=items.filter(function(i){return i.prog==='doing'}).slice(0,20);
    var rec=items.slice().sort(function(a,b){return (b.createdAt||0)-(a.createdAt||0)}).slice(0,20);
    var rows=[['Continua',now,'Segna \u201cin corso\u201d un titolo e lo trovi qui.'],['Aggiunti di recente',rec,'Ancora niente.']];
    if(!now.length)AV.tab=1;
    var tabs=el('div','a-tabs'),main=el('div','a-rows');box.appendChild(tabs);box.appendChild(main);
    rows.forEach(function(x,i){
      var tb=el('button','a-tab',i?'Recenti':'Continua');tb.type='button';tb.setAttribute('aria-pressed',String(AV.tab===i));tabs.appendChild(tb);
      var s=el('section','a-row'+(AV.tab===i?' on':''));s.appendChild(el('h3','',x[0]));
      var tr=el('div','a-track');s.appendChild(tr);main.appendChild(s);
      if(!x[1].length)tr.appendChild(el('div','sub',x[2]));
      x[1].forEach(function(it){tr.appendChild(appCover(it))});
      tb.onclick=function(){AV.tab=i;[].forEach.call(tabs.children,function(b,k){b.setAttribute('aria-pressed',String(k===i));main.children[k].classList.toggle('on',k===i)})};
    });
    var tiles=el('nav','a-tiles');tiles.setAttribute('aria-label','Le tue collezioni');box.appendChild(tiles);
    CATS.forEach(function(c){
      var list=items.filter(function(i){return i.cat===c.id}).sort(function(a,b){return (b.createdAt||0)-(a.createdAt||0)});
      var t=el('button','a-tile');t.type='button';
      var fan=el('span','a-fan');fan.setAttribute('aria-hidden','true');
      list.slice(0,3).forEach(function(it,k,a){var cv=coverNode(it);cv.style.aspectRatio=c.ratio;cv.style.setProperty('--r',((k-(a.length-1)/2)*9)+'deg');fan.appendChild(cv)});
      if(!list.length)fan.appendChild(el('i','','+'));
      t.appendChild(fan);t.appendChild(el('span','a-tn',c.short+' \u00b7 '+list.length));
      t.onclick=function(){appGo(c.id)};tiles.appendChild(t);
    });
    var bt=el('button','a-tile a-buy');bt.type='button';var bf=el('span','a-fan');bf.setAttribute('aria-hidden','true');bf.appendChild(el('i','','\ud83d\udecd'));
    bt.appendChild(bf);bt.appendChild(el('span','a-tn','Comprare \u00b7 '+acqCount()));bt.setAttribute('aria-label','Da comprare');bt.onclick=acqOpen;tiles.appendChild(bt);
  }
  function appPages(box,c){
    var list=c?visible(c):[];
    if(!c)CATS.forEach(function(k){list=list.concat(visible(k))});
    var hd=el('div','a-hd'),back=el('button','pill ic','\u2190');back.type='button';back.setAttribute('aria-label','Torna alla home');
    back.onclick=function(){query='';$('q').value='';stf='all';tgf='all';$('stf').value='all';$('tgf').value='all';$('sp').hidden=true;$('sBtn').setAttribute('aria-expanded','false');AV.view='home';buildStages();renderChrome()};
    hd.appendChild(back);hd.appendChild(el('h2','',c?c.name:'Risultati'));hd.appendChild(el('span','sub',list.length+(list.length===1?' titolo':' titoli')));box.appendChild(hd);
    var track=el('div','a-pages');box.appendChild(track);
    var pg=el('div','a-pager');box.appendChild(pg);
    var wide=window.innerWidth>=900,gap=wide?18:10,min=wide?140:92;
    var W=track.clientWidth||window.innerWidth-32,Ht=(track.clientHeight||window.innerHeight-260);
    var cols=Math.max(3,Math.floor((W+gap)/(min+gap)));
    var cw=(W-gap*(cols-1))/cols,ratio=c&&c.ratio==='1 / 1'?1:1.5;
    var rows=Math.max(1,Math.floor((Ht+gap)/(cw*ratio+24+gap)));
    var all=list.map(function(it){return it}),per=cols*rows,extra=c?1:0,n=Math.max(1,Math.ceil((all.length+extra)/per));
    for(var p=0;p<n;p++){
      var page=el('div','a-page');page.style.gridTemplateColumns='repeat('+cols+',minmax(0,1fr))';page.style.gridTemplateRows='repeat('+rows+',minmax(0,1fr))';track.appendChild(page);
      all.slice(p*per,(p+1)*per).forEach(function(it){var b=appCover(it);b.appendChild(el('span','a-cap',it.title));page.appendChild(b)});
      if(c&&p===n-1)page.appendChild(appAdd(c.id,'Aggiungi a '+c.name));
      if(!c&&!all.length)page.appendChild(el('div','sub','Nessun risultato.'));
    }
    var prev=el('button','pill ic','\u2039'),lab=el('span','sub'),next=el('button','pill ic','\u203a');prev.type=next.type='button';
    prev.setAttribute('aria-label','Pagina precedente');next.setAttribute('aria-label','Pagina successiva');
    pg.appendChild(prev);pg.appendChild(lab);pg.appendChild(next);pg.style.visibility=n>1?'visible':'hidden';
    AV.page=Math.min(AV.page,n-1);
    function mark(){lab.textContent='Pagina '+(AV.page+1)+' di '+n;prev.disabled=AV.page<=0;next.disabled=AV.page>=n-1}
    function to(i){track.scrollTo({left:i*track.clientWidth,behavior:reduce?'auto':'smooth'})}
    prev.onclick=function(){to(AV.page-1)};next.onclick=function(){to(AV.page+1)};
    track.addEventListener('scroll',function(){var i=Math.round(track.scrollLeft/Math.max(1,track.clientWidth));if(i!==AV.page){AV.page=i;mark()}},{passive:true});
    track.scrollLeft=AV.page*track.clientWidth;mark();
  }

  /* ---------- tieni premuto su una copertina ---------- */
  (function(){
    var timer=null,sx=0,sy=0,menu=null,eat=false;
    function target(e){var t=e.target&&e.target.closest&&e.target.closest('[data-id]');return t&&!PUB?t:null}
    function stop(){clearTimeout(timer);timer=null}
    function find(id){return items.filter(function(x){return x.id===id})[0]}
    function close(){if(menu){menu.remove();menu=null}}
    function open(it){
      if(!it)return;close();
      menu=el('div','hmenu');menu.setAttribute('role','dialog');menu.setAttribute('aria-modal','true');menu.setAttribute('aria-label','Azioni per '+it.title);
      var w=el('div','hmc'),cv=coverNode(it);cv.style.aspectRatio=cat(it.cat).ratio;w.appendChild(cv);menu.appendChild(w);
      menu.appendChild(el('h3','',it.title));
      var g=el('div','hmg');menu.appendChild(g);
      function btn(txt,fn,cls){var b=el('button','pill'+(cls?' '+cls:''),txt);b.type='button';b.onclick=fn;g.appendChild(b);return b}
      var turn=0;btn('Gira in 3D',function(){turn+=360;cv.style.transform='rotateY('+(turn-18)+'deg)'},'p');
      var done=it.prog==='done';
      if(PROG[it.cat]){var db1=btn(done?'Segna da fare':'Segna finito',function(){
        var x=find(it.id);if(!x||!db)return;var d=dataOf(x);d.prog=done?'todo':'done';db1.disabled=true;
        Promise.resolve(db.doc('pieces/'+it.id).set(d)).then(function(){close()},function(){db1.disabled=false;db1.textContent='Non salvato, riprova'});
      })}
      btn('Apri scheda',function(){close();openCard(it)});
      var sh=btn('Condividi',function(){
        var text=it.title+(it.credit?' di '+it.credit:'');
        if(navigator.share)navigator.share({title:it.title,text:text}).catch(function(){});
        else navigator.clipboard.writeText(text).then(function(){sh.textContent='Titolo copiato'},function(){sh.textContent=text});
      });
      var x=el('button','hmx','Chiudi');x.type='button';x.onclick=close;menu.appendChild(x);
      menu.onclick=function(e){if(e.target===menu)close()};
      document.body.appendChild(menu);
    }
    document.addEventListener('pointerdown',function(e){
      eat=false;stop();var t=target(e);if(!t||e.button>0)return;sx=e.clientX;sy=e.clientY;
      timer=setTimeout(function(){timer=null;eat=true;buzz(12);open(find(t.dataset.id))},450);
    },true);
    document.addEventListener('pointermove',function(e){if(timer&&Math.hypot(e.clientX-sx,e.clientY-sy)>10)stop()},true);
    ['pointerup','pointercancel','scroll'].forEach(function(n){document.addEventListener(n,stop,true)});
    document.addEventListener('contextmenu',function(e){var t=target(e);if(!t)return;e.preventDefault();stop();if(!menu){open(find(t.dataset.id))}},true);
    document.addEventListener('click',function(e){if(eat){eat=false;if(!menu||!menu.contains(e.target)){e.preventDefault();e.stopPropagation()}}},true);
    document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
  })();

  /* ---------- tastiera: il campo che scrivi resta visibile ---------- */
  (function(){
    var vv=window.visualViewport,t;
    function typing(e){return e&&e.matches&&e.matches('textarea,input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=button]):not([type=submit]):not([type=range])')}
    function show(){clearTimeout(t);t=setTimeout(function(){var a=document.activeElement;if(typing(a))a.scrollIntoView({block:'center',behavior:'smooth'})},250)}
    function size(){var k=vv?Math.max(0,Math.round(window.innerHeight-vv.height-vv.offsetTop)):0,r=document.documentElement;
      r.style.setProperty('--kb',k+'px');r.classList.toggle('kb',k>120);show()}
    var touch=window.matchMedia&&matchMedia('(pointer:coarse)').matches;
    document.addEventListener('focusin',function(e){if(typing(e.target)){if(touch)document.documentElement.classList.add('typing');show()}});
    document.addEventListener('focusout',function(){setTimeout(function(){if(!typing(document.activeElement))document.documentElement.classList.remove('typing')},150)});
    if(vv){vv.addEventListener('resize',size);vv.addEventListener('scroll',size)}
  })();

  /* ---------- chiudere le finestre: X, scorrimento in basso, tocco fuori ---------- */
  var dirty={},snap={};
  function written(o){return [].map.call(o.querySelectorAll('textarea,input:not([type=file]):not([type=checkbox]):not([type=radio]):not([type=hidden])'),function(f){return f.value.trim()}).join('\u0001')}
  // la X chiude subito; il tocco fuori e lo scorrimento chiedono conferma solo se hai davvero scritto qualcosa
  function tryClose(o,sure){
    if(o.id==='info'){var x=o.querySelector('button[aria-label="Chiudi"]');if(x)x.click();return}
    if(!sure&&(dirty[o.id]||(o.id in snap&&snap[o.id]!==written(o)))&&!window.confirm('Chiudere senza salvare?'))return;
    dirty[o.id]=false;$(o.id==='ov'?'cancel':'icancel').click();
  }
  (function(){
    ['ov','ov2'].forEach(function(id){
      var o=$(id),card=o.querySelector('.card');
      var x=el('button','cx','\u2715');x.type='button';x.setAttribute('aria-label','Chiudi senza salvare');x.onclick=function(){tryClose(o,true)};
      card.insertBefore(x,card.firstChild);
      new MutationObserver(function(){dirty[id]=false;if(o.hidden)delete snap[id];else snap[id]=written(o)}).observe(o,{attributes:true,attributeFilter:['hidden']});
    });
    var w=null,x0=0,y0=0,dy=0,on=false;
    function end(go){if(!w)return;var c=w,d=dy;w=null;c.style.transition='transform .2s';c.style.transform='';
      if(go&&on&&d>110)tryClose(c.closest('#ov,#ov2,#info'))}
    document.addEventListener('touchstart',function(e){
      w=null;if(e.touches.length!==1||!e.target.closest)return;
      var c=e.target.closest('#ov .card,#ov2 .card,#info .win');
      if(!c||c.scrollTop>0||e.target.closest('textarea,.sugg'))return;
      w=c;x0=e.touches[0].clientX;y0=e.touches[0].clientY;dy=0;on=false;
    },{passive:true});
    document.addEventListener('touchmove',function(e){
      if(!w)return;var dx=e.touches[0].clientX-x0;dy=e.touches[0].clientY-y0;
      if(!on){if(Math.abs(dx)<8&&Math.abs(dy)<8)return;if(dy<=0||Math.abs(dx)>dy){w=null;return}on=true;w.style.animation='none'}
      e.preventDefault();w.style.transition='none';w.style.transform='translateY('+Math.max(0,dy)+'px)';
    },{passive:false});
    document.addEventListener('touchend',function(){end(true)});
    document.addEventListener('touchcancel',function(){end(false)});
  })();

  /* ---------- barra in alto: il resto va in un menu ---------- */
  function topMenu(){
    var tr=$('addBtn').parentNode;if($('menuBtn'))return;
    var mb=el('button','pill ic','\u22ef');mb.type='button';mb.id='menuBtn';mb.setAttribute('aria-label','Altro');mb.setAttribute('aria-expanded','false');
    var mn=el('div','tmenu');mn.hidden=true;
    function show(v){mn.hidden=!v;mb.setAttribute('aria-expanded',String(v))}
    function tidy(){[].slice.call(tr.children).forEach(function(b){
      if(b.tagName!=='BUTTON'||b.id==='sBtn'||b.id==='addBtn'||b===mb)return;
      if(!b.getAttribute('aria-label'))b.setAttribute('aria-label',b.title||b.textContent);mn.appendChild(b)})}
    tr.appendChild(mb);tr.appendChild(mn);tidy();new MutationObserver(tidy).observe(tr,{childList:true});
    mb.onclick=function(){show(mn.hidden)};
    mn.addEventListener('click',function(){show(false)});
    document.addEventListener('click',function(e){if(!mn.hidden&&e.target!==mb&&!mn.contains(e.target))show(false)});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')show(false)});
  }

  /* ---------- copertine: ricerca, link, foto ---------- */
  var CJ={run:false,stop:false,done:0,total:0,miss:[],msg:'',page:null,all:false,shown:30,prop:{},none:0,saving:false,pg:0};
  function saveCover(id,url){
    var cur=items.filter(function(x){return x.id===id})[0];if(!cur||!db)return Promise.reject(new Error('manca'));
    var d=dataOf(cur);d.coverId=url;return db.doc('pieces/'+id).set(d);
  }
  async function coversRun(){
    if(CJ.run||!db)return;CJ.run=true;CJ.stop=false;CJ.miss=[];CJ.done=0;CJ.prop={};CJ.none=0;CJ.note='';
    var list=items.slice(),next=0;CJ.total=list.length;CJ.msg='Comincio\u2026';coversPaint();coversList();
    async function worker(){
      while(next<list.length&&!CJ.stop){
        var it=list[next++],has=!!it.coverId;
        /* le copertine prese da internet possono smettere di funzionare */
        if(has&&/^https?:/.test(it.coverId))has=await loadsOk(it.coverId,8000);
        if(!has){
          var c=[];
          try{var l=await findCovers(it);for(var i=0;i<l.length;i++){if(await goodImage(l[i].url)){c=l.slice(i);break}}}catch(e){}
          CJ.miss.push(it.id);
          if(c.length)CJ.prop[it.id]={c:c,i:0,sel:c[0].sure};else CJ.none++;
        }
        CJ.done++;CJ.msg='Cerco: '+CJ.done+' di '+CJ.total+'\u2026';coversPaint();coversList();
        if(!has)await new Promise(function(r){setTimeout(r,500)});
      }
    }
    await Promise.all([worker(),worker()]);
    CJ.run=false;
    var n=Object.keys(CJ.prop).length;
    CJ.msg=(CJ.stop?'Interrotto a '+CJ.done+' di '+CJ.total+'. ':'')+(n?'Proposte: '+n+'. Controlla, togli la spunta a quelle sbagliate e salva.':'Nessuna proposta.')+(CJ.none?' Senza proposta: '+CJ.none+'.':'');
    coversPaint();coversList();
  }
  async function coversSave(){
    var ids=Object.keys(CJ.prop).filter(function(k){return CJ.prop[k].sel}),ok=0,bad=0;
    CJ.saving=true;coversList();
    for(var k=0;k<ids.length;k++){
      var p=CJ.prop[ids[k]];CJ.msg='Salvo '+(k+1)+' di '+ids.length+'\u2026';coversPaint();
      try{await saveCover(ids[k],p.c[p.i].url);delete CJ.prop[ids[k]];CJ.miss=CJ.miss.filter(function(x){return x!==ids[k]});ok++}catch(e){bad++}
    }
    CJ.saving=false;CJ.msg='Copertine salvate: '+ok+'.'+(bad?' Non salvate: '+bad+', riprova.':'');
    coversPaint();coversList();
  }
  function coversReview(p){
    var ids=Object.keys(CJ.prop).filter(function(k){return items.some(function(i){return i.id===k})});
    p.rev.textContent='';if(!ids.length)return;
    var bar=el('div','rv-bar'),save=el('button','pill p'),all=el('button','pill'),none=el('button','pill','Scarta tutte');save.type=all.type=none.type='button';
    bar.appendChild(save);bar.appendChild(all);bar.appendChild(none);p.rev.appendChild(bar);
    var grid=el('div','rv-grid');p.rev.appendChild(grid);
    function count(){
      var n=ids.filter(function(k){return CJ.prop[k].sel}).length;
      save.textContent='Salva selezionate ('+n+')';save.disabled=!n||CJ.run||CJ.saving;
      all.textContent=n===ids.length?'Deseleziona':'Seleziona tutte';
    }
    save.onclick=coversSave;
    all.onclick=function(){var v=!ids.every(function(k){return CJ.prop[k].sel});ids.forEach(function(k){CJ.prop[k].sel=v});coversReview(p)};
    none.onclick=function(){if(CJ.run)CJ.stop=true;CJ.prop={};CJ.msg='';coversPaint();coversList()};
    var W=grid.clientWidth||320,cols=Math.max(2,Math.floor((W+10)/170)),Hh=p.rev.clientHeight-bar.offsetHeight-52,rows=Math.max(1,Math.floor((Hh+10)/290)),per=cols*rows,n=Math.max(1,Math.ceil(ids.length/per));
    CJ.pg=Math.max(0,Math.min(CJ.pg,n-1));
    grid.style.gridTemplateColumns='repeat('+cols+',minmax(0,1fr))';grid.style.gridTemplateRows='repeat('+rows+',minmax(0,1fr))';
    if(n>1)p.rev.appendChild(coverNav(n));
    ids.slice(CJ.pg*per,(CJ.pg+1)*per).forEach(function(k){
      var it=items.filter(function(i){return i.id===k})[0],o=CJ.prop[k];
      var card=el('div','rv-card'),pick=el('button','rv-pick'),im=el('img'),mark=el('span','rv-ck','\u2713');pick.type='button';
      var tag=el('span','rv-tag'),from=el('span','sub rv-from');
      function paint(){
        var x=o.c[o.i];im.src=x.url;tag.textContent=x.sure?'sicura':'da controllare';tag.classList.toggle('ok',x.sure);
        from.textContent=[x.title,x.credit].filter(Boolean).join(' \u00b7 ');
        pick.setAttribute('aria-pressed',String(o.sel));pick.setAttribute('aria-label',(o.sel?'Selezionata: ':'Non selezionata: ')+it.title);count();
      }
      im.alt='';im.loading='lazy';pick.appendChild(im);pick.appendChild(mark);pick.onclick=function(){o.sel=!o.sel;paint()};
      card.appendChild(pick);card.appendChild(el('b','',it.title));card.appendChild(from);card.appendChild(tag);
      var act=el('div','rv-act');card.appendChild(act);
      if(o.c.length>1){var nx=el('button','pill','Un\u2019altra');nx.type='button';nx.onclick=function(){o.i=(o.i+1)%o.c.length;o.sel=true;paint()};act.appendChild(nx)}
      var g=el('button','pill','Google');g.type='button';g.setAttribute('aria-label','Cerca su Google: '+it.title);g.onclick=function(){window.open(googleUrl(it.title,it.credit,it.cat),'_blank','noopener')};act.appendChild(g);
      paint();grid.appendChild(card);
    });
    count();
  }
  function shrink(blob){
    return new Promise(function(res,rej){
      var u=URL.createObjectURL(blob),im=new Image();
      im.onerror=function(){URL.revokeObjectURL(u);rej(new Error('immagine'))};
      im.onload=function(){
        var k=Math.min(1,700/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
        c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
        c.toBlob(function(b){b?res(b):rej(new Error('immagine'))},'image/jpeg',.85);
      };im.src=u;
    });
  }
  /* dal testo incollato all'indirizzo dell'immagine */
  function imageLink(t){
    t=String(t||'').trim();
    if(/^data:image\//i.test(t))return t;
    try{
      var u=new URL(t),inner=u.searchParams.get('imgurl')||u.searchParams.get('mediaurl');
      if(inner)u=new URL(inner);
      if(u.protocol==='http:')u.protocol='https:';
      return u.protocol==='https:'?u.href:'';
    }catch(e){return ''}
  }
  function googleUrl(t,credit,c){
    var s={libri:'libro copertina',manga:'manga copertina',film:'film locandina',serie:'serie tv locandina',cd:'album cd cover',vinili:'vinile cover',giochi:'videogioco copertina'}[c]||'copertina';
    return 'https://www.google.com/search?tbm=isch&q='+encodeURIComponent([t,credit,s].filter(Boolean).join(' '));
  }
  /* cerca su Google, incolla, guarda l'anteprima, conferma */
  function coverTools(get,pick,done){
    var w=el('div','cvw'),bt=el('div','cvb');w.appendChild(bt);
    var g=el('button','pill','Cerca su Google');g.type='button';
    g.onclick=function(){var x=get();if(!x.title){msg.textContent='Scrivi prima il titolo.';return}window.open(googleUrl(x.title,x.credit,x.cat),'_blank','noopener');if(!pv.firstChild&&!inp.value)propose()};
    var au=el('button','pill p','Proponi copertina');au.type='button';au.onclick=function(){if(!get().title){msg.textContent='Scrivi prima il titolo.';return}propose()};
    bt.appendChild(au);bt.appendChild(g);
    var found=null,fkey='',fi=0;
    function propose(){
      var x=get(),key=[x.cat,x.title,x.credit,x.year].join('|');
      if(found&&key===fkey)return offer();
      clear();var n=seq;msg.textContent='Cerco una copertina\u2026';
      findCovers(x).then(function(l){
        if(n!==seq)return;
        found=l.map(function(r){return r.url});fkey=key;fi=0;offer();
      },function(){if(n===seq)msg.textContent='La ricerca non risponde. Riprova.'});
    }
    function offer(){
      if(fi>=found.length){clear();msg.textContent=found.length?'Non ne ho altre: prova con Google o carica una foto.':'Non ne trovo: prova con Google o carica una foto.';found=null;return}
      var u=found[fi],nx=function(){fi++;offer()};nx.last=fi>=found.length-1;preview(u,function(){return pick(u)},nx);
    }
    var f=null;
    if(assets){var l=el('label','pill cvup','Carica foto');f=el('input');f.type='file';f.accept='image/*';f.hidden=true;f.onchange=function(){if(f.files[0])local(f.files[0]);f.value=''};l.appendChild(f);bt.appendChild(l)}
    var inp=el('input','cvl');inp.type='text';inp.inputMode='url';inp.placeholder='Incolla qui il link dell\u2019immagine';inp.setAttribute('aria-label','Link dell\u2019immagine');inp.autocomplete='off';w.appendChild(inp);
    var pv=el('div','cvp');w.appendChild(pv);var msg=el('div','sub');msg.setAttribute('role','status');w.appendChild(msg);
    var seq=0,tmp='';
    function clear(){seq++;pv.textContent='';if(tmp){URL.revokeObjectURL(tmp);tmp=''}}
    function preview(src,use,next){
      clear();var n=seq,im=new Image();msg.textContent='Carico l\u2019anteprima\u2026';
      im.alt='Anteprima della copertina';
      im.onerror=function(){if(n!==seq)return;if(next)return next();msg.textContent='Questo link non mostra un\u2019immagine. Tieni premuto sulla foto e scegli \u201cCopia indirizzo immagine\u201d, oppure salvala e usa \u201cCarica foto\u201d.'};
      im.onload=function(){
        if(n!==seq)return;msg.textContent=Math.max(im.naturalWidth,im.naturalHeight)<250?'Immagine piccola: potrebbe vedersi sgranata.':'';
        var ok=el('button','pill p','Usa questa'),no=el('button','pill','Scarta');ok.type=no.type='button';
        no.onclick=function(){clear();inp.value='';msg.textContent=''};
        ok.onclick=function(){ok.disabled=no.disabled=true;msg.textContent='Salvo\u2026';
          Promise.resolve().then(use).then(function(){clear();inp.value='';msg.textContent=done||'\u2713 Copertina salvata'},function(){ok.disabled=no.disabled=false;msg.textContent='Non sono riuscito a salvarla. Riprova.'})};
        var row=el('div','cvb');row.appendChild(ok);if(next&&!next.last){var nx=el('button','pill','Un\u2019altra');nx.type='button';nx.onclick=next;row.appendChild(nx)}row.appendChild(no);pv.appendChild(im);pv.appendChild(row);
      };
      im.src=src;
    }
    function local(blob){
      if(!assets){msg.textContent='Caricamento non disponibile: incolla un link.';return}
      shrink(blob).then(function(b){var u=URL.createObjectURL(b);preview(u,function(){return assets.upload(b).then(function(r){return pick(r.id)})});tmp=u},
        function(){msg.textContent='Non riesco a leggere questa immagine.'});
    }
    function read(){
      var t=inp.value.trim();if(!t){clear();msg.textContent='';return}
      var u=imageLink(t);
      if(!u){clear();msg.textContent='Serve un link che inizi con https://';return}
      if(u.indexOf('data:')===0){fetch(u).then(function(r){return r.blob()}).then(local,function(){msg.textContent='Non riesco a leggere questa immagine.'});return}
      preview(u,function(){return pick(u)});
    }
    var t;inp.addEventListener('input',function(){clearTimeout(t);t=setTimeout(read,300)});
    inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();read()}});
    inp.addEventListener('paste',function(e){
      var a=e.clipboardData&&e.clipboardData.items;if(!a)return;
      for(var i=0;i<a.length;i++)if(a[i].kind==='file'&&/^image\//.test(a[i].type)){e.preventDefault();local(a[i].getAsFile());return}
    });
    w.propose=au.onclick;w.reset=function(){clear();found=null;inp.value='';msg.textContent=''};
    return w;
  }
  function coversPaint(){
    var p=CJ.page;if(!p)return;
    p.msg.textContent=CJ.msg;p.go.textContent=CJ.run?'Ferma':'Proponi per tutte';
  }
  function lacking(it){return !it.coverId||CJ.miss.indexOf(it.id)>=0}
  function coversList(){
    var p=CJ.page;if(!p||p.hidden)return;
    var all=items.slice().sort(function(a,b){return a.title.localeCompare(b.title,'it',{numeric:true})}),q=p.q.value.trim().toLowerCase();
    var miss=all.filter(lacking),list=(CJ.all?all:miss).filter(function(i){return !q||(i.title+' '+(i.credit||'')).toLowerCase().indexOf(q)>=0});
    p.fm.textContent='Senza copertina ('+miss.length+')';p.fa.textContent='Tutte ('+all.length+')';
    p.fm.setAttribute('aria-pressed',String(!CJ.all));p.fa.setAttribute('aria-pressed',String(CJ.all));
    /* mentre si controllano le proposte la tabella lascia il posto */
    var reviewing=Object.keys(CJ.prop).length>0||CJ.run;p.tools.forEach(function(x){x.hidden=reviewing});
    p.rev.hidden=!reviewing;p.list.hidden=reviewing;coversReview(p);
    p.list.textContent='';
    if(reviewing)return;
    if(!list.length){p.list.appendChild(el('div','sub',q?'Nessun risultato.':'Tutti i titoli hanno la copertina.'));return}
    var tb=el('table','ct'),th0=el('thead'),hr=el('tr');tb.appendChild(th0);th0.appendChild(hr);
    ['Copertina','Titolo','Autore','Tipo','Anno','Azioni'].forEach(function(n,i){hr.appendChild(el('th',i>1&&i<5?'ct-x':'',n))});
    p.list.appendChild(tb);
    function row(it){
      var r=el('tbody','cvr'),tr=el('tr','ct-r'),c1=el('td'),th=el('div','cvt');r.appendChild(tr);tr.appendChild(c1);c1.appendChild(th);
      var cv=coverNode(it);cv.style.aspectRatio=cat(it.cat).ratio;th.appendChild(cv);
      var c2=el('td','ct-t');c2.appendChild(el('b','',it.title));c2.appendChild(el('div','sub ct-m',[cat(it.cat).name,it.credit,it.year].filter(Boolean).join(' \u00b7 ')));tr.appendChild(c2);
      [it.credit,cat(it.cat).name,it.year].forEach(function(v){tr.appendChild(el('td','ct-x',String(v||'\u2014')))});
      var c6=el('td'),ac=el('div','ct-a');c6.appendChild(ac);tr.appendChild(c6);
      var go=el('button','pill p ct-go','Proponi'),mo=el('button','pill ct-mo','\u22ef');go.type=mo.type='button';
      go.setAttribute('aria-label','Proponi copertina per '+it.title);mo.setAttribute('aria-label','Altre opzioni per '+it.title);
      ac.appendChild(go);ac.appendChild(mo);
      go.onclick=function(){coverOne(it,true)};mo.onclick=function(){coverOne(it,false)};
      tb.appendChild(r);return r;
    }
    /* quante righe ci stanno: misuro la prima */
    var first=row(list[0]),h=first.offsetHeight||64,room=p.list.clientHeight-th0.offsetHeight-52,per=Math.max(1,Math.floor(room/(h+1)));
    var n=Math.ceil(list.length/per);CJ.pg=Math.max(0,Math.min(CJ.pg,n-1));
    first.remove();list.slice(CJ.pg*per,(CJ.pg+1)*per).forEach(row);
    if(n>1)p.list.appendChild(coverNav(n));
  }
  function coverNav(n){
    var nav=el('div','pgn'),pv=el('button','pill ic','\u2039'),nx=el('button','pill ic','\u203a');pv.type=nx.type='button';
    pv.setAttribute('aria-label','Pagina precedente');nx.setAttribute('aria-label','Pagina successiva');pv.disabled=CJ.pg<=0;nx.disabled=CJ.pg>=n-1;
    pv.onclick=function(){CJ.pg--;coversList()};nx.onclick=function(){CJ.pg++;coversList()};
    nav.appendChild(pv);nav.appendChild(el('span','',(CJ.pg+1)+' / '+n));nav.appendChild(nx);return nav;
  }
  function coverOne(it,auto){
    var m=el('div','cvm'),c=el('div','cvmc');m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-label','Copertina di '+it.title);
    var hd=el('div','tmh'),x=el('button','pill ic','\u2715');x.type='button';x.setAttribute('aria-label','Chiudi');hd.appendChild(el('b','',it.title));hd.appendChild(x);c.appendChild(hd);
    function close(){m.remove();coversList()}
    x.onclick=close;m.onclick=function(e){if(e.target===m)close()};
    var wg=coverTools(function(){return it},function(url){
      return saveCover(it.id,url).then(function(){CJ.miss=CJ.miss.filter(function(v){return v!==it.id});setTimeout(close,900)});
    });
    c.appendChild(wg);m.appendChild(c);document.body.appendChild(m);
    if(auto)wg.propose();
  }
  function coversOpen(){
    if(PUB)return;
    var p=CJ.page;
    if(!p){
      p=CJ.page=el('div','covpage');p.setAttribute('role','dialog');p.setAttribute('aria-label','Copertine');
      var box=el('div','cvbox');p.appendChild(box);
      var hd=el('div','cvhd'),back=el('button','pill ic','\u2190');back.type='button';back.setAttribute('aria-label','Indietro');back.onclick=coversClose;hd.appendChild(back);hd.appendChild(el('h3','','Copertine'));box.appendChild(hd);
      box.appendChild(el('p','sub','\u201cProponi per tutte\u201d cerca in pi\u00f9 archivi e ti fa confermare in un colpo solo. Una per una: \u201cProponi\u201d, oppure \u22ef per Google, foto o link.'));
      p.go=el('button','pill p');p.go.type='button';p.go.onclick=function(){if(CJ.run){CJ.stop=true;CJ.msg='Mi fermo\u2026';coversPaint()}else coversRun()};box.appendChild(p.go);
      p.msg=el('div','sub');p.msg.setAttribute('role','status');box.appendChild(p.msg);
      var fb=el('div','cvb');box.appendChild(fb);
      p.fm=el('button','pill cvf');p.fa=el('button','pill cvf');p.fm.type=p.fa.type='button';
      p.fm.onclick=function(){CJ.all=false;CJ.pg=0;coversList()};p.fa.onclick=function(){CJ.all=true;CJ.pg=0;coversList()};
      fb.appendChild(p.fm);fb.appendChild(p.fa);
      p.q=el('input','cvl');p.q.type='search';p.q.placeholder='Cerca un titolo';p.q.setAttribute('aria-label','Cerca un titolo');p.q.oninput=function(){CJ.pg=0;coversList()};box.appendChild(p.q);
      p.rev=el('div','cvarea');box.appendChild(p.rev);p.tools=[fb,p.q];
      p.list=el('div','cvarea');box.appendChild(p.list);
      var rt;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){if(!p.hidden&&!document.documentElement.classList.contains('kb'))coversList()},200)});
      document.body.appendChild(p);
      document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!p.hidden)coversClose()});
    }
    p.hidden=false;document.documentElement.classList.add('cov-on');CJ.pg=0;coversPaint();coversList();
  }
  function coversClose(){if(CJ.page)CJ.page.hidden=true;document.documentElement.classList.remove('cov-on')}
  function secCovers(sec){
    var b=el('button','pill','Apri la pagina Copertine');b.type='button';b.onclick=function(){toolsClose();escFrom='.covpage';coversOpen()};sec.appendChild(b);
  }

  /* ---------- oggetto in mano (3D) ---------- */
  var H={rx:-8,ry:-26,vx:0,vy:0,flip:0,ft:0,drag:false,touched:false,lx:0,ly:0,raf:0,out:false,s:1,t0:0,tx:0,ty:0,tiltOn:false,pg:0,ryT:null,leaves:[],W:0};
  function F(w,h,tf,bg,flt){var f=el('div','face');f.style.width=w+'px';f.style.height=h+'px';f.style.marginLeft=(-w/2)+'px';f.style.marginTop=(-h/2)+'px';f.style.transform=tf;if(bg)f.style.background=bg;if(flt)f.style.filter=flt;return f}
  function bookPages(open){
    var L=H.leaves;if(!L.length)return;clearTimeout(H.pt);
    var set=function(v){L.forEach(function(lf,i){if(i)lf.style.visibility=v});if(H.under)H.under.style.visibility=v};
    if(open)set('');else H.pt=setTimeout(function(){set('hidden')},1000);
  }
  function box(W,Hh,D,o){
    var fr=F(W,Hh,'translateZ('+D/2+'px)');fr.appendChild(o.front);
    var bk=F(W,Hh,'rotateY(180deg) translateZ('+D/2+'px)',o.backBg);if(o.back)bk.appendChild(o.back);
    var lf=F(D,Hh,'rotateY(-90deg) translateZ('+W/2+'px)',o.leftBg,o.leftF);if(o.left)lf.appendChild(o.left);
    var rt=F(D,Hh,'rotateY(90deg) translateZ('+W/2+'px)',o.sideBg,'brightness(.8)');
    var tp=F(W,D,'rotateX(90deg) translateZ('+Hh/2+'px)',o.topBg,'brightness(.9)');
    var bt=F(W,D,'rotateX(-90deg) translateZ('+Hh/2+'px)',o.topBg,'brightness(.6)');
    return [fr,bk,lf,rt,tp,bt];
  }
  function vtext(it,col){
    var w=el('div');w.style.cssText='width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:'+col.fg;
    var t=el('span','',it.title);t.style.cssText='writing-mode:vertical-rl;font:700 14px "Instrument Serif",Georgia,serif;max-height:92%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis';
    w.appendChild(t);return w;
  }
  function backText(it,col){
    var w=el('div');w.style.cssText='width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:18px;text-align:center;color:'+col.fg;
    var a=el('div','',it.credit||it.title);a.style.cssText='font:700 17px "Instrument Serif",Georgia,serif;overflow-wrap:anywhere';
    w.appendChild(a);
    if(it.year){var y=el('div','',String(it.year));y.style.cssText='font-size:13px;opacity:.8';w.appendChild(y)}
    return w;
  }
  function discNode(kind,d,col){
    var w=el('div','discw');
    var ds=el('div','disc '+(kind==='vn'?'vn':'cdd'));ds.style.cssText='width:'+d+'px;height:'+d+'px;left:'+(-d/2)+'px;top:'+(-d/2)+'px';
    if(kind==='vn'){var l=el('div','lab');l.style.background=col.bg==='#2A2A2E'?'#C9D6E8':col.bg;ds.appendChild(l)}
    w.appendChild(ds);return w;
  }
  function leaf(W,Hh,z,sideA,sideB){
    var w=el('div');
    w.style.cssText='position:absolute;left:'+(-W/2)+'px;top:'+(-Hh/2)+'px;width:'+W+'px;height:'+Hh+'px;transform-origin:0 50%;transform-style:preserve-3d;transition:transform 1s cubic-bezier(.3,.7,.2,1);transform:translateZ('+z+'px)';
    [[sideA,''],[sideB,'rotateY(180deg)']].forEach(function(x){
      var f=el('div','lfs');f.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;'+(x[1]?'transform:'+x[1]:'');
      f.appendChild(x[0]);w.appendChild(f);
    });
    w._z=z;return w;
  }
  function paper(it,title){
    var p=el('div');p.style.cssText='width:100%;height:100%;background:repeating-linear-gradient(#f3efe4 0 17px,#e7e2d3 17px 18px);color:#2a2a2e;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;box-sizing:border-box';
    if(title){
      var t=el('div','',it.title);t.style.cssText='font:700 20px Georgia,serif;line-height:1.2;background:#f3efe4;padding:6px 8px;overflow-wrap:anywhere';p.appendChild(t);
      if(it.credit){var a=el('div','',it.credit);a.style.cssText='font:italic 14px Georgia,serif;margin-top:8px;background:#f3efe4;padding:2px 8px';p.appendChild(a)}
    }
    return p;
  }
  function buildObj(it){
    var col=colors(it),W,Hh,D,faces,disc=null,leaves=[];
    var edge='repeating-linear-gradient(90deg,#efe9d8 0 2px,#d6cfba 2px 3px)',edgeT='repeating-linear-gradient(0deg,#efe9d8 0 2px,#d6cfba 2px 3px)';
    if(it.cat==='libri'){
      W=200;Hh=300;D=42;
      faces=box(W,Hh,D,{front:paper(it,true),backBg:col.bg,back:backText(it,col),leftBg:col.bg,leftF:'brightness(.85)',left:vtext(it,col),sideBg:edge,topBg:edgeT});
      leaves=[leaf(W,Hh,D/2+.3,coverNode(it),paper(it,false))];
      for(var li=0;li<3;li++){var pl=leaf(W,Hh,D/2-0.8-li*0.6,paper(it,false),paper(it,false));pl.style.visibility='hidden';leaves.push(pl)}
      faces[0].style.visibility='hidden';
      faces=faces.concat(leaves);
    }else if(it.cat==='manga'){
      W=150;Hh=218;D=15;
      faces=box(W,Hh,D,{front:coverNode(it),backBg:col.bg,back:backText(it,col),leftBg:col.bg,leftF:'brightness(.85)',left:vtext(it,col),sideBg:edge,topBg:edgeT});
    }else if(it.cat==='film'||it.cat==='serie'){
      var thick=it.cat==='serie'?24:14;W=190;Hh=285;D=thick;
      faces=box(W,Hh,D,{front:coverNode(it),backBg:'linear-gradient('+col.bg+',#0f0f12)',back:backText(it,col),leftBg:'#111114',left:vtext(it,{fg:'#F2EBDD'}),sideBg:'#111114',topBg:'#111114'});
    }else if(it.cat==='giochi'){
      W=190;Hh=266;D=16;
      faces=box(W,Hh,D,{front:coverNode(it),backBg:'linear-gradient('+col.bg+',#0f0f12)',back:backText(it,col),leftBg:'#111114',left:vtext(it,{fg:'#F4F2EE'}),sideBg:'#111114',topBg:'#111114'});
    }else if(it.cat==='cd'){
      W=230;Hh=230;D=12;
      faces=box(W,Hh,D,{front:coverNode(it),backBg:'#0c0c0e',back:backText(it,{fg:'#F4F2EE'}),leftBg:'rgba(200,210,225,.35)',sideBg:'rgba(200,210,225,.35)',topBg:'rgba(200,210,225,.35)'});
      disc=discNode('cd',214,col);
    }else{
      W=250;Hh=250;D=4;
      faces=box(W,Hh,D,{front:coverNode(it),backBg:col.bg,back:backText(it,col),leftBg:col.bg,sideBg:col.bg,topBg:col.bg,leftF:'brightness(.8)'});
      disc=discNode('vn',236,col);
    }
    return {faces:faces,disc:disc,W:W,H:Hh,D:D,leaves:leaves};
  }
  function applyH(){
    var sway=(!H.touched&&!reduce)?Math.sin((performance.now()-H.t0)/1500)*14:0;
    var tl=(H.tiltOn&&fxOn&&!H.drag),tx=tl?H.tx:0,ty=tl?H.ty:0,ay=H.ry+H.flip+sway+tx,ax=H.rx+ty;
    $('obj').style.transform='rotateX('+ax+'deg) rotateY('+ay+'deg)';
    var g=$('glare');g.style.setProperty('--gx',(50+Math.sin(ay*Math.PI/180)*38)+'%');g.style.setProperty('--gy',(40-ax*0.9)+'%');
  }
  function loop(){
    if($('hold').hidden)return;
    if(!H.drag){
      H.ry+=H.vy;H.rx+=H.vx;H.vy*=.94;H.vx*=.94;
      H.rx=Math.max(-45,Math.min(45,H.rx));
    }
    if(H.ryT!=null&&!H.drag){H.ry+=(H.ryT-H.ry)*.1;if(Math.abs(H.ryT-H.ry)<.3)H.ryT=null}
    H.flip+=(H.ft-H.flip)*.12;
    applyH();H.raf=requestAnimationFrame(loop);
  }
  function holdList(it){var c=cat(it.cat);return c?visible(c):[]}
  function holdQuick(it){
    var q=$('hq');q.textContent='';if(!it)return;
    var st=el('div','st');st.setAttribute('role','group');st.setAttribute('aria-label','Voto');
    for(var n=1;n<=5;n++)(function(n){var b=el('button',it.rating>=n?'on':'','\u2605');b.type='button';b.setAttribute('aria-label',n+' su 5');b.onclick=function(){holdSave({rating:it.rating===n?0:n})};st.appendChild(b)})(n);
    q.appendChild(st);
    if(PROG[it.cat]){
      var pg=el('div','pg');pg.setAttribute('role','group');pg.setAttribute('aria-label','Progresso');
      [['todo',0],['doing',1],['done',2]].forEach(function(p){var b=el('button',(it.prog||'todo')===p[0]?'on':'',PROG[it.cat][p[1]]);b.type='button';b.onclick=function(){holdSave({prog:p[0]})};pg.appendChild(b)});
      q.appendChild(pg);
    }
    function stepper(label,get,step,set,max){
      var w=el('div','stp');w.appendChild(el('span','',label));
      var m=el('button','','\u2212');m.type='button';m.setAttribute('aria-label','Meno');
      var v=el('b','',String(get()||0)+(max?'/'+max:''));
      var p=el('button','','+');p.type='button';p.setAttribute('aria-label','Pi\u00f9');
      m.onclick=function(){set(Math.max(0,(get()||0)-step))};
      p.onclick=function(){var n=(get()||0)+step;set(max?Math.min(max,n):n)};
      w.appendChild(m);w.appendChild(v);w.appendChild(p);return w;
    }
    if(it.cat==='libri'){
      q.appendChild(stepper('Pagina',function(){return it.pageNow},10,function(n){var d={pageNow:n};if(it.prog==='todo'&&n>0)d.prog='doing';if(it.pages&&n>=it.pages)d.prog='done';holdSave(d)},it.pages));
      if(it.pages){var bar=el('i','pbar');bar.style.setProperty('--p',Math.min(100,Math.round((it.pageNow||0)/it.pages*100))+'%');q.appendChild(bar)}
    }
    if(it.cat==='manga'){
      q.appendChild(stepper('Letti',function(){return it.vRead},1,function(n){var d={vRead:n};if(it.vOwn!=null&&it.vOwn<n)d.vOwn=n;if(it.prog==='todo'&&n>0)d.prog='doing';if(it.vTot&&n>=it.vTot)d.prog='done';holdSave(d)},it.vTot));
      q.appendChild(stepper('Posseduti',function(){return it.vOwn},1,function(n){var d={vOwn:n};if(it.vRead>n)d.vRead=n;holdSave(d)},it.vTot));
    }
    if(it.cat==='serie'){
      q.appendChild(stepper('Stagione',function(){return it.sSeason},1,function(n){var d={sSeason:n};if(it.prog==='todo'&&n>0)d.prog='doing';holdSave(d)}));
      q.appendChild(stepper('Episodio',function(){return it.sEp},1,function(n){var d={sEp:n};if(!it.sSeason&&n>0)d.sSeason=1;if(it.prog==='todo'&&n>0)d.prog='doing';holdSave(d)}));
    }
    if(it.loanTo||(it.tags&&it.tags.length)){
      var tg=el('div','htags');
      if(it.loanTo)tg.appendChild(el('span','tg loan','Prestato a '+it.loanTo));
      (it.tags||[]).forEach(function(t){tg.appendChild(el('span','tg','#'+t))});
      q.appendChild(tg);
    }
    var xb=$('hExtra');xb.hidden=!(it.cat==='libri'||it.cat==='manga');
    xb.textContent=it.cat==='manga'?'Volumi':'Citazioni'+(it.quotes&&it.quotes.length?' ('+it.quotes.length+')':'');
  }
  function holdSave(patch){
    var it=holdItem=fresh(holdItem);if(!it)return;var print=it.cat==='film'&&patch.prog==='done'&&it.prog!=='done'&&!it.tkd;if(print)patch.tkd=today();Object.keys(patch).forEach(function(k){if((patch[k]===0&&k==='rating')||patch[k]===null)delete it[k];else it[k]=patch[k]});keep(it);if(print)setTimeout(function(){ticketOpen(it,true)},50);
    if(db&&it.id){try{db.doc('pieces/'+it.id).save(dataOf(it))}catch(e){}}
    if(CARD.open&&$('hold').hidden){cardDraw();return}
    holdQuick(it);$('hs').textContent=holdLine(it);if(SFX&&SFX.tick){SFX.tick();buzz(8)}if(!sideTab)holdSide(it);if(!$('hSheet').classList.contains('on'))return;if(holdSheetKind==='vol')volSheet(it);else if(holdSheetKind==='quo')quoSheet(it);
  }
  var holdSheetKind='',ANL={};
  function anilistVols(it){
    if(ANL[it.id]!==undefined)return Promise.resolve(ANL[it.id]);
    return fetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:'query($s:String){Media(search:$s,type:MANGA){volumes chapters status}}',variables:{s:it.title}})}).then(function(r){return r.json()}).then(function(j){var m=j&&j.data&&j.data.Media;ANL[it.id]=m||null;return ANL[it.id]}).catch(function(){return null});
  }
  function volSheet(it){
    holdSheetKind='vol';var b=$('hSheetBody');b.textContent='';
    b.appendChild(el('h4','','Volumi'));
    var n=Math.max(it.vTot||0,it.vOwn||0,it.vRead||0);
    b.appendChild(el('div','sub',n?('Letti '+(it.vRead||0)+' \u00b7 posseduti '+(it.vOwn||0)+(it.vTot?' \u00b7 totali '+it.vTot:'')):'Imposta i volumi da Modifica.'));
    if(!n){$('hSheet').classList.add('on');return}
    var g=el('div','vgrid');
    for(var i=1;i<=n;i++)(function(i){
      var cls='vc'+(i<=(it.vRead||0)?' rd':'')+(i<=(it.vOwn||0)?' ow':'');
      var v=el('button',cls,String(i));v.type='button';v.setAttribute('aria-label','Volume '+i+(i<=(it.vRead||0)?', letto':i<=(it.vOwn||0)?', posseduto':', mancante'));
      v.onclick=function(){
        var d={};
        if(i<=(it.vRead||0))d.vRead=i-1;
        else if(i<=(it.vOwn||0)){d.vRead=i}
        else{d.vOwn=i}
        if(d.vRead!=null&&d.vRead>(d.vOwn!=null?d.vOwn:it.vOwn||0))d.vOwn=d.vRead;
        if(d.vRead>0&&it.prog==='todo')d.prog='doing';
        holdSave(d);
      };
      g.appendChild(v);
    })(i);
    b.appendChild(g);
    var anl=el('div','sub','Cerco le uscite su AniList\u2026');b.appendChild(anl);
    anilistVols(it).then(function(m){
      if(!m||!anl.isConnected){if(anl.isConnected)anl.textContent='';return}
      var uscite=m.volumes||0,st={RELEASING:'in corso',FINISHED:'conclusa',HIATUS:'in pausa',CANCELLED:'interrotta',NOT_YET_RELEASED:'non ancora uscita'}[m.status]||'';
      anl.textContent=(uscite?uscite+' volumi usciti':(m.chapters?m.chapters+' capitoli usciti':'Uscite non indicate'))+(st?' \u00b7 serie '+st:'')+(uscite&&(it.vOwn||0)<uscite?' \u00b7 ti mancano '+(uscite-(it.vOwn||0))+' volumi':'');
      if(uscite&&!it.vTot&&m.status==='FINISHED'){var sb=el('button','pill','Imposta totale a '+uscite);sb.type='button';sb.onclick=function(){holdSave({vTot:uscite})};anl.appendChild(document.createElement('br'));anl.appendChild(sb)}
    });
    b.appendChild(el('div','sub','Tocca: mancante \u2192 posseduto \u2192 letto. Tocca un volume letto per riportarlo indietro.'));
    $('hSheet').classList.add('on');$('hSheet').scrollTop=0;
  }
  function quoSheet(it){
    holdSheetKind='quo';var b=$('hSheetBody');b.textContent='';
    b.appendChild(el('h4','','Citazioni'));b.appendChild(el('div','sub',it.title));
    var ls=el('div','qlist');(it.quotes||[]).forEach(function(t,i){
      var r=el('div','qi');r.appendChild(el('p','',t));
      var x=el('button','qx','\u2715');x.type='button';x.setAttribute('aria-label','Elimina citazione');x.onclick=function(){var a=(it.quotes||[]).slice();a.splice(i,1);holdSave({quotes:a})};
      r.appendChild(x);ls.appendChild(r)});
    if(!(it.quotes||[]).length)ls.appendChild(el('div','sub','Nessuna citazione ancora.'));
    b.appendChild(ls);
    var ta=el('textarea','qta');ta.rows=3;ta.maxLength=400;ta.placeholder='Scrivi una frase che ti \u00e8 piaciuta\u2026';ta.setAttribute('aria-label','Nuova citazione');
    var add=el('button','pill p','Aggiungi');add.type='button';
    add.onclick=function(){var t=ta.value.trim();if(!t)return;holdSave({quotes:(it.quotes||[]).concat([t])})};
    b.appendChild(ta);b.appendChild(add);
    $('hSheet').classList.add('on');
  }
  $('hExtra').onclick=function(){if(!holdItem)return;if(holdItem.cat==='manga')volSheet(holdItem);else quoSheet(holdItem)};
  /* ---------- Cinema: trailer sullo schermo e biglietti dei film visti ---------- */
  var TK={box:null,item:null};
  function fresh(it){return (it&&items.filter(function(x){return x.id===it.id})[0])||it}
  function keep(it){var i=items.findIndex(function(x){return x.id===it.id});if(i>=0)items[i]=it}
  function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
  function seenFilm(i){return i.cat==='film'&&(i.prog==='done'||!!i.tkd)}
  function diary(){return items.filter(seenFilm).sort(function(a,b){return String(b.tkd||b.dEnd||'').localeCompare(String(a.tkd||a.dEnd||''))||a.title.localeCompare(b.title)})}
  function tkSave(it,patch){
    it=fresh(it);if(TK.item&&TK.item.id===it.id)TK.item=it;
    Object.keys(patch).forEach(function(k){if(patch[k]===null||patch[k]===''||(k==='rating'&&patch[k]===0))delete it[k];else it[k]=patch[k]});keep(it);
    if(db&&it.id){try{db.doc('pieces/'+it.id).save(dataOf(it))}catch(e){}}
    if(CARD.open)cardDraw();
  }
  function ticketClose(){if(!TK.box)return;var i=TK.box.querySelector('textarea');if(TK.kind==='gig'){var cur=fresh(TK.item).gig||{},v=gigRead(TK.box);if(cur.ok&&Object.keys(v).some(function(k){return v[k]!==(cur[k]||'')}))gigSave(TK.item,v)}else if(i&&(i.value.trim()||'')!==(TK.item.tk||''))tkSave(TK.item,{tk:i.value.trim()});TK.box.remove();TK.box=null;TK.item=null}
  function ticketNav(d){var g=TK.kind==='gig',L=g?gigs():diary(),i=L.findIndex(function(x){return x.id===TK.item.id}),x=L[i+d];if(x)(g?gigOpen:ticketOpen)(x)}
  function ticketOpen(it,print){
    if(PUB||!it)return;var id=it.id;ticketClose();it=fresh(it);TK.item=it;TK.kind='film';
    var o=el('div','tkov');o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Biglietto');TK.box=o;
    o.onclick=function(e){if(e.target===o)ticketClose()};
    var L=diary(),ix=L.findIndex(function(x){return x.id===it.id}),seen=ix>=0;
    var t=el('div','tkt'+(print?' print':'')+(seen?'':' blank'));
    var main=el('div','tkm');main.appendChild(el('span','tke','Cinema \u00b7 La mia collezione'));
    main.appendChild(el('h3','',it.title));main.appendChild(el('p','tks',[it.credit,it.year].filter(Boolean).join(' \u00b7 ')));
    if(seen){
      var dl=el('label','tkf','Visto il');var dt=el('input');dt.type='date';dt.value=it.tkd||it.dEnd||'';dt.max=today();dt.onchange=function(){tkSave(it,{tkd:dt.value});ticketOpen(it)};dl.appendChild(dt);main.appendChild(dl);
      var st=el('div','tkst');for(var n=1;n<=5;n++)(function(n){var b=el('button',(it.rating||0)>=n?'on':'','\u2605');b.type='button';b.setAttribute('aria-label',n+' su 5');b.onclick=function(){tkSave(it,{rating:it.rating===n?0:n});var v=o.querySelector('textarea').value;ticketOpen(it);TK.box.querySelector('textarea').value=v};st.appendChild(b)})(n);main.appendChild(st);
      var ta=el('textarea');ta.rows=2;ta.maxLength=120;ta.value=it.tk||'';ta.placeholder='Una frase tua su questa visione\u2026';ta.setAttribute('aria-label','La tua frase');ta.onchange=function(){tkSave(it,{tk:ta.value.trim()})};main.appendChild(ta);
    }else{
      main.appendChild(el('p','tks','Non l\u2019hai ancora segnato come visto.'));
      var b=el('button','tkgo','Visto: stampa il biglietto');b.type='button';b.onclick=function(){tkSave(it,{prog:'done',tkd:today()});ticketOpen(it,true);if(SFX){SFX.page()}};main.appendChild(b);
    }
    t.appendChild(main);var stub=el('div','tkb');stub.appendChild(el('span','','N.'));stub.appendChild(el('b','',seen?String(L.length-ix).padStart(3,'0'):'\u2013'));stub.appendChild(el('span','','Posto unico'));t.appendChild(stub);tkDress(t,it);o.appendChild(t);
    var nav=el('div','tkn');
    var pv=el('button','pill ic','\u2039');pv.type='button';pv.setAttribute('aria-label','Biglietto pi\u00f9 recente');pv.disabled=ix<=0;pv.onclick=function(){ticketNav(-1)};
    var nx=el('button','pill ic','\u203a');nx.type='button';nx.setAttribute('aria-label','Biglietto precedente');nx.disabled=ix<0||ix>=L.length-1;nx.onclick=function(){ticketNav(1)};
    var cl=el('button','pill','Chiudi');cl.type='button';cl.id='tkx';cl.onclick=ticketClose;
    nav.appendChild(pv);nav.appendChild(cl);nav.appendChild(nx);o.appendChild(nav);
    o.appendChild(el('p','tkc',seen?'Biglietto '+(ix+1)+' di '+L.length+' nel tuo diario':L.length+(L.length===1?' biglietto':' biglietti')+' nel tuo diario'));
    document.body.appendChild(o);try{cl.focus()}catch(e){}
  }
  window.addEventListener('keydown',function(e){
    if(!TK.box)return;var typing=/INPUT|TEXTAREA/.test(e.target.tagName);
    if(e.key==='Escape'){e.stopImmediatePropagation();ticketClose()}else if(!typing&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.stopImmediatePropagation();ticketNav(e.key==='ArrowLeft'?-1:1)}else e.stopImmediatePropagation()},true);
  var YTID=/^[\w-]{11}$/;
  function ytId(s){var m=String(s||'').trim().match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})(?![\w-])/);return m?m[1]:(YTID.test(String(s).trim())?String(s).trim():null)}
  function tmdbTrailer(it){
    function search(withYear){var q={query:it.title};if(withYear&&it.year)q.year=it.year;return tmKey('/search/movie',q).then(function(s){return (s&&s.results)||[]})}
    function pick(v){var a=((v&&v.results)||[]).filter(function(x){return x.site==='YouTube'&&YTID.test(x.key)});
      function best(l){return a.filter(function(x){return x.type===l&&x.iso_639_1==='it'})[0]||a.filter(function(x){return x.type===l})[0]}
      var t=best('Trailer')||best('Teaser');return t?t.key:null}
    return search(true).then(function(L){return L.length||!it.year?L:search(false)}).then(function(L){
      if(!L.length)return null;
      return tmKey('/movie/'+L[0].id+'/videos',{language:'it-IT',include_video_language:'it,en,null'}).then(pick)});
  }
  // ultima spiaggia: ricerca su YouTube (serve la chiave YouTube salvata dal proprietario)
  function ytSearch(it){
    return shared('youtube','/search',{q:[it.title,it.year,'trailer ita'].filter(Boolean).join(' ')}).then(function(d){
      var r=((d&&d.items)||[]).map(function(x){return x.id&&x.id.videoId}).filter(function(k){return YTID.test(k||'')});return r[0]||null}).catch(function(){return null});
  }
  function trailerKey(it){
    var saved=fresh(it).trl;if(YTID.test(saved||''))return Promise.resolve(saved);
    return tmdbTrailer(it).catch(function(){return null}).then(function(k){return k||ytSearch(it)}).then(function(k){if(k&&!PUB)tkSave(it,{trl:k});return k});
  }
  function trailerStop(){var f=document.getElementById('trv');if(f)f.remove();if(RX.el)RX.el.classList.remove('trailing','shut');if(SFX)SFX.duck(false)}
  function trailerShow(it,k,btn){
    var scr=RX.w.querySelector('.cscr'),old=document.getElementById('trv');if(old)old.remove();
    var f=el('iframe');f.id='trv';f.title='Trailer di '+it.title;f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';
    f.src='https://www.youtube-nocookie.com/embed/'+k+'?autoplay=1&rel=0&playsinline=1';scr.appendChild(f);
    RX.el.classList.add('trailing');btn.textContent='Ferma il trailer';if(SFX)SFX.duck(true);
  }
  // finestrella per incollare un link di YouTube: il video parte nel riquadro
  function trailerPaste(it,btn,found){
    var old=RX.w.querySelector('.ylp');if(old)old.remove();
    var box=el('div','ylp'),f=el('input'),go=el('button','cb','Guarda qui'),a=el('a','ylk',found?'Cercane un altro su YouTube':'Trailer non trovato: cercalo su YouTube');
    f.type='url';f.placeholder='Incolla il link di YouTube';f.setAttribute('aria-label','Link di YouTube');go.type='button';
    a.href='https://www.youtube.com/results?search_query='+encodeURIComponent(it.title+' '+(it.year||'')+' trailer ita');a.target='_blank';a.rel='noopener';
    function run(){var k=ytId(f.value);if(!k){f.value='';f.placeholder='Link non valido, riprova';return}if(!PUB)tkSave(it,{trl:k});box.remove();trailerShow(it,k,btn)}
    go.onclick=run;f.onkeydown=function(e){e.stopPropagation();if(e.key==='Enter')run()};
    box.appendChild(a);box.appendChild(f);box.appendChild(go);btn.parentNode.after(box);
  }
  function trailerPlay(it,btn){
    var old=RX.w.querySelector('.ylp,.yfix');if(old)old.remove();
    if(document.getElementById('trv')){trailerStop();btn.textContent='Guarda il trailer';return}
    btn.disabled=true;btn.textContent='Si spengono le luci\u2026';RX.el.classList.add('shut');
    var wait=new Promise(function(r){setTimeout(r,reduce?0:900)});
    Promise.all([trailerKey(it).catch(function(){return null}),wait]).then(function(z){
      if(!RX.open||RX.item.id!==it.id||!btn.isConnected)return;
      var k=z[0];btn.disabled=false;RX.el.classList.remove('shut');
      if(!k){btn.textContent='Guarda il trailer';trailerPaste(it,btn,false);return}
      trailerShow(it,k,btn);
      var fix=el('button','yfix','Non \u00e8 quello giusto?');fix.type='button';fix.onclick=function(){fix.remove();trailerPaste(it,btn,true)};btn.parentNode.after(fix);
    });
  }

  /* ---------- biglietto dei concerti (CD e vinili) ---------- */
  function isMusic(i){return i.cat==='cd'||i.cat==='vinili'}
  function gigs(){return items.filter(function(i){return isMusic(i)&&i.gig&&i.gig.ok}).sort(function(a,b){return String(b.gig.d||'').localeCompare(String(a.gig.d||''))||a.title.localeCompare(b.title)})}
  function gigSave(it,patch){
    it=fresh(it);var g=Object.assign({},it.gig,patch);Object.keys(g).forEach(function(k){if(!g[k])delete g[k]});
    tkSave(it,{gig:Object.keys(g).length?g:null});
  }
  function gigRead(o){var g={};[].forEach.call(o.querySelectorAll('[data-g]'),function(f){g[f.getAttribute('data-g')]=f.value.trim()});return g}
  function gigOpen(it,print){
    if(PUB||!it)return;var id=it.id;ticketClose();it=fresh(it);TK.item=it;TK.kind='gig';
    var g=it.gig||{},done=!!g.ok,L=gigs(),ix=L.findIndex(function(x){return x.id===id});
    var o=el('div','tkov');o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Biglietto del concerto');TK.box=o;
    o.onclick=function(e){if(e.target===o)ticketClose()};
    var t=el('div','tkt gig'+(print?' print':''));
    var main=el('div','tkm');main.appendChild(el('span','tke','Concerto \u00b7 La mia collezione'));
    main.appendChild(el('h3','',it.credit||it.title));main.appendChild(el('p','tks',it.credit?'Dal disco \u00ab'+it.title+'\u00bb':''));
    function field(key,label,type,ph,val){
      var w=el('label','tkf',label),f=el('input');f.type=type;f.value=val||'';f.setAttribute('data-g',key);if(ph)f.placeholder=ph;if(type==='text')f.maxLength=60;
      if(type==='date')f.max=today();if(done)f.onchange=function(){var p={};p[key]=f.value.trim();gigSave(it,p)};w.appendChild(f);return w;
    }
    main.appendChild(field('d','Quando','date','',done?g.d:(g.d||today())));
    var two=el('div','tk2');two.appendChild(field('place','Dove','text','Locale o stadio',g.place));two.appendChild(field('city','Citt\u00e0','text','Citt\u00e0',g.city));main.appendChild(two);
    if(done){
      var st=el('div','tkst');for(var n=1;n<=5;n++)(function(n){var b=el('button',(g.r||0)>=n?'on':'','\u2605');b.type='button';b.setAttribute('aria-label',n+' su 5');b.onclick=function(){var v=gigRead(o);v.r=g.r===n?0:n;gigSave(it,v);gigOpen(it)};st.appendChild(b)})(n);main.appendChild(st);
      var ta=el('textarea');ta.rows=2;ta.maxLength=120;ta.value=g.note||'';ta.setAttribute('data-g','note');ta.placeholder='La canzone o il momento che ricordi\u2026';ta.setAttribute('aria-label','Il tuo ricordo');ta.onchange=function(){gigSave(it,{note:ta.value.trim()})};main.appendChild(ta);
    }else{
      var go=el('button','tkgo','C\u2019ero: stampa il biglietto');go.type='button';go.onclick=function(){var v=gigRead(o);v.ok=1;gigSave(it,v);gigOpen(it,true);if(SFX)SFX.page()};main.appendChild(go);
    }
    t.appendChild(main);var stub=el('div','tkb');stub.appendChild(el('span','','N.'));stub.appendChild(el('b','',done?String(L.length-ix).padStart(3,'0'):'\u2013'));stub.appendChild(el('span','','Ingresso'));t.appendChild(stub);tkDress(t,it);o.appendChild(t);
    var nav=el('div','tkn');
    var pv=el('button','pill ic','\u2039');pv.type='button';pv.setAttribute('aria-label','Concerto pi\u00f9 recente');pv.disabled=ix<=0;pv.onclick=function(){ticketNav(-1)};
    var nx=el('button','pill ic','\u203a');nx.type='button';nx.setAttribute('aria-label','Concerto precedente');nx.disabled=ix<0||ix>=L.length-1;nx.onclick=function(){ticketNav(1)};
    var cl=el('button','pill','Chiudi');cl.type='button';cl.id='tkx';cl.onclick=ticketClose;
    nav.appendChild(pv);nav.appendChild(cl);nav.appendChild(nx);o.appendChild(nav);
    o.appendChild(el('p','tkc',done?'Concerto '+(ix+1)+' di '+L.length+' nel tuo diario':L.length+(L.length===1?' concerto':' concerti')+' nel tuo diario'));
    document.body.appendChild(o);try{cl.focus()}catch(e){}
  }
  /* ---------- preferiti: titoli (it.fav) e persone seguite (user_keys "people") ---------- */
  var PPL={list:[],got:false},FV={el:null,tab:'t',page:0};
  function pplType(c){return c==='cd'||c==='vinili'?'music':(c==='film'||c==='serie'?'cine':'book')}
  function pplIndex(n,t){var k=nrm(n);for(var i=0;i<PPL.list.length;i++)if(nrm(PPL.list[i].n)===k&&PPL.list[i].t===t)return i;return -1}
  function pplLoad(){
    var v=localStorage.getItem('k_people');try{if(v)PPL.list=JSON.parse(v)||[]}catch(e){}
    if(PUB||!UID)return Promise.resolve();
    return SB.from('user_keys').select('value').eq('name','people').maybeSingle().then(function(r){var x=r&&r.data&&r.data.value;if(x){try{PPL.list=JSON.parse(x)||[]}catch(e){}}PPL.got=true},function(){});
  }
  function pplSave(){setKey('people',JSON.stringify(PPL.list))}
  function pplToggle(n,t,img){var i=pplIndex(n,t);if(i>=0)PPL.list.splice(i,1);else PPL.list.push({n:n,t:t,img:img&&HTTPS.test(img)?img:''});pplSave();return i<0}
  function heartBtn(on,label,fn){
    var b=el('button','hrt'+(on?' on':''),on?'\u2665':'\u2661');b.type='button';b.setAttribute('aria-label',label);b.setAttribute('aria-pressed',String(!!on));
    b.onclick=function(e){e.stopPropagation();var v=fn();b.classList.toggle('on',v);b.textContent=v?'\u2665':'\u2661';b.setAttribute('aria-pressed',String(!!v))};return b;
  }
  // ultime uscite di una persona seguita
  function pplNews(p){
    if(p.t==='music')return itj('https://itunes.apple.com/search?media=music&entity=album&attribute=artistTerm&country=IT&limit=50&term='+encodeURIComponent(p.n)).then(function(d){
      return (d.results||[]).filter(function(r){return nrm(r.artistName).indexOf(nrm(p.n))>=0}).map(function(r){return {t:r.collectionName,d:String(r.releaseDate||'').slice(0,10),c:'cd'}})});
    if(p.t==='book'){var ap=function(){return itj('https://itunes.apple.com/search?media=ebook&entity=ebook&attribute=authorTerm&country=IT&limit=50&term='+encodeURIComponent(p.n)).then(function(d){return (d.results||[]).filter(function(r){return nrm(r.artistName).indexOf(nrm(p.n))>=0}).map(function(r){return {t:r.trackName,d:String(r.releaseDate||'').slice(0,10)}})})};
      return cjson('https://www.googleapis.com/books/v1/volumes?maxResults=20&orderBy=newest&printType=books&q='+encodeURIComponent('inauthor:"'+p.n+'"')).then(function(d){
      return (d.items||[]).map(function(i){var v=i.volumeInfo||{};return {t:v.title,d:String(v.publishedDate||''),a:(v.authors||[]).join(' ')}}).filter(function(x){return nrm(x.a).indexOf(nrm(p.n))>=0})}).then(function(l){return l.length?l:ap()},ap)}
    return tm('/search/person',{query:p.n}).then(function(s){var r=s&&s.results&&s.results[0];if(!r)return [];
      return tm('/person/'+r.id+'/combined_credits').then(function(c){
        var all=((c&&c.cast)||[]).filter(function(x){return !/self|se stess/i.test(x.character||'')&&[99,10763,10764,10767].every(function(g){return (x.genre_ids||[]).indexOf(g)<0})}).concat(((c&&c.crew)||[]).filter(function(x){return x.job==='Director'}));
        return all.map(function(x){return {t:x.title||x.name,d:x.release_date||x.first_air_date||'',c:x.media_type==='tv'?'serie':'film'}})})});
  }
  function pplLatest(list){
    var seen={};return list.filter(function(x){if(!x.t||!x.d)return false;var k=nrm(x.t);if(seen[k])return false;seen[k]=1;return true}).sort(function(a,b){return b.d.localeCompare(a.d)}).slice(0,3);
  }
  function favClose(){if(FV.el){FV.el.remove();FV.el=null}}
  /* ---------- da comprare: lista desideri e volumi mancanti ---------- */
  var ACQ=null;
  function acqClose(){if(ACQ){ACQ.remove();ACQ=null}}
  function acqWish(){return items.filter(function(i){return i.status==='wish'})}
  function acqManga(){return items.filter(function(i){return i.cat==='manga'&&i.status!=='wish'&&((i.vTot&&(i.vOwn||0)<i.vTot)||(!i.vTot&&i.vOwn>0))})}
  function acqCount(){return acqWish().length+acqManga().filter(function(i){return i.vTot}).length}
  function acqSave(id,patch){
    var it=items.filter(function(x){return x.id===id})[0];if(!it)return;
    Object.keys(patch).forEach(function(k){if(patch[k]===undefined)delete it[k];else it[k]=patch[k]});
    if(db){try{db.doc('pieces/'+id).save(dataOf(it))}catch(e){}}else render();
  }
  function volList(a,b){return b-a>11?'dal '+a+' al '+b:Array.from({length:b-a+1},function(_,k){return a+k}).join(', ')}
  function acqOpen(){
    if(PUB)return;acqClose();
    var o=el('div','favov acq');o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Da comprare');ACQ=o;
    var hd=el('div','favhd'),back=el('button','pill ic','\u2190');back.type='button';back.setAttribute('aria-label','Chiudi la lista');back.onclick=acqClose;hd.appendChild(back);hd.appendChild(el('h2','','Da comprare'));o.appendChild(hd);
    var body=el('div','acqbody');o.appendChild(body);
    var lines=new Map();
    function row(host,it,text,label,done,doneText){
      var r=el('div','acqrow'),cv=coverNode(it);cv.style.aspectRatio=cat(it.cat).ratio;r.appendChild(cv);
      var t=el('div','acqt');t.appendChild(el('b','',it.title));var sub=el('span','sub',text);t.appendChild(sub);r.appendChild(t);
      var b=el('button','pill',label);b.type='button';r.appendChild(b);
      var undo=null;
      b.onclick=function(){
        if(undo){acqSave(it.id,undo);undo=null;r.classList.remove('done');b.textContent=label;sub.textContent=text;lines.set(r,it.title+' \u2013 '+text);return}
        var cur=items.filter(function(x){return x.id===it.id})[0];if(!cur)return;
        var res=done(cur);undo=res.undo;acqSave(it.id,res.patch);r.classList.add('done');b.textContent='Annulla';sub.textContent=doneText;lines.delete(r);
      };
      lines.set(r,it.title+' \u2013 '+text);host.appendChild(r);return {sub:sub,row:r,btn:b,set:function(v){text=v;sub.textContent=v;lines.set(r,it.title+' \u2013 '+v)}};
    }
    var mg=acqManga().sort(function(a,b){return a.title.localeCompare(b.title,'it',{numeric:true})});
    if(mg.length){
      body.appendChild(el('h3','','Volumi manga'));
      mg.forEach(function(it){
        var total=it.vTot||0;
        function next(){var c=items.filter(function(x){return x.id===it.id})[0]||it;return (c.vOwn||0)+1}
        function txt(){var n=next();return total?(total-n+1===1?'Manca il vol. '+n:'Mancano i vol. '+volList(n,total)):'Prossimo: vol. '+n+', se \u00e8 uscito'}
        var n0=next(),h=row(body,it,txt(),'Preso '+n0,function(c){return {patch:{vOwn:(c.vOwn||0)+1},undo:{vOwn:c.vOwn}}},'Vol. '+n0+' preso');
        if(!total)anilistVols(it).then(function(m){
          if(!m||!m.volumes||!h.row.isConnected||h.row.classList.contains('done'))return;
          if(m.volumes>=next()){total=m.volumes;h.set(txt())}
          else if(m.status==='FINISHED'){lines.delete(h.row);h.row.remove()}
        });
      });
    }
    var wish=acqWish();
    CATS.forEach(function(c){
      var l=wish.filter(function(i){return i.cat===c.id}).sort(function(a,b){return a.title.localeCompare(b.title,'it',{numeric:true})});
      if(!l.length)return;
      body.appendChild(el('h3','',c.name));
      l.forEach(function(it){row(body,it,[it.credit,it.year,it.platform].filter(Boolean).join(' \u00b7 ')||'Lista desideri','Comprato',function(){return {patch:{status:'own'},undo:{status:'wish'}}},'Spostato in collezione')});
    });
    if(!lines.size)body.appendChild(el('p','sub','Niente da comprare. Segna un titolo come \u201cLista desideri\u201d, o indica quanti volumi possiedi di un manga.'));
    else{
      var cp=el('button','pill p','Condividi la lista');cp.type='button';
      cp.onclick=function(){
        var text='Da comprare\n'+Array.from(lines.values()).map(function(x){return '\u2022 '+x}).join('\n');
        function copy(){return navigator.clipboard.writeText(text).then(function(){cp.textContent='Lista copiata'},function(){cp.textContent='Non riesco a copiarla'})}
        if(navigator.share)navigator.share({text:text}).catch(function(e){if(e&&e.name!=='AbortError')copy()});else copy();
      };
      o.appendChild(cp);
    }
    document.body.appendChild(o);
  }
  /* ---------- doppioni ---------- */
  function normT(x){return nrm(x)||String(x||'').trim().toLowerCase()}
  function findDup(d){
    var t=normT(d.title),a=normT(d.credit);if(!t)return null;
    return items.filter(function(i){
      if(i.cat!==d.cat||normT(i.title)!==t)return false;
      var b=normT(i.credit);if(a&&b&&a.indexOf(b)<0&&b.indexOf(a)<0)return false;
      return !((d.cat==='film'||d.cat==='serie')&&d.year&&i.year&&+d.year!==+i.year);
    })[0]||null;
  }
  function dupText(i){return i.status==='wish'?'\u00c8 gi\u00e0 nella lista desideri.':'Ce l\u2019hai gi\u00e0.'}
  var dupOk='';
  function formDup(){return editing?null:findDup({cat:$('cat').value,title:$('title').value,credit:$('credit').value,year:$('year').value})}
  function dupHint(){
    var h=$('dupHint');if(!h){h=el('p','st2');h.id='dupHint';h.setAttribute('aria-live','polite');h.style.color='var(--accent)';$('title').parentNode.parentNode.insertBefore(h,$('title').parentNode.nextSibling)}
    var i=$('title').value.trim()?formDup():null;h.textContent=i?dupText(i)+' \u201c'+i.title+'\u201d'+(i.credit?', '+i.credit:''):'';h.hidden=!i;
    $('save').textContent='Salva';dupOk='';
  }
  $('form').addEventListener('input',dupHint);
  $('form').addEventListener('change',dupHint);
  /* i suggerimenti riempiono i campi senza generare eventi */
  $('sugg').addEventListener('click',function(){setTimeout(dupHint,0)});
  function favOpen(){
    if(PUB)return;favClose();var o=el('div','favov');o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Preferiti');FV.el=o;document.body.appendChild(o);
    FV.page=0;favDraw();pplLoad().then(function(){if(FV.el===o)favDraw()});
  }
  function favDraw(){
    var o=FV.el;if(!o)return;o.textContent='';
    var hd=el('div','favhd'),back=el('button','pill ic','\u2190');back.type='button';back.setAttribute('aria-label','Chiudi i preferiti');back.onclick=favClose;hd.appendChild(back);hd.appendChild(el('h2','','Preferiti'));o.appendChild(hd);
    var tabs=el('div','favtabs');o.appendChild(tabs);
    var L=items.filter(function(i){return i.fav});
    [['t','Titoli',L.length],['p','Persone',PPL.list.length]].forEach(function(x){var b=el('button','a-tab',x[1]+' \u00b7 '+x[2]);b.type='button';b.setAttribute('aria-pressed',String(FV.tab===x[0]));b.onclick=function(){FV.tab=x[0];FV.page=0;favDraw()};tabs.appendChild(b)});
    var body=el('div','favbody'+(FV.tab==='p'?' ppl':''));o.appendChild(body);
    var pg=el('div','a-pager');o.appendChild(pg);
    var all=FV.tab==='t'?L:PPL.list.slice().sort(function(a,b){return a.n.localeCompare(b.n,'it')});
    if(!all.length){body.appendChild(el('div','sub',FV.tab==='t'?'Tocca il cuore accanto alle stelle di un titolo e lo trovi qui.':'Nella scheda di un titolo, apri Cast, Autore o Musicisti e tocca il cuore accanto a un nome.'));return}
    var W=body.clientWidth||innerWidth-28,H=body.clientHeight||innerHeight-200;
    var cols=FV.tab==='t'?Math.max(3,Math.floor((W+10)/130)):Math.max(1,Math.floor((W+10)/330));
    var rh=FV.tab==='t'?((W-10*(cols-1))/cols)*1.5+28:150,rows=Math.max(1,Math.floor((H+10)/(rh+10))),per=cols*rows,n=Math.ceil(all.length/per);
    FV.page=Math.min(FV.page,n-1);
    body.style.gridTemplateColumns='repeat('+cols+',minmax(0,1fr))';body.style.gridTemplateRows='repeat('+rows+',minmax(0,1fr))';
    all.slice(FV.page*per,(FV.page+1)*per).forEach(function(x){
      if(FV.tab==='t'){var b=el('button','favit');b.type='button';var cv=coverNode(x);cv.style.aspectRatio=cat(x.cat).ratio;b.appendChild(cv);b.appendChild(el('span','',x.title));b.onclick=function(){favClose();openCard(x)};body.appendChild(b);return}
      var c=el('div','favp'),top=el('div','favph'),av=el('i','',x.n.charAt(0));if(x.img&&HTTPS.test(x.img)){var im=el('img');im.alt='';im.src=x.img;av.textContent='';av.appendChild(im)}
      var mine=items.filter(function(i){return nrm(i.credit||'')===nrm(x.n)&&pplType(i.cat)===x.t});
      var tx=el('div','go');tx.appendChild(el('b','',x.n));av.onclick=tx.onclick=function(){perOpen(x.n,x.t,x.img)};tx.appendChild(el('small','',({music:'Musica',cine:'Cinema e serie',book:'Libri e manga'})[x.t]+(mine.length?' \u00b7 '+mine.length+' nel tuo scaffale':'')));
      top.appendChild(av);top.appendChild(tx);top.appendChild(heartBtn(true,'Togli '+x.n+' dai preferiti',function(){var v=pplToggle(x.n,x.t);setTimeout(favDraw,0);return v}));c.appendChild(top);
      var news=el('div','favn');c.appendChild(news);
      var go=el('button','pill','Ultime uscite');go.type='button';news.appendChild(go);
      go.onclick=function(){go.disabled=true;go.textContent='Cerco\u2026';pplNews(x).then(function(l){l=pplLatest(l||[]);news.textContent='';if(!l.length){news.appendChild(el('span','sub','Niente da mostrare.'));return}
        l.forEach(function(r){var p=el('p','',r.t);p.appendChild(el('small','',' '+(r.d>today()?'in uscita ':'')+r.d.slice(0,4)));news.appendChild(p)})},function(){go.disabled=false;go.textContent='Non disponibile, riprova'})};
      body.appendChild(c);
    });
    if(n>1){var pv=el('button','pill ic','\u2039'),nx=el('button','pill ic','\u203a');pv.type=nx.type='button';pv.setAttribute('aria-label','Pagina precedente');nx.setAttribute('aria-label','Pagina successiva');pv.disabled=FV.page<=0;nx.disabled=FV.page>=n-1;pv.onclick=function(){FV.page--;favDraw()};nx.onclick=function(){FV.page++;favDraw()};pg.appendChild(pv);pg.appendChild(el('span','sub','Pagina '+(FV.page+1)+' di '+n));pg.appendChild(nx)}
  }
  window.addEventListener('keydown',function(e){if(FV.el&&e.key==='Escape'){e.stopImmediatePropagation();favClose()}},true);
  /* stile dei biglietti: A = locandina a lato, B = locandina come sfondo */
  function tkStyle(){return localStorage.getItem('k_tkst')==='B'?'B':'A'}
  function tkDress(t,it){
    t.classList.add(tkStyle()==='B'?'sb':'sa');
    var p=el('div','tkp');if(it.coverId){var u='url("'+String(coverUrl(it.coverId)).replace(/"/g,'%22')+'")';p.style.setProperty('--img',u)}else p.style.background=colors(it).bg;
    p.appendChild(el('i'));t.insertBefore(p,t.firstChild);
  }

  /* ---------- scheda di una persona: chi è, cosa ha fatto, cosa hai ---------- */
  var PER=null;
  function perClose(){if(!PER)return;PER.remove();PER=null;if(FV.el)favDraw();else if(CARD.open)cardDraw()}
  function perOpen(name,type,img){
    name=String(name).replace(/\s*\(.*?\)\s*$/,'');
    if(PER)PER.remove();
    var o=el('div','favov per');o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',name);PER=o;document.body.appendChild(o);
    var hd=el('div','favhd'),back=el('button','pill ic','\u2190');back.type='button';back.setAttribute('aria-label','Indietro');back.onclick=perClose;hd.appendChild(back);hd.appendChild(el('h2','',name));
    hd.appendChild(heartBtn(pplIndex(name,type)>=0,'Preferito: '+name,function(){return pplToggle(name,type,pic)}));o.appendChild(hd);
    var pic=img||'',host=el('div','perbody');o.appendChild(host);
    var top=el('div','pertop'),av=el('i','',name.charAt(0)),bio=el('p','',''),sum=el('p','persum','Cerco le opere\u2026');
    function photo(u){if(!u||!HTTPS.test(u)||av.firstElementChild)return;pic=u;var im=el('img');im.alt='';im.src=u;av.textContent='';av.appendChild(im)}
    photo(img);top.appendChild(av);top.appendChild(bio);host.appendChild(top);host.appendChild(sum);var ul=el('div','perlist');host.appendChild(ul);
    makePager(host);
    wikiIt(name+({music:' cantante',cine:' attore regista',book:' scrittore'})[type]).then(function(w){if(PER!==o||!w||nrm(w.title).indexOf(nrm(name).split(' ').pop())<0)return;bio.textContent=clip(w.text,360);photo(w.img)});
    if(type==='cine')tm('/search/person',{query:name},true).then(function(s){var r=s&&s.results&&s.results[0];if(r&&r.profile_path&&PER===o)photo(tmImg(r.profile_path))},function(){});
    var mine=items.filter(function(i){return pplType(i.cat)===type&&nrm(i.credit||'')===nrm(name)});
    function paint(list,failed){
      if(PER!==o)return;ul.textContent='';
      var seen={},W=[],have={};
      list.slice().sort(function(a,b){return String(b.d).localeCompare(String(a.d))}).forEach(function(w){
        var k=nrm(w.t||'');if(!k||seen[k])return;seen[k]=1;
        var it=items.filter(function(i){return pplType(i.cat)===type&&nrm(i.title)===k})[0];if(it)have[it.id]=1;W.push({t:w.t,d:w.d,c:w.c,it:it});
      });
      mine.forEach(function(i){if(!have[i.id]&&!seen[nrm(i.title)])W.push({t:i.title,d:String(i.year||''),it:i})});
      W.sort(function(a,b){return (b.it?1:0)-(a.it?1:0)});
      var n=W.filter(function(w){return w.it}).length;
      sum.textContent=failed&&!W.length?'Non riesco a recuperare le opere, riprova pi\u00f9 tardi.':(W.length+(W.length===1?' opera':' opere')+' \u00b7 '+n+' nel tuo scaffale'+(failed?' (elenco completo non disponibile ora)':''));
      W.slice(0,80).forEach(function(w){
        var b=el('button','perw'+(w.it?' own':''));b.type='button';b.appendChild(el('span','',w.t));b.appendChild(el('small','',String(w.d||'').slice(0,4)));b.appendChild(el('b','',w.it?'\u2713 Ce l\u2019hai':'+ Aggiungi'));
        b.onclick=function(){
          if(PER){PER.remove();PER=null}favClose();
          if(w.it){openCard(w.it);return}
          if(CARD.open)closeCard();
          var c=w.c||(type==='book'?'libri':type==='music'?'cd':'film');openForm(null,c);$('title').value=w.t;if(type!=='cine')$('credit').value=name;lookup();
        };
        ul.appendChild(b);
      });
    }
    pplNews({n:name,t:type}).then(function(l){paint(l||[])},function(){paint([],true)});
  }
  window.addEventListener('keydown',function(e){if(PER&&e.key==='Escape'){e.stopImmediatePropagation();perClose()}},true);
  /* accoglienza della critica, dalla voce di Wikipedia (italiana, poi inglese) */
  var CRIT={};
  function critics(it){
    if(CRIT[it.id])return CRIT[it.id];
    var kind={film:'film',serie:'serie televisiva',libri:'romanzo',manga:'manga',cd:'album',vinili:'album',giochi:'videogioco'}[it.cat];
    function from(lang){
      var q=it.title+' '+(it.cat==='film'||it.cat==='serie'?'':(it.credit||''))+' '+(lang==='en'?({film:'film',serie:'TV series',libri:'novel',manga:'manga',cd:'album',vinili:'album',giochi:'video game'})[it.cat]:kind);
      return cjson('https://'+lang+'.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=1&prop=extracts%7Cinfo&inprop=url&explaintext=1&exsectionformat=wiki&gsrsearch='+encodeURIComponent(q)).then(function(d){
        var p=d.query&&d.query.pages&&Object.values(d.query.pages)[0];if(!p||nrm(p.title).indexOf(nrm(it.title))<0)return null;
        var L=String(p.extract||'').split('\n'),out=[],lv=0;
        for(var i=0;i<L.length;i++){var h=L[i].match(/^(={2,})\s*(.*?)\s*=+\s*$/);
          if(h){if(lv&&h[1].length<=lv)break;if(!lv&&/^(accoglienza|critica|critical (reception|response)|reception)/i.test(h[2]))lv=h[1].length;continue}
          if(lv&&L[i].trim())out.push(L[i].trim())}
        return out.length?{text:out.join(' '),url:p.fullurl,en:lang==='en'}:null;
      }).catch(function(){return null});
    }
    return CRIT[it.id]=from('it').then(function(r){return r||from('en')});
  }

  /* ---------- scheda "tutto in vista": copertina a sinistra e riquadri; su telefono un riquadro alla volta ---------- */
  var CARD={open:false,el:null,item:null,tab:0,data:{},tok:0},cardQ=matchMedia('(min-width:900px) and (min-height:560px)');
  var HTTPS=/^https:\/\//;
  function cjson(u,o){return fetch(u,o).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})}
  function clip(t,n){t=String(t||'');return t.length>n?t.slice(0,n).replace(/\s\S*$/,'')+'\u2026':t}
  function wikiIt(q){return cjson('https://it.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=1&prop=extracts%7Cpageimages%7Cinfo&inprop=url&exintro=1&explaintext=1&piprop=thumbnail&pithumbsize=200&gsrsearch='+encodeURIComponent(q)).then(function(d){
    var p=d.query&&d.query.pages&&Object.values(d.query.pages)[0];return p?{title:p.title,text:p.extract||'',img:p.thumbnail&&p.thumbnail.source,url:p.fullurl}:null}).catch(function(){return null})}
  function tmKey(path,p){return tm(path,p,true).catch(function(){return null})}
  function tmImg(x){return x?'https://image.tmdb.org/t/p/w185'+x:''}
  function tmRev(v){return ((v&&v.results)||[]).slice(0,6).map(function(x){var n=x.author_details&&x.author_details.rating;return {who:x.author,vote:n?n+'/10':'',text:strip(x.content),url:x.url,en:x.iso_639_1!=='it'}})}
  /* film senza chiave TMDB: cast e dati da Wikidata */
  function wikidata(it){
    var api='https://www.wikidata.org/w/api.php?format=json&origin=*&';
    return cjson(api+'action=wbsearchentities&type=item&language=it&uselang=it&limit=10&search='+encodeURIComponent(it.title)).then(function(s){
      var ids=(s.search||[]).map(function(x){return x.id});if(!ids.length)return null;
      return cjson(api+'action=wbgetentities&props=claims%7Cdescriptions&languages=it%7Cen&ids='+ids.join('|')).then(function(d){
        function cl(e,p){return ((e.claims&&e.claims[p])||[]).map(function(c){return {v:c.mainsnak&&c.mainsnak.datavalue&&c.mainsnak.datavalue.value,q:c.qualifiers||{}}}).filter(function(c){return c.v!=null})}
        var list=ids.map(function(i){return d.entities[i]}).filter(function(e){var x=e&&e.descriptions&&(e.descriptions.it||e.descriptions.en);return x&&/film/i.test(x.value)&&cl(e,'P57').length});
        var e=list.filter(function(e){return it.year&&cl(e,'P577').some(function(c){return +String(c.v.time).slice(1,5)===+it.year})})[0]||list[0];if(!e)return null;
        var cast=cl(e,'P161').slice(0,12),get=function(p,n){return cl(e,p).slice(0,n).map(function(c){return c.v.id})};
        var groups={regia:get('P57',2),sceneggiatura:get('P58',2),musiche:get('P86',1),genere:get('P136',3),paese:get('P495',2)};
        var want=cast.map(function(c){return c.v.id});cast.forEach(function(c){if(c.q.P453&&c.q.P453[0].datavalue)want.push(c.q.P453[0].datavalue.value.id)});
        Object.keys(groups).forEach(function(k){want=want.concat(groups[k])});
        want=want.filter(function(v,i){return v&&want.indexOf(v)===i}).slice(0,50);
        return cjson(api+'action=wbgetentities&props=labels&languages=it%7Cen%7Cmul&ids='+want.join('|')).then(function(l){
          function nm(i){var x=l.entities&&l.entities[i]&&l.entities[i].labels;x=x&&(x.it||x.en||x.mul);return x?x.value:''}
          var people=cast.map(function(c){var r=c.q.P453&&c.q.P453[0].datavalue?nm(c.q.P453[0].datavalue.value.id):(c.q.P4633&&c.q.P4633[0].datavalue?c.q.P4633[0].datavalue.value:'');return {n:nm(c.v.id),r:r}}).filter(function(p){return p.n});
          var crew=[];[['regia','Regia'],['sceneggiatura','Sceneggiatura'],['musiche','Musiche']].forEach(function(k){groups[k[0]].forEach(function(i){if(nm(i))crew.push({n:nm(i),r:k[1]})})});
          var facts=[],dur=cl(e,'P2047')[0];if(dur)facts.push(['Durata',Math.round(Math.abs(+dur.v.amount))+' min']);
          if(groups.genere.length)facts.push(['Genere',groups.genere.map(nm).filter(Boolean).join(', ')]);
          if(groups.paese.length)facts.push(['Paese',groups.paese.map(nm).filter(Boolean).join(', ')]);
          return {people:people,crew:crew,facts:facts};
        });
      });
    }).catch(function(){return null});
  }
  var LOAD={
    film:function(it){
      var q={query:it.title};if(it.year)q.year=it.year;
      return tmKey('/search/movie',q).then(function(s){
        var r=s&&s.results&&s.results[0];
        if(r)return Promise.all([tmKey('/movie/'+r.id,{append_to_response:'credits'}),tmKey('/movie/'+r.id+'/reviews',{language:'en-US'})]).then(function(z){
          var m=z[0]||r,c=(m.credits)||{},facts=[];
          if(m.runtime)facts.push(['Durata',Math.floor(m.runtime/60)+' h '+(m.runtime%60)+' min']);
          if(m.genres&&m.genres.length)facts.push(['Genere',m.genres.map(function(g){return g.name}).join(', ')]);
          if(m.production_countries&&m.production_countries.length)facts.push(['Paese',m.production_countries.map(function(g){return g.name}).slice(0,3).join(', ')]);
          if(m.original_title&&m.original_title!==it.title)facts.push(['Titolo originale',m.original_title]);
          var crew=(c.crew||[]).filter(function(p){return /^(Director|Screenplay|Writer|Original Music Composer|Director of Photography)$/.test(p.job)}).slice(0,6).map(function(p){return {n:p.name,r:{Director:'Regia',Screenplay:'Sceneggiatura',Writer:'Sceneggiatura','Original Music Composer':'Musiche','Director of Photography':'Fotografia'}[p.job],img:tmImg(p.profile_path)}});
          return {text:m.overview,facts:facts,people:(c.cast||[]).slice(0,14).map(function(p){return {n:p.name,r:p.character,img:tmImg(p.profile_path)}}),crew:crew,reviews:tmRev(z[1]),score:m.vote_average?m.vote_average.toFixed(1).replace('.',',')+' su 10':'',src:'TMDB',url:'https://www.themoviedb.org/movie/'+r.id,tmdb:true};
        });
        return Promise.all([wikidata(it),wikiIt(it.title+' film '+(it.year||''))]).then(function(z){var w=z[0]||{},p=z[1]||{};return {text:p.text,facts:w.facts||[],people:w.people||[],crew:w.crew||[],reviews:[],src:'Wikipedia e Wikidata',url:p.url}});
      });
    },
    serie:function(it){
      var tv=cjson('https://api.tvmaze.com/singlesearch/shows?embed[]=cast&embed[]=episodes&embed[]=crew&q='+encodeURIComponent(it.title)).catch(function(){return null});
      var t=tmKey('/search/tv',{query:it.title}).then(function(s){var r=s&&s.results&&s.results[0];if(!r)return null;return tmKey('/tv/'+r.id+'/reviews',{language:'en-US'}).then(function(v){return {r:r,v:v}})});
      return Promise.all([tv,t,wikiIt(it.title+' serie televisiva')]).then(function(z){
        var s=z[0]||{},m=z[1],w=z[2]||{},em=s._embedded||{},eps=em.episodes||[],facts=[];
        if(eps.length){facts.push(['Stagioni',String(eps[eps.length-1].season)]);facts.push(['Episodi',String(eps.length)])}
        if(s.averageRuntime)facts.push(['Durata episodio',s.averageRuntime+' min']);
        if(s.genres&&s.genres.length)facts.push(['Genere',s.genres.join(', ')]);
        var net=s.network||s.webChannel;if(net)facts.push(['Rete',net.name]);
        return {text:(m&&m.r.overview)||w.text||strip(s.summary),en:!((m&&m.r.overview)||w.text),facts:facts,
          people:(em.cast||[]).slice(0,14).map(function(c){return {n:c.person.name,r:c.character&&c.character.name,img:c.person.image&&c.person.image.medium}}),
          crew:(em.crew||[]).filter(function(c){return /Creator|Executive Producer/.test(c.type)}).slice(0,4).map(function(c){return {n:c.person.name,r:c.type==='Creator'?'Ideazione':'Produzione',img:c.person.image&&c.person.image.medium}}),
          episodes:eps.map(function(e){return {s:e.season,e:e.number,t:e.name}}),reviews:tmRev(m&&m.v),score:s.rating&&s.rating.average?String(s.rating.average).replace('.',',')+' su 10':'',src:'TVmaze'+(m?' e TMDB':''),url:s.url,tmdb:!!m};
      });
    },
    libri:function(it){
      var q=encodeURIComponent('intitle:'+it.title+(it.credit?' inauthor:'+it.credit:''));
      function ask(x){return cjson('https://www.googleapis.com/books/v1/volumes?maxResults=5&printType=books&q='+q+x).then(function(d){var a=(d.items||[]).map(function(i){return i.volumeInfo});return a.filter(function(v){return v.description})[0]||a[0]||null}).catch(function(){return null})}
      return Promise.all([ask('&langRestrict=it').then(function(v){return v&&v.description?v:ask('').then(function(w){return v||w})}),it.credit?wikiIt(it.credit+' scrittore'):Promise.resolve(null)]).then(function(z){
        var v=z[0]||{},a=z[1],facts=[];
        if(v.pageCount)facts.push(['Pagine',String(v.pageCount)]);if(v.publisher)facts.push(['Editore',v.publisher]);if(v.publishedDate)facts.push(['Edizione',String(v.publishedDate).slice(0,4)]);
        var isbn=(v.industryIdentifiers||[]).filter(function(i){return i.type==='ISBN_13'})[0];if(isbn)facts.push(['ISBN',isbn.identifier]);
        if(v.categories)facts.push(['Genere',v.categories.join(', ')]);
        return {text:strip(v.description),en:v.language==='en',facts:facts,author:a,reviews:[],score:v.averageRating?String(v.averageRating).replace('.',',')+' su 5 ('+(v.ratingsCount||0)+' voti)':'',src:'Google Books',url:v.infoLink&&v.infoLink.replace(/^http:/,'https:')};
      });
    },
    manga:function(it){
      return cjson('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:'query($s:String){Media(search:$s,type:MANGA){siteUrl description(asHtml:false) genres volumes status averageScore staff(perPage:4){edges{role node{name{full} image{medium}}}} characters(sort:[ROLE,RELEVANCE],perPage:12){edges{role node{name{full} image{medium}}}} reviews(perPage:5,sort:RATING_DESC){nodes{summary score siteUrl user{name}}}}}',variables:{s:it.title}})}).then(function(d){
        var m=d.data&&d.data.Media;if(!m)return {facts:[],reviews:[]};var facts=[];
        if(m.volumes)facts.push(['Volumi usciti',String(m.volumes)]);
        var st={RELEASING:'In corso',FINISHED:'Conclusa',HIATUS:'In pausa',CANCELLED:'Interrotta'}[m.status];if(st)facts.push(['Serie',st]);
        if(m.genres&&m.genres.length)facts.push(['Genere',m.genres.slice(0,4).join(', ')]);
        var P=function(e){return {n:e.node.name.full,r:({MAIN:'Protagonista',SUPPORTING:'Comprimario',BACKGROUND:'Comparsa'})[e.role]||e.role,img:e.node.image&&e.node.image.medium}};
        return {text:strip(m.description),en:true,facts:facts,people:((m.characters&&m.characters.edges)||[]).map(P),crew:((m.staff&&m.staff.edges)||[]).filter(function(e){return !/translat|letter|touch|edit|assist/i.test(e.role||'')}).map(P),
          reviews:((m.reviews&&m.reviews.nodes)||[]).map(function(r){return {who:r.user&&r.user.name,vote:r.score+'/100',text:r.summary,url:r.siteUrl,en:true}}),score:m.averageScore?m.averageScore+' su 100':'',src:'AniList',url:m.siteUrl};
      }).catch(function(){return {facts:[],reviews:[]}});
    }
  };
  LOAD.giochi=function(it){
    return cjson('https://it.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=1&prop=extracts%7Cinfo&inprop=url&exintro=1&explaintext=1&gsrsearch='+encodeURIComponent(it.title+' videogioco')).then(function(d){
      var p=d.query&&d.query.pages&&Object.values(d.query.pages)[0],ok=p&&/videogioco|videogame/i.test(p.extract||'')&&nrm(p.title).indexOf(nrm(it.title))>=0;
      return ok?{text:p.extract,facts:[],reviews:[],src:'Wikipedia',url:p.fullurl}:{facts:[],reviews:[]};
    });
  };
  /* dischi: tracce da iTunes, edizione e musicisti da MusicBrainz */
  LOAD.cd=LOAD.vinili=function(it){
    var cl=function(s){return String(s||'').replace(/["\\]/g,' ').trim()},h={headers:{Accept:'application/json'}},mb='https://musicbrainz.org/ws/2/';
    var rel=cjson(mb+'release/?fmt=json&limit=10&query='+encodeURIComponent('release:"'+cl(it.title)+'"'+(it.credit?' AND artist:"'+cl(it.credit)+'"':'')),h).then(function(d){var a=d.releases||[],f=it.cat==='vinili'?/vinyl/i:/cd/i;return a.filter(function(r){return (r.media||[]).some(function(m){return f.test(m.format||'')})})[0]||a[0]||null}).catch(function(){return null});
    var band=!it.credit?Promise.resolve([]):rel.then(function(r){var id=r&&r['artist-credit']&&r['artist-credit'][0]&&r['artist-credit'][0].artist&&r['artist-credit'][0].artist.id;if(!id)return [];
      return new Promise(function(ok){setTimeout(ok,1100)}).then(function(){return cjson(mb+'artist/'+id+'?fmt=json&inc=artist-rels',h)}).then(function(a){
        return (a.relations||[]).filter(function(x){return x.type==='member of band'&&x.direction==='backward'&&x.artist}).slice(0,14).map(function(x){return {n:x.artist.name,r:(x.attributes||[]).join(', ')||'componente'}})})}).catch(function(){return []});
    return Promise.all([fetchDetails(it),rel,band,wikiIt(it.title+' album '+(it.credit||''))]).then(function(z){
      var f=z[0]||{},r=z[1]||{},w=z[3]||{},facts=(f.meta||[]).filter(function(m){return m[0]!=='Copyright'}),li=r['label-info']&&r['label-info'][0];
      if(r.media&&r.media[0]&&r.media[0].format)facts.push(['Formato',r.media[0].format]);
      if(li&&li.label)facts.push(['Etichetta',li.label.name]);if(li&&li['catalog-number'])facts.push(['Catalogo',li['catalog-number']]);
      if(r.date)facts.push(['Pubblicato',String(r.date).slice(0,4)]);if(r.country)facts.push(['Paese',r.country]);
      return {text:w.text,facts:facts,tracks:f.tracks||[],people:z[2],reviews:[],src:'iTunes, MusicBrainz e Wikipedia',url:w.url};
    });
  };
  function cardSave(patch){
    CARD.item=fresh(CARD.item);var it=CARD.item,print=it.cat==='film'&&patch.prog==='done'&&it.prog!=='done'&&!it.tkd;if(print)patch.tkd=today();Object.keys(patch).forEach(function(k){if((patch[k]===0&&k==='rating')||patch[k]===null)delete it[k];else it[k]=patch[k]});keep(it);
    if(db&&it.id){try{db.doc('pieces/'+it.id).save(dataOf(it))}catch(e){}}
    cardDraw();if(print)ticketOpen(it,true);
  }
  function cardPeople(list,cid){
    var g=el('div','kpp');list.forEach(function(p){var r=el('div','kp'),a=el('i','',String(p.n||'?').trim().charAt(0));
      if(p.img&&HTTPS.test(p.img)){var im=el('img');im.alt='';im.loading='lazy';im.src=p.img;a.textContent='';a.appendChild(im)}
      var t=el('div');t.appendChild(el('span','',p.n));if(p.r)t.appendChild(el('small','',p.r));r.appendChild(a);r.appendChild(t);if(cid&&!PUB&&p.n){r.classList.add('go');r.tabIndex=0;r.setAttribute('role','button');r.onclick=function(){perOpen(p.n,pplType(cid),p.img)};r.onkeydown=function(e){if(e.key==='Enter'&&e.target===r)r.onclick()}}if(cid&&!PUB&&p.n)r.appendChild(heartBtn(pplIndex(p.n,pplType(cid))>=0,'Preferito: '+p.n,function(){return pplToggle(p.n,pplType(cid),p.img)}));g.appendChild(r)});
    return g;
  }
  function cardText(host,text,en){
    var p=el('p','ktx',clip(text,1400));host.appendChild(p);
    if(!en)return;
    var b=el('button','klk','Traduci in italiano');b.type='button';host.appendChild(b);
    b.onclick=function(){b.disabled=true;b.textContent='Traduco\u2026';
      var go=function(){window.Info.translate(clip(text,1400)).then(function(v){p.textContent=v;b.textContent='Traduzione automatica'}).catch(function(){b.textContent='Traduzione non disponibile ora';b.disabled=false})};
      if(window.Info)return go();var s=document.createElement('script');s.src='info.js';s.onload=go;s.onerror=function(){b.textContent='Traduzione non disponibile';s.remove()};document.body.appendChild(s)};
  }
  function kvList(rows){var kv=el('dl','kkv');rows.forEach(function(r){if(!r[1])return;kv.appendChild(el('dt','',r[0]));kv.appendChild(el('dd','',String(r[1])))});return kv}
  function cardFill(key,h,it,d){
    var music=it.cat==='cd'||it.cat==='vinili',wait=!d;
    function none(t){h.appendChild(el('p','kmu',wait?'Cerco\u2026':t))}
    if(key==='det'){
      if(d&&d.text){h.appendChild(el('h5','',music?'Il disco':'Trama'));cardText(h,d.text,d.en)}else none('Nessuna descrizione trovata.');
      var base=[[it.cat==='film'||it.cat==='serie'?'':(music?'Artista':it.cat==='giochi'?'Studio':'Autore'),it.credit],['Anno',it.year],['Saga',it.saga],[it.cat==='giochi'?'Piattaforma':'Dove',it.platform],['Editore',it.publisher],['Genere',it.genre],['Pagine',it.pages]].filter(function(r){return r[0]&&r[1]});
      var have=base.map(function(r){return r[0]});((d&&d.facts)||[]).forEach(function(f){if(have.indexOf(f[0])<0)base.push(f)});
      h.appendChild(el('h5','','Scheda'));h.appendChild(kvList(base));
      if(d&&d.url&&HTTPS.test(d.url)){var s=el('p','kmu','Fonte: '),a=el('a','',d.src);a.href=d.url;a.target='_blank';a.rel='noopener';s.appendChild(a);h.appendChild(s)}
    }else if(key==='ppl'){
      var P=(d&&d.people)||[],C=(d&&d.crew)||[];
      if(it.credit&&!PUB&&it.cat!=='giochi'&&!(it.cat==='libri'&&d&&d.author))h.appendChild(cardPeople([{n:it.credit,r:{film:'Regia',serie:'Rete o autore',libri:'Autore',manga:'Autore',cd:'Artista',vinili:'Artista'}[it.cat]}],it.cat));
      if(it.cat==='libri'){
        if(d&&d.author){var row=cardPeople([{n:d.author.title,img:d.author.img,r:it.credit!==d.author.title?it.credit:''}],it.cat);h.appendChild(row);h.appendChild(el('p','ktx',clip(d.author.text,900)))}else none('Nessuna notizia sull\u2019autore.');
      }else if(P.length){h.appendChild(el('h5','',it.cat==='manga'?'Personaggi':music?'Formazione':'Interpreti'));h.appendChild(cardPeople(P,it.cat==='manga'?null:it.cat))}
      else if(!C.length)none(it.cat==='film'?'Cast non trovato.':music?'Formazione non trovata (vale per i gruppi).':'Niente da mostrare.');
      if(C.length){h.appendChild(el('h5','',it.cat==='manga'?'Autori':'Dietro le quinte'));h.appendChild(cardPeople(C,it.cat))}
      var same=it.credit?items.filter(function(x){return x.id!==it.id&&x.cat===it.cat&&x.credit===it.credit}).slice(0,8):[];
      if(same.length){h.appendChild(el('h5','','Nella tua collezione, stesso '+(music?'artista':it.cat==='film'||it.cat==='serie'?'regista':it.cat==='giochi'?'studio':'autore')));
        same.forEach(function(x){var b=el('button','klk',x.title);b.type='button';b.onclick=function(){openCard(x)};h.appendChild(b)})}
    }else if(key==='rv'){
      if(d&&d.score){h.appendChild(el('h5','','Voto del pubblico'));h.appendChild(el('p','kbig',d.score))}
      var R=(d&&d.reviews)||[];
      if(R.length){h.appendChild(el('h5','','Recensioni'));R.forEach(function(v){var x=el('div','krv');x.appendChild(el('b','',(v.who||'Anonimo')+(v.vote?' \u00b7 '+v.vote:'')));cardText(x,clip(v.text,420),v.en);if(v.url&&HTTPS.test(v.url)){var a=el('a','klk','Leggi tutta');a.href=v.url;a.target='_blank';a.rel='noopener';x.appendChild(a)}h.appendChild(x)})}
      var cr=el('div');h.appendChild(cr);if(!R.length)cr.appendChild(el('p','msg','Cerco il parere della critica\u2026'));
      critics(it).then(function(c){cr.textContent='';if(!c){if(!R.length)cr.appendChild(el('p','msg','Nessuna recensione da mostrare qui.'));return}
        cr.appendChild(el('h5','','Accoglienza della critica'));cardText(cr,clip(c.text,1100),c.en);var a=el('a','klk','Da Wikipedia (CC BY-SA)');a.href=c.url;a.target='_blank';a.rel='noopener';cr.appendChild(a)});
      var q=encodeURIComponent((it.title+' '+(it.credit||'')).trim()),ac=el('div','kac');
      function link(t,u){var a=el('a','pill',t);a.href=u;a.target='_blank';a.rel='noopener';ac.appendChild(a)}
      link('Cerca sul web','https://www.google.com/search?q='+q+'+recensione');
      if(it.cat==='libri')link('Goodreads','https://www.goodreads.com/search?q='+q);
      if(it.cat==='film')link('Letterboxd','https://letterboxd.com/search/'+encodeURIComponent(it.title)+'/');
      h.appendChild(ac);
      if(d&&d.tmdb)h.appendChild(el('p','kmu','This product uses the TMDB API but is not endorsed or certified by TMDB.'));
    }else if(key==='ext'){
      if(it.cat==='serie'){
        var E=(d&&d.episodes)||[];if(!E.length)return none('Elenco episodi non trovato.');
        var ss=it.sSeason||0,se=it.sEp||0,cur=0;
        E.forEach(function(e){
          if(e.s!==cur){cur=e.s;h.appendChild(el('h5','','Stagione '+cur))}
          var seen=it.prog==='done'||e.s<ss||(e.s===ss&&e.e<=se);
          var b=el(PUB?'div':'button','kep'+(seen?' on':''));if(!PUB){b.type='button';b.onclick=function(){var p={sSeason:e.s,sEp:e.e};if(it.prog!=='done')p.prog='doing';cardSave(p)}}
          b.appendChild(el('i','',String(e.e||'')));b.appendChild(el('span','',e.t));h.appendChild(b)});
      }else if(it.cat==='libri'){
        (it.quotes||[]).forEach(function(t,i){var r=el('div','krv');r.appendChild(el('p','ktx','\u00ab'+t+'\u00bb'));if(!PUB){var x=el('button','klk','Elimina');x.type='button';x.onclick=function(){if(x.textContent!=='Confermi?'){x.textContent='Confermi?';return}var a=it.quotes.slice();a.splice(i,1);cardSave({quotes:a})};r.appendChild(x)}h.appendChild(r)});
        if(!(it.quotes||[]).length)h.appendChild(el('p','kmu','Nessuna citazione ancora.'));
        if(!PUB){var ta=el('textarea','qta');ta.rows=2;ta.maxLength=400;ta.placeholder='Una frase che ti \u00e8 piaciuta\u2026';ta.setAttribute('aria-label','Nuova citazione');var add=el('button','pill','Aggiungi citazione');add.type='button';add.onclick=function(){var t=ta.value.trim();if(t)cardSave({quotes:(it.quotes||[]).concat([t])})};h.appendChild(ta);h.appendChild(add)}
      }else if(it.cat==='manga'){
        var n=Math.max(it.vTot||0,it.vOwn||0,it.vRead||0,0);
        h.appendChild(el('p','kmu',n?'Letti '+(it.vRead||0)+' \u00b7 posseduti '+(it.vOwn||0)+(it.vTot?' \u00b7 totali '+it.vTot:''):'Quanti volumi ha la serie?'));
        if(!PUB){var vb=el('div','kac'),out=((d&&d.facts)||[]).filter(function(f){return f[0]==='Volumi usciti'})[0];
          var vbtn=function(t,v){var b=el('button','pill',t);b.type='button';b.onclick=function(){cardSave({vTot:v})};vb.appendChild(b)};
          if(out&&it.vTot!==+out[1])vbtn('Totale: '+out[1],+out[1]);vbtn('+ 1 volume',Math.min(999,Math.max(it.vTot||0,n)+1));if((it.vTot||0)>Math.max(it.vOwn||0,it.vRead||0,0))vbtn('\u2212 1',it.vTot-1);h.appendChild(vb)}
        var g=el('div','vgrid');for(var i=1;i<=n;i++)(function(i){var v=el('button','vc'+(i<=(it.vRead||0)?' rd':'')+(i<=(it.vOwn||0)?' ow':''),String(i));v.type='button';v.disabled=PUB;
          v.onclick=function(){var p={};if(i<=(it.vRead||0))p.vRead=i-1;else if(i<=(it.vOwn||0))p.vRead=i;else p.vOwn=i;if(p.vRead!=null&&p.vRead>(it.vOwn||0))p.vOwn=p.vRead;if(p.vRead>0&&it.prog==='todo')p.prog='doing';cardSave(p)};g.appendChild(v)})(i);
        h.appendChild(g);if(n)h.appendChild(el('p','kmu','Tocca: mancante, posseduto, letto.'));
      }else{
        var T=(d&&d.tracks)||[];if(!T.length)return none('Tracce non trovate.');
        T.forEach(function(t){var fav=(it.favT||[]).indexOf(t.t)>=0,b=el(PUB?'div':'button','kep'+(fav?' on':''));if(!PUB){b.type='button';b.setAttribute('aria-pressed',String(fav));b.onclick=function(){var a=(it.favT||[]).slice(),k=a.indexOf(t.t);if(k>=0)a.splice(k,1);else a.push(t.t);cardSave({favT:a.length?a:null})}}
          b.appendChild(el('i','',String(t.n||'')));b.appendChild(el('span','',t.t));if(t.d)b.appendChild(el('small','',t.d));if(fav)b.appendChild(el('em','','\u2665'));h.appendChild(b)});
      }
    }else{
      var added='';if(it.createdAt){var dt=new Date(it.createdAt);added=dt.getDate()+' '+MESI_L[dt.getMonth()]+' '+dt.getFullYear()}
      h.appendChild(kvList([['Scaffale',cat(it.cat).name],['Stato',it.status==='wish'?'Lista desideri':'Ce l\u2019ho'],['Voto',it.rating?stars(it.rating):''],['Aggiunto il',added],['Ascolti qui',it.plays],['Condizione',it.cond],
        ['Sono a',it.cat==='libri'&&it.pageNow?'pagina '+it.pageNow+(it.pages?' di '+it.pages:''):it.cat==='serie'&&it.sSeason?'S'+it.sSeason+' E'+(it.sEp||1):''],['Tag',(it.tags||[]).map(function(t){return '#'+t}).join('  ')]]));
      if(!PUB&&it.cat==='film'){var tb=el('button','pill','Il mio biglietto');tb.type='button';tb.onclick=function(){ticketOpen(it)};var tw=el('div','kac');tw.appendChild(tb);h.appendChild(tw)}
      if(!PUB&&isMusic(it)){var gb=el('button','pill','Il mio concerto');gb.type='button';gb.onclick=function(){gigOpen(it)};var gw=el('div','kac');gw.appendChild(gb);h.appendChild(gw)}
      if(it.note){h.appendChild(el('h5','','Le tue note'));h.appendChild(el('p','ktx',it.note))}
      if(!PUB){var lb=el('div','loanbox');h.appendChild(lb);loanBox(it,lb);
        var lk=el('button','klk','Copia link a questa scheda');lk.type='button';lk.onclick=async function(){
          var r=await SB.from('shares').select('token').limit(1).then(function(x){return x},function(){return {}});var tk=r.data&&r.data[0]&&r.data[0].token;
          if(!tk){lk.textContent='Prima crea la galleria pubblica (Strumenti)';return}
          var u=location.origin+location.pathname+'?g='+tk+'&i='+encodeURIComponent(it.id);try{await navigator.clipboard.writeText(u);lk.textContent='Link copiato'}catch(e){lk.textContent=u}};h.appendChild(lk)}
    }
  }
  function cardTile(key,title,it,d){
    var t=el('section','ktile k-'+key);t.appendChild(el('h4','',title));var h=el('div','kbody');t.appendChild(h);
    cardFill(key,h,it,d);makePager(h);return t;
  }
  function cardDraw(){
    var R=CARD.el;CARD.item=fresh(CARD.item);var it=CARD.item;if(!R||!it)return;
    var d=CARD.data[it.id]||null,music=it.cat==='cd'||it.cat==='vinili';
    var blocks=[['det','Dettagli'],['ppl',{film:'Cast',serie:'Cast',libri:'Autore',manga:'Personaggi',cd:'Musicisti',vinili:'Musicisti',giochi:'Studio'}[it.cat]||'Persone']];
    var ext={serie:'Episodi',libri:'Citazioni',manga:'Volumi',cd:'Tracce',vinili:'Tracce'}[it.cat];if(ext)blocks.push(['ext',ext]);
    blocks.push(['rv','Recensioni'],['me','Mie cose']);
    CARD.tab=Math.min(CARD.tab,blocks.length-1);
    R.textContent='';R.className='kard'+(ext?'':' noext');setAmb(R,it);
    var x=el('button','kx pill ic','\u2715');x.type='button';x.setAttribute('aria-label','Chiudi');x.onclick=closeCard;R.appendChild(x);
    var hd=el('header','khd'),cv=coverNode(it);cv.style.aspectRatio=cat(it.cat).ratio;
    var cvb=el('button','kcv');cvb.style.setProperty('--r',cat(it.cat).ratio);cvb.type='button';cvb.setAttribute('aria-label','Guarda l\u2019oggetto in 3D');cvb.appendChild(cv);cvb.onclick=function(){openHold(it)};hd.appendChild(cvb);
    var info=el('div','kinfo');info.appendChild(el('h2','',it.title));info.appendChild(el('p','kmu',holdLine(it)));
    var st=el('div','kst');for(var n=1;n<=5;n++)(function(n){var b=el('button',(it.rating||0)>=n?'on':'','\u2605');b.type='button';b.disabled=PUB;b.setAttribute('aria-label',n+' su 5');b.onclick=function(){cardSave({rating:it.rating===n?0:n})};st.appendChild(b)})(n);if(!PUB)st.appendChild(heartBtn(!!it.fav,'Titolo preferito',function(){var v=!fresh(CARD.item).fav;cardSave({fav:v||null});return v}));info.appendChild(st);
    if(PROG[it.cat]){var sg=el('div','kseg');[['todo',0],['doing',1],['done',2]].forEach(function(p){var b=el('button','',PROG[it.cat][p[1]]);b.type='button';b.disabled=PUB;b.setAttribute('aria-pressed',String((it.prog||'todo')===p[0]));b.onclick=function(){cardSave({prog:p[0]})};sg.appendChild(b)});info.appendChild(sg)}
    hd.appendChild(info);
    var act=el('div','kact');
    function btn(t,fn,cls,label){var b=el('button','pill'+(cls?' '+cls:''),t);b.type='button';if(label)b.setAttribute('aria-label',label);b.onclick=fn;act.appendChild(b);return b}
    var pv=btn('\u2039',function(){cardNav(-1)},'ic','Precedente');
    if(RXN[it.cat])btn(RXN[it.cat],function(){openRx(it)});
    if(music)btn('Sala d\u2019ascolto',function(){openRoom(it)},'p');
    btn('3D',function(){openHold(it)},'','Oggetto in 3D');
    if(!PUB)btn('Modifica',function(){closeCard();openForm(it);holdBack=it.id;backToCard=true});
    var nx=btn('\u203a',function(){cardNav(1)},'ic','Successivo');
    pv.disabled=!holdNext(it,-1);nx.disabled=!holdNext(it,1);
    var L=holdList(it),i=L.findIndex(function(o){return o.id===it.id});
    if(cardQ.matches){
      var nv=el('div','knav');nv.appendChild(pv);nv.appendChild(el('span','kmu',i>=0?cat(it.cat).name+' '+(i+1)+' di '+L.length:''));nv.appendChild(nx);hd.appendChild(act);hd.appendChild(nv);R.appendChild(hd);
      blocks.forEach(function(b){R.appendChild(cardTile(b[0],b[1],it,d))});
    }else{
      R.appendChild(hd);var tabs=el('nav','ktabs');blocks.forEach(function(b,j){var t=el('button','a-tab',b[1]);t.type='button';t.setAttribute('aria-pressed',String(j===CARD.tab));t.onclick=function(){CARD.tab=j;cardDraw()};tabs.appendChild(t)});R.appendChild(tabs);
      R.appendChild(cardTile(blocks[CARD.tab][0],blocks[CARD.tab][1],it,d));R.appendChild(act);
      var on=tabs.children[CARD.tab];tabs.scrollLeft=on.offsetLeft-(tabs.clientWidth-on.offsetWidth)/2;
    }
  }
  function cardLoad(it){
    if(CARD.data[it.id]||!LOAD[it.cat])return;
    var key=[it.title,it.credit,it.year].join('|');
    LOAD[it.cat](it).catch(function(){return {facts:[],reviews:[]}}).then(function(d){
      d.key=key;CARD.data[it.id]=d;if(CARD.open&&CARD.item&&CARD.item.id===it.id&&!(document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName)))cardDraw()});
  }
  function openCard(it){
    if(!it)return;
    if(!CARD.el){CARD.el=el('div');CARD.el.id='kard';CARD.el.setAttribute('role','dialog');CARD.el.setAttribute('aria-label','Scheda');document.body.appendChild(CARD.el);
      var x0,y0;CARD.el.addEventListener('touchstart',function(e){x0=e.target.closest('.kbody,.ktabs')?null:e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
      CARD.el.addEventListener('touchend',function(e){if(x0==null)return;var dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.5)cardNav(dx<0?1:-1)},{passive:true})}
    if(!CARD.item||CARD.item.id!==it.id){var old=CARD.data[it.id];if(old&&old.key!==[it.title,it.credit,it.year].join('|'))delete CARD.data[it.id]}
    CARD.item=it;CARD.open=true;holdItem=it;activeId[it.cat]=it.id;CARD.el.hidden=false;document.documentElement.classList.add('inkard');cardDraw();cardLoad(it);
  }
  function closeCard(){if(!CARD.open)return;CARD.open=false;CARD.el.hidden=true;CARD.el.textContent='';holdItem=null;document.documentElement.classList.remove('inkard');
    setTimeout(function(){window.dispatchEvent(new Event('resize'))},30)}
  function cardNav(d){var x=holdNext(CARD.item,d);if(!x)return;if(x.cat!==CARD.item.cat&&cat0(AV.view)){activeId[x.cat]=x.id;appGo(x.cat)}openCard(x)}
  if(cardQ.addEventListener)cardQ.addEventListener('change',function(){if(CARD.open)cardDraw()});
  window.addEventListener('keydown',function(e){
    if(!CARD.open||!$('hold').hidden||!$('ov').hidden||!$('ov2').hidden||document.documentElement.classList.contains('inroom')||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
    if(e.key==='Escape'){e.stopImmediatePropagation();closeCard()}else if(e.key==='ArrowLeft')cardNav(-1);else if(e.key==='ArrowRight')cardNav(1)},true);

  /* il vicino dell'oggetto: nello stesso scaffale, poi nel primo scaffale pieno accanto */
  function holdNext(it,d){
    var L=holdList(it),i=L.findIndex(function(x){return x.id===it.id})+d;
    if(i>=0&&i<L.length)return L[i];
    var k=CATS.indexOf(cat(it.cat));
    for(var n=1;n<CATS.length;n++){var M=visible(CATS[(k+d*n+CATS.length*n)%CATS.length]);if(M.length)return M[d>0?0:M.length-1]}
    return null;
  }
  function holdNav(d){
    if(!holdItem)return;var x=holdNext(holdItem,d);if(!x)return;
    $('hSheet').classList.remove('on');
    if(x.cat!==holdItem.cat&&cat0(AV.view)){activeId[x.cat]=x.id;appGo(x.cat)}
    openHold(x);
  }
  function holdNavState(it){
    var L=holdList(it),i=L.findIndex(function(x){return x.id===it.id});
    var p=holdNext(it,-1),n=holdNext(it,1);
    $('hPrev').disabled=!p;$('hNext').disabled=!n;
    $('hPrev').hidden=$('hNext').hidden=!(p&&p.id!==it.id||n&&n.id!==it.id);
    var h=document.querySelector('#hold .hint');if(h)h.textContent='Trascina per ruotare'+(i>=0?' \u00b7 '+cat(it.cat).name+' '+(i+1)+' di '+L.length:'');
  }
  $('hPrev').onclick=function(){holdNav(-1)};$('hNext').onclick=function(){holdNav(1)};
  function openFx(it){
    var k=it.cat==='film'?'film':(it.cat==='cd'||it.cat==='vinili')?'disc':'';
    if(!k||document.documentElement.classList.contains('lite')||matchMedia('(prefers-reduced-motion: reduce)').matches||document.querySelector('.fx'))return;
    var f=el('div','fx fx-'+k);f.setAttribute('aria-hidden','true');f.appendChild(el('i'));if(k==='film'){f.appendChild(el('b'));f.appendChild(el('i'))}
    document.body.appendChild(f);setTimeout(function(){f.remove()},1750);
  }
  /* sugli schermi larghi dettagli e recensioni stanno a destra dell'oggetto */
  var sideQ=window.matchMedia('(min-width:1000px) and (min-height:560px)'),sideTab=0,SIDE=null;
  function holdSide(it){
    var on=sideQ.matches&&!CARD.open;$('hold').classList.toggle('side',on);$('hInfo').hidden=$('hLink').hidden=on||CARD.open;
    if(!SIDE){SIDE=el('aside','hside');SIDE.setAttribute('aria-label','Scheda');$('hold').insertBefore(SIDE,$('hSheet'))}
    SIDE.textContent='';SIDE.hidden=!on;if(!on)return;
    var tabs=el('div','hst'),wrap=el('div','hsb');SIDE.appendChild(tabs);SIDE.appendChild(wrap);
    ['Dettagli','Trama e recensioni'].forEach(function(n,i){var b=el('button','a-tab',n);b.type='button';b.setAttribute('aria-pressed',String(i===sideTab));b.onclick=function(){sideTab=i;holdSide(it)};tabs.appendChild(b)});
    var host=el('div',sideTab?'':'sdet');wrap.appendChild(host);makePager(host);
    if(sideTab)infoOpen(it,host);else openSheet(it,host);
  }
  if(sideQ.addEventListener)sideQ.addEventListener('change',function(){if(holdItem&&!$('hold').hidden)openHold(holdItem)});
  /* l'oggetto sta sempre intero nello spazio libero, anche se i comandi sotto occupano di più */
  var holdRO=null;
  function scT(){$('hold').classList.toggle('busy',!!(H.pg||H.out));return 'translateX('+(H.pg?H.W*H.s*.5:H.out?-H.dx*H.s*.5:0)+'px) scale('+H.s+')'}
  function holdFit(o){
    function fit(){
      var s=$('scene');if(!s.clientHeight)return false;
      var v=Math.min($('hold').classList.contains('side')?1.9:1.25,H.pg?s.clientWidth*.9/(o.W*2):H.out?s.clientWidth*.9/(o.W*1.66):s.clientWidth*(o.disc?.6:.76)/o.W,s.clientHeight*.82/o.H);
      if(Math.abs(v-H.s)<.005)return false;H.s=v;return true;
    }
    function redo(force){if(fit()||force===true){var sc=$('sc');sc.style.transform=scT()}}
    H.refit=function(){$('sc').style.transition='transform .9s cubic-bezier(.2,.8,.2,1)';redo(true)};
    if(holdRO){holdRO.disconnect();holdRO=null}
    redo();
    if(window.ResizeObserver){holdRO=new ResizeObserver(redo);holdRO.observe($('scene'))}
  }
  function openHold(it,src){
    if(!it)return;holdItem=it;clearTimeout(hct);openFx(it);$('hold').classList.remove('out');$('hSheet').classList.remove('on');
    var o=buildObj(it);
    var sc=$('sc');sc.textContent='';
    var obj=el('div','obj');obj.id='obj';
    var shadow=el('div','gs');shadow.style.cssText='width:'+(o.W*1.1)+'px;height:30px;left:'+(-o.W*.55)+'px;top:'+(o.H/2+34)+'px';
    if(o.disc)obj.appendChild(o.disc);
    o.faces.forEach(function(f){obj.appendChild(f)});
    sc.appendChild(shadow);sc.appendChild(obj);
    var land=window.innerWidth>window.innerHeight&&window.innerHeight<520,avW=window.innerWidth*(land?.4:(o.disc?.62:.76)),avH=window.innerHeight*(land?.7:.44);
    H.s=Math.min(1.25,avW/o.W,avH/o.H);
    sc.style.transform='scale('+H.s+')';
    H.rx=-8;H.ry=-26;H.vx=0;H.vy=0;H.flip=0;H.ft=0;H.touched=false;H.out=false;H.t0=performance.now();H.dx=o.disc?o.W*.62:0;
    $('hold').classList.remove('busy');H.tx=0;H.ty=0;H.tiltOn=false;H.pg=0;H.ryT=null;H.leaves=o.leaves||[];clearTimeout(H.pt);H.under=H.leaves.length?o.faces[0]:null;H.W=o.W;sc.style.transition='none';
    holdQuick(it);holdNavState(it);rxBtn(it);$('hOpen').hidden=it.cat!=='libri';$('hPlay').hidden=!(it.cat==='cd'||it.cat==='vinili');hRoom.hidden=$('hPlay').hidden;$('hOpen').textContent='Sfoglia';
    var tt=$('tt');tt.classList.remove('on');tt.classList.toggle('vin',it.cat==='vinili');
    $('hDisc').hidden=!o.disc;$('hDisc').textContent='Estrai il disco';
    $('ht').textContent=it.title;
    $('hs').textContent=holdLine(it);setLink($('hLink'),it);stopCrackle();
    var hold=$('hold');setAmb(hold,it);hold.hidden=false;holdSide(it);holdFit(o);if(SFX){SFX.whoosh(true);buzz(14);if(SFX.amb)SFX.amb.lp.frequency.setTargetAtTime(260,SFX.ctx.currentTime,.3)}
    try{window.addEventListener('deviceorientation',onTilt)}catch(e){}
    if(src&&!reduce&&fxOn&&sc.animate){
      try{
        var r=src.getBoundingClientRect(),sr=$('scene').getBoundingClientRect(),k=Math.min(1,r.width/(o.W*H.s));
        sc.animate([{transform:'translate('+(r.left+r.width/2-sr.left-sr.width/2)+'px,'+(r.top+r.height/2-sr.top-sr.height/2)+'px) scale('+(H.s*k)+')',opacity:.5},{transform:'scale('+H.s+')',opacity:1}],{duration:520,easing:'cubic-bezier(.2,.8,.2,1)'});
      }catch(e){}
    }
    $('hx').focus();
    cancelAnimationFrame(H.raf);H.raf=requestAnimationFrame(loop);
  }
  var hct=0;
  function closeHold(){
    var h=$('hold'),was=holdItem;cancelAnimationFrame(H.raf);holdItem=null;if(CARD.open&&was){CARD.item=was;holdItem=was;cardDraw();cardLoad(was)}stopCrackle();if(SFX){SFX.thud();if(SFX.amb)SFX.amb.lp.frequency.setTargetAtTime(520,SFX.ctx.currentTime,.5)}$('tt').classList.remove('on');$('hSheet').classList.remove('on');
    try{window.removeEventListener('deviceorientation',onTilt)}catch(e){}
    if(reduce||!fxOn){h.hidden=true;return}
    h.classList.add('out');clearTimeout(hct);hct=setTimeout(function(){h.hidden=true;h.classList.remove('out')},200);
  }
  /* ---------- scheda dettagli ---------- */
  var DET={},MESI_L=['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
  function strip(h){var d=new DOMParser().parseFromString(String(h||'').replace(/<br\s*\/?>/gi,'\n'),'text/html');return (d.body.textContent||'').replace(/\n{3,}/g,'\n\n').trim()}
  function mmss(ms){if(!ms)return '';var s=Math.round(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
  async function fetchDetails(it){
    if(DET[it.id])return DET[it.id];
    var o={text:'',tracks:[],meta:[]},t=it.title,a=it.credit||'',nt=nrm(t),na=nrm(a);
    try{
      if(it.cat==='cd'||it.cat==='vinili'){
        var s=await itj('https://itunes.apple.com/search?media=music&entity=album&country=IT&limit=15&term='+encodeURIComponent((t+' '+a).trim()));
        var al=(s.results||[]).filter(function(r){return nrm(r.collectionName).indexOf(nt)>=0&&(!na||nrm(r.artistName).indexOf(na)>=0)})[0];
        if(al){
          var tr=await itj('https://itunes.apple.com/lookup?id='+al.collectionId+'&entity=song&country=IT');
          (tr.results||[]).filter(function(r){return r.wrapperType==='track'}).forEach(function(r){o.tracks.push({n:r.trackNumber,t:r.trackName,d:mmss(r.trackTimeMillis)})});
          if(al.primaryGenreName)o.meta.push(['Genere',al.primaryGenreName]);
          if(al.trackCount)o.meta.push(['Brani',String(al.trackCount)]);
          if(al.copyright)o.meta.push(['Copyright',al.copyright]);
        }
      }else if(it.cat==='film'){
        var f=await itj('https://itunes.apple.com/search?media=movie&entity=movie&country=IT&limit=15&term='+encodeURIComponent((t+' '+a).trim()));
        var m=(f.results||[]).filter(function(r){return nrm(r.trackName).indexOf(nt)>=0})[0];
        if(m){o.text=strip(m.longDescription||m.shortDescription);if(m.primaryGenreName)o.meta.push(['Genere',m.primaryGenreName]);if(m.trackTimeMillis)o.meta.push(['Durata',Math.round(m.trackTimeMillis/60000)+' minuti'])}
      }else if(it.cat==='serie'){
        var v=await jget('https://api.tvmaze.com/singlesearch/shows?q='+encodeURIComponent(t));
        if(v){o.text=strip(v.summary);if(v.genres&&v.genres.length)o.meta.push(['Genere',v.genres.join(', ')]);if(v.status)o.meta.push(['Stato',v.status]);if(v.language)o.meta.push(['Lingua',v.language])}
      }else if(it.cat==='manga'){
        var gq='query($s:String){Media(search:$s,type:MANGA){description(asHtml:false) genres volumes chapters status}}';
        var g=await jget('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({query:gq,variables:{s:t}})});
        var md=g.data&&g.data.Media;
        if(md){o.text=strip(md.description);if(md.genres&&md.genres.length)o.meta.push(['Genere',md.genres.slice(0,4).join(', ')]);if(md.volumes)o.meta.push(['Volumi',String(md.volumes)]);if(md.chapters)o.meta.push(['Capitoli',String(md.chapters)])}
      }else{
        var q=['intitle:'+t,a?'inauthor:'+a:''].filter(Boolean).join(' ');
        var gb=await jget('https://www.googleapis.com/books/v1/volumes?maxResults=5&printType=books&q='+encodeURIComponent(q));
        var bk=((gb.items||[]).filter(function(x){return x.volumeInfo&&x.volumeInfo.description})[0]||(gb.items||[])[0]);
        var vi=bk&&bk.volumeInfo;
        if(vi){o.text=strip(vi.description);if(vi.publisher)o.meta.push(['Editore',vi.publisher]);if(vi.pageCount)o.meta.push(['Pagine',String(vi.pageCount)]);if(vi.categories&&vi.categories.length)o.meta.push(['Categoria',vi.categories[0]])}
      }
    }catch(e){}
    DET[it.id]=o;return o;
  }
  /* ---------- strumenti: anno, backup, galleria, suggerimenti ---------- */
  var TL=null;
  function toolsClose(){if(TL)TL.hidden=true}
  function spaziOpen(){if(AV.view==='spazi'&&AV.box)AV.box.textContent='';appGo('spazi')}
  function setLite(on){document.documentElement.classList.toggle('lite',on);try{localStorage.setItem('lite',on?'1':'0')}catch(e){}}
  try{var __l=localStorage.getItem('lite');if(__l==='1'||(__l===null&&(navigator.deviceMemory||8)<=4))document.documentElement.classList.add('lite')}catch(e){}
  function toolsOpen(){
    if(PUB)return;
    if(!TL){
      TL=el('div','ov');TL.id='tools';TL.hidden=true;
      TL.addEventListener('click',function(e){if(e.target===TL)toolsClose()});
      document.body.appendChild(TL);
    }
    TL.textContent='';escFrom=null;
    var card=el('div','card tcard');card.setAttribute('role','dialog');card.setAttribute('aria-label','Strumenti');
    var hd=el('div','thd');hd.appendChild(el('h3','','Strumenti'));
    var x=el('button','pill ic','\u2715');x.type='button';x.setAttribute('aria-label','Chiudi');x.onclick=toolsClose;hd.appendChild(x);card.appendChild(hd);
    var lt=el('button','pill');lt.type='button';var ltx=function(){lt.textContent=document.documentElement.classList.contains('lite')?'Effetti: ridotti':'Effetti: completi'};lt.onclick=function(){setLite(!document.documentElement.classList.contains('lite'));ltx()};ltx();card.appendChild(lt);
    function sec(t,sub){var s=el('section','tsec');s.appendChild(el('h4','',t));if(sub)s.appendChild(el('p','sub',sub));card.appendChild(s);return s}
    function btn(label,fn,cls){var b=el('button','pill'+(cls?' '+cls:''),label);b.type='button';b.onclick=fn;return b}
    var sT=sec('Stasera cosa?','Pesco a caso tra quello che aspetta.');secTonight(sT,toolsClose);
    var sN=sec('Novit\u00e0 e uscite','Nuovi volumi dei manga che segui e prossimi episodi delle serie.');secNews(sN);
    var sQ=sec('Obiettivi dell\u2019anno','Quanti ne vuoi finire quest\u2019anno.');secGoals(sQ);
    // anno
    var sA=sec('Il tuo anno in numeri','Un\u2019immagine da salvare o condividere.');
    var cvWrap=el('div','tcv');sA.appendChild(btn('Crea immagine',function(){cvWrap.textContent='';yearImage(cvWrap)},'p'));sA.appendChild(cvWrap);
    // suggerimenti
    var sS=sec('Cosa potrebbe piacerti','Parto da quello che hai votato di pi\u00f9.');
    var sl=el('div','tsug');sS.appendChild(btn('Trova suggerimenti',function(){suggest(sl)},'p'));sS.appendChild(sl);
    // galleria
    var sG=sec('Galleria pubblica','Un link di sola lettura da mandare agli amici. Non mostra note, prezzi, prestiti n\u00e9 citazioni.');
    var gb=el('div','tgal');sG.appendChild(gb);galleryBox(gb);
    var sU=sec('Numeri');secNumbers(sU);
    var sSg=sec('Saghe e serie');secSagas(sSg);
    var sI=sec('Importa','Carica l\u2019esportazione CSV di Goodreads o il file XML di MyAnimeList (manga). Aggiunge solo i titoli nuovi.');
    var fm=el('input');fm.type='file';fm.accept='.csv,.xml,text/csv,text/xml';fm.hidden=true;fm.onchange=function(){if(fm.files[0])importMulti(fm.files[0],il);fm.value=''};
    sI.appendChild(fm);sI.appendChild(btn('Scegli il file',function(){fm.click()}));var il=el('div','sub');sI.appendChild(il);
    var sCv=sec('Copertine','Cercale in automatico, con Google o caricando una foto.');secCovers(sCv);
    var sAc=sec('Account e inviti');secAccount(sAc);
    // backup
    var sB=sec('Backup','Scarica tutta la collezione in un file, oppure ripristina da un file. Il ripristino aggiunge solo ci\u00f2 che manca.');
    sB.appendChild(btn('Scarica backup',backupDown));
    var fi=el('input');fi.type='file';fi.accept='.json,application/json';fi.hidden=true;fi.onchange=function(){if(fi.files[0])backupUp(fi.files[0],bl);fi.value=''};
    sB.appendChild(fi);sB.appendChild(btn('Ripristina da file',function(){fi.click()}));
    var bl=el('div','sub');sB.appendChild(bl);
    var sO=sec('Offline','Installa la pagina sulla schermata Home: la collezione resta consultabile anche senza rete.');
    TL.appendChild(card);TL.hidden=false;
    toolsPages(card,lt);
  }
  function tIcon(n){
    var m=[[/stasera/i,'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z'],[/novit/i,'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.3l6-.7Z'],[/obiettiv/i,'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-5a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0-4h.01'],
      [/anno/i,'M5 5h14v15H5ZM5 10h14M9 3v4M15 3v4'],[/piacerti/i,'M12 20S4 15 4 9.5A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.5C20 15 12 20 12 20Z'],[/galleria/i,'M4 5h16v14H4ZM4 16l5-5 4 4 3-3 4 4M15.5 9h.01'],
      [/numeri/i,'M5 20V11M12 20V4M19 20v-6'],[/saghe/i,'M5 4h4v16H5ZM10 4h4v16h-4ZM15.5 5l3.8-1 3 15-3.8 1Z'],[/importa/i,'M12 3v12M7 10l5 5 5-5M4 20h16'],[/copertine/i,'M6 3h12v18H6ZM9 7h6M9 11h6'],
      [/account/i,'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 9a8 6.500 0 0 1 16 0'],[/backup/i,'M12 3 4 6v6c0 5 3.500 7.500 8 9 4.500-1.500 8-4 8-9V6Zm-3 9 2 2 4-4'],[/offline/i,'M7 18h11a4 4 0 0 0 0-8 6 6 0 0 0-11.500-1.500A4.800 4.800 0 0 0 7 18Z']];
    var d='M5 12h14M12 5v14';for(var i=0;i<m.length;i++)if(m[i][0].test(n)){d=m[i][1];break}
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
  }
  function toolsPages(card,lt){
    var secs=[].slice.call(card.querySelectorAll(':scope > .tsec')),hd=card.querySelector('.thd'),title=hd.querySelector('h3');
    var menu=el('div','tmn'),view=el('div','tview'),back=el('button','pill ic','\u2190');back.type='button';back.setAttribute('aria-label','Torna a Strumenti');back.hidden=true;
    hd.insertBefore(back,title);card.appendChild(menu);card.appendChild(view);view.hidden=true;
    secs.forEach(function(s){
      var name=s.querySelector('h4').textContent,b=el('button','tmt');b.type='button';b.innerHTML=tIcon(name);b.appendChild(el('span','',name));
      b.onclick=function(){
        if(name==='Copertine'){toolsClose();escFrom='.covpage';coversOpen();return}
        menu.hidden=true;view.hidden=false;back.hidden=false;title.textContent=name;s.querySelector('h4').hidden=true;
        view.textContent='';var body=el('div');view.appendChild(body);body.appendChild(s);makePager(body);
      };
      menu.appendChild(b);s.remove();
    });
    if(lt){lt.classList.add('tmfx');menu.appendChild(lt)}
    var sb=el('button','tmfx'),stx=function(){sb.textContent=SFX.on?'Suoni: attivi':'Suoni: spenti';sb.setAttribute('aria-pressed',String(!!SFX.on))};
    var bt=el('button','tmfx'),btx=function(){bt.textContent=tkStyle()==='B'?'Biglietto: locandina di sfondo':'Biglietto: locandina a lato'};
    bt.type='button';bt.id='tkstSet';bt.onclick=function(){setKey('tkst',tkStyle()==='B'?'A':'B');btx()};btx();menu.appendChild(bt);
    var sy=el('button','tmfx','Sincronizza (Letterboxd, Discogs, TMDB)');sy.type='button';sy.id='sySet';sy.onclick=function(){toolsClose();escFrom='#syov';syOpen()};if(!PUB)menu.appendChild(sy);
    var fb=el('button','tmfx','\u2665 Preferiti');fb.type='button';fb.onclick=function(){toolsClose();escFrom='.favov';favOpen()};if(!PUB)menu.appendChild(fb);
    var aq=el('button','tmfx','Da comprare');aq.type='button';aq.onclick=function(){toolsClose();escFrom='.favov';acqOpen()};if(!PUB)menu.appendChild(aq);
    sb.type='button';sb.id='sndSet';sb.onclick=function(){SFX.set(!SFX.on);setKey('snd',SFX.on?'1':'0');stx()};stx();menu.appendChild(sb);
    back.onclick=function(){menu.hidden=false;view.hidden=true;back.hidden=true;title.textContent='Strumenti'};
  }
  function yearImage(host){
    var Y=new Date().getFullYear(),W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;var g=cv.getContext('2d');
    function yr(i){return i.dEnd?+String(i.dEnd).slice(0,4):(i.createdAt?new Date(i.createdAt).getFullYear():0)}
    var mine=items.filter(function(i){return i.createdAt&&new Date(i.createdAt).getFullYear()===Y}),
        done=items.filter(function(i){return i.prog==='done'&&yr(i)===Y}),
        rated=items.filter(function(i){return i.rating>0}),
        avg=rated.length?(rated.reduce(function(a,i){return a+i.rating},0)/rated.length).toFixed(1).replace('.',','):'\u2013';
    var bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#1d1a2e');bg.addColorStop(1,'#0d0d0f');g.fillStyle=bg;g.fillRect(0,0,W,H);
    g.fillStyle='#F2EBDD';g.textBaseline='alphabetic';
    g.font='italic 40px Georgia,serif';g.globalAlpha=.7;g.fillText('La mia collezione',72,120);g.globalAlpha=1;
    g.font='bold 200px Georgia,serif';g.fillText(String(Y),64,330);
    var stats=[[mine.length,'aggiunti'],[done.length,'finiti'],[avg,'voto medio'],[items.filter(function(i){return i.status==='wish'}).length,'desiderati']];
    stats.forEach(function(s,i){var x=72+(i%2)*480,y=470+Math.floor(i/2)*200;g.font='bold 110px Georgia,serif';g.fillStyle='#F2C46D';g.fillText(String(s[0]),x,y);g.font='36px sans-serif';g.fillStyle='#F2EBDD';g.globalAlpha=.75;g.fillText(s[1],x,y+48);g.globalAlpha=1});
    var mx=1;CATS.forEach(function(c){mx=Math.max(mx,items.filter(function(i){return i.cat===c.id}).length)});
    CATS.forEach(function(c,i){var n=items.filter(function(it){return it.cat===c.id}).length,y=900+i*46;g.font='30px sans-serif';g.fillStyle='#F2EBDD';g.globalAlpha=.8;g.fillText(c.name,72,y);g.globalAlpha=1;g.fillStyle='rgba(255,255,255,.12)';g.fillRect(260,y-26,600,26);g.fillStyle='#c8302b';g.fillRect(260,y-26,Math.max(4,600*n/mx),26);g.fillStyle='#F2EBDD';g.fillText(String(n),880,y)});
    var top=rated.filter(function(i){return i.rating===5}).sort(function(a,b){return (b.createdAt||0)-(a.createdAt||0)}).slice(0,3);
    if(top.length){g.font='28px sans-serif';g.globalAlpha=.7;g.fillText('\u2605\u2605\u2605\u2605\u2605 del momento',72,1210);g.globalAlpha=1;g.font='italic 34px Georgia,serif';top.forEach(function(i,k){g.fillText(i.title.length>34?i.title.slice(0,33)+'\u2026':i.title,72,1256+k*40)})}
    cv.style.cssText='width:100%;max-width:360px;border-radius:12px;display:block;margin:12px 0';host.appendChild(cv);
    var row=el('div','tact');
    var dl=el('button','pill p','Scarica PNG');dl.type='button';dl.onclick=function(){cv.toBlob(function(b){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='la-mia-collezione-'+Y+'.png';document.body.appendChild(a);a.click();a.remove()})};row.appendChild(dl);
    if(navigator.canShare){var sh=el('button','pill','Condividi');sh.type='button';sh.onclick=function(){cv.toBlob(function(b){var f=new File([b],'la-mia-collezione-'+Y+'.png',{type:'image/png'});if(navigator.canShare({files:[f]}))navigator.share({files:[f]}).catch(function(){})})};row.appendChild(sh)}
    host.appendChild(row);
  }
  function backupDown(){
    var all=items.map(function(i){return i}),blob=new Blob([JSON.stringify({app:'scaffale',version:1,exported:new Date().toISOString(),items:all},null,1)],{type:'application/json'});
    var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='scaffale-backup-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();
  }
  async function backupUp(file,log){
    try{
      var j=JSON.parse(await file.text()),list=(j&&j.items)||[];if(!Array.isArray(list))throw 0;
      var have={};items.forEach(function(i){have[i.id]=1;have[nrm(i.cat+' '+i.title+' '+(i.credit||''))]=1});
      var add=list.filter(function(x){return x&&x.id&&x.title&&CATS.some(function(c){return c.id===x.cat})&&!have[x.id]&&!have[nrm(x.cat+' '+x.title+' '+(x.credit||''))]});
      log.textContent='Aggiungo '+add.length+' elementi\u2026';
      for(var k=0;k<add.length;k++){var it=add[k],id=it.id;var d=dataOf(it);if(db)await db.doc('pieces/'+id).set(d)}
      log.textContent='Fatto: '+add.length+' aggiunti, '+(list.length-add.length)+' gi\u00e0 presenti.';
    }catch(e){log.textContent='File non valido o ripristino non riuscito.'}
  }
  async function galleryBox(box){
    box.textContent='';var st=el('div','sub','Controllo\u2026');box.appendChild(st);
    var r=await SB.from('shares').select('token').limit(1).then(function(x){return x},function(e){return {error:e}});
    st.remove();
    if(r.error){box.appendChild(el('div','sub','Galleria non disponibile ora.'));return}
    var tok=r.data&&r.data[0]&&r.data[0].token,url=tok?location.origin+location.pathname+'?g='+tok:'';
    if(tok){
      var inp=el('input');inp.readOnly=true;inp.value=url;inp.setAttribute('aria-label','Link pubblico');inp.onfocus=function(){inp.select()};box.appendChild(inp);
      var row=el('div','tact');
      var cp=el('button','pill p','Copia link');cp.type='button';cp.onclick=function(){try{navigator.clipboard.writeText(url);cp.textContent='Copiato'}catch(e){inp.select()}};row.appendChild(cp);
      var off=el('button','pill','Disattiva');off.type='button';off.onclick=async function(){await SB.from('shares').delete().eq('token',tok);galleryBox(box)};row.appendChild(off);
      box.appendChild(row);
    }else{
      var on=el('button','pill p','Crea link pubblico');on.type='button';on.onclick=async function(){on.disabled=true;var q=await SB.from('shares').insert({}).select('token');if(q.error)on.textContent='Non riuscito';else galleryBox(box)};box.appendChild(on);
    }
  }
  async function suggest(host){
    host.textContent='';var st=el('div','sub','Cerco\u2026');host.appendChild(st);
    var seed=items.filter(function(i){return i.rating>=4&&i.status!=='wish'}).sort(function(a,b){return (b.rating-a.rating)||((b.createdAt||0)-(a.createdAt||0))}).slice(0,6);
    if(!seed.length){st.textContent='Vota qualcosa con 4 o 5 stelle e riprova.';return}
    var have={};items.forEach(function(i){have[nrm(i.title)]=1});var out=[],seen={};
    function push(cat,title,credit,year,why){var k=nrm(title);if(!title||have[k]||seen[k])return;seen[k]=1;out.push({cat:cat,title:title,credit:credit||'',year:year||null,why:why})}
    for(var i=0;i<seed.length&&out.length<12;i++){
      var it=seed[i];
      try{
        if(it.cat==='manga'){
          var j=await jget('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:'query($s:String){Media(search:$s,type:MANGA){recommendations(perPage:4,sort:RATING_DESC){nodes{mediaRecommendation{title{romaji english} startDate{year} format}}}}}',variables:{s:it.title}})});
          ((((j.data||{}).Media||{}).recommendations||{}).nodes||[]).forEach(function(n){var m=n.mediaRecommendation;if(m&&m.format!=='NOVEL')push('manga',m.title.english||m.title.romaji,'',m.startDate&&m.startDate.year,it.title)});
        }else if(it.cat==='film'||it.cat==='serie'){
          var kind=it.cat==='film'?'movie':'tv',s=await tmReq('/search/'+kind,{query:it.title,language:'it-IT'}),f=s.results&&s.results[0];
          if(f){var rc=await tmReq('/'+kind+'/'+f.id+'/recommendations',{language:'it-IT'});(rc.results||[]).slice(0,4).forEach(function(m){push(it.cat,m.title||m.name,'',+String(m.release_date||m.first_air_date||'').slice(0,4)||null,it.title)})}
        }else if(it.cat==='libri'&&it.credit){
          var gb=await jget('https://www.googleapis.com/books/v1/volumes?maxResults=6&printType=books&q='+encodeURIComponent('inauthor:"'+it.credit+'"'));
          (gb.items||[]).forEach(function(b){var v=b.volumeInfo||{};push('libri',v.title,(v.authors||[])[0],+String(v.publishedDate||'').slice(0,4)||null,it.title)});
        }else if((it.cat==='cd'||it.cat==='vinili')&&it.credit){
          var itn=await itj('https://itunes.apple.com/search?entity=album&limit=8&term='+encodeURIComponent(it.credit));
          (itn.results||[]).forEach(function(a){push(it.cat,a.collectionName,a.artistName,+String(a.releaseDate||'').slice(0,4)||null,it.title)});
        }
      }catch(e){}
    }
    st.remove();
    if(!out.length){host.appendChild(el('div','sub','Non ho trovato suggerimenti nuovi.'));return}
    out.slice(0,12).forEach(function(o){
      var r=el('div','tsi'),tx=el('div');tx.appendChild(el('b','',o.title));tx.appendChild(el('span','',[cat(o.cat).name,o.credit,o.year].filter(Boolean).join(' \u00b7 ')+' \u2014 come '+o.why));r.appendChild(tx);
      var ad=el('button','pill','+ Desideri');ad.type='button';ad.onclick=async function(){ad.disabled=true;try{await db.doc('pieces/'+newId()).set({cat:o.cat,title:o.title,credit:o.credit,status:'wish',prog:'todo',createdAt:Date.now(),year:o.year||undefined});ad.textContent='Aggiunto'}catch(e){ad.textContent='Errore';ad.disabled=false}};
      r.appendChild(ad);host.appendChild(r);
    });
  }
  /* ---------- obiettivi, stasera, novit\u00e0, numeri, saghe, import ---------- */
  function doneYear(i){return i.dEnd?+String(i.dEnd).slice(0,4):(i.createdAt?new Date(i.createdAt).getFullYear():0)}
  function goalsGet(){try{return JSON.parse(localStorage.getItem('goals')||'{}')||{}}catch(e){return {}}}
  function goalsSet(g){var s=JSON.stringify(g);try{localStorage.setItem('goals',s)}catch(e){}try{setKey('goals',s)}catch(e){}}
  function goalRows(box,cats){
    var Y=new Date().getFullYear(),g=goalsGet();
    (cats||CATS.map(function(c){return c.id})).forEach(function(id){
      var n=+g[id];if(!n)return;
      var d=items.filter(function(i){return i.cat===id&&i.prog==='done'&&doneYear(i)===Y}).length,c=cat(id);
      var r=el('div','goal');r.appendChild(el('span','',c.name+' '+Y));
      var tr=el('div','gtr'),bi=el('i');bi.style.width=Math.min(100,Math.round(d/n*100))+'%';tr.appendChild(bi);r.appendChild(tr);r.appendChild(el('b','',d+'/'+n));box.appendChild(r);
    });
  }
  function secGoals(sec){
    var box=el('div','goals');sec.appendChild(box);
    function draw(){box.textContent='';goalRows(box);if(!box.firstChild)box.appendChild(el('div','sub','Nessun obiettivo impostato.'))}
    draw();
    var row=el('div','lrow2'),sel=document.createElement('select');sel.setAttribute('aria-label','Categoria');
    CATS.forEach(function(c){var o=document.createElement('option');o.value=c.id;o.textContent=c.name;sel.appendChild(o)});
    var inp=el('input');inp.type='number';inp.min=0;inp.max=999;inp.placeholder='Quanti?';inp.setAttribute('aria-label','Obiettivo annuale');
    var go=el('button','pill','Imposta');go.type='button';
    go.onclick=function(){var g=goalsGet(),n=parseInt(inp.value,10)||0;if(n>0)g[sel.value]=n;else delete g[sel.value];goalsSet(g);inp.value='';draw()};
    row.appendChild(sel);row.appendChild(inp);row.appendChild(go);sec.appendChild(row);
  }
  function secTonight(sec,close){
    var cats=['tutti'],pool=el('div','tact'),res=el('div','tres'),pick='tutti',st='all';
    var all=el('select');all.setAttribute('aria-label','Categoria');[['tutti','Tutto']].concat(CATS.map(function(c){return [c.id,c.name]})).forEach(function(c){var o=document.createElement('option');o.value=c[0];o.textContent=c[1];all.appendChild(o)});
    var sst=el('select');sst.setAttribute('aria-label','Da dove');[['all','Da tutto'],['own','Quello che ho'],['wish','La lista desideri']].forEach(function(c){var o=document.createElement('option');o.value=c[0];o.textContent=c[1];sst.appendChild(o)});
    var go=el('button','pill p','Scegli per me');go.type='button';
    function roll(){
      var L=items.filter(function(i){return (i.prog||'todo')==='todo'&&(all.value==='tutti'||i.cat===all.value)&&(sst.value==='all'||(i.status||'own')===sst.value)});
      res.textContent='';
      if(!L.length){res.appendChild(el('div','sub','Non c\u2019\u00e8 nulla in attesa con questi filtri.'));return}
      var it=L[Math.floor(Math.random()*L.length)];
      var card=el('div','tpick');card.appendChild(el('b','',it.title));card.appendChild(el('span','',[cat(it.cat).name,it.credit,it.year].filter(Boolean).join(' \u00b7 ')));
      var op=el('button','pill','Apri');op.type='button';op.onclick=function(){close();openCard(it)};card.appendChild(op);res.appendChild(card);
    }
    go.onclick=roll;pool.appendChild(all);pool.appendChild(sst);pool.appendChild(go);sec.appendChild(pool);sec.appendChild(res);
  }
  async function novitaScan(){
    var out=[],seen={};try{seen=JSON.parse(localStorage.getItem('nov_m')||'{}')}catch(e){}
    var mg=items.filter(function(i){return i.cat==='manga'&&(i.vOwn||i.vRead||i.prog==='doing')}).slice(0,15);
    for(var k=0;k<mg.length;k++){
      var it=mg[k],m=await anilistVols(it);if(!m||!m.volumes)continue;
      var fresh=seen[it.id]!=null&&m.volumes>seen[it.id];
      if(m.volumes>(it.vOwn||0)||fresh)out.push({t:it.title,s:(fresh?'nuovo volume uscito: ':'')+m.volumes+' usciti, ne hai '+(it.vOwn||0)+' (ti mancano '+Math.max(0,m.volumes-(it.vOwn||0))+')',n:fresh?2:1});
      seen[it.id]=m.volumes;
    }
    try{localStorage.setItem('nov_m',JSON.stringify(seen))}catch(e){}
    var sr=items.filter(function(i){return i.cat==='serie'&&(i.prog==='doing'||i.sSeason)&&i.prog!=='done'}).slice(0,10);
    for(var q=0;q<sr.length;q++){
      try{
        var it2=sr[q],s=await tmReq('/search/tv',{query:it2.title,language:'it-IT'}),f=s.results&&s.results[0];if(!f)continue;
        var d=await tmReq('/tv/'+f.id,{language:'it-IT'}),ne=d.next_episode_to_air;
        if(ne&&ne.air_date){var dt=new Date(ne.air_date+'T12:00:00');out.push({t:it2.title,s:'prossimo episodio S'+ne.season_number+'E'+ne.episode_number+' il '+dt.getDate()+' '+MESI_L[dt.getMonth()]+' '+dt.getFullYear(),n:1})}
        else if(d.last_episode_to_air&&it2.sSeason&&(d.last_episode_to_air.season_number>it2.sSeason||(d.last_episode_to_air.season_number===it2.sSeason&&d.last_episode_to_air.episode_number>(it2.sEp||0))))out.push({t:it2.title,s:'ci sono episodi nuovi: sei a S'+it2.sSeason+'E'+(it2.sEp||0)+', ultimo uscito S'+d.last_episode_to_air.season_number+'E'+d.last_episode_to_air.episode_number,n:1});
      }catch(e){}
    }
    return out;
  }
  function secNews(sec){
    var box=el('div','tsug');sec.appendChild(box);
    var b=el('button','pill p','Controlla le uscite');b.type='button';
    b.onclick=async function(){b.disabled=true;box.textContent='';box.appendChild(el('div','sub','Controllo manga e serie\u2026'));var o=await novitaScan();box.textContent='';b.disabled=false;
      if(!o.length){box.appendChild(el('div','sub','Nessuna novit\u00e0 (i manga contano se hai impostato i volumi).'));return}
      o.forEach(function(x){var r=el('div','tsi'),tx=el('div');tx.appendChild(el('b','',x.t));tx.appendChild(el('span','',x.s));r.appendChild(tx);box.appendChild(r)})};
    sec.insertBefore(b,box);
  }
  function novitaAuto(){
    var day=new Date().toISOString().slice(0,10),last='';try{last=localStorage.getItem('nov_t')||''}catch(e){}
    if(last===day||PUB)return;try{localStorage.setItem('nov_t',day)}catch(e){}
    novitaScan().then(function(o){if(o.length&&$('note').hidden)showNote('Novit\u00e0: '+o[0].t+' \u2014 '+o[0].s+(o.length>1?' (e altre '+(o.length-1)+', vedi Strumenti)':''))}).catch(function(){});
  }
  async function secAccount(sec){
    var box=el('div','tsug');sec.appendChild(box);
    var r=await SB.rpc('is_owner').then(function(x){return x},function(){return {error:1}});
    if(r.error){box.appendChild(el('div','sub','Non disponibile ora.'));return}
    var np=el('input');np.type='password';np.placeholder='Nuova password (almeno 8)';np.setAttribute('aria-label','Nuova password');np.autocomplete='new-password';np.maxLength=72;box.appendChild(np);
    if(r.data===true){var yk=el('button','pill','Chiave YouTube (trailer)');yk.type='button';yk.onclick=async function(){var v=prompt('Incolla la chiave API di YouTube (Google Cloud Console, \u201cYouTube Data API v3\u201d). Serve a trovare i trailer che mancano, per te e per i tuoi amici.');if(v&&v.trim()){await setKey('youtube',v.trim());yk.textContent='Chiave YouTube salvata'}};box.appendChild(yk)}
    var cpw=el('button','pill','Cambia password');cpw.type='button';box.appendChild(cpw);var cpm=el('div','sub');box.appendChild(cpm);
    cpw.onclick=async function(){if(np.value.length<8){cpm.textContent='Servono almeno 8 caratteri.';return}cpw.disabled=true;var q=await SB.auth.updateUser({password:np.value});cpw.disabled=false;if(q.error)cpm.textContent='Non riuscito: '+q.error.message;else{np.value='';cpm.textContent='Password cambiata.'}};
    var pl=el('a','sub','Informativa privacy');pl.href='privacy.html';pl.target='_blank';pl.rel='noopener';box.appendChild(pl);
    if(r.data===true){
      box.appendChild(el('div','sub','Sei l\u2019amministratore. Ogni codice invito vale per una persona.'));
      var dur=el('select');dur.setAttribute('aria-label','Durata del codice');[['1','Il codice dura 1 giorno'],['7','Il codice dura 7 giorni'],['30','Il codice dura 30 giorni']].forEach(function(o){dur.appendChild(new Option(o[1],o[0]))});dur.value='30';box.appendChild(dur);
      var mk=el('button','pill p','Crea codice invito');mk.type='button';box.appendChild(mk);
      var list=el('div','tsug');box.appendChild(list);
      var draw=async function(){
        var q=await SB.from('invites').select('code,expires_at,used_at').order('created_at',{ascending:false}).limit(20);list.textContent='';
        ((q&&q.data)||[]).forEach(function(v){
          var row=el('div','tsi'),tx=el('div'),dead=!v.used_at&&new Date(v.expires_at)<new Date();tx.appendChild(el('b','',v.code));tx.appendChild(el('span','',v.used_at?'usato':dead?'scaduto':'da usare'));row.appendChild(tx);
          if(!v.used_at&&!dead){var cp=el('button','pill','Copia link');cp.type='button';cp.onclick=async function(){var u=location.origin+location.pathname+'?invite='+v.code;try{await navigator.clipboard.writeText(u);cp.textContent='Copiato'}catch(e){tx.lastChild.textContent=u}};row.appendChild(cp);
            var rm=el('button','pill','Annulla');rm.type='button';rm.onclick=async function(){await SB.from('invites').delete().eq('code',v.code);draw()};row.appendChild(rm)}
          list.appendChild(row);
        });
      };
      mk.onclick=async function(){mk.disabled=true;var q=await SB.from('invites').insert({expires_at:new Date(Date.now()+Number(dur.value)*864e5).toISOString()}).select('code');mk.disabled=false;if(q.error)mk.textContent='Non riuscito, riprova';else{mk.textContent='Crea codice invito';draw()}};
      draw();
      adminPeople(box);
    }else{
      box.appendChild(el('div','sub','Eliminando l\u2019account cancelli per sempre collezione, copertine caricate e chiavi salvate. Se vuoi, scarica prima un backup. Per confermare scrivi ELIMINA.'));
      var inp=el('input');inp.type='text';inp.setAttribute('aria-label','Scrivi ELIMINA per confermare');inp.placeholder='ELIMINA';inp.autocomplete='off';box.appendChild(inp);
      var go=el('button','pill danger','Elimina il mio account');go.type='button';go.disabled=true;box.appendChild(go);
      var log=el('div','sub');box.appendChild(log);
      inp.oninput=function(){go.disabled=inp.value.trim().toUpperCase()!=='ELIMINA'};
      go.onclick=function(){go.disabled=true;deleteAccount(log)};
    }
  }
  function adminPeople(box){
    box.appendChild(el('h4','','Persone'));
    var msg=el('div','sub'),list=el('div','tsug');box.appendChild(list);box.appendChild(msg);
    async function draw(){
      var q=await SB.rpc('admin_members');
      if(q.error||!q.data){msg.textContent='Non riesco a leggere le persone.';return}
      list.textContent='';
      q.data.forEach(function(p){
        var card=el('div','adm'),boss=p.role==='owner',off=p.status==='suspended';
        card.appendChild(el('b','',(p.nick||p.login)+(boss?' (tu)':'')));
        card.appendChild(el('span','',(p.nick&&p.login!==p.nick?p.login+' \u00b7 ':'')+p.items+' titoli'+(off?' \u00b7 bloccato':'')+(!p.can_post?' \u00b7 sola lettura':'')+(p.max_items!=null?' \u00b7 massimo '+p.max_items:'')));
        if(!boss){
          var save=async function(status,post,max){msg.textContent='';var r=await SB.rpc('admin_set_member',{u:p.user_id,p_status:status,p_can_post:post,p_max:max});if(r.error||r.data!==true){msg.textContent='Modifica non salvata.';return}draw()};
          var acts=el('div','admb'),sure=false;
          var bl=el('button','pill'+(off?'':' danger'),off?'Riattiva':'Revoca accesso');bl.type='button';
          bl.onclick=function(){if(!off&&!sure){sure=true;bl.textContent='Confermi?';return}save(off?'active':'suspended',p.can_post,p.max_items)};
          var ro=el('button','pill',p.can_post?'Sola lettura':'Può scrivere');ro.type='button';ro.onclick=function(){save(p.status,!p.can_post,p.max_items)};
          var lim=el('input');lim.type='number';lim.min=0;lim.max=100000;lim.placeholder='Limite titoli';lim.setAttribute('aria-label','Limite titoli');if(p.max_items!=null)lim.value=p.max_items;
          var ok=el('button','pill','Salva limite');ok.type='button';ok.onclick=function(){var v=lim.value.trim(),n=v===''?null:parseInt(v,10);if(n!==null&&!(n>=0&&n<=100000)){msg.textContent='Scrivi un numero, o lascia vuoto per nessun limite.';return}save(p.status,p.can_post,n)};
          acts.appendChild(bl);acts.appendChild(ro);acts.appendChild(lim);acts.appendChild(ok);
          if(p.login.indexOf('@')<0){var sr=false,rp=el('button','pill','Nuova password');rp.type='button';rp.onclick=async function(){if(!sr){sr=true;rp.textContent='Confermi?';return}rp.disabled=true;var r=await SB.functions.invoke('admin-reset-password',{body:{user_id:p.user_id}});if(r.error||!r.data||!r.data.password){rp.textContent='Non riuscito';return}rp.textContent='Fatto';card.appendChild(el('div','sub','Password temporanea di '+p.login+': '+r.data.password+' (mandagliela e digli di cambiarla).'))};acts.appendChild(rp)}card.appendChild(acts);
        }
        list.appendChild(card);
      });
    }
    draw();
  }
  function secNumbers(sec){
    var L=[],eur=function(n){return Number(n).toLocaleString('it-IT',{style:'currency',currency:'EUR'})};
    var pages=items.filter(function(i){return i.cat==='libri'&&i.prog==='done'&&i.pages}).reduce(function(a,i){return a+i.pages},0);
    if(pages)L.push(['Pagine lette',pages.toLocaleString('it-IT')]);
    var sp=items.filter(function(i){return i.price!=null}).reduce(function(a,i){return a+i.price},0),vl=items.filter(function(i){return i.value!=null}).reduce(function(a,i){return a+i.value},0);
    if(sp)L.push(['Speso (dove indicato)',eur(sp)]);if(vl)L.push(['Valore stimato',eur(vl)]);
    var du=items.filter(function(i){return i.dStart&&i.dEnd}).map(function(i){return Math.round((new Date(i.dEnd)-new Date(i.dStart))/864e5)}).filter(function(n){return n>=0});
    if(du.length)L.push(['Giorni medi per finire',String(Math.round(du.reduce(function(a,b){return a+b},0)/du.length))]);
    CATS.forEach(function(c){var r=items.filter(function(i){return i.cat===c.id&&i.rating>0});if(r.length)L.push(['Voto medio '+c.name.toLowerCase(),(r.reduce(function(a,i){return a+i.rating},0)/r.length).toFixed(1).replace('.',',')+' \u2605'])});
    var nn=items.filter(function(i){return i.note}).length;if(nn)L.push(['Con una tua nota',String(nn)]);
    var lo=items.filter(function(i){return i.loanTo}).length;if(lo)L.push(['In prestito',String(lo)]);
    if(!L.length)sec.appendChild(el('div','sub','Aggiungi pagine, prezzi o date dal modulo di modifica per vedere i numeri.'));
    var dl=el('dl','kv');L.forEach(function(x){dl.appendChild(el('dt','',x[0]));dl.appendChild(el('dd','',x[1]))});sec.appendChild(dl);
  }
  function secSagas(sec){
    var g={};items.forEach(function(i){if(i.saga){(g[i.saga]=g[i.saga]||[]).push(i)}});
    var ks=Object.keys(g).sort(function(a,b){return a.localeCompare(b,'it',{numeric:true})});
    if(!ks.length){sec.appendChild(el('div','sub','Scrivi "Saga o serie" nel modulo di modifica per raggrupparli.'));return}
    ks.forEach(function(k){
      var L=g[k],own=L.filter(function(i){return (i.status||'own')==='own'}).length,dn=L.filter(function(i){return i.prog==='done'}).length;
      var r=el('div','tsi'),tx=el('div');tx.appendChild(el('b','',k));tx.appendChild(el('span','',L.length+' elementi \u00b7 '+own+' posseduti \u00b7 '+dn+' finiti \u2014 '+L.map(function(i){return i.title}).slice(0,4).join(', ')+(L.length>4?'\u2026':'')));r.appendChild(tx);sec.appendChild(r);
    });
  }
  async function importMulti(file,log){
    try{
      var txt=await file.text(),add=[];
      if(/\.xml$/i.test(file.name)||/^\s*<\?xml/.test(txt)){
        var doc=new DOMParser().parseFromString(txt,'text/xml');
        Array.from(doc.querySelectorAll('manga')).forEach(function(m){
          function g(t){var e=m.querySelector(t);return e?e.textContent.trim():''}
          var title=g('series_title');if(!title)return;
          var stt=g('my_status'),d={cat:'manga',title:title,credit:'',status:/plan/i.test(stt)?'wish':'own',prog:/complet/i.test(stt)?'done':/read|hold/i.test(stt)?'doing':'todo',createdAt:Date.now()};
          var rd=parseInt(g('my_read_volumes'),10)||0,tv=parseInt(g('series_volumes'),10)||0,sc=parseInt(g('my_score'),10)||0;
          if(rd)d.vRead=rd;if(tv)d.vTot=tv;if(sc)d.rating=Math.max(1,Math.min(5,Math.round(sc/2)));add.push(d);
        });
      }else{
        lbCsv(txt).forEach(function(r){
          var title=(r['title']||'').replace(/\s*\(.*#\d+.*\)\s*$/,'').trim();if(!title)return;
          var sh=(r['exclusive shelf']||'').toLowerCase(),d={cat:'libri',title:title,credit:(r['author']||'').trim(),status:sh==='to-read'?'wish':'own',prog:sh==='read'?'done':sh==='currently-reading'?'doing':'todo',createdAt:Date.now()};
          var y=parseInt(r['original publication year']||r['year published'],10);if(y>0)d.year=y;
          var rt=parseInt(r['my rating'],10);if(rt>0)d.rating=rt;
          var dr=(r['date read']||'').replace(/\//g,'-');if(/^\d{4}-\d{2}-\d{2}$/.test(dr))d.dEnd=dr;
          var pg=parseInt(r['number of pages'],10);if(pg>0)d.pages=pg;if(r['publisher'])d.publisher=r['publisher'];
          add.push(d);
        });
      }
      var have={};items.forEach(function(i){have[nrm(i.cat+' '+i.title)]=1});
      add=add.filter(function(d){var k=nrm(d.cat+' '+d.title);if(have[k])return false;have[k]=1;return true});
      if(!add.length){log.textContent='Niente di nuovo da aggiungere (o file non riconosciuto).';return}
      log.textContent='Aggiungo '+add.length+'\u2026';
      for(var i=0;i<add.length;i+=10){await Promise.all(add.slice(i,i+10).map(function(d){return db.doc('pieces/'+newId()).set(d)}));log.textContent='Aggiunti '+Math.min(i+10,add.length)+' di '+add.length+'\u2026'}
      log.textContent='Fatto: '+add.length+' nuovi elementi. Le copertine arrivano da sole.';
    }catch(e){log.textContent='Non riesco a leggere il file.'}
  }
  /* ---------- amici: nomi suggeriti e consigli ---------- */
  var MEM=null;
  function members(){
    if(!MEM)MEM=Promise.resolve(SB.from('profiles').select('user_id,nick')).then(function(r){
      if(r.error){MEM=null;return []}
      return (r.data||[]).filter(function(p){return p.user_id!==UID&&p.nick}).sort(function(x,y){return x.nick.localeCompare(y.nick,'it')})},function(){MEM=null;return []});
    return MEM;
  }
  function chip(t,fn){var b=el('button','pill chip',t);b.type='button';b.onclick=fn;return b}
  /* sotto "A chi lo presti?": gli utenti e chi ha già avuto qualcosa in prestito */
  function loanNames(inp,host){
    members().then(function(m){
      var seen={},names=[];
      m.map(function(p){return p.nick}).concat(items.map(function(i){return i.loanTo})).forEach(function(n){var k=String(n||'').toLowerCase().trim();if(k&&!seen[k]){seen[k]=1;names.push(n)}});
      function paint(){
        var k=inp.value.toLowerCase().trim();host.textContent='';
        names.filter(function(n){return n.toLowerCase().indexOf(k)>=0&&n.toLowerCase()!==k}).slice(0,8).forEach(function(n){host.appendChild(chip(n,function(){inp.value=n;paint()}))});
      }
      inp.addEventListener('input',paint);paint();
    });
  }
  function recBox(it,box){
    box.appendChild(el('h5','','Consiglia a un amico'));
    var w=el('div','chips');box.appendChild(w);w.appendChild(el('span','sub','Carico\u2026'));
    members().then(function(m){
      w.textContent='';
      if(!m.length){w.appendChild(el('span','sub','Ancora nessun altro utente a cui consigliarlo.'));return}
      var picked={};
      m.forEach(function(p){var b=chip(p.nick,function(){if(picked[p.user_id])delete picked[p.user_id];else picked[p.user_id]=p.nick;b.setAttribute('aria-pressed',String(!!picked[p.user_id]))});b.setAttribute('aria-pressed','false');w.appendChild(b)});
      var row=el('div','lrow2'),note=el('input');note.type='text';note.maxLength=200;note.placeholder='Due parole (facoltative)';note.setAttribute('aria-label',note.placeholder);
      var msg=el('p','sub');msg.setAttribute('role','status');
      var go=el('button','pill p','Consiglia');go.type='button';go.onclick=function(){
        var ids=Object.keys(picked);if(!ids.length){msg.textContent='Scegli almeno un nome.';return}
        var cv=it.cover?coverUrl(it.cover):'';
        go.disabled=true;
        SB.from('recommendations').upsert(ids.map(function(id){return{to_id:id,cat:it.cat,title:String(it.title).slice(0,200),credit:String(it.credit||'').slice(0,200)||null,year:parseInt(it.year,10)||null,cover:/^https:\/\//.test(cv)&&cv.length<=1000?cv:null,note:note.value.trim()||null}}),{onConflict:'from_id,to_id,cat,title',ignoreDuplicates:true}).then(function(r){
          go.disabled=false;
          if(r.error){msg.textContent=r.error.code==='23503'?'Prima scegli il tuo nickname nella sezione Club.':r.error.code==='42501'?'Il tuo account \u00e8 in sola lettura.':'Non inviato, riprova.';return}
          msg.textContent='Consigliato a '+ids.map(function(id){return picked[id]}).join(', ')+' \u2713';
        },function(){go.disabled=false;msg.textContent='Non inviato, riprova.'});
      };
      row.appendChild(note);row.appendChild(go);box.appendChild(row);box.appendChild(msg);
    });
  }
  function hasTitle(c,t){var k=nrm(t);return items.some(function(i){return i.cat===c&&nrm(i.title)===k})}
  function addWish(r){
    var d={cat:r.cat,title:r.title,credit:r.credit||'',status:'wish',prog:'todo',createdAt:Date.now()};if(r.year)d.year=r.year;if(r.cover)d.cover=r.cover;
    return Promise.resolve(db.doc('pieces/'+newId()).set(d));
  }
  /* avviso in Home quando arriva un consiglio nuovo */
  function recNotice(){
    if(PUB)return;
    Promise.resolve(SB.from('recommendations').select('title,from_id,created_at').eq('to_id',UID).order('created_at',{ascending:false}).limit(1)).then(function(r){
      var x=r&&r.data&&r.data[0];if(!x)return;var seen='';try{seen=localStorage.getItem('recSeen')||''}catch(e){}
      if(x.created_at<=seen||!$('note').hidden)return;
      members().then(function(m){var p=m.filter(function(q){return q.user_id===x.from_id})[0];showNote((p?p.nick:'Un amico')+' ti consiglia \u201c'+x.title+'\u201d: lo trovi in Club.');try{localStorage.setItem('recSeen',x.created_at)}catch(e){}});
    },function(){});
  }
  function loanReminder(){
    var late=items.filter(function(i){return i.loanTo&&i.loanDate&&(Date.now()-new Date(i.loanDate))/864e5>=30}).sort(function(a,b){return new Date(a.loanDate)-new Date(b.loanDate)});
    if(!late.length)return;var i=late[0],d=Math.floor((Date.now()-new Date(i.loanDate))/864e5);
    showNote(i.loanTo+' ha ancora \u201c'+i.title+'\u201d da '+d+' giorni'+(late.length>1?' (e altri '+(late.length-1)+' prestiti)':'')+'.');
  }
  function loanBox(it,box){
    if(PUB)return;
    box.textContent='';box.appendChild(el('h5','','Prestito'));
    if(it.loanTo){
      var d=it.loanDate?new Date(it.loanDate):null,days=d?Math.floor((Date.now()-d)/864e5):0;
      box.appendChild(el('p','',(it.cat==='cd'||it.cat==='vinili'?'Prestato':'Prestato')+' a '+it.loanTo+(d?' il '+d.getDate()+' '+MESI_L[d.getMonth()]+' ('+days+(days===1?' giorno':' giorni')+' fa)':'')+'.'));
      var r=el('button','pill p','Restituito');r.type='button';r.onclick=function(){holdSave({loanTo:null,loanDate:null});loanBox(it,box)};box.appendChild(r);
    }else{
      var row=el('div','lrow2'),inp=el('input');inp.type='text';inp.placeholder='A chi lo presti?';inp.maxLength=60;inp.setAttribute('aria-label','A chi lo presti');
      var go=el('button','pill','Presta');go.type='button';go.onclick=function(){var v=inp.value.trim();if(!v)return;holdSave({loanTo:v,loanDate:new Date().toISOString().slice(0,10)});loanBox(it,box)};
      row.appendChild(inp);row.appendChild(go);box.appendChild(row);
      var sug=el('div','chips');box.appendChild(sug);loanNames(inp,sug);
    }
    recBox(it,box);
  }
  function openSheet(it,into){
    if(!into)holdSheetKind='';var b=into||$('hSheetBody');b.textContent='';
    b.appendChild(el('h4','',it.title));b.appendChild(el('div','sub',[it.credit,it.year].filter(Boolean).join(' \u00b7 ')));
    var kv=el('dl','kv');
    function row(k,v){if(v==null||v==='')return;kv.appendChild(el('dt','',k));kv.appendChild(el('dd','',String(v)))}
    row('Scaffale',cat(it.cat).name);if(it.status==='wish'||(it.cat!=='film'&&it.cat!=='serie'))row('Stato',it.status==='wish'?'Lista desideri':'Ce l\u2019ho');
    if(PROG[it.cat])row('Progresso',PROG[it.cat][it.prog==='doing'?1:it.prog==='done'?2:0]);
    row('Voto',it.rating?stars(it.rating):'');
    if(it.createdAt){var d=new Date(it.createdAt);row('Aggiunto il',d.getDate()+' '+MESI_L[d.getMonth()]+' '+d.getFullYear())}
    if(it.plays)row('Ascolti qui',it.plays+(it.plays===1?' volta':' volte'));
    row('Saga',it.saga);row('Dove',it.platform);row('Editore',it.publisher);row('Genere',it.genre);
    if(it.pages)row('Pagine',it.pages);
    if(it.cat==='serie'&&it.sSeason)row('Sei a','Stagione '+it.sSeason+(it.sEp?', episodio '+it.sEp:''));
    row('Condizione',it.cond);
    function eur(n){return n!=null?Number(n).toLocaleString('it-IT',{style:'currency',currency:'EUR'}):''}
    row('Pagato',eur(it.price));row('Valore stimato',eur(it.value));
    if(it.price!=null&&it.value!=null){var df=it.value-it.price;row('Differenza',(df>=0?'+':'')+eur(df))}
    function dl(v){if(!v)return '';var d=new Date(v+'T12:00:00');return isNaN(d)?v:d.getDate()+' '+MESI_L[d.getMonth()]+' '+d.getFullYear()}
    row('Iniziato il',dl(it.dStart));row('Finito il',dl(it.dEnd));
    if(it.tags&&it.tags.length)row('Tag',it.tags.map(function(t){return '#'+t}).join('  '));
    b.appendChild(kv);
    if(it.note){b.appendChild(el('h5','','Le tue note'));var np=el('p','xnote',it.note);b.appendChild(np)}
    var lb=el('div','loanbox');b.appendChild(lb);loanBox(it,lb);
    if(!PUB){var lk=el('button','pill','Copia link a questa scheda');lk.type='button';lk.onclick=async function(){
      var r=await SB.from('shares').select('token').limit(1).then(function(x){return x},function(){return {}});var tk=r.data&&r.data[0]&&r.data[0].token;
      if(!tk){lk.textContent='Prima crea la galleria pubblica (Strumenti)';return}
      var u=location.origin+location.pathname+'?g='+tk+'&i='+encodeURIComponent(it.id);try{await navigator.clipboard.writeText(u);lk.textContent='Link copiato'}catch(e){lk.textContent=u}};b.appendChild(lk)}
    var ex=el('div');b.appendChild(ex);ex.appendChild(el('div','sub','Cerco altri dettagli\u2026'));
    if(!into){$('hSheet').classList.add('on');$('hSheet').scrollTop=0}
    fetchDetails(it).then(function(o){
      if(into?!b.isConnected:($('hSheetBody')!==b||b.firstChild.textContent!==it.title))return;
      ex.textContent='';
      o.meta.forEach(function(m){row(m[0],m[1])});
      if(o.text){ex.appendChild(el('h5','',(it.cat==='cd'||it.cat==='vinili')?'Note':(it.cat==='libri'||it.cat==='manga')?'Trama':'Di cosa parla'));ex.appendChild(el('p','',o.text))}
      if(o.tracks.length){
        ex.appendChild(el('h5','','Tracce'));var ol=el('ol');
        o.tracks.forEach(function(t){
          var li=el('li','tk'+((it.favT||[]).indexOf(t.t)>=0?' fav':''));li.appendChild(el('i','',String(t.n||'')));li.appendChild(el('b','',t.t));if(t.d)li.appendChild(el('span','',t.d));
          var fb=el('button','tf','\u2665');fb.type='button';fb.setAttribute('aria-label','Brano preferito');
          fb.onclick=function(){var a=(it.favT||[]).slice(),k=a.indexOf(t.t);if(k>=0)a.splice(k,1);else a.push(t.t);it.favT=a;if(!a.length)delete it.favT;li.classList.toggle('fav',k<0);if(db&&it.id){try{db.doc('pieces/'+it.id).save(dataOf(it))}catch(e){}}};
          li.appendChild(fb);ol.appendChild(li)});
        ex.appendChild(ol);
      }
      if(!o.text&&!o.tracks.length&&!o.meta.length)ex.appendChild(el('div','sub','Non ho trovato altri dettagli online.'));
    });
  }
  $('hInfo').onclick=function(){if(holdItem)openSheet(holdItem)};
  $('hSheetX').onclick=function(){$('hSheet').classList.remove('on')};
  function onTilt(e){if(e.gamma==null||e.beta==null)return;H.tx=Math.max(-14,Math.min(14,e.gamma*.45));H.ty=Math.max(-12,Math.min(12,(e.beta-50)*.25));H.tiltOn=true}
  $('hx').onclick=closeHold;
  $('hFlip').onclick=function(){H.ft+=180;H.touched=true};
  $('hDisc').onclick=function(){
    var obj=$('obj');if(!obj)return;H.out=!H.out;
    obj.classList.toggle('out',H.out);
    var dw=obj.querySelector('.discw');if(dw)dw.style.transform='translateX('+(H.out?H.dx:0)+'px)';
    $('hDisc').textContent=H.out?'Rimetti il disco':'Estrai il disco';if(H.refit)H.refit();
    $('tt').classList.toggle('on',H.out);
    if(H.out){H.touched=true;H.ft=0;if(!H.silent)startCrackle();H.silent=false;countPlay(holdItem)}else stopCrackle();
  };
  $('hOpen').onclick=function(){if(SFX){SFX.page();buzz(8)}
    var n=H.leaves.length;if(!n)return;
    H.pg=(H.pg+1)%(n+1);bookPages(H.pg>0);H.touched=true;H.ft=Math.round(H.flip/360)*360;
    H.leaves.forEach(function(lf,i){lf.style.transform='translateZ('+lf._z+'px)'+(i<H.pg?' rotateY('+(-168+i*5)+'deg)':'')});
    H.ryT=Math.round((H.ry+10)/360)*360-10;
    if(H.refit)H.refit();
    $('hOpen').textContent=H.pg===0?'Sfoglia':(H.pg<n?'Gira pagina':'Chiudi il libro');
  };
  $('hEdit').onclick=function(){var it=holdItem,kc=CARD.open;closeHold();closeCard();openForm(it);holdBack=it.id;backToCard=kc};
  var scene=$('scene');
  scene.addEventListener('pointerdown',function(e){H.drag=true;H.touched=true;H.lx=e.clientX;H.ly=e.clientY;H.vx=0;H.vy=0;try{scene.setPointerCapture(e.pointerId)}catch(_){}});
  scene.addEventListener('pointermove',function(e){
    if(!H.drag)return;
    var dx=e.clientX-H.lx,dy=e.clientY-H.ly;H.lx=e.clientX;H.ly=e.clientY;
    H.ry+=dx*.6;H.rx=Math.max(-45,Math.min(45,H.rx-dy*.4));H.vy=dx*.4;H.vx=-dy*.2;
  });
  function endDrag(){H.drag=false}
  scene.addEventListener('pointerup',endDrag);scene.addEventListener('pointercancel',endDrag);

  /* ---------- form ---------- */
  function setCreditLabel(){$('creditL').textContent=cat($('cat').value).credit}
  function openForm(it,presetCat){
    editing=it||null;coverId=it?it.coverId||null:null;coverAuto=false;$('err').textContent='';
    $('ft').textContent=it?'Modifica':'Aggiungi';
    var cur=null;stages.forEach(function(s){var r=s.getBoundingClientRect();if(r.top<innerHeight/2&&r.bottom>innerHeight/2)cur=s._cat.id});
    $('cat').value=it?it.cat:(presetCat||cur||'libri');
    $('title').value=it?it.title:'';$('credit').value=it?it.credit||'':'';
    $('year').value=it&&it.year?it.year:'';$('status').value=it?it.status||'own':'own';
    fillProg(it&&it.prog?it.prog:'todo');setRate(it&&it.rating?it.rating:0);$('impLink').hidden=!!it;resetLook();
    $('file').value='';formCover.reset();$('del').hidden=!it;$('del').textContent='Elimina';
    var p=$('prev');if(coverId){p.src=coverUrl(coverId);p.hidden=false}else{p.hidden=true;p.removeAttribute('src')}
    $('coverBox').hidden=!assets;
    setCreditLabel();cdOnly();xFill(it);dupHint();$('ov').hidden=false;
    if(!it)$('title').focus();
  }
  var XF={
    libri:[['pages','Pagine totali','n'],['pageNow','Pagina a cui sei','n'],['publisher','Editore','t'],['genre','Genere','t']],
    manga:[['vTot','Volumi totali','n'],['vOwn','Volumi posseduti','n'],['vRead','Volumi letti','n'],['publisher','Editore','t']],
    serie:[['sSeason','Stagione a cui sei','n'],['sEp','Episodio a cui sei','n'],['platform','Dove la guardi','t']],
    film:[['platform','Dove lo guardi','t']],
    cd:[['cond','Condizione','s'],['price','Prezzo pagato (\u20ac)','f'],['value','Valore stimato (\u20ac)','f']],
    vinili:[['cond','Condizione','s'],['price','Prezzo pagato (\u20ac)','f'],['value','Valore stimato (\u20ac)','f']],
    giochi:[['platform','Piattaforma','t'],['cond','Condizione','s'],['price','Prezzo pagato (\u20ac)','f'],['value','Valore stimato (\u20ac)','f']]
  };
  var XC=[['saga','Saga o serie','t'],['tags','Tag (separati da virgola)','g'],['dStart','Iniziato il','d'],['dEnd','Finito il','d'],['note','Note e recensione','a']];
  var CONDS=['','Mint (M)','Near Mint (NM)','Very Good Plus (VG+)','Very Good (VG)','Good (G)','Poor'];
  function xDefs(cv){return (XF[cv]||[]).concat(XC)}
  function xFill(it){
    var cv=$('cat').value,g=$('xg');g.textContent='';
    var ds=xDefs(cv),ct=0;
    ds.forEach(function(d,i){
      var l=el('label','f'+(d[2]==='a'||d[2]==='g'?' xw':'')),sp=el('span','',d[1]);l.appendChild(sp);
      var inp;
      if(d[2]==='a'){inp=document.createElement('textarea');inp.rows=3;inp.maxLength=1500}
      else if(d[2]==='s'){inp=document.createElement('select');CONDS.forEach(function(x){var o=document.createElement('option');o.value=x;o.textContent=x||'\u2013';inp.appendChild(o)})}
      else{inp=document.createElement('input');inp.type=d[2]==='n'||d[2]==='f'?'number':d[2]==='d'?'date':'text';if(d[2]==='n'||d[2]==='f')inp.min=0;if(d[2]==='f')inp.step='0.01';if(d[2]==='n')inp.inputMode='numeric'}
      inp.id='xf_'+d[0];var v=it&&it.cat===cv?it[d[0]]:null;
      inp.value=v==null?'':(Array.isArray(v)?v.join(', '):v);
      l.appendChild(inp);g.appendChild(l);
    });
    $('xBox').hidden=false;
    $('xBox').querySelector('summary').textContent=cv==='manga'?'Volumi, tag e note':cv==='libri'?'Pagine, tag e note':cv==='serie'?'Episodi, tag e note':(cv==='cd'||cv==='vinili')?'Condizione, valore e note':'Dettagli, tag e note';
  }
  var XFORM=['saga','pages','pageNow','publisher','genre','vTot','vOwn','vRead','sSeason','sEp','platform','cond','price','value','tags','dStart','dEnd','note'];
  function xRead(data){
    var ds=xDefs(data.cat),keep={};
    ds.forEach(function(d){
      keep[d[0]]=1;var inp=$('xf_'+d[0]),v=inp?inp.value.trim():'';
      if(v===''){delete data[d[0]];return}
      data[d[0]]=d[2]==='n'?Math.max(0,parseInt(v,10)||0):d[2]==='f'?Math.max(0,parseFloat(v)||0):d[2]==='g'?v.split(',').map(function(x){return x.trim()}).filter(Boolean).slice(0,12):v;
    });
    XFORM.forEach(function(k){if(!keep[k])delete data[k]});
    if(data.cat!=='libri')delete data.quotes;
    if(data.pages&&data.pageNow>data.pages)data.pageNow=data.pages;
    if(data.vTot&&data.vRead>data.vTot)data.vRead=data.vTot;
  }
  $('cat').addEventListener('change',function(){xFill(editing)});
  /* chi modifica partendo dall'oggetto in mano ci ritorna, salvando o annullando */
  var holdBack=null,backToCard=false;
  function closeForm(){$('ov').hidden=true;editing=null;if(typeof resetLook==='function')resetLook();
    var b=holdBack,kc=backToCard;holdBack=null;backToCard=false;
    if(b)setTimeout(function(){var x=items.filter(function(i){return i.id===b})[0];if(x&&$('ov').hidden&&$('ov2').hidden){activeId[x.cat]=x.id;if(kc)openCard(x);else openHold(x)}},250)}
  function shrink(file){
    return createImageBitmap(file).then(function(bmp){
      var m=700,k=Math.min(1,m/Math.max(bmp.width,bmp.height));
      var c=document.createElement('canvas');c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);
      c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
      return new Promise(function(res,rej){c.toBlob(function(b){b?res(b):rej(new Error('no blob'))},'image/jpeg',.85)});
    });
  }
  var cr={bmp:null,x:0,y:0,z:1,W:0,H:0,d:null};
  function crBase(){return Math.max(cr.W/cr.bmp.width,cr.H/cr.bmp.height)}
  function crClamp(){var s=crBase()*cr.z,mx=(cr.bmp.width*s-cr.W)/2,my=(cr.bmp.height*s-cr.H)/2;cr.x=Math.max(-mx,Math.min(mx,cr.x));cr.y=Math.max(-my,Math.min(my,cr.y))}
  function crPaint(c){
    var k=c.width/cr.W,s=crBase()*cr.z*k,w=cr.bmp.width*s,h=cr.bmp.height*s,g=c.getContext('2d');
    g.fillStyle='#111';g.fillRect(0,0,c.width,c.height);g.drawImage(cr.bmp,(c.width-w)/2+cr.x*k,(c.height-h)/2+cr.y*k,w,h);
  }
  function openCrop(f){
    createImageBitmap(f).then(function(b){
      var r=$('cat').value==='libri'?2/3:1,W=Math.min(300,innerWidth*0.78),H=W/r;
      if(H>innerHeight*0.45){H=innerHeight*0.45;W=H*r}
      var cv=$('crv');cv.width=Math.round(W*2);cv.height=Math.round(H*2);cv.style.width=Math.round(W)+'px';cv.style.height=Math.round(H)+'px';
      cr.bmp=b;cr.W=cv.width;cr.H=cv.height;cr.z=1;cr.x=0;cr.y=0;$('crz').value=1;crPaint(cv);$('cr').hidden=false;$('err').textContent='';
    }).catch(function(){$('err').textContent='Non riesco a leggere questa immagine.'});
  }
  $('file').addEventListener('change',function(){var f=this.files[0];if(!f||!assets)return;openCrop(f)});
  $('crz').addEventListener('input',function(){cr.z=parseFloat(this.value)||1;crClamp();crPaint($('crv'))});
  $('crv').addEventListener('pointerdown',function(e){cr.d={px:e.clientX,py:e.clientY,x:cr.x,y:cr.y};this.setPointerCapture(e.pointerId);this.style.cursor='grabbing'});
  $('crv').addEventListener('pointermove',function(e){
    if(!cr.d)return;var f=cr.W/this.getBoundingClientRect().width;
    cr.x=cr.d.x+(e.clientX-cr.d.px)*f;cr.y=cr.d.y+(e.clientY-cr.d.py)*f;crClamp();crPaint(this);
  });
  function crEnd(){cr.d=null;$('crv').style.cursor='grab'}
  $('crv').addEventListener('pointerup',crEnd);$('crv').addEventListener('pointercancel',crEnd);
  $('crx').onclick=function(){$('cr').hidden=true;$('file').value=''};
  $('cro').onclick=function(){
    var out=document.createElement('canvas'),long=700;
    if(cr.W>=cr.H){out.width=long;out.height=Math.round(long*cr.H/cr.W)}else{out.height=long;out.width=Math.round(long*cr.W/cr.H)}
    crPaint(out);$('cr').hidden=true;$('err').textContent='Carico la copertina…';
    new Promise(function(res,rej){out.toBlob(function(b){b?res(b):rej(new Error('no blob'))},'image/jpeg',.85)})
      .then(function(b){return assets.upload(b)}).then(function(r){
        coverAuto=false;coverId=r.id;var p=$('prev');p.src=coverUrl(r.id);p.hidden=false;$('err').textContent='';$('file').value='';
      }).catch(function(){$('err').textContent='Non sono riuscito a caricare la foto. Riprova.'});
  };
  var formCover=coverTools(function(){return {title:$('title').value.trim(),credit:$('credit').value.trim(),cat:$('cat').value}},function(u){coverAuto=false;coverId=u;var p=$('prev');p.src=coverUrl(u);p.hidden=false;$('err').textContent='';dirty.ov=true},'\u2713 Scelta: premi Salva per confermare');
  $('coverBox').appendChild(formCover);
  $('cat').addEventListener('change',function(){setCreditLabel();fillProg()});
  $('addBtn').onclick=function(){openForm(null)};
  $('cancel').onclick=closeForm;
  $('ov').addEventListener('click',function(e){if(e.target===$('ov'))tryClose($('ov'))});
  document.addEventListener('keydown',function(e){
    if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&holdItem&&!RX.open&&!room.open&&$('ov').hidden&&$('ov2').hidden&&!/INPUT|SELECT|TEXTAREA/.test((document.activeElement||{}).tagName||'')){holdNav(e.key==='ArrowLeft'?-1:1);e.preventDefault();return}
    if(e.key!=='Escape')return;if(TL&&!TL.hidden){toolsClose();return}if(RX.open){closeRx();return}if(room.open){closeRoom();return}
    if(!$('cr').hidden){$('cr').hidden=true;return}
    if(!$('ov2').hidden)$('ov2').hidden=true;else if(!$('ov').hidden)closeForm();else if(!$('hold').hidden)closeHold();else if(!$('sp').hidden){$('sp').hidden=true;$('sBtn').setAttribute('aria-expanded','false')}
  });
  (function(){var p=$('sp');function m(){var r=document.documentElement,on=!p.hidden&&p.offsetHeight>0,v=on?p.offsetHeight+10:0;
    if(r._sph===v)return;r._sph=v;r.style.setProperty('--sph',v+'px');r.classList.toggle('srch',on);setTimeout(function(){window.dispatchEvent(new Event('resize'))},30)}
    new MutationObserver(m).observe(p,{attributes:true,attributeFilter:['hidden']});if(window.ResizeObserver)new ResizeObserver(m).observe(p)})();
  $('sBtn').onclick=function(){var sp=$('sp');sp.hidden=!sp.hidden;if(sp.hidden&&!PUB&&query){query='';$('q').value='';buildStages()}$('sBtn').setAttribute('aria-expanded',String(!sp.hidden));if(!sp.hidden)$('q').focus()};
  $('q').addEventListener('input',function(){query=this.value;buildStages()});
  $('tgf').addEventListener('change',function(){tgf=this.value;enter=true;buildStages()});
  $('stf').addEventListener('change',function(){stf=this.value;enter=true;buildStages()});
  $('srt').addEventListener('change',function(){sortKey=this.value;enter=true;buildStages()});

  var fxOn=true;try{fxOn=localStorage.getItem('fx')!=='0'}catch(e){}
  if(reduce)fxOn=false;
  function setFx(v){fxOn=v;document.documentElement.classList.toggle('nofx',!v);$('fxb').textContent='Effetti: '+(v?'sì':'no');try{localStorage.setItem('fx',v?'1':'0')}catch(e){}}
  $('fxb').onclick=function(){setFx(!fxOn)};
  (function(){
    var d=el('div','dust');
    for(var i=0;i<16;i++){var m=el('i');m.style.cssText='left:'+(Math.random()*100)+'%;--s:'+(2+Math.random()*3).toFixed(1)+'px;--d:'+(14+Math.random()*16).toFixed(1)+'s;--dl:-'+(Math.random()*20).toFixed(1)+'s;--x:'+((Math.random()-.5)*120).toFixed(0)+'px';d.appendChild(m)}
    document.body.appendChild(d);document.body.appendChild(el('div','grain'));
    var eq=$('eq');for(var j=0;j<22;j++){var b=el('i');b.style.cssText='--d:'+(.45+Math.random()*.7).toFixed(2)+'s;--dl:-'+(Math.random()*1.2).toFixed(2)+'s';eq.appendChild(b)}
    setFx(fxOn);
  })();
  /* ===================== v3: esperienza ===================== */
  var IC_SND_ON='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
  var IC_SND_OFF='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
  var SFX=(function(){
    var s={on:false,ctx:null,mg:null,amb:null,scene:''};
    try{s.on=localStorage.getItem('sc_snd')==='1'}catch(e){}
    var ROOTS={libri:[110,164.8,220],manga:[98,147,196],film:[73.4,110,146.8],serie:[82.4,123.5,185],cd:[130.8,196,261.6],vinili:[98,146.8,185],giochi:[130.8,164.8,246.9],anno:[110,138.6,164.8],hero:[110,165,220]};
    function ensure(){
      var C=window.AudioContext||window.webkitAudioContext;if(!C)return false;
      if(!AU.ctx)AU.ctx=new C();s.ctx=AU.ctx;if(s.ctx.resume)s.ctx.resume();
      if(!s.mg){s.mg=s.ctx.createGain();s.mg.gain.value=1;s.mg.connect(s.ctx.destination)}
      return true;
    }
    function env(g,t,a,pk,d){g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+d)}
    function noise(dur){var n=Math.max(1,Math.floor(s.ctx.sampleRate*dur)),b=s.ctx.createBuffer(1,n,s.ctx.sampleRate),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=Math.random()*2-1;var src=s.ctx.createBufferSource();src.buffer=b;return src}
    s.ready=function(){return s.on&&ensure()};
    s.tick=function(){
      if(!s.ready())return;var c=s.ctx,t=c.currentTime,o=c.createOscillator(),g=c.createGain();
      o.type='triangle';o.frequency.setValueAtTime(1500,t);o.frequency.exponentialRampToValueAtTime(700,t+.04);
      env(g,t,.003,.06,.05);o.connect(g);g.connect(s.mg);o.start(t);o.stop(t+.08);
    };
    s.whoosh=function(up){
      if(!s.ready())return;var c=s.ctx,t=c.currentTime,n=noise(.5),f=c.createBiquadFilter(),g=c.createGain();
      f.type='bandpass';f.Q.value=.9;f.frequency.setValueAtTime(up?500:2200,t);f.frequency.exponentialRampToValueAtTime(up?2400:380,t+.38);
      env(g,t,.12,.12,.34);n.connect(f);f.connect(g);g.connect(s.mg);n.start(t);n.stop(t+.5);
    };
    s.thud=function(){
      if(!s.ready())return;var c=s.ctx,t=c.currentTime,o=c.createOscillator(),g=c.createGain();
      o.type='sine';o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(42,t+.14);
      env(g,t,.004,.22,.2);o.connect(g);g.connect(s.mg);o.start(t);o.stop(t+.3);
    };
    s.page=function(){
      if(!s.ready())return;var c=s.ctx,t=c.currentTime,n=noise(.3),f=c.createBiquadFilter(),g=c.createGain();
      f.type='highpass';f.frequency.value=2600;g.gain.setValueAtTime(.0001,t);
      g.gain.exponentialRampToValueAtTime(.09,t+.03);g.gain.exponentialRampToValueAtTime(.02,t+.09);g.gain.exponentialRampToValueAtTime(.07,t+.14);g.gain.exponentialRampToValueAtTime(.0001,t+.27);
      n.connect(f);f.connect(g);g.connect(s.mg);n.start(t);n.stop(t+.3);
    };
    s.chime=function(){
      if(!s.ready())return;var c=s.ctx,t=c.currentTime;
      [523.25,659.25,783.99,1046.5].forEach(function(fr,i){
        var o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=fr;
        var t0=t+i*.11;env(g,t0,.01,.07,2.2);o.connect(g);g.connect(s.mg);o.start(t0);o.stop(t0+2.4);
      });
    };
    s.startAmb=function(){
      if(!s.ready()||s.amb)return;var c=s.ctx,out=c.createGain();out.gain.value=0;
      var lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=520;lp.Q.value=.4;
      var oscs=[0,1,2].map(function(i){
        var o=c.createOscillator(),g=c.createGain();o.type=i===2?'sine':'triangle';o.frequency.value=ROOTS.hero[i];o.detune.value=(i-1)*6;g.gain.value=[.5,.32,.2][i];o.connect(g);g.connect(lp);o.start();return o;
      });
      var lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=.07;lg.gain.value=160;lfo.connect(lg);lg.connect(lp.frequency);lfo.start();
      var hiss=noise(4);hiss.loop=true;var hf=c.createBiquadFilter();hf.type='lowpass';hf.frequency.value=700;var hg=c.createGain();hg.gain.value=.05;hiss.connect(hf);hf.connect(hg);hg.connect(lp);hiss.start();
      lp.connect(out);out.connect(s.mg);out.gain.setTargetAtTime(.05,c.currentTime,1.8);
      s.amb={out:out,oscs:oscs,lp:lp};if(s.scene)s.setScene(s.scene);
    };
    s.setScene=function(id){
      s.scene=id;if(!s.amb||!s.ctx)return;var r=ROOTS[id]||ROOTS.hero,t=s.ctx.currentTime;
      s.amb.oscs.forEach(function(o,i){o.frequency.setTargetAtTime(r[i],t,1.4)});
    };
    s.duck=function(v){if(s.mg&&s.ctx)s.mg.gain.setTargetAtTime(v?0:1,s.ctx.currentTime,.4)};
    s.stopAmb=function(){
      if(!s.amb)return;var a=s.amb,c=s.ctx;s.amb=null;a.out.gain.setTargetAtTime(0,c.currentTime,.4);
      setTimeout(function(){try{a.oscs.forEach(function(o){o.stop()})}catch(e){}},1800);
    };
    s.set=function(v){
      s.on=v;try{localStorage.setItem('sc_snd',v?'1':'0')}catch(e){}
      if(v){s.startAmb();s.tick()}else s.stopAmb();
      sndBtn.innerHTML=v?IC_SND_ON:IC_SND_OFF;sndBtn.setAttribute('aria-pressed',String(v));
    };
    /* valore arrivato dall'account: l'audio parte al primo tocco */
    s.load=function(v){
      s.on=v;try{localStorage.setItem('sc_snd',v?'1':'0')}catch(e){}
      if(v)document.addEventListener('pointerdown',function f(){document.removeEventListener('pointerdown',f);if(s.on)s.startAmb()});else s.stopAmb();
    };
    return s;
  })();
  var sndBtn=el('button','pill ic');sndBtn.type='button';sndBtn.id='sndBtn';sndBtn.setAttribute('aria-label','Suoni e atmosfera');
  sndBtn.innerHTML=SFX.on?IC_SND_ON:IC_SND_OFF;sndBtn.onclick=function(){SFX.set(!SFX.on)};
  document.addEventListener('visibilitychange',function(){if(!SFX.mg)return;SFX.mg.gain.setTargetAtTime(document.hidden?0:1,SFX.ctx.currentTime,.2)});
  function buzz(ms){try{if(navigator.vibrate&&fxOn)navigator.vibrate(ms)}catch(e){}}

  /* luce che segue il dito/puntatore */
  (function(){
    var lux=el('div','lux');lux.setAttribute('aria-hidden','true');document.body.appendChild(lux);
    var raf=0,x=0,y=0;
    function mv(px,py){x=px;y=py;if(raf)return;raf=requestAnimationFrame(function(){raf=0;lux.style.setProperty('--lx',x+'px');lux.style.setProperty('--ly',y+'px');var h=document.getElementById('hero');if(h){var r=h.getBoundingClientRect();if(r.bottom>0){h.style.setProperty('--px',((x/innerWidth)-.5).toFixed(3));h.style.setProperty('--py',((y/innerHeight)-.5).toFixed(3))}}})}
    window.addEventListener('pointermove',function(e){lux.classList.add('on');mv(e.clientX,e.clientY)},{passive:true});
    window.addEventListener('touchstart',function(e){var t=e.touches[0];lux.classList.add('on');mv(t.clientX,t.clientY)},{passive:true});
    window.addEventListener('touchmove',function(e){var t=e.touches[0];mv(t.clientX,t.clientY)},{passive:true});
    window.addEventListener('touchend',function(){setTimeout(function(){lux.classList.remove('on')},500)},{passive:true});
    document.addEventListener('pointerleave',function(){lux.classList.remove('on')});
  })();

  /* sfumatura dell'eroe allo scorrimento */
  (function(){
    var raf=0;
    window.addEventListener('scroll',function(){
      if(raf)return;raf=requestAnimationFrame(function(){raf=0;var h=document.getElementById('hero');if(!h)return;h.style.setProperty('--hp',Math.max(0,Math.min(1,window.scrollY/(innerHeight*.8))).toFixed(3))});
    },{passive:true});
  })();

  /* scena corrente: cambia luce e suono */
  var SCENE_LC={hero:'255,214,150',libri:'255,200,130',manga:'255,255,255',film:'190,215,255',serie:'255,120,210',cd:'140,230,255',vinili:'255,170,90',giochi:'150,190,255',anno:'255,214,150'};
  function setScene(id){
    if(document.documentElement.dataset.scene===id)return;
    document.documentElement.dataset.scene=id;
    document.documentElement.style.setProperty('--lc',SCENE_LC[id]||SCENE_LC.hero);
    SFX.setScene(id);
  }
  var sceneIO=null;
  function watchScenes(){
    if(!PUB)return;
    if(sceneIO)sceneIO.disconnect();
    if(!('IntersectionObserver' in window))return;
    sceneIO=new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting)setScene(e.target.dataset.sc||'hero')})
    },{threshold:.55});
    var h=document.getElementById('hero');if(h){h.dataset.sc='hero';sceneIO.observe(h)}
    stages.forEach(function(s){s.dataset.sc=s._cat?s._cat.id:(s.id||'').replace('st-','');sceneIO.observe(s)});
  }

  var COARSE=!!(window.matchMedia&&window.matchMedia('(pointer:coarse)').matches);
  /* parete di copertine dietro al titolo */
  function buildWall(){
    if(!PUB)return;
    var h=document.getElementById('hero');if(!h)return;
    var old=document.getElementById('wall');if(old)old.remove();
    if(!items.length)return;
    var pool=items.slice().sort(function(a,b){return (b.coverId?1:0)-(a.coverId?1:0)||((a.createdAt||0)-(b.createdAt||0))}).slice(0,COARSE?12:24);
    var w=el('div','wall');w.id='wall';w.setAttribute('aria-hidden','true');
    var layers=[el('div','wl l1'),el('div','wl l2'),el('div','wl l3')];layers.forEach(function(l){w.appendChild(l)});
    pool.forEach(function(it,i){
      var L=i%3,wc=el('div','wc'),pw=[64,92,128][L],ph=cat(it.cat).ratio==='1 / 1'?pw:Math.round(pw*1.5);
      wc.style.cssText='left:'+((i*37.3+L*11)%92)+'%;top:'+((i*23.7+L*29)%86)+'%;width:'+pw+'px;height:'+ph+'px;--r:'+(((i*53)%17)-8)+'deg;--d:'+(16+((i*7)%14))+'s;--dl:-'+((i*3)%15)+'s';
      var cn=coverNode(it);cn.style.width='100%';cn.style.height='100%';wc.appendChild(cn);layers[L].appendChild(wc);
    });
    h.insertBefore(w,h.firstChild);
  }

  /* apertura */
  var introDone=false;
  function introMaybe(){
    if(introDone||!ready)return;
    var au=$('auth');if(au&&!au.hidden)return;
    introDone=true;
    var seen=false;try{seen=sessionStorage.getItem('sc_intro')==='1'}catch(e){}
    if(seen){if(SFX.on){document.addEventListener('pointerdown',function f(){document.removeEventListener('pointerdown',f);SFX.startAmb()},{once:true})}return}
    var n=items.length,cats=CATS.filter(function(c){return items.some(function(i){return i.cat===c.id})}).length;
    var o=el('div','intro');o.id='intro';
    o.innerHTML='<div class="idr l"></div><div class="idr r"></div><div class="ibeam"></div>'+
      '<div class="itx"><div class="iey">Archivio personale</div><h2 class="itt"></h2><p class="isub"></p>'+
      '<div class="ibt"><button type="button" class="ib go">Entra</button></div></div>';
    var tt=o.querySelector('.itt');
    'La mia collezione'.split('').forEach(function(ch,i){var s=document.createElement('span');s.textContent=ch===' '?'\u00a0':ch;s.style.animationDelay=(.9+i*.045)+'s';tt.appendChild(s)});
    o.querySelector('.isub').textContent=n?(n+(n===1?' pezzo':' pezzi')+' in '+cats+(cats===1?' scaffale':' scaffali')):'Il tuo scaffale ti aspetta';
    document.body.appendChild(o);document.documentElement.classList.add('intro-on');
    function enterNow(snd){
      try{sessionStorage.setItem('sc_intro','1')}catch(e){}
      if(snd&&!SFX.on)SFX.set(true);else if(snd){SFX.startAmb()}
      if(snd){SFX.chime();SFX.startAmb()}
      buzz(18);o.classList.add('open');
      setTimeout(function(){o.remove();document.documentElement.classList.remove('intro-on');window.scrollTo(0,0)},1400);
      wasHeroPlay();
    }
    o.querySelector('.go').onclick=function(){enterNow(SFX.on)};
    setTimeout(function(){var b=o.querySelector('.go');if(b)b.focus()},1800);
  }
  function wasHeroPlay(){var h=document.getElementById('hero');if(h){h.classList.remove('hi');void h.offsetWidth;h.classList.add('hi')}}
  /* ===================== sala d'ascolto ===================== */
  var room={el:null,r:{},open:false,item:null,vol:50,prog:0,dur:0,t0:0,playing:false,b:0,devId:null,vt:0,beatT:0,tt:0,spkOk:true};
  function mmss2(ms){var s=Math.max(0,Math.round(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
  function buildRoom(){
    var R=el('div','room');R.id='room';R.hidden=true;R.setAttribute('role','dialog');R.setAttribute('aria-label',"Sala d'ascolto");
    R.innerHTML=
    '<div class="rwall"><div class="rlamp"></div><div class="rfr l1"></div><div class="rfr l2"></div><div class="rfr r1"></div><div class="rfr r2"></div></div>'+
    '<button type="button" class="rx" id="rX" aria-label="Esci dalla sala">\u2039 Esci dalla sala</button>'+
    (PUB?'':'<button type="button" class="rx rgig" id="rGig">\uD83C\uDFAB Concerto</button>')+
    '<div class="rsc"><div class="rcq">'+
      '<div class="rtop">'+
        '<div class="spk l"><i class="tw"></i><i class="wf"><b></b></i><i class="wf s"><b></b></i></div>'+
        '<div class="rtx"><div class="rey">Sala d\u2019ascolto</div><div class="rti" id="rTi"></div><div class="rar" id="rAr"></div></div>'+
        '<div class="spk r"><i class="tw"></i><i class="wf"><b></b></i><i class="wf s"><b></b></i></div>'+
      '</div>'+
      '<div class="cred">'+
        '<div class="deck dtt" id="rTT"><div class="plinth">'+
          '<div class="rplat" id="rPlat"><div class="rrec"><div class="rlab" id="rLab"></div><div class="rsh"></div></div></div>'+
          '<div class="piv"></div><div class="rarm" id="rArm"><i class="hd"></i></div>'+
          '<button type="button" class="dst" id="rDst" aria-label="Avvia o ferma"><span></span></button><i class="d33"></i>'+
        '</div></div>'+
        '<div class="deck cdp" id="rCD"><div class="cdbody">'+
          '<div class="cdwin"><div class="cdtray" id="rTray"><div class="cdisc" id="rCdisc"><div class="cdlab" id="rCLab"></div></div></div></div>'+
          '<div class="cdlcd"><i id="rCdT">--</i><span>TRACCIA</span></div><div class="cdbts"><i></i><i></i><i></i></div>'+
        '</div></div>'+
        '<div class="amp">'+
          '<div class="tubes"><i></i><i></i></div>'+
          '<div class="abody">'+
            '<div class="asrc"><button type="button" class="knob sm" id="rSrc" aria-label="Scegli la sorgente"><i></i></button><span>SORGENTE</span><em id="rDev">\u2014</em></div>'+
            '<div class="amid"><div class="vus"><div class="vu"><i class="nd" id="rVu1"></i><span>L</span></div><div class="vu"><i class="nd" id="rVu2"></i><span>R</span></div></div>'+
              '<div class="lcd"><div class="l1" id="rL1">In attesa\u2026</div><div class="l2" id="rL2"></div><div class="pb"><i id="rPb"></i></div></div></div>'+
            '<div class="avol"><button type="button" class="knob" id="rVol" role="slider" aria-label="Volume" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><i></i></button><span>VOLUME</span></div>'+
          '</div>'+
          '<div class="atr"><button type="button" id="rPrev" aria-label="Precedente">'+IC_PREV2()+'</button><button type="button" class="pp" id="rPP" aria-label="Play o pausa"></button><button type="button" id="rNext" aria-label="Successivo">'+IC_NEXT2()+'</button></div>'+
        '</div>'+
      '</div>'+
    '</div></div>';
    document.body.appendChild(R);room.el=R;
    var gbt=R.querySelector('#rGig');if(gbt)gbt.onclick=function(){if(room.item)gigOpen(room.item)};
    ['rTi','rAr','rLab','rCLab','rTT','rCD','rDev','rVu1','rVu2','rL1','rL2','rPb','rPP','rVol','rSrc','rPrev','rNext','rDst','rX','rCdT'].forEach(function(k){room.r[k]=document.getElementById(k)});
    var r=room.r;r.rPP.innerHTML=IC_PLAY;
    r.rX.onclick=closeRoom;
    function pp(){if(sp.status==='PLAYING')spCmd('/me/player/pause','PUT');else spCmd('/me/player/play','PUT');if(SFX)SFX.thud();buzz(10)}
    r.rPP.onclick=pp;r.rDst.onclick=pp;
    r.rNext.onclick=function(){spCmd('/me/player/next','POST');if(SFX)SFX.tick()};
    r.rPrev.onclick=function(){spCmd('/me/player/previous','POST');if(SFX)SFX.tick()};
    r.rSrc.onclick=function(e){e.stopPropagation();spd.click()};
    r.rDev.onclick=r.rSrc.onclick;r.rDev.style.cursor='pointer';
    /* manopola del volume */
    var k=r.rVol,drag=false;
    function ang(e){var b=k.getBoundingClientRect(),a=Math.atan2(e.clientY-(b.top+b.height/2),e.clientX-(b.left+b.width/2))*180/Math.PI+90;if(a>180)a-=360;return Math.max(-135,Math.min(135,a))}
    function setVol(v,send){
      room.vol=Math.round(Math.max(0,Math.min(100,v)));k.style.setProperty('--a',(-135+room.vol*2.7)+'deg');k.setAttribute('aria-valuenow',String(room.vol));
      if(send){clearTimeout(room.vt);room.vt=setTimeout(function(){
        spApi('/me/player/volume?volume_percent='+room.vol+(room.devId?'&device_id='+encodeURIComponent(room.devId):''),{method:'PUT'}).then(function(rs){
          if(rs&&rs.status===403)roomSay('Volume non regolabile','su questo dispositivo, usa i tasti del telefono')}).catch(function(){})},260)}
    }
    room.setVol=setVol;
    k.addEventListener('pointerdown',function(e){drag=true;try{k.setPointerCapture(e.pointerId)}catch(x){}setVol((ang(e)+135)/2.7,true);e.preventDefault()});
    k.addEventListener('pointermove',function(e){if(drag){setVol((ang(e)+135)/2.7,true);if(Math.random()<.2&&SFX)SFX.tick()}});
    k.addEventListener('pointerup',function(){drag=false});k.addEventListener('pointercancel',function(){drag=false});
    k.addEventListener('keydown',function(e){if(e.key==='ArrowUp'||e.key==='ArrowRight'){setVol(room.vol+5,true);e.preventDefault()}else if(e.key==='ArrowDown'||e.key==='ArrowLeft'){setVol(room.vol-5,true);e.preventDefault()}});
    setVol(room.vol,false);
  }
  function IC_PREV2(){return '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h2v14H7zM20 5v14L10 12z"/></svg>'}
  function IC_NEXT2(){return '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M15 5h2v14h-2zM4 5v14l10-7z"/></svg>'}
  function roomSay(t,a){if(!room.el)return;if(t!=null)room.r.rL1.textContent=t;if(a!=null)room.r.rL2.textContent=a}
  function roomFill(it){
    var r=room.r,isV=it.cat==='vinili';
    room.el.classList.toggle('rvin',isV);room.el.classList.toggle('rcd',!isV);
    r.rTi.textContent=it.title;r.rAr.textContent=[it.credit,it.year].filter(Boolean).join(' \u00b7 ');
    [r.rLab,r.rCLab].forEach(function(n){n.textContent='';var cn=coverNode(it);cn.style.cssText+=';width:100%;height:100%;border-radius:0';n.appendChild(cn)});
    setAmb(room.el,it);
    roomSay('Spotify','Pronto');
  }
  function roomTick(){
    if(!room.open)return;
    var pl=room.playing,v=room.vol/100,tg=pl?(.2+Math.random()*.8)*(.3+v*.7):0;
    room.b+=(tg-room.b)*.55;var r=room.el.style;
    r.setProperty('--b',room.b.toFixed(3));r.setProperty('--b2',(room.b*(.65+Math.random()*.35)).toFixed(3));
    if(room.dur){var p=Math.min(room.dur,room.prog+(pl?Date.now()-room.t0:0));room.r.rPb.style.width=(p/room.dur*100)+'%';
      var tr=mmss2(p)+' / '+mmss2(room.dur);if(room.r.rL2.dataset.tr!=='0')room.r.rL2.textContent=room.nm+' \u00b7 '+tr}
  }
  function roomUpdate(p,t){
    if(!room.open)return;
    room.playing=!!p.is_playing;room.prog=p.progress_ms||0;room.t0=Date.now();room.dur=t.duration_ms||0;
    room.nm=(t.artists||[]).map(function(a){return a.name}).join(', ');
    room.el.classList.toggle('playing',room.playing);room.r.rPP.innerHTML=room.playing?IC_PAUSE:IC_PLAY;
    room.r.rL1.textContent=(t.track_number?String(t.track_number).padStart(2,'0')+'  ':'')+(t.name||'In riproduzione');
    room.r.rCdT.textContent=t.track_number?String(t.track_number).padStart(2,'0'):'--';
    var d=p.device;if(d){room.devId=d.id;room.r.rDev.textContent=d.id===sp.sdkId?'Questo browser':d.name;
      if(d.volume_percent!=null&&!room.vt){room.setVol(d.volume_percent,false)}}
    roomTick();
  }
  function openRoom(it){
    it=it||room.item;if(!it||!(it.cat==='cd'||it.cat==='vinili'))return;
    if(!room.el)buildRoom();
    room.item=it;roomFill(it);room.playing=sp.status==='PLAYING';room.el.classList.toggle('playing',room.playing);
    room.open=true;room.el.hidden=false;room.el.classList.remove('in');
    document.documentElement.classList.add('inroom');
    void room.el.offsetWidth;requestAnimationFrame(function(){room.el.classList.add('in')});
    clearInterval(room.beatT);room.beatT=setInterval(roomTick,110);
    if(SFX){SFX.whoosh(false);setTimeout(SFX.thud,650)}buzz(20);
    try{room.r.rX.focus()}catch(e){}
    spWatch();setTimeout(spPoll,800);
  }
  function closeRoom(){
    if(!room.open)return;room.open=false;clearInterval(room.beatT);
    room.el.classList.remove('in');document.documentElement.classList.remove('inroom');
    clearTimeout(room.tt);room.tt=setTimeout(function(){if(!room.open)room.el.hidden=true},500);
    if(SFX)SFX.whoosh(true);
  }
  window.__scaffale={openRx:openRx,openRoom:openRoom,roomUpdate:roomUpdate,items:function(){return items}};
  /* ---------- stanze 3D: biblioteca, scrivania, cinema, salotto ---------- */
  var RX={el:null,w:null,open:false,item:null,px:0,py:0,tx:0,ty:0,raf:0,tt:0,desc:{},dust:[],cv:null,ctx:null,st:null};
  var RXN={libri:'Biblioteca',manga:'Scrivania',film:'Cinema',serie:'Salotto'};
  function rxEsc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function rxBg(it){return it.coverId?'background-image:url(&quot;'+rxEsc(coverUrl(it.coverId)).replace(/&quot;/g,'%22')+'&quot;)':'background:'+colors(it).bg}
  function rxHash(s){var h=0;s=String(s);for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h)}
  function rxList(cat){return items.filter(function(i){return i.cat===cat}).sort(function(a,b){return String(a.title).localeCompare(String(b.title),'it',{numeric:true})})}
  function rxBtn(it){hRoom2.hidden=!RXN[it.cat];if(RXN[it.cat])hRoom2.textContent=RXN[it.cat]}
  function rxNoise(ms){
    try{if(!SFX||!SFX.ready||!SFX.ready())return;var c=SFX.ctx,n=Math.floor(c.sampleRate*ms/1000),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);
      for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
      var s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();f.type='lowpass';f.frequency.value=3800;g.gain.value=.07;s.buffer=b;s.connect(f);f.connect(g);g.connect(SFX.mg||c.destination);s.start()}catch(e){}
  }
  function rxPlot(it,done){
    if(RX.desc[it.id]!==undefined){done(RX.desc[it.id]);return}
    var p;
    if(it.cat==='libri')p=fetch('https://www.googleapis.com/books/v1/volumes?maxResults=1&langRestrict=it&q='+encodeURIComponent('intitle:'+it.title+(it.credit?'+inauthor:'+it.credit:''))).then(function(r){return r.json()}).then(function(d){var v=d.items&&d.items[0]&&d.items[0].volumeInfo;return v&&v.description||''});
    else if(it.cat==='film'||it.cat==='serie')p=Promise.resolve().then(function(){var kind=it.cat==='film'?'movie':'tv',q={query:it.title,language:'it-IT'};if(it.year)q[kind==='movie'?'year':'first_air_date_year']=it.year;return tmReq('/search/'+kind,q).then(function(d){return d.results&&d.results[0]&&d.results[0].overview||''})});
    else p=fetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:'query($s:String){Media(search:$s,type:MANGA){description(asHtml:false)}}',variables:{s:it.title}})}).then(function(r){return r.json()}).then(function(d){return d.data&&d.data.Media&&d.data.Media.description||''});
    p.then(function(t){t=String(t||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();if(t.length>360)t=t.slice(0,357).replace(/\s\S*$/,'')+'…';RX.desc[it.id]=t;done(t)}).catch(function(){RX.desc[it.id]='';done('')});
  }
  function rxBuild(it){
    var L=rxList(it.cat),h='';
    var cap='<div class="xcap"><div class="xey">'+RXN[it.cat]+'</div><h3 class="xti">'+rxEsc(it.title)+'</h3><div class="xin">'+rxEsc(infoLine(it))+'</div>'+(it.cat==='libri'?'':'<p class="xpl" id="xPlot"></p>')+'</div>';
    var max=COARSE?5:8,th='';
    if(it.cat!=='libri'){
      var ix=Math.max(0,L.findIndex(function(i){return i.id===it.id})),st=Math.max(0,Math.min(ix-Math.floor(max/2),L.length-max));
      th='<div class="xth">'+L.slice(st,st+max).map(function(i){return '<button type="button" class="xtb'+(i.id===it.id?' on':'')+'" data-id="'+i.id+'" aria-label="'+rxEsc(i.title)+'"><i style="'+rxBg(i)+'"></i><span>'+rxEsc(i.title)+'</span></button>'}).join('')+'</div>';
    }
    if(it.cat==='libri'){
      var rows=[[],[],[]];L.slice(0,45).forEach(function(i,k){rows[k%3].push(i)});
      h='<div class="xcol"><div class="lcase">'+rows.map(function(r){return '<div class="lrow">'+r.map(function(i){var q=rxHash(i.id);return '<button type="button" class="lsp'+(i.id===it.id?' on':'')+'" data-id="'+i.id+'" aria-label="'+rxEsc(i.title)+'" style="height:'+(40+q%28)+'px;width:'+(11+(q>>3)%12)+'px;background:'+colors(i).bg+'"><i>'+rxEsc(i.title)+'</i></button>'}).join('')+'</div>'}).join('')+'</div>'+
        '<div class="lstage"><div class="lbook" id="lBook" tabindex="0" role="button" aria-label="Apri o chiudi il libro"><div class="lpgs"><div class="lpg"><div class="ltx"><b>Trama</b><p id="xPlot"></p><div class="lst">'+rxEsc(stars(it.rating))+'</div></div></div></div>'+
        '<div class="lcv"><div class="lf" style="'+rxBg(it)+'">'+(it.coverId?'':'<span class="xnc">'+rxEsc(it.title)+'</span>')+'</div><div class="lb"><div class="lin"><h4>'+rxEsc(it.title)+'</h4><span>'+rxEsc(it.credit||'')+(it.year?' · '+it.year:'')+'</span><em>'+rxEsc((PROG[it.cat][it.prog==='doing'?1:(it.prog==='done'?2:0)])+(it.status==='wish'?' · Lista desideri':''))+'</em></div></div></div></div></div>'+
        cap+'</div>';
    }else if(it.cat==='manga'){
      var q=rxHash(it.id),pos=[[(q%60)+10,20],[80-(q%50),30],[30,(q>>2)%50+20],[60,80-(q>>3)%40],[45,55]];
      function pn(k,cls,extra){return '<div class="mp '+cls+'" style="--d:'+(k*.32)+'s"><i style="'+rxBg(it)+';background-size:'+(k?230+k*20:'cover')+(k?'%':'')+';background-position:'+(k?pos[k][0]+'% '+pos[k][1]+'%':'center top')+'"></i>'+(extra||'')+'</div>'}
      h='<div class="xcol"><div class="mspread" id="mSp"><div class="mpl">'+pn(0,'p1','<s class="mspd"></s>')+pn(2,'p2')+pn(1,'p3','<b class="mfx">ドン!</b>')+pn(4,'p4')+pn(3,'p5','<b class="mfx b">ゴゴゴ</b>')+'</div><div class="mpr"><div class="mcv" style="'+rxBg(it)+'">'+(it.coverId?'':'<span class="xnc">'+rxEsc(it.title)+'</span>')+'</div><div class="mob"><span>'+rxEsc(it.title)+'</span></div></div></div>'+cap+th+'</div>';
    }else if(it.cat==='film'){
      h='<div class="xcol"><div class="cscr"><div class="cbl" style="'+rxBg(it)+'"></div><div class="cps" style="'+rxBg(it)+'">'+(it.coverId?'':'<span class="xnc">'+rxEsc(it.title)+'</span>')+'</div><div class="cgl"></div></div><div class="cbt"><button type="button" class="cb go" id="trPlay">Guarda il trailer</button>'+(PUB?'':'<button type="button" class="cb" id="tkOpen">Biglietto</button>')+'</div>'+cap+th+'</div>'+
        '<div class="ccur l"></div><div class="ccur r"></div>';
    }else{
      var ix2=Math.max(0,L.findIndex(function(i){return i.id===it.id}));
      h='<div class="xcol"><div class="tvw"><div class="tv"><div class="tvs"><div class="tvi" style="'+rxBg(it)+'">'+(it.coverId?'':'<span class="xnc">'+rxEsc(it.title)+'</span>')+'</div><canvas class="tvn" id="tvN" width="80" height="60"></canvas><div class="tvo">CH '+String(ix2+1).padStart(2,'0')+'</div><div class="tvg"></div></div>'+
        '<div class="tvk"><button type="button" class="tvb" id="tvP" aria-label="Canale precedente">CH−</button><button type="button" class="tvb" id="tvM" aria-label="Canale successivo">CH+</button><i class="tvl"></i></div></div></div>'+cap+th+'</div>';
    }
    return h;
  }
  function rxMake(){
    var R=el('div','xr');R.id='xr';R.hidden=true;R.setAttribute('role','dialog');R.setAttribute('aria-modal','true');
    R.innerHTML='<div class="xbg"></div><canvas class="xdust" id="xDust"></canvas><div class="xwd" id="xWd"></div><button type="button" class="rx" id="xX" aria-label="Esci dalla stanza">\u2039 Esci</button>';
    document.body.appendChild(R);RX.el=R;RX.w=R.querySelector('#xWd');RX.cv=R.querySelector('#xDust');RX.ctx=RX.cv.getContext('2d');
    R.querySelector('#xX').onclick=closeRx;
    R.addEventListener('pointermove',function(e){RX.tx=(e.clientX/innerWidth-.5)*2;RX.ty=(e.clientY/innerHeight-.5)*2});
    R.addEventListener('click',function(e){
      var t=e.target.closest&&e.target.closest('[data-id]');
      if(t){var n=items.filter(function(i){return i.id===t.getAttribute('data-id')})[0];if(n&&n.id!==RX.item.id)rxSwitch(n,'tick');return}
      var tp=e.target.closest&&e.target.closest('#trPlay');if(tp){trailerPlay(RX.item,tp);return}
      if(e.target.closest&&e.target.closest('#tkOpen')){trailerStop();var pb=document.getElementById('trPlay');if(pb){pb.disabled=false;pb.textContent='Guarda il trailer'}ticketOpen(RX.item);return}
      var bk=e.target.closest&&e.target.closest('#lBook');if(bk){bk.classList.toggle('open');if(SFX){SFX.page();buzz(8)}return}
      var ms=e.target.closest&&e.target.closest('#mSp');if(ms){ms.classList.remove('go');void ms.offsetWidth;ms.classList.add('go');if(SFX){SFX.page();buzz(8)}return}
      if(e.target.closest&&e.target.closest('#tvM'))rxChan(1);else if(e.target.closest&&e.target.closest('#tvP'))rxChan(-1);
    });
    R.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target.id==='lBook'){e.preventDefault();e.target.classList.toggle('open')}});
    try{window.addEventListener('deviceorientation',function(e){if(RX.open&&COARSE&&e.gamma!=null){RX.tx=Math.max(-1,Math.min(1,e.gamma/25));RX.ty=Math.max(-1,Math.min(1,(e.beta-50)/25))}})}catch(e){}
  }
  function rxChan(d){
    var L=rxList('serie');if(L.length<2)return;
    var ix=L.findIndex(function(i){return i.id===RX.item.id});rxSwitch(L[(ix+d+L.length)%L.length],'static');
  }
  function rxStatic(){
    var c=document.getElementById('tvN');if(!c)return;c.classList.add('on');var g=c.getContext('2d'),t0=performance.now();
    (function f(){var n=performance.now()-t0;if(n>520){c.classList.remove('on');return}var im=g.createImageData(80,60),d=im.data;for(var i=0;i<d.length;i+=4){var v=Math.random()*255;d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}g.putImageData(im,0,0);requestAnimationFrame(f)})();
  }
  function rxSwitch(it,how){
    RX.item=it;activeId[it.cat]=it.id;
    var w=RX.w;
    if(how==='static'&&document.getElementById('tvN')){
      rxFill(it,true);rxStatic();rxNoise(520);buzz(12);return;
    }
    w.classList.add('swap');
    setTimeout(function(){rxFill(it,false);w.classList.remove('swap')},170);
    if(SFX){if(it.cat==='libri')SFX.page();else SFX.tick()}buzz(8);
  }
  function rxFill(it,keepTv){
    trailerStop();
    RX.el.className='xr in x-'+it.cat+(RX.el.classList.contains('rxon')?' rxon':'');
    RX.w.innerHTML=rxBuild(it);setAmb(RX.el,it);
    rxPlot(it,function(t){if(RX.item&&RX.item.id!==it.id)return;var p=document.getElementById('xPlot');if(p)p.textContent=t||(it.cat==='libri'?'Nessuna trama trovata online per questo libro.':'')});
    var mp=document.getElementById('mSp');if(mp)requestAnimationFrame(function(){mp.classList.add('go')});
    var bk=document.getElementById('lBook');if(bk&&!reduce)setTimeout(function(){if(RX.open&&RX.item.id===it.id)bk.classList.add('open')},900);
    if(RX.dustOn!==it.cat)rxDustInit(it.cat);
  }
  function rxDustInit(cat){
    RX.dustOn=cat;RX.dust=[];var n=(cat==='libri'||cat==='film')?(COARSE?22:46):0;
    for(var i=0;i<n;i++)RX.dust.push({x:Math.random(),y:Math.random(),r:.6+Math.random()*1.6,a:.15+Math.random()*.45,vx:(Math.random()-.5)*.012,vy:-.004-Math.random()*.01,p:Math.random()*6});
  }
  function rxLoop(t){
    if(!RX.open)return;
    RX.px+=(RX.tx-RX.px)*.07;RX.py+=(RX.ty-RX.py)*.07;
    RX.el.style.setProperty('--px',RX.px.toFixed(3));RX.el.style.setProperty('--py',RX.py.toFixed(3));
    var c=RX.cv,W=innerWidth,H=innerHeight;if(c.width!==W||c.height!==H){c.width=W;c.height=H}
    var g=RX.ctx;g.clearRect(0,0,W,H);
    if(RX.dust.length&&!reduce){
      var cat=RX.item.cat;
      RX.dust.forEach(function(d){
        d.x+=d.vx+Math.sin(t/2200+d.p)*.0006;d.y+=d.vy;if(d.y<0)d.y=1;if(d.x<0)d.x=1;if(d.x>1)d.x=0;
        var X,Y;
        if(cat==='film'){Y=H*(.15+d.y*.8);var k=(Y/H-.1)/.9;X=W*(.5+(d.x-.5)*(.1+.85*(1-k)))}
        else{X=W*(.45+d.x*.55);Y=H*d.y*.8}
        var tw=.6+.4*Math.sin(t/700+d.p*3);g.globalAlpha=d.a*tw;g.fillStyle=cat==='film'?'#fff3d0':'#ffe2a8';g.beginPath();g.arc(X,Y,d.r,0,6.283);g.fill();
      });
    }
    RX.raf=requestAnimationFrame(rxLoop);
  }
  function rxQuote(it){
    var old=RX.el.querySelector('.xq');if(old)old.remove();
    if(it.cat!=='libri'||!it.quotes||!it.quotes.length)return;
    var cap=RX.el.querySelector('.xcap');if(!cap)return;
    var q=el('blockquote','xq','\u201c'+it.quotes[Math.floor(Math.random()*it.quotes.length)]+'\u201d');cap.appendChild(q);
  }
  function openRx(it){
    it=it||RX.item;if(!it||!RXN[it.cat])return;
    if(!RX.el)rxMake();
    RX.item=it;activeId[it.cat]=it.id;RX.dustOn=null;
    RX.el.hidden=false;RX.el.classList.remove('in');RX.el.classList.toggle('rxon',fxOn);
    document.documentElement.classList.add('inroom');
    RX.open=true;rxFill(it);rxQuote(it);RX.el.classList.remove('in');void RX.el.offsetWidth;requestAnimationFrame(function(){RX.el.classList.add('in')});
    if(it.cat==='serie')setTimeout(function(){rxStatic();rxNoise(520)},350);
    cancelAnimationFrame(RX.raf);RX.raf=requestAnimationFrame(rxLoop);
    if(SFX){SFX.whoosh(false);setTimeout(SFX.thud,650)}buzz(20);
    try{RX.el.querySelector('#xX').focus()}catch(e){}
  }
  function closeRx(){
    if(!RX.open)return;trailerStop();RX.open=false;cancelAnimationFrame(RX.raf);
    RX.el.classList.remove('in');document.documentElement.classList.remove('inroom');
    clearTimeout(RX.tt);RX.tt=setTimeout(function(){if(!RX.open){RX.el.hidden=true;RX.w.innerHTML=''}},500);
    if(SFX)SFX.whoosh(true);
  }
  var hRoom2=el('button','pill','Stanza');hRoom2.type='button';hRoom2.id='hRoom2';hRoom2.hidden=true;
  hRoom2.onclick=function(){if(holdItem)openRx(holdItem)};
  $('hInfo').parentNode.insertBefore(hRoom2,$('hInfo'));
  var hRoom=el('button','pill','Sala d\u2019ascolto');hRoom.type='button';hRoom.id='hRoom';hRoom.hidden=true;
  hRoom.onclick=function(){if(holdItem)openRoom(holdItem)};
  $('hInfo').parentNode.insertBefore(hRoom,$('hInfo'));
  $('spC').addEventListener('click',function(){if(room.item)openRoom(room.item)});
  var DOM={};
  function domColor(it){
    if(!it.coverId)return Promise.resolve(null);
    if(DOM[it.coverId]!==undefined)return Promise.resolve(DOM[it.coverId]);
    return new Promise(function(res){
      var im=new Image();im.crossOrigin='anonymous';
      im.onload=function(){
        try{
          var c=document.createElement('canvas');c.width=c.height=24;var g=c.getContext('2d');g.drawImage(im,0,0,24,24);
          var d=g.getImageData(0,0,24,24).data,r=0,gg=0,b=0,w=0;
          for(var i=0;i<d.length;i+=4){
            var R=d[i],G=d[i+1],B=d[i+2],mx=Math.max(R,G,B),mn=Math.min(R,G,B),sat=mx?(mx-mn)/mx:0,lum=(R+G+B)/3,wt=.15+sat*sat*3+(lum>30&&lum<225?.3:0);
            r+=R*wt;gg+=G*wt;b+=B*wt;w+=wt;
          }
          var cc='rgb('+Math.round(r/w)+','+Math.round(gg/w)+','+Math.round(b/w)+')';DOM[it.coverId]=cc;res(cc);
        }catch(e){DOM[it.coverId]=null;res(null)}
      };
      im.onerror=function(){DOM[it.coverId]=null;res(null)};
      im.src=coverUrl(it.coverId);
    });
  }
  function setAmb(node,it){
    node._ambFor=it.id;
    node.style.setProperty('--amb',(it.coverId&&DOM[it.coverId])||colors(it).bg);
    if(it.coverId&&DOM[it.coverId]===undefined)domColor(it).then(function(c){if(c&&node._ambFor===it.id)node.style.setProperty('--amb',c)});
  }
  function confetti(){
    if(!fxOn||reduce)return;
    var c=document.createElement('canvas');c.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:80;pointer-events:none';
    c.width=innerWidth;c.height=innerHeight;document.body.appendChild(c);
    var g=c.getContext('2d'),P=[],cols=['#F4C95D','#E86A92','#6FD3C9','#8FB1FF','#F4F2EE','#FF9F68'];
    for(var i=0;i<90;i++)P.push({x:c.width/2,y:c.height*.62,vx:(Math.random()-.5)*16,vy:-8-Math.random()*12,r:3+Math.random()*4,a:Math.random()*6,va:(Math.random()-.5)*.4,c:cols[i%cols.length]});
    var t0=performance.now();
    (function f(now){
      var t=(now-t0)/1000;g.clearRect(0,0,c.width,c.height);
      P.forEach(function(p){p.vy+=.45;p.vx*=.992;p.x+=p.vx;p.y+=p.vy;p.a+=p.va;g.save();g.translate(p.x,p.y);g.rotate(p.a);g.globalAlpha=Math.max(0,1-t/2.2);g.fillStyle=p.c;g.fillRect(-p.r,-p.r/2,p.r*2,p.r);g.restore()});
      if(t<2.3)requestAnimationFrame(f);else c.remove();
    })(t0);
  }
  var sp={timer:0,status:'NONE',none:0,sdk:null,sdkId:null};
  function spShow(t,a){$('spm').hidden=false;if(t!=null)$('spT').textContent=t;if(a!=null)$('spA').textContent=a;if(room.open)roomSay(t,a)}
  function b64u(buf){return btoa(String.fromCharCode.apply(null,new Uint8Array(buf))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
  async function spLogin(){
    var v=b64u(crypto.getRandomValues(new Uint8Array(48))),ch=b64u(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)));
    localStorage.setItem('sp_v',v);
    location.href='https://accounts.spotify.com/authorize?'+new URLSearchParams({client_id:SPID,response_type:'code',redirect_uri:SPRED,scope:SPSC,code_challenge_method:'S256',code_challenge:ch});
  }
  async function spToken(){
    var t;try{t=JSON.parse(localStorage.getItem('sp_tok')||'null')}catch(e){t=null}
    if(!t)return null;
    if(Date.now()<t.e-60000)return t.a;
    try{
      var r=await fetch('https://accounts.spotify.com/api/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:SPID,grant_type:'refresh_token',refresh_token:t.r})});
      var j=await r.json();
      if(!j.access_token){localStorage.removeItem('sp_tok');return null}
      t={a:j.access_token,r:j.refresh_token||t.r,e:Date.now()+j.expires_in*1000};localStorage.setItem('sp_tok',JSON.stringify(t));return t.a;
    }catch(e){return null}
  }
  async function spApi(path,opt){
    var tk=await spToken();if(!tk)throw new Error('login');
    opt=opt||{};opt.headers=Object.assign({Authorization:'Bearer '+tk},opt.headers||{});
    return fetch('https://api.spotify.com/v1'+path,opt);
  }
  async function spFind(it){
    var m=it.spotifyUrl&&it.spotifyUrl.match(/album\/([A-Za-z0-9]+)/);
    if(m)return {uri:'spotify:album:'+m[1],id:m[1]};
    var q=it.credit?'album:'+it.title+' artist:'+it.credit:it.title;
    var r=await spApi('/search?type=album&limit=8&q='+encodeURIComponent(q));
    if(!r.ok)return null;
    var j=await r.json(),items=(j.albums&&j.albums.items)||[],nt=nrm(it.title),na=nrm(it.credit);
    var ok=items.filter(function(x){return nrm(x.name)===nt&&(!na||x.artists.some(function(a){return nrm(a.name)===na}))})[0]
      ||items.filter(function(x){return nrm(x.name).indexOf(nt)===0&&(!na||x.artists.some(function(a){return nrm(a.name)===na}))})[0];
    return ok?{uri:ok.uri,id:ok.id}:null;
  }
  async function spPoll(){
    try{
      var r=await spApi('/me/player');
      if(r.status===204){sp.status='NONE';sp.none++;if(sp.none>3){clearInterval(sp.timer);sp.timer=0}return}
      if(!r.ok)return;
      var p=await r.json();sp.none=0;
      sp.status=p.is_playing?'PLAYING':'PAUSED';
      var t=p.item||{};
      spShow(t.name||'In riproduzione',(t.artists||[]).map(function(a){return a.name}).join(', ')||'Spotify');
      $('spPP').innerHTML=p.is_playing?IC_PAUSE:IC_PLAY;$('spm').classList.toggle('isplay',!!p.is_playing);if(SFX)SFX.duck(!!p.is_playing);
      var imx=t.album&&t.album.images&&(t.album.images[1]||t.album.images[0]),scv=$('spC');
      if(imx&&imx.url){if(scv.getAttribute('src')!==imx.url)scv.src=imx.url;scv.hidden=false}else scv.hidden=true;
      roomUpdate(p,t);$('spBar').style.width=t.duration_ms?Math.min(100,(p.progress_ms||0)/t.duration_ms*100)+'%':'0%';
    }catch(e){}
  }
  function spWatch(){if(sp.timer)return;sp.none=0;spPoll();sp.timer=setInterval(spPoll,4000)}
  async function spCmd(path,method){try{await spApi(path,{method:method})}catch(e){}setTimeout(spPoll,700)}
  $('spPP').onclick=function(){if(sp.status==='PLAYING')spCmd('/me/player/pause','PUT');else spCmd('/me/player/play','PUT')};
  $('spNext').onclick=function(){spCmd('/me/player/next','POST')};
  $('spPrev').onclick=function(){spCmd('/me/player/previous','POST')};
  $('spX').onclick=function(){$('spm').hidden=true;$('spm').classList.remove('isplay');spMenu.style.display='none';clearInterval(sp.timer);sp.timer=0};
  var SPMOB=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
  function spPref(){try{return JSON.parse(localStorage.getItem('sp_dev')||'null')}catch(e){return null}}
  function pickDev(devs){
    var p=spPref();
    if(p){var m=devs.filter(function(d){return d.id===p.id})[0]||devs.filter(function(d){return d.name===p.name})[0];if(m)return m}
    return devs.filter(function(d){return d.is_active})[0]||devs[0];
  }
  var spd=el('button','');spd.innerHTML=IC_DEV;spd.type='button';spd.id='spDev';spd.setAttribute('aria-label','Scegli dove ascoltare');$('spm').insertBefore(spd,$('spX'));
  var spMenu=el('div');spMenu.id='spMenu';
  spMenu.style.cssText='position:fixed;z-index:41;left:10px;right:10px;margin:0 auto;max-width:520px;bottom:calc(env(safe-area-inset-bottom) + 150px);padding:10px;border-radius:16px;background:rgba(33,27,20,.97);border:1px solid var(--line);color:#F4F2EE;display:none;flex-direction:column;gap:6px;font-size:14px';
  document.body.appendChild(spMenu);
  var DEVN={Computer:'Computer',Smartphone:'Telefono',Speaker:'Altoparlante',TV:'TV',CastAudio:'Cast',CastVideo:'Cast',AVR:'Ricevitore',STB:'Decoder',AudioDongle:'Dongle',GameConsole:'Console',Automobile:'Auto'};
  async function spMenuFill(){
    var devs=[];
    try{var r=await spApi('/me/player/devices');devs=r.ok?((await r.json()).devices||[]):[]}catch(e){}
    if(spMenu.style.display==='none')return;
    spMenu.textContent='';
    var h=el('div','','Dove vuoi ascoltare?');h.style.fontWeight='600';spMenu.appendChild(h);
    if(!devs.length)spMenu.appendChild(el('div','','Nessun dispositivo trovato. Apri l\u2019app Spotify sul telefono, sul computer o sull\u2019altoparlante e riprova.'));
    var cur=pickDev(devs);
    devs.forEach(function(d){
      var nm=d.id===sp.sdkId?'Scaffale (questo browser)':d.name;
      var sub=[DEVN[d.type]||d.type,d.is_active?'in uso':''].filter(Boolean).join(' · ');
      var b=el('button','',(cur&&cur.id===d.id?'\u2713 ':'')+nm+(sub?'  ('+sub+')':''));b.type='button';
      b.style.cssText='width:100%;height:auto;min-height:44px;border-radius:12px;text-align:left;justify-content:flex-start;padding:8px 12px;font-size:14px;font-family:inherit;color:#F4F2EE;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2);cursor:pointer';
      b.onclick=async function(){
        localStorage.setItem('sp_dev',JSON.stringify({id:d.id,name:d.name}));
        spMenu.style.display='none';spShow('Spotify','Passo su '+nm+'…');
        try{
          var r2=await spApi('/me/player',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({device_ids:[d.id],play:sp.status==='PLAYING'})});
          if(r2.status===403){spShow('Spotify','Serve un account Spotify Premium');return}
          if(r2.status===404){spShow('Spotify','Questo dispositivo non risponde: aprilo e riprova');return}
          if(!r2.ok&&r2.status!==204){spShow('Spotify','Spotify ha risposto con un errore ('+r2.status+')');return}
          spShow('Spotify','Ascolti su '+nm);spWatch();setTimeout(spPoll,1200);
        }catch(e){spShow('Spotify','Non riesco a cambiare dispositivo. Riprova.')}
      };
      spMenu.appendChild(b);
    });
  }
  spd.onclick=async function(e){
    e.stopPropagation();
    if(spMenu.style.display!=='none'){spMenu.style.display='none';return}
    if(!(await spToken())){spShow('Spotify','Collega prima Spotify: tocca Riproduci su un disco');return}
    spMenu.style.display='flex';spMenu.textContent='';spMenu.appendChild(el('div','','Cerco i dispositivi\u2026'));
    await spMenuFill();
    if(!sp.sdkId&&!SPMOB)spSdk().then(function(){spMenuFill()});
  };
  document.addEventListener('click',function(e){if(spMenu.style.display!=='none'&&!spMenu.contains(e.target))spMenu.style.display='none'});
  function spSdk(){
    if(sp.sdkId)return Promise.resolve(sp.sdkId);
    if(/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent))return Promise.resolve(null);
    return new Promise(function(res){
      var to=setTimeout(function(){res(null)},6000);
      function init(){
        try{
          var pl=new Spotify.Player({name:'Scaffale',getOAuthToken:function(cb){spToken().then(function(t){cb(t)})},volume:.8});
          pl.addListener('ready',function(e){sp.sdkId=e.device_id;clearTimeout(to);res(e.device_id)});
          pl.addListener('initialization_error',function(){clearTimeout(to);res(null)});
          pl.addListener('authentication_error',function(){clearTimeout(to);res(null)});
          pl.addListener('account_error',function(){clearTimeout(to);res(null)});
          pl.connect();sp.sdk=pl;
        }catch(e){clearTimeout(to);res(null)}
      }
      if(window.Spotify)init();else{window.onSpotifyWebPlaybackSDKReady=init;var sc=document.createElement('script');sc.src='https://sdk.scdn.co/spotify-player.js';document.head.appendChild(sc)}
    });
  }
  async function spPlay(it){
    if(!(await spToken())){spShow('Spotify','Ti porto su Spotify per collegare l\u2019account…');setTimeout(spLogin,600);return}
    spShow('Spotify','Cerco l\u2019album…');
    try{
      var al=await spFind(it);
      if(!al){spShow('Spotify','Non trovo questo album su Spotify');return}
      var dr=await spApi('/me/player/devices'),devs=dr.ok?((await dr.json()).devices||[]):[];
      var dev=pickDev(devs);
      var id=dev?dev.id:await spSdk();
      if(!id){spShow('Spotify','Apri l\u2019app Spotify sul telefono e riprova');return}
      var r=await spApi('/me/player/play?device_id='+encodeURIComponent(id),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({context_uri:al.uri})});
      if(r.status===403){spShow('Spotify','Serve un account Spotify Premium');return}
      if(r.status===404){spShow('Spotify','Nessun dispositivo attivo: apri l\u2019app Spotify');return}
      if(r.status===401){localStorage.removeItem('sp_tok');spShow('Spotify','Sessione scaduta: tocca di nuovo Riproduci');return}
      if(!r.ok&&r.status!==204){spShow('Spotify','Spotify ha risposto con un errore ('+r.status+')');return}
      spShow(it.title,it.credit||'');spWatch();setTimeout(spPoll,1500);
    }catch(e){spShow('Spotify','Non riesco a riprodurre. Riprova tra poco.')}
  }
  $('hPlay').onclick=function(){
    var it=holdItem;if(!it)return;
    if(!H.out){H.silent=true;$('hDisc').click()}
    room.item=it;spPlay(it);openRoom(it);
  };
  async function findSpotify(id,d){
    try{
      if(!(await spToken()))return;
      var al=await spFind(d);if(!al)return;
      var cur=items.filter(function(i){return i.id===id})[0];
      if(!cur||cur.spotifyUrl||cur.title!==d.title)return;
      var nd=Object.assign(dataOf(cur),{spotifyUrl:'https://open.spotify.com/album/'+al.id});
      if(db)await db.doc('pieces/'+id).set(nd);else{cur.spotifyUrl=nd.spotifyUrl;render()}
    }catch(e){}
  }
  function newId(){return 'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
  $('form').addEventListener('submit',function(e){
    e.preventDefault();
    var title=$('title').value.trim();if(!title){$('err').textContent='Scrivi un titolo.';return}
    var dup=formDup(),dk=dup?dup.id+'|'+$('cat').value+'|'+title:'';
    if(dup&&dupOk!==dk){dupHint();dupOk=dk;$('err').textContent=dupText(dup)+' Tocca ancora per aggiungerlo lo stesso.';$('save').textContent='Aggiungi lo stesso';return}
    var y=parseInt($('year').value,10);
    var data={cat:$('cat').value,title:title,credit:$('credit').value.trim(),status:$('status').value,createdAt:editing&&editing.createdAt?editing.createdAt:Date.now()};
    if(y)data.year=y;if(coverId)data.coverId=coverId;
    data.prog=$('prog').value;if(rate)data.rating=rate;
    if(editing)XKEYS.forEach(function(k){if(editing[k]!=null)data[k]=editing[k]});
    xRead(data);if(editing&&editing.plays)data.plays=editing.plays;
    if(data.cat==='film'&&data.prog==='done'&&!data.tkd&&!(editing&&editing.prog==='done'))data.tkd=today();
    if(editing&&editing.spotifyUrl&&editing.title===data.title&&(editing.credit||'')===data.credit&&editing.cat===data.cat)data.spotifyUrl=editing.spotifyUrl;
    var id=editing?editing.id:newId();
    var celebrate=(rate===5&&!(editing&&editing.rating===5))||(data.prog==='done'&&!(editing&&editing.prog==='done'));
    $('save').disabled=true;
    var pre=Promise.resolve();
    if(!coverId){
      $('err').textContent='Cerco la copertina…';
      pre=Promise.race([autoCover(data),new Promise(function(r){setTimeout(function(){r(null)},5000)})]).then(function(u){if(u)data.coverId=u;$('err').textContent=''});
    }
    var p=pre.then(function(){return db?db.doc('pieces/'+id).set(data):Promise.resolve()});
    p.then(function(){
      activeId[data.cat]=id;
      if(celebrate)confetti();
      if((data.cat==='cd'||data.cat==='vinili')&&!data.spotifyUrl)findSpotify(id,data);
      if(!db){var o=Object.assign({id:id},data);var k=items.findIndex(function(i){return i.id===id});if(k>=0)items[k]=o;else items.push(o);render()}
      var nuovo=!editing;closeForm();
      /* solo un titolo nuovo porta alla sua collezione: chi modifica resta dov'era */
      if(nuovo)setTimeout(function(){appGo(data.cat)},250);
    }).catch(function(){$('err').textContent='Salvataggio non riuscito. Riprova.'}).then(function(){$('save').disabled=false});
  });
  $('del').onclick=function(){
    if(!editing)return;
    if($('del').textContent!=='Conferma eliminazione'){$('del').textContent='Conferma eliminazione';return}
    var id=editing.id;
    var p=db?db.doc('pieces/'+id).delete():Promise.resolve();
    p.then(function(){
      if(!db){items=items.filter(function(i){return i.id!==id});render()}
      closeForm();
    }).catch(function(){$('err').textContent='Eliminazione non riuscita. Riprova.'});
  };

  var rate=0;
  (function(){
    var box=$('stars');
    for(var n=1;n<=5;n++)(function(n){
      var b=el('button','','★');b.type='button';b.setAttribute('aria-label',n+(n===1?' stella':' stelle'));b.setAttribute('aria-pressed','false');
      b.onclick=function(){setRate(rate===n?0:n)};box.appendChild(b);
    })(n);
  })();
  function setRate(n){rate=n;var bs=$('stars').children;for(var i=0;i<bs.length;i++){var on=i<n;bs[i].className=on?'on':'';bs[i].setAttribute('aria-pressed',String(i===n-1))}}
  function fillProg(keep){
    var l=PROG[$('cat').value]||PROG.libri,sel=$('prog'),cur=keep!==undefined?keep:sel.value;
    sel.textContent='';
    [['todo',l[0]],['doing',l[1]],['done',l[2]]].forEach(function(o){var op=el('option','',o[1]);op.value=o[0];sel.appendChild(op)});
    sel.value=cur||'todo';
    var c=$('cat').value,st=$('status');st.parentNode.hidden=(c==='film'||c==='serie')&&st.value!=='wish';
  }
  fillProg('todo');
  $('impLink').onclick=function(){
    var c=$('cat').value;closeForm();
    $('icat').value=c;$('itxt').value='';$('ierr').textContent='';$('ov2').hidden=false;$('itxt').focus();
  };
  $('icancel').onclick=function(){$('ov2').hidden=true};
  $('ov2').addEventListener('click',function(e){if(e.target===$('ov2'))tryClose($('ov2'))});
  var listOk='';
  $('iform').addEventListener('submit',function(e){
    e.preventDefault();
    var lines=$('itxt').value.split(/\r?\n/).map(function(l){return l.trim()}).filter(Boolean).slice(0,200);
    if(!lines.length){$('ierr').textContent='Incolla almeno un titolo.';return}
    var c=$('icat').value,stt=$('istat').value,now=Date.now();
    var docs=lines.map(function(l,k){
      var parts=l.indexOf(';')>=0?l.split(';'):l.split(/\s[-–—]\s/);
      var d={cat:c,title:(parts[0]||'').trim().slice(0,120),credit:(parts[1]||'').trim().slice(0,120),status:stt,prog:'todo',createdAt:now+k};
      var y=parseInt((parts[2]||'').trim(),10);if(y>=1000&&y<=2100)d.year=y;
      return {id:newId(),d:d};
    }).filter(function(x){return x.d.title});
    if(!docs.length){$('ierr').textContent='Non ho trovato titoli.';return}
    var seen={},dups=[],fresh=docs.filter(function(x){var k=normT(x.d.title)+'|'+normT(x.d.credit);if(seen[k]||findDup(x.d)){dups.push(x.d.title);return false}seen[k]=1;return true});
    if(dups.length){
      var sig=c+'|'+$('itxt').value;
      if(!fresh.length){$('ierr').textContent='Li hai gi\u00e0 tutti.';return}
      if(listOk!==sig){listOk=sig;$('ierr').textContent=(dups.length===1?'Un doppione: ':dups.length+' doppioni: ')+dups.slice(0,5).join(', ')+(dups.length>5?'\u2026':'')+'. Tocca ancora per aggiungere solo i nuovi.';return}
      docs=fresh;
    }
    $('isave').disabled=true;$('ierr').textContent='Aggiungo '+docs.length+' oggetti…';
    var chain=Promise.resolve();
    if(db){for(var i=0;i<docs.length;i+=10)(function(part){chain=chain.then(function(){return Promise.all(part.map(function(x){return db.doc('pieces/'+x.id).set(x.d)}))})})(docs.slice(i,i+10))}
    chain.then(function(){
      if(!db){docs.forEach(function(x){items.push(Object.assign({id:x.id},x.d))});render()}
      activeId[c]=docs[0].id;$('ov2').hidden=true;setTimeout(sweepCovers,800);
      setTimeout(function(){appGo(c)},250);
    }).catch(function(){$('ierr').textContent='Qualcosa non è andato: riprova.'}).then(function(){$('isave').disabled=false});
  });

  /* ---------- ricerca online dai campi ---------- */
  var lAbort=null,lKey='',lAuto=false,lTimer=0,coverAuto=false;
  var KIND={manga:'manga',film:'film',serie:'serie TV',libri:'libri',giochi:'videogiochi',cd:'album musicali pubblicati su CD',vinili:'album musicali pubblicati in vinile'};
  function updCov(){}
  function pickCover(list,t){
    var nt=nrm(t),wc=list.filter(function(r){return r.cover});
    return wc.filter(function(r){return nrm(r.title)===nt})[0]||wc.filter(function(r){return nt&&nrm(r.title).indexOf(nt)===0})[0]||(list.length===1?wc[0]:null)||null;
  }
  function loadsOk(u,ms){return new Promise(function(res){var im=new Image(),to=setTimeout(function(){res(false)},ms||5000);im.onload=function(){clearTimeout(to);res(true)};im.onerror=function(){clearTimeout(to);res(false)};im.src=u})}
  /* ---------- copertine: più fonti, titoli semplificati, punteggio ---------- */
  function variants(t,c){
    var out=[],add=function(x){x=String(x||'').replace(/\s+/g,' ').trim();if(x.length>1&&out.indexOf(x)<0)out.push(x)};
    add(t);
    var a=String(t).replace(/[\(\[][^\)\]]*[\)\]]/g,' ');add(a);
    var b=a.replace(/\b(vol(ume)?|tomo|n)\.?\s*\d+\b/ig,' ').replace(/#\s*\d+/g,' ').replace(/\b(stagione|season)\s*\d+\b/ig,' ').replace(/\b(edizione|edition|deluxe|remastered|collector'?s?)\b.*$/i,' ');
    if(c==='manga')b=b.replace(/\s\d{1,3}\s*$/,'');
    add(b);
    add(b.split(/\s*[:–—]\s*|\s-\s/)[0]);
    return out;
  }
  var STOP={il:1,lo:1,la:1,i:1,gli:1,le:1,l:1,un:1,una:1,di:1,del:1,della:1,e:1,the:1,a:1,an:1,of:1,and:1};
  function words(x){return nrm(x).split(' ').filter(function(w){return w&&!STOP[w]})}
  function dice(a,b){
    var x=words(a),y=words(b);if(!x.length||!y.length)return 0;
    var n=x.filter(function(w){return y.indexOf(w)>=0}).length;return 2*n/(x.length+y.length);
  }
  function scoreCover(r,d,vs){
    var t=0;
    vs.forEach(function(v,i){
      variants(r.title,d.cat).forEach(function(w,j){
        var p=nrm(v),q=nrm(w);if(!p||!q)return;
        var k=p===q?1:(q.indexOf(p+' ')===0||p.indexOf(q+' ')===0)?.82:dice(v,w)*.9;
        k-=(i+j)*.04;if(k>t)t=k;
      });
    });
    if(t<.3)return null;
    var s=t,cm=null;
    if(d.credit&&r.credit){var cw=words(d.credit),rw=words(r.credit);cm=cw.some(function(w){return w.length>2&&rw.indexOf(w)>=0});s+=cm?.2:-.2}
    if(d.year&&String(r.year)===String(d.year))s+=.05;
    return {url:r.cover,score:s,sure:!r.wiki&&t>=.9&&cm!==false,title:r.title,credit:r.credit||''};
  }
  async function pWK(lang,q){
    var d=await jget('https://'+lang+'.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=6&prop=pageimages&piprop=thumbnail&pithumbsize=600&pilicense=any&gsrsearch='+encodeURIComponent(q));
    var pg=(d.query&&d.query.pages)||{};
    return Object.keys(pg).map(function(k){return pg[k]}).sort(function(a,b){return (a.index||0)-(b.index||0)}).map(function(p){
      var u=p.thumbnail&&p.thumbnail.source;
      return {title:p.title,credit:'',year:null,wiki:true,cover:u&&!/\.svg/i.test(u)?u:null}});
  }
  async function pIB(q){
    var d=await itj('https://itunes.apple.com/search?media=ebook&entity=ebook&country=IT&limit=15&term='+encodeURIComponent(q));
    return d.results.map(function(r){return {title:r.trackName,credit:r.artistName||'',year:r.releaseDate?+r.releaseDate.slice(0,4):null,cover:art(r.artworkUrl100)}});
  }
  async function findCovers(d){
    var c=d.cat,vs=variants(d.title,c),t=vs[vs.length>2?2:vs.length-1]||d.title,short=vs[vs.length-1]||d.title,a=d.credit||'',q=(t+' '+a).trim();
    var found=[],seen={},answered=0;
    async function round(P){
      var res=await Promise.allSettled(P);
      res.forEach(function(x){
        if(x.status!=='fulfilled')return;answered++;
        (x.value||[]).forEach(function(r){
          if(!r||!r.cover||!r.title||seen[r.cover])return;
          var k=scoreCover(r,d,vs);if(k){seen[r.cover]=1;found.push(k)}
        });
      });
    }
    var good=function(){return found.some(function(x){return x.score>=.8})};
    var wk={libri:'libro romanzo',manga:'manga',film:'film',serie:'serie televisiva',cd:'album',vinili:'album',giochi:'videogioco'}[c]||'';
    if(c==='cd'||c==='vinili')await round([pIT(q),pMB(t,a),pDG(c,q,null,true)]);
    else if(c==='film')await round([pTM('movie',t,d.year,true),pITF(t),pWK('it',t+' film')]);
    else if(c==='serie')await round([pTM('tv',t,d.year,true),pTV(t),pWK('it',t+' serie televisiva')]);
    else if(c==='manga')await round([pAL(short),pGB(t,a),pGB(d.title,'')]);
    else if(c==='giochi')await round([pGM(t)]);
    else await round([pGB(t,a),pOL(t,a)]);
    if(!good()){
      if(c==='cd'||c==='vinili')await round([pIT(short),pMB(short,''),pWK('it',q+' album'),pWK('en',q+' album')]);
      else if(c==='film')await round([pITF(short),pWK('en',t+' film')]);
      else if(c==='serie')await round([pTV(short),pWK('en',t+' TV series')]);
      else if(c==='giochi')await round([pGM(short)]);
      else await round([pGB(short,''),pIB(q),pOL(short,''),pWK('it',q+' '+wk),pWK('en',q)]);
    }
    if(!answered)throw new Error('rete');
    return found.sort(function(x,y){return y.score-x.score}).slice(0,8);
  }
  function goodImage(u){return new Promise(function(res){var im=new Image(),to=setTimeout(function(){res(false)},8000);im.onload=function(){clearTimeout(to);res(im.naturalWidth>60&&im.naturalHeight>60)};im.onerror=function(){clearTimeout(to);res(false)};im.src=u})}
  async function autoCover(d){
    try{
      var l=(await findCovers(d)).filter(function(x){return x.sure});
      for(var i=0;i<l.length&&i<3;i++)if(await goodImage(l[i].url))return l[i].url;
    }catch(e){}
    return null;
  }
  var swept=false,sweepOnce=false;
  async function sweepCovers(){
    if(!db||swept)return;swept=true;
    var tried={};try{tried=JSON.parse(localStorage.getItem('cov_try')||'{}')}catch(e){}
    var now=Date.now(),todo=items.filter(function(i){return !i.coverId&&!(tried[i.id]&&now-tried[i.id]<6048e5)}).slice(0,15),more=false;
    for(var k=0;k<todo.length;k++){
      var it=todo[k];tried[it.id]=now;
      var u=await autoCover(it);
      try{localStorage.setItem('cov_try',JSON.stringify(tried))}catch(e){}
      var cur=items.filter(function(x){return x.id===it.id})[0];
      if(u&&cur&&!cur.coverId){try{var d=dataOf(cur);d.coverId=u;await db.doc('pieces/'+it.id).set(d)}catch(e){}}
      await new Promise(function(r){setTimeout(r,900)});
    }
    swept=false;
    more=items.some(function(i){return !i.coverId&&!(tried[i.id]&&Date.now()-tried[i.id]<6048e5)});
    if(more)setTimeout(sweepCovers,500);
  }
  function lstat(t){$('lst').textContent=t||''}
  async function jget(u,opt){var r=await fetch(u,opt);if(!r.ok)throw new Error('http '+r.status);return r.json()}
  // iTunes: prima diretto; su iPhone spesso Apple devia la richiesta, allora passa dal server di Scaffale
  var ITS=false;
  async function itj(u){
    if(!ITS){try{return await jget(u)}catch(e){if(PUB)throw e}}
    var x=new URL(u),p={};x.searchParams.forEach(function(v,k){p[k]=v});
    var d=await shared('itunes',x.pathname,p);ITS=true;return d;
  }
  function art(u){return u?u.replace(/\/\d+x\d+(bb)?\.(jpg|png)$/,'/600x600bb.jpg'):null}
  function nrm(x){return String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim()}
  var KEYS={};
  async function getKey(n){
    if(KEYS[n])return KEYS[n];
    var v=localStorage.getItem('k_'+n)||(n==='discogs'?localStorage.getItem('dgtoken'):null);
    if(!v){try{var r=await SB.from('user_keys').select('value').eq('name',n).maybeSingle();v=r.data&&r.data.value}catch(e){}}
    if(v)KEYS[n]=v;return v||null;
  }
  async function setKey(n,v){
    KEYS[n]=v;localStorage.setItem('k_'+n,v);
    try{await SB.from('user_keys').upsert({user_id:UID,name:n,value:v},{onConflict:'user_id,name'})}catch(e){}
  }
  var NUM=/^\d[\d\s-]{6,}\d$/;
  function yr(s){var n=s?parseInt(String(s).slice(0,4),10):0;return n>=1000&&n<=2100?n:null}
  function mbAc(r){var a=r['artist-credit'];return a&&a[0]?(a[0].name||(a[0].artist&&a[0].artist.name)||''):''}
  async function pIT(q){
    var d=await itj('https://itunes.apple.com/search?media=music&entity=album&country=IT&limit=40&term='+encodeURIComponent(q));
    return d.results.map(function(r){return {title:(r.collectionName||'').replace(/\s-\s(Single|EP)$/,''),credit:r.artistName,year:r.releaseDate?+r.releaseDate.slice(0,4):null,cover:art(r.artworkUrl100)}});
  }
  async function pMB(t,a,code){
    var h={headers:{Accept:'application/json'}};
    if(code){
      var d=await jget('https://musicbrainz.org/ws/2/release/?fmt=json&limit=10&query=barcode:'+encodeURIComponent(code),h);
      return (d.releases||[]).map(function(r){return {title:r.title,credit:mbAc(r),year:yr(r.date),cover:'https://coverartarchive.org/release/'+r.id+'/front-500'}});
    }
    var cl=function(s){return String(s).replace(/["\\]/g,' ').trim()},p=[];
    if(t)p.push('releasegroup:"'+cl(t)+'"');if(a)p.push('artist:"'+cl(a)+'"');
    if(!p.length)return [];
    var d2=await jget('https://musicbrainz.org/ws/2/release-group/?fmt=json&limit=20&query='+encodeURIComponent(p.join(' AND ')),h);
    return (d2['release-groups']||[]).map(function(r){return {title:r.title,credit:mbAc(r),year:yr(r['first-release-date']),cover:'https://coverartarchive.org/release-group/'+r.id+'/front-500'}});
  }
  async function pDG(c,q,code,silent){
    var tk=await getKey('discogs');
    var prm={type:'release',per_page:25,format:c==='vinili'?'Vinyl':'CD'};if(code)prm.barcode=code;else prm.q=q;
    var d;
    if(tk)d=await jget('https://api.discogs.com/database/search?'+new URLSearchParams(prm)+'&token='+encodeURIComponent(tk));
    else{try{d=await shared('discogs','/database/search',prm)}catch(e){if(silent)return [];throw e}}
    return (d.results||[]).map(function(r){var m=String(r.title||'').split(' - ');return {title:(m.slice(1).join(' - ')||m[0]).trim(),credit:(m.length>1?m[0]:'').replace(/\s\(\d+\)$/,'').trim(),year:parseInt(r.year,10)||null,cover:r.cover_image&&!/spacer\.gif/.test(r.cover_image)?r.cover_image:null}});
  }
  async function pITF(q){
    var f=await itj('https://itunes.apple.com/search?media=movie&entity=movie&country=IT&limit=30&term='+encodeURIComponent(q));
    return f.results.map(function(r){return {title:r.trackName,credit:r.artistName||'',year:r.releaseDate?+r.releaseDate.slice(0,4):null,cover:art(r.artworkUrl100)}});
  }
  // Senza chiave personale la ricerca passa dal server di Scaffale (solo lettura del catalogo)
  async function shared(s,path,p){
    if(PUB)throw new Error('notoken');
    var r=await SB.functions.invoke('cerca',{body:{s:s,path:path,params:p||{}}});
    if(r.error)throw new Error('http');
    return r.data;
  }
  async function tm(path,p,silent){
    var k=await getKey('tmdb');
    if(!k){try{return await shared('tmdb',path,p)}catch(e){if(silent)return null;throw e}}
    var u='https://api.themoviedb.org/3'+path+'?'+new URLSearchParams(Object.assign({language:'it-IT'},p||{})),o={};
    if(k.length>40)o.headers={Authorization:'Bearer '+k};else u+='&api_key='+encodeURIComponent(k);
    return jget(u,o);
  }
  async function pTM(kind,q,y,silent){
    var d=await tm('/search/'+kind,{query:q},silent);
    if(!d)return [];
    return (d.results||[]).map(function(r){
      var o={title:kind==='movie'?r.title:r.name,credit:'',year:yr(kind==='movie'?r.release_date:r.first_air_date),cover:r.poster_path?'https://image.tmdb.org/t/p/w500'+r.poster_path:null};
      o.enrich=async function(){
        if(kind==='movie'){var c=await tm('/movie/'+r.id+'/credits');var dr=(c.crew||[]).filter(function(x){return x.job==='Director'}).map(function(x){return x.name});return dr.slice(0,2).join(', ')}
        var s=await tm('/tv/'+r.id);return (s.networks&&s.networks[0]&&s.networks[0].name)||''
      };
      return o;
    });
  }
  async function pTV(t){
    var tv=await jget('https://api.tvmaze.com/search/shows?q='+encodeURIComponent(t));
    return tv.map(function(r){var w=r.show;return {title:w.name,credit:(w.network&&w.network.name)||(w.webChannel&&w.webChannel.name)||'',year:w.premiered?+w.premiered.slice(0,4):null,cover:w.image?(w.image.original||w.image.medium):null}});
  }
  async function pAL(q){
    var gq='query($s:String){Page(perPage:20){media(search:$s,type:MANGA,sort:SEARCH_MATCH){title{romaji english}startDate{year}coverImage{large}staff(perPage:4,sort:RELEVANCE){edges{role node{name{full}}}}}}}';
    var g=await jget('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({query:gq,variables:{s:q}})});
    return ((g.data&&g.data.Page&&g.data.Page.media)||[]).map(function(m){
      var e=(m.staff&&m.staff.edges||[]),pick=e.filter(function(x){return /story|art/i.test(x.role||'')})[0]||e[0];
      return {title:m.title.english||m.title.romaji,credit:pick?pick.node.name.full:'',year:m.startDate&&m.startDate.year||null,cover:m.coverImage&&m.coverImage.large}});
  }
  async function pGB(t,a,code){
    var q=code?'isbn:'+code:[t?'intitle:'+t:'',a?'inauthor:'+a:''].filter(Boolean).join(' ');
    if(!q)return [];
    var d=await jget('https://www.googleapis.com/books/v1/volumes?maxResults=20&printType=books&q='+encodeURIComponent(q));
    return (d.items||[]).map(function(i){
      var v=i.volumeInfo||{},im=v.imageLinks&&(v.imageLinks.thumbnail||v.imageLinks.smallThumbnail);
      return {title:v.title,credit:(v.authors&&v.authors[0])||'',year:yr(v.publishedDate),cover:im?im.replace(/^http:/,'https:').replace('&edge=curl',''):null};
    });
  }
  async function pOL(t,a,code){
    var u='https://openlibrary.org/search.json?limit=25&fields=title,author_name,first_publish_year,cover_i';
    if(code)u+='&isbn='+encodeURIComponent(code);else{if(!t&&!a)return [];u+=(t?'&title='+encodeURIComponent(t):'')+(a?'&author='+encodeURIComponent(a):'')}
    var ol=await jget(u);
    return (ol.docs||[]).map(function(r){return {title:r.title,credit:(r.author_name||[])[0]||'',year:r.first_publish_year||null,cover:r.cover_i?'https://covers.openlibrary.org/b/id/'+r.cover_i+'-L.jpg':null}});
  }
  // Ripiego senza chiavi: se le altre fonti non trovano nulla, dati e copertina da Wikipedia
  async function pWI(c,t){
    var hint={film:'film',serie:'serie televisiva',libri:'romanzo',manga:'manga',cd:'album',vinili:'album',giochi:'videogioco'}[c];
    var kind={film:/\bfilm\b/i,serie:/\bserie\b|miniserie|sitcom|anime/i,libri:/romanzo|libro|saggio|raccolta/i,manga:/manga|fumetto/i,cd:/\balbum\b|\bEP\b/i,vinili:/\balbum\b|\bEP\b/i,giochi:/videogioco|videogame/i}[c];
    var d=await jget('https://it.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=8&prop=extracts%7Cpageimages&exintro=1&explaintext=1&exlimit=8&exsentences=2&piprop=thumbnail&pithumbsize=600&pilicense=any&gsrsearch='+encodeURIComponent(t+' '+hint));
    var pg=(d.query&&d.query.pages)||{};
    return Object.keys(pg).map(function(k){return pg[k]}).sort(function(a,b){return (a.index||0)-(b.index||0)}).filter(function(p){return kind.test((p.extract||'').slice(0,220))}).map(function(p){
      var x=p.extract||'',yy=x.match(/\b(19|20)\d\d\b/),by=x.match(/(?:diretto da|scritto da|ideat[ao] da| di | dei | degli | del cantautore | della cantante | del gruppo musicale )\s*([A-ZÀ-Ý][\wÀ-ÿ'’.-]+(?: [A-ZÀ-Ý][\wÀ-ÿ'’.-]+){0,3})/),u=p.thumbnail&&p.thumbnail.source;
      return {title:p.title.replace(/\s*\([^)]*\)$/,''),credit:by?by[1].replace(/\.$/,''):'',year:yy?+yy[0]:null,cover:u&&!/\.svg/i.test(u)?u:null};
    });
  }
  /* videogiochi: Wikipedia italiana e inglese per trovarli e per la copertina, Wikidata per studio e anno */
  async function pGM(t){
    function wiki(lang,hint){
      return jget('https://'+lang+'.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=12&prop=extracts%7Cpageimages%7Cpageprops&ppprop=wikibase_item&exintro=1&explaintext=1&exlimit=max&piprop=thumbnail&pithumbsize=600&pilicense=any&pilimit=max&gsrsearch='+encodeURIComponent(t+' '+hint)).then(function(d){
        var pg=(d.query&&d.query.pages)||{};
        return Object.keys(pg).map(function(k){return pg[k]}).sort(function(a,b){return (a.index||0)-(b.index||0)}).filter(function(p){return /videogioco|video ?game/i.test((p.extract||'').slice(0,300))});
      });
    }
    var res=await Promise.allSettled([wiki('it','videogioco'),wiki('en','video game')]);
    if(res.every(function(r){return r.status==='rejected'}))throw res[0].reason;
    var by={},out=[];
    res.forEach(function(r){(r.value||[]).forEach(function(p){
      var q=p.pageprops&&p.pageprops.wikibase_item,u=p.thumbnail&&p.thumbnail.source,cover=u&&!/\.svg/i.test(u)?u:null,x=by[q||p.title];
      if(x){if(!x.cover)x.cover=cover;return}
      var yy=(p.extract||'').match(/\b(19[5-9]|20)\d\d\b/);
      x=by[q||p.title]={title:p.title.replace(/\s*\([^)]*\)$/,''),credit:'',year:yy?+yy[0]:null,cover:cover,q:q};out.push(x);
    })});
    /* prima il titolo esatto; via le voci che nel titolo non hanno le parole cercate */
    var w=nrm(t).split(' '),hit=out.filter(function(x){var n=nrm(x.title);return w.every(function(k){return n.indexOf(k)>=0})});
    if(hit.length)out=hit.sort(function(a,b){return (nrm(b.title)===nrm(t))-(nrm(a.title)===nrm(t))});
    try{await gameFacts(out.slice(0,12))}catch(e){}
    return out;
  }
  async function gameFacts(list){
    var api='https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&origin=*&';
    var ids=list.map(function(x){return x.q}).filter(Boolean);if(!ids.length)return;
    var E=(await jget(api+'props=claims&ids='+ids.join('%7C'))).entities||{},dev=[];
    function vals(q,p){return ((E[q]&&E[q].claims&&E[q].claims[p])||[]).map(function(c){return c.mainsnak&&c.mainsnak.datavalue&&c.mainsnak.datavalue.value}).filter(Boolean)}
    list.forEach(function(x){
      var years=vals(x.q,'P577').map(function(v){return parseInt(String(v.time).slice(1,5),10)}).filter(Boolean);
      if(years.length)x.year=Math.min.apply(null,years);
      var d=vals(x.q,'P178')[0];if(d&&d.id){x.dev=d.id;if(dev.indexOf(d.id)<0)dev.push(d.id)}
    });
    if(!dev.length)return;
    var L=(await jget(api+'props=labels&languages=it%7Cen%7Cmul&ids='+dev.join('%7C'))).entities||{};
    list.forEach(function(x){var l=x.dev&&L[x.dev]&&L[x.dev].labels,n=l&&(l.it||l.en||l.mul);if(n)x.credit=n.value});
  }
  async function searchOnline(c,t,a,y,src){
    var q=(t+' '+a).trim(),code=NUM.test(t)?t.replace(/[\s-]/g,''):null,P=[];
    if(c==='cd'||c==='vinili'){
      if(src==='discogs')P=[pDG(c,q,code)];
      else if(code)P=[pMB(t,a,code),pDG(c,q,code,true)];
      else if(q)P=[pIT(q),pMB(t,a),pDG(c,q,null,true)];
    }else if(c==='film'){
      if(src==='tmdb')P=[pTM('movie',t||a,y)];
      else if(q&&!code)P=[pITF(q),pTM('movie',t||a,y,true)];
    }else if(c==='serie'){
      if(src==='tmdb')P=[pTM('tv',t||a,y)];
      else if(t&&!code)P=[pTV(t),pTM('tv',t,y,true)];
    }else if(c==='manga'){
      if(code)P=[pGB(t,a,code),pOL(t,a,code)];
      else if(q)P=[pAL(t||a),pGB(t,a)];
    }else if(c==='libri'){
      if(code)P=[pGB(t,a,code),pOL(t,a,code)];
      else if(q)P=[pOL(t,a),pGB(t,a)];
    }else if(c==='giochi'){
      if(t&&!code)P=[pGM(t)];
    }
    var res=await Promise.allSettled(P),out=[],bad=null;
    res.forEach(function(r){if(r.status==='fulfilled')out=out.concat(r.value||[]);else bad=bad||r.reason});
    var nt=nrm(t),na=nrm(a),seen={};
    function clean(l){return l.filter(function(r){
      if(!r||!r.title)return false;
      if(!code){
        if(nt&&nrm(r.title).indexOf(nt)<0)return false;
        if(na&&nrm(r.credit).indexOf(na)<0)return false;
      }
      if(y&&String(r.year)!==String(y))return false;
      var k=nrm(r.title)+'|'+nrm(r.credit);if(seen[k])return false;seen[k]=1;return true;
    }).slice(0,10)}
    var list=clean(out);
    if(!list.length&&t&&!code){try{list=clean(await pWI(c,t))}catch(e){}}
    if(!list.length&&bad)throw bad;
    return list;
  }
  function googleRow(box,c,t,a,y){
    var w={film:'film',serie:'serie tv',libri:'libro',manga:'manga',cd:'cd album',vinili:'vinile album',giochi:'videogioco'}[c]||'';
    var l=el('a','sg');l.href='https://www.google.com/search?q='+encodeURIComponent([t,a,y,w].filter(Boolean).join(' '));l.target='_blank';l.rel='noopener';l.style.textDecoration='none';
    l.appendChild(el('b','','Cerca su Google'));l.appendChild(el('span','','Si apre in un\u2019altra scheda'));box.appendChild(l);box.hidden=false;
  }
  function lookup(src){
    var c=$('cat').value,t=$('title').value.trim(),a=$('credit').value.trim(),y=$('year').value.trim();
    if(t.length<2&&a.length<2&&!y){lstat('Scrivi almeno un campo (titolo, '+cat(c).credit.toLowerCase()+' o anno).');return}
    var key=[c,t,a,y,src||''].join('|');lKey=key;
    $('sugg').hidden=true;lstat('Cerco online…');
    searchOnline(c,t,a,y,src).then(function(list){
      if(key!==lKey)return;
      lAuto=true;
      var box=$('sugg');box.textContent='';box.scrollTop=0;
      if(!list.length){lstat('Non ho trovato corrispondenze. Puoi compilare a mano o cercare qui sotto.');googleRow(box,c,t,a,y);return}
      lstat('Tocca quello giusto per compilare gli altri campi.');
      if(!coverId||coverAuto){
        var pc=pickCover(list,t);
        if(pc)loadsOk(pc.cover).then(function(ok){if(ok&&(!coverId||coverAuto)){coverId=pc.cover;coverAuto=true;var pv=$('prev');pv.src=coverUrl(coverId);pv.hidden=false;$('covSt').textContent='Copertina trovata in automatico.'}});
        else if(!coverId)$('covSt').textContent='Non ho trovato la copertina: puoi caricarla tu.';
      }
      list.forEach(function(r){
        var y2=parseInt(r.year,10);y2=(y2>=1000&&y2<=2100)?y2:null;
        var cr=typeof r.credit==='string'?r.credit.trim():'';
        var b=el('button','sg');b.type='button';
        b.appendChild(el('b','',String(r.title).trim()));
        var sub=[cr,y2].filter(Boolean).join(' · ');if(sub)b.appendChild(el('span','',sub));
        b.onclick=async function(){
          $('title').value=String(r.title).trim().slice(0,120);$('credit').value=cr.slice(0,120);$('year').value=y2||'';
          box.hidden=true;lKey='';lstat('Compilato. Controlla e salva.');
          updCov();
          if(r.enrich){try{var more=await r.enrich();if(more&&!$('credit').value){$('credit').value=String(more).slice(0,120);updCov()}}catch(e){}}
          if(r.cover){
            var im=new Image();
            im.onload=function(){coverAuto=false;coverId=r.cover;var pv=$('prev');pv.src=coverUrl(coverId);pv.hidden=false;$('covSt').textContent='Copertina scelta.'};
            im.onerror=function(){lstat('Compilato, ma la copertina non è disponibile: puoi cercarla o caricarla.')};
            im.src=r.cover;
          }
        };
        box.appendChild(b);
      });
      box.hidden=false;
    }).catch(function(e){
      if(key!==lKey)return;
      if(e&&e.message==='notoken'){lstat('Qui la ricerca online non è disponibile.');return}
      lstat('Ricerca non riuscita. Riprova, oppure cerca qui sotto.');var bx=$('sugg');bx.textContent='';googleRow(bx,c,t,a,y);
    });
  }
  $('look').onclick=function(){lookup()};$('look').textContent='Cerca i dati';
  (function(){var f=$('file'),l=el('label','btn flbl','Scegli un\u2019immagine');f.classList.add('vh');l.htmlFor='file';f.parentNode.insertBefore(l,f);
    f.addEventListener('change',function(){l.textContent=f.files&&f.files[0]?f.files[0].name:'Scegli un\u2019immagine'});
    $('form').addEventListener('reset',function(){l.textContent='Scegli un\u2019immagine'})})();
  var dgb=el('button','btn','Cerca su Discogs');dgb.type='button';dgb.id='dgb';$('look').parentNode.insertBefore(dgb,$('look').nextSibling);
  dgb.onclick=function(){lookup('discogs')};
  var tmb=el('button','btn','Cerca su TMDB');tmb.type='button';tmb.id='tmb';$('look').parentNode.insertBefore(tmb,$('look').nextSibling);
  tmb.onclick=function(){lookup('tmdb')};
  var scb=el('button','btn','Scansiona codice');scb.type='button';scb.id='scb';$('look').parentNode.insertBefore(scb,$('look').nextSibling);
  scb.onclick=async function(){
    if(!('BarcodeDetector' in window)||!navigator.mediaDevices){lstat('Questo browser non legge i codici: scrivi il codice nel campo Titolo e tocca Cerca.');return}
    var st,ov=el('div');ov.style.cssText='position:fixed;inset:0;z-index:120;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px';
    var vd=el('video');vd.setAttribute('playsinline','');vd.muted=true;vd.style.cssText='width:100%;max-height:70vh;object-fit:cover';
    var cx=el('button','btn','Chiudi');cx.type='button';
    ov.appendChild(vd);ov.appendChild(el('div','', 'Inquadra il codice a barre'));ov.appendChild(cx);document.body.appendChild(ov);
    var tmr=0;
    function stop(){clearInterval(tmr);if(st)st.getTracks().forEach(function(t){t.stop()});ov.remove()}
    cx.onclick=stop;
    try{
      st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});vd.srcObject=st;await vd.play();
      var det=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e']}),busy=false;
      tmr=setInterval(async function(){
        if(busy)return;busy=true;
        try{var f=await det.detect(vd);if(f.length){var code=f[0].rawValue;stop();$('title').value=code;$('credit').value='';$('year').value='';lookup()}}catch(e){}
        busy=false;
      },300);
    }catch(e){stop();lstat('Non riesco ad aprire la fotocamera. Scrivi il codice nel campo Titolo e tocca Cerca.')}
  };
  var lkr=el('div','lkrow');$('look').parentNode.insertBefore(lkr,$('look'));[$('look'),scb,dgb,tmb].forEach(function(b){lkr.appendChild(b)});
  function cdOnly(){var v=$('cat').value;dgb.hidden=!(v==='cd'||v==='vinili');tmb.hidden=!(v==='film'||v==='serie');scb.hidden=!(v==='libri'||v==='manga'||v==='cd'||v==='vinili')}
  $('cat').addEventListener('change',cdOnly);cdOnly();
  var lt;['title','credit','year'].forEach(function(id){
    $(id).addEventListener('input',function(){
      updCov();
      clearTimeout(lt);lt=setTimeout(function(){var tt=$('title').value.trim(),aa=$('credit').value.trim();if(tt.length>=2||aa.length>=3)lookup()},700);
    });
  });
  function resetLook(){lKey='';lstat('');$('covSt').textContent='La copertina si cerca da sola. Se non la trovo, puoi caricarla tu.';$('sugg').hidden=true;$('sugg').textContent='';updCov()}

  function showNote(t){var n=$('note');n.textContent=t;n.hidden=false}
  var rt;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){stages.forEach(function(s){if(s._its.length&&s._flow)updateFlow(s)})},120)});
  render();
  var timer=setTimeout(function(){ready=true;render()},10000);
  /* ---------- sincronizzazione Discogs / TMDB (da servizio a Scaffale) ---------- */
  var IC_SYNC='<svg viewBox="0 0 24 24"><path d="M20 7H8a4 4 0 0 0-4 4M20 7l-3-3M20 7l-3 3M4 17h12a4 4 0 0 0 4-4M4 17l3 3M4 17l3-3"/></svg>';
  var SY={busy:false,ui:null,tmTok:null};
  function syWait(ms){return new Promise(function(r){setTimeout(r,ms)})}
  async function syGet(u,o,say){
    for(var n=0;n<3;n++){
      var r=await fetch(u,o);
      if(r.status===429){say&&say('Il servizio chiede una pausa, riprovo tra poco…');await syWait(n===0?15000:62000);continue}
      if(!r.ok){var e=new Error('http '+r.status);e.status=r.status;throw e}
      return r.json();
    }
    throw new Error('http 429');
  }
  function syCover(u){return u&&!/spacer\.gif/.test(u)?u:null}
  async function syDiscogs(say){
    var tk=await getKey('discogs');if(!tk)throw new Error('notoken');
    var q='&token='+encodeURIComponent(tk),out=[],skipped=0;
    say('Discogs: cerco il tuo profilo…');
    var idn=await syGet('https://api.discogs.com/oauth/identity?'+q.slice(1),null,say),un=idn.username;
    async function pages(path,key,wish){
      var page=1,tot=1;
      while(page<=tot&&page<=40){
        var d=await syGet('https://api.discogs.com'+path+'?per_page=100&page='+page+q,null,say);
        tot=(d.pagination&&d.pagination.pages)||1;
        (d[key]||[]).forEach(function(r){
          var b=r.basic_information||{},f=(b.formats||[]).map(function(x){return x.name});
          var cat=f.indexOf('Vinyl')>=0?'vinili':(f.indexOf('CD')>=0?'cd':null);
          if(!cat||!b.title){skipped++;return}
          var rt=r.rating||0;
          out.push({cat:cat,title:String(b.title).trim(),credit:(b.artists||[]).map(function(a){return String(a.name).replace(/\s\(\d+\)$/,'')}).join(', '),year:b.year||null,cover:syCover(b.cover_image)||syCover(b.thumb),status:wish?'wish':'own',prog:rt?'done':'todo',rating:rt||0});
        });
        say('Discogs: '+(wish?'lista dei desideri':'collezione')+', pagina '+page+' di '+tot+'…');
        page++;if(page<=tot)await syWait(1100);
      }
    }
    await pages('/users/'+encodeURIComponent(un)+'/collection/folders/0/releases','releases',false);
    await pages('/users/'+encodeURIComponent(un)+'/wants','wants',true);
    return {list:out,skipped:skipped,who:un};
  }
  async function tmReq(path,params,method,body){
    var k=await getKey('tmdb');
    if(!k){if((method||'GET')==='GET'&&/^\/(search\/(movie|tv)|(movie|tv)\/\d+(\/(credits|videos|reviews|recommendations))?)$/.test(path))return shared('tmdb',path,params);throw new Error('notoken')}
    var u='https://api.themoviedb.org/3'+path+'?'+new URLSearchParams(params||{}),o={method:method||'GET',headers:{}};
    if(k.length>40)o.headers.Authorization='Bearer '+k;else u+='&api_key='+encodeURIComponent(k);
    if(body){o.headers['Content-Type']='application/json';o.body=JSON.stringify(body)}
    return syGet(u,o);
  }
  async function syTmdb(say){
    var sid=await getKey('tmdb_session');if(!sid)throw new Error('nosession');
    say('TMDB: cerco il tuo account…');
    var acc=await tmReq('/account',{session_id:sid}),out={},n=0;
    async function pages(path,cat,rated){
      var page=1,tot=1;
      while(page<=tot&&page<=40){
        var d=await tmReq('/account/'+acc.id+path,{session_id:sid,language:'it-IT',page:page,sort_by:'created_at.desc'});
        tot=d.total_pages||1;
        (d.results||[]).forEach(function(r){
          var t=cat==='film'?r.title:r.name;if(!t)return;
          var rt=rated&&r.rating?Math.max(1,Math.min(5,Math.round(r.rating/2))):0;
          var o={cat:cat,title:String(t).trim(),credit:'',year:yr(cat==='film'?r.release_date:r.first_air_date),cover:r.poster_path?'https://image.tmdb.org/t/p/w500'+r.poster_path:null,status:rated?'own':'wish',prog:rated?'done':'todo',rating:rt};
          var k=cat+'|'+r.id;if(out[k]&&!rated)return;out[k]=o;
        });
        say('TMDB: '+(rated?'voti':'da vedere')+' ('+(cat==='film'?'film':'serie')+'), pagina '+page+' di '+tot+'…');
        page++;
      }
    }
    await pages('/rated/movies','film',true);await pages('/rated/tv','serie',true);
    await pages('/watchlist/movies','film',false);await pages('/watchlist/tv','serie',false);
    return {list:Object.keys(out).map(function(k){return out[k]}),skipped:0,who:acc.username||'',acc:acc.id};
  }
  /* unisce senza mai cancellare: crea i nuovi, completa i vuoti degli esistenti */
  async function syApply(list){
    var A={},B={};
    items.forEach(function(i){A[i.cat+'|'+nrm(i.title)+'|'+nrm(i.credit||'')]=i;if(i.cat==='film'||i.cat==='serie')(B[i.cat+'|'+nrm(i.title)]=B[i.cat+'|'+nrm(i.title)]||[]).push(i)});
    var made=0,upd=0,same=0,jobs=[],now=Date.now(),seen={};
    list.forEach(function(d,k){
      var key=d.cat+'|'+nrm(d.title)+'|'+nrm(d.credit||'');
      var ex=A[key];
      if(!ex&&(d.cat==='film'||d.cat==='serie')){var c=B[d.cat+'|'+nrm(d.title)]||[];ex=c.filter(function(i){return !i.year||!d.year||i.year===d.year})[0]||null}
      if(seen[key]&&!ex)return;seen[key]=1;
      if(!ex){
        var nd={cat:d.cat,title:d.title.slice(0,120),credit:(d.credit||'').slice(0,120),status:d.status,prog:d.prog,createdAt:now+k};
        if(d.year)nd.year=d.year;if(d.dEnd){nd.dEnd=d.dEnd;if(d.cat==='film')nd.tkd=d.dEnd}if(d.cover)nd.coverId=d.cover;if(d.rating)nd.rating=d.rating;
        var id=newId();A[key]=Object.assign({id:id},nd);jobs.push({id:id,d:nd});made++;return;
      }
      var p=Object.assign({},ex);delete p.id;var ch=false;
      if(!p.year&&d.year){p.year=d.year;ch=true}
      if(d.dEnd&&!p.dEnd){p.dEnd=d.dEnd;if(d.cat==='film'&&!p.tkd)p.tkd=d.dEnd;ch=true}
      if(!p.coverId&&d.cover){p.coverId=d.cover;ch=true}
      if(!p.rating&&d.rating){p.rating=d.rating;ch=true}
      if(p.status==='wish'&&d.status==='own'){p.status='own';ch=true}
      if(d.prog==='done'&&p.prog==='todo'&&d.status==='own'){p.prog='done';ch=true}
      if(ch){jobs.push({id:ex.id,d:p});upd++}else same++;
    });
    for(var i=0;i<jobs.length;i+=10){
      await Promise.all(jobs.slice(i,i+10).map(function(x){return db.doc('pieces/'+x.id).set(x.d)}));
    }
    if(jobs.length)setTimeout(sweepCovers,800);
    return {made:made,upd:upd,same:same};
  }
  /* ---------- invio da Scaffale verso Discogs / TMDB (con anteprima e conferma) ---------- */
  function syHas(list,it,needRated){
    var nt=nrm(it.title),nc=nrm(it.credit||'');
    return list.some(function(r){
      if(r.cat!==it.cat||nrm(r.title)!==nt)return false;
      if(it.cat==='cd'||it.cat==='vinili'){var rc=nrm(r.credit||'');return !nc||!rc||rc===nc||rc.indexOf(nc)>=0||nc.indexOf(rc)>=0}
      if(it.year&&r.year&&it.year!==r.year)return false;
      return needRated?r.rating>0:true;
    });
  }
  var SY_MAX=50;
  async function syPlanD(remote,say){
    var tk=await getKey('discogs'),q='&token='+encodeURIComponent(tk),out=[];
    var miss=items.filter(function(i){return (i.cat==='cd'||i.cat==='vinili')&&!syHas(remote.list,i)});
    var todo=miss.slice(0,SY_MAX);
    for(var k=0;k<todo.length;k++){
      var i=todo[k];say('Discogs: cerco “'+i.title+'” ('+(k+1)+' di '+todo.length+')…');
      var pick=null;
      try{
        var d=await syGet('https://api.discogs.com/database/search?type=release&per_page=10&format='+(i.cat==='vinili'?'Vinyl':'CD')+'&artist='+encodeURIComponent(i.credit||'')+'&release_title='+encodeURIComponent(i.title)+q,null,say);
        var ok=(d.results||[]).filter(function(r){var m=String(r.title||'').split(' - '),t=m.slice(1).join(' - ')||m[0];return nrm(t)===nrm(i.title)});
        pick=ok.filter(function(r){return i.year&&+r.year===i.year})[0]||ok[0]||null;
      }catch(e){if(e.status===401)throw e}
      out.push({it:i,action:i.status==='wish'?'wish':'own',rid:pick&&pick.id,ok:!!pick,
        detail:pick?[pick.year,pick.country,(pick.label||[])[0],(pick.format||[]).slice(0,2).join(' ')].filter(Boolean).join(' · '):'non trovato su Discogs'});
      await syWait(1100);
    }
    return {rows:out,extra:miss.length-todo.length,skipped:0};
  }
  async function syPlanT(remote,say){
    var out=[],skipped=0,miss=items.filter(function(i){
      if(i.cat!=='film'&&i.cat!=='serie')return false;
      var own=i.status!=='wish';
      if(own&&!i.rating){return false}
      return !syHas(remote.list,i,own);
    });
    items.forEach(function(i){if((i.cat==='film'||i.cat==='serie')&&i.status!=='wish'&&!i.rating&&!syHas(remote.list,i,false))skipped++});
    var todo=miss.slice(0,SY_MAX);
    for(var k=0;k<todo.length;k++){
      var i=todo[k],kind=i.cat==='film'?'movie':'tv',pick=null;
      say('TMDB: cerco “'+i.title+'” ('+(k+1)+' di '+todo.length+')…');
      try{
        var p={query:i.title,language:'it-IT'};if(i.year)p[kind==='movie'?'year':'first_air_date_year']=i.year;
        var d=await tmReq('/search/'+kind,p);
        var ok=(d.results||[]).filter(function(r){return nrm(r.title||r.name)===nrm(i.title)||nrm(r.original_title||r.original_name)===nrm(i.title)});
        pick=ok[0]||(i.year&&d.results&&d.results.length===1?d.results[0]:null);
      }catch(e){if(e.status===401)throw e}
      var own=i.status!=='wish';
      out.push({it:i,action:own?'rate':'wish',rid:pick&&pick.id,kind:kind,ok:!!pick,
        detail:pick?[yr(pick.release_date||pick.first_air_date),pick.title||pick.name].filter(Boolean).join(' · '):'non trovato su TMDB'});
    }
    return {rows:out,extra:miss.length-todo.length,skipped:skipped};
  }
  function syWhat(c,name){
    if(name==='Discogs')return c.action==='wish'?'in lista desideri':'nella collezione'+(c.it.rating?' con voto '+c.it.rating+'/5':'');
    return c.action==='wish'?'nella watchlist':'voto '+(c.it.rating*2)+'/10';
  }
  async function syPush(name){
    SY.busy=true;SY.ui.ov.querySelectorAll('button').forEach(function(b){b.disabled=true});
    try{
      sySay(name+': leggo cosa hai già sul servizio…');
      var remote=await (name==='Discogs'?syDiscogs:syTmdb)(sySay);
      var plan=await (name==='Discogs'?syPlanD:syPlanT)(remote,sySay);
      SY.busy=false;SY.ui.ov.querySelectorAll('button').forEach(function(b){b.disabled=false});
      if(!plan.rows.length){sySay(name+': non manca niente'+(plan.skipped?' ('+plan.skipped+' visti senza voto non si possono inviare a TMDB)':'')+'.');return}
      syReview(name,remote,plan);
    }catch(e){
      SY.busy=false;SY.ui.ov.querySelectorAll('button').forEach(function(b){b.disabled=false});
      sySay(e&&e.status===401?name+' non ha accettato la chiave: rimettila e riprova.':name+': non sono riuscito a leggere i dati ('+(e&&e.message||'errore')+').');
    }
  }
  function syReview(name,remote,plan){
    var u=SY.ui;u.rd.parentNode.hidden=true;u.rt.parentNode.hidden=true;u.rl.parentNode.hidden=true;
    var box=el('div','syrev');box.id='syRev';
    box.appendChild(el('b',null,'Da inviare a '+name+': scegli cosa mandare'));
    var ul=el('div','sylist');
    plan.rows.forEach(function(c){
      var l=el('label','syit');var cb=document.createElement('input');cb.type='checkbox';cb.checked=c.ok;cb.disabled=!c.ok;c.cb=cb;
      var t=el('span');t.appendChild(el('b',null,c.it.title+(c.it.credit?' — '+c.it.credit:'')+(c.it.year?' ('+c.it.year+')':'')));
      t.appendChild(el('small',null,c.ok?syWhat(c,name)+' · '+c.detail:c.detail));
      l.appendChild(cb);l.appendChild(t);ul.appendChild(l);
    });
    box.appendChild(ul);
    var note=[];if(plan.extra>0)note.push('Altri '+plan.extra+' dopo: rifai l’invio per mandarli.');if(plan.skipped)note.push(plan.skipped+' visti senza voto restano fuori: TMDB non ha “visto” senza un voto.');
    if(name==='Discogs')note.push('Se ci sono più edizioni, scelgo la prima corrispondente: controlla anno ed etichetta.');
    if(note.length)box.appendChild(el('p','st2',note.join(' ')));
    var ac=el('div','acts');
    var no=el('button','btn','Annulla');no.type='button';
    var go=el('button','btn p','Invia');go.type='button';
    function cnt(){var n=plan.rows.filter(function(c){return c.cb.checked}).length;go.textContent='Invia '+n;go.disabled=!n}
    ul.addEventListener('change',cnt);cnt();
    function close(){box.remove();u.rd.parentNode.hidden=false;u.rt.parentNode.hidden=false;u.rl.parentNode.hidden=false}
    no.onclick=function(){close();sySay('')};
    go.onclick=async function(){
      var sel=plan.rows.filter(function(c){return c.cb.checked});
      SY.busy=true;go.disabled=true;no.disabled=true;ul.querySelectorAll('input').forEach(function(x){x.disabled=true});
      var ok=0,bad=0;
      for(var k=0;k<sel.length;k++){
        var c=sel[k];sySay(name+': invio '+(k+1)+' di '+sel.length+'…');
        try{
          if(name==='Discogs')await syWriteD(remote,c,sySay);else await syWriteT(remote,c);
          ok++;
        }catch(e){bad++;if(e&&e.status===401)break}
        if(name==='Discogs')await syWait(1100);
      }
      SY.busy=false;close();
      sySay(name+': inviati '+ok+(bad?', non riusciti '+bad:'')+'.');
    };
    ac.appendChild(no);ac.appendChild(go);box.appendChild(ac);
    u.lg.parentNode.insertBefore(box,u.lg);
  }
  async function syWriteD(remote,c,say){
    var tk=await getKey('discogs'),q='?token='+encodeURIComponent(tk),base='https://api.discogs.com/users/'+encodeURIComponent(remote.who);
    if(c.action==='wish'){
      await syGet(base+'/wants/'+c.rid+q,{method:'PUT'},say);return;
    }
    var r=await syGet(base+'/collection/folders/1/releases/'+c.rid+q,{method:'POST'},say);
    if(c.it.rating&&r&&r.instance_id){
      await syWait(1100);
      await syGet(base+'/collection/folders/1/releases/'+c.rid+'/instances/'+r.instance_id+q,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({rating:c.it.rating})},say);
    }
  }
  async function syWriteT(remote,c){
    var sid=await getKey('tmdb_session');
    if(c.action==='wish')await tmReq('/account/'+remote.acc+'/watchlist',{session_id:sid},'POST',{media_type:c.kind,media_id:c.rid,watchlist:true});
    else await tmReq('/'+c.kind+'/'+c.rid+'/rating',{session_id:sid},'POST',{value:c.it.rating*2});
  }
  /* ---------- Letterboxd: import dello zip dei dati, export CSV per il loro import ---------- */
  function lbCsv(t){
    t=String(t).replace(/^\uFEFF/,'');var rows=[],r=[],f='',q=false;
    for(var i=0;i<t.length;i++){
      var c=t[i];
      if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
      else if(c==='"')q=true;
      else if(c===','){r.push(f);f=''}
      else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;r.push(f);f='';if(r.length>1||r[0]!=='')rows.push(r);r=[]}
      else f+=c;
    }
    if(f!==''||r.length){r.push(f);rows.push(r)}
    if(!rows.length)return [];
    var hd=rows[0].map(function(x){return x.trim().toLowerCase()});
    return rows.slice(1).map(function(x){var o={};hd.forEach(function(h,k){o[h]=x[k]});return o});
  }
  async function lbUnzip(buf,want){
    var dv=new DataView(buf),u8=new Uint8Array(buf),e=-1,out={};
    for(var i=u8.length-22;i>=Math.max(0,u8.length-65600);i--){if(dv.getUint32(i,true)===0x06054b50){e=i;break}}
    if(e<0)throw new Error('zip');
    var n=dv.getUint16(e+10,true),p=dv.getUint32(e+16,true),dec=new TextDecoder();
    for(var k=0;k<n;k++){
      if(dv.getUint32(p,true)!==0x02014b50)break;
      var m=dv.getUint16(p+10,true),cs=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),el=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true);
      var name=dec.decode(u8.subarray(p+46,p+46+nl)),base=name.split('/').pop().toLowerCase();
      p+=46+nl+el+cl;
      if(want.indexOf(base)<0||name.slice(-1)==='/'||/(^|\/)(deleted|orphaned)\//i.test(name))continue;
      var st=lo+30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true),data=u8.slice(st,st+cs),txt;
      if(m===0)txt=dec.decode(data);
      else if(m===8){
        if(typeof DecompressionStream==='undefined')throw new Error('nodec');
        txt=dec.decode(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
      }else continue;
      out[(name.indexOf('/')>=0&&name.toLowerCase().indexOf('likes/')>=0?'likes_':'')+base]=txt;
    }
    return out;
  }
  async function syLetter(files,say){
    var W=['ratings.csv','watched.csv','watchlist.csv','diary.csv'],txt={};
    say('Letterboxd: leggo i file…');
    for(var i=0;i<files.length;i++){
      var f=files[i],nm=f.name.toLowerCase();
      if(/\.zip$/.test(nm)){var z=await lbUnzip(await f.arrayBuffer(),W);Object.keys(z).forEach(function(k){txt[k]=z[k]})}
      else if(W.indexOf(nm)>=0)txt[nm]=await f.text();
    }
    if(!txt['ratings.csv']&&!txt['watched.csv']&&!txt['watchlist.csv']&&!txt['diary.csv'])throw new Error('nofile');
    var M={};
    function put(row,patch){
      var t=(row.name||'').trim();if(!t)return;
      var y=yr(row.year),k=nrm(t)+'|'+(y||''),o=M[k]||(M[k]={cat:'film',title:t,credit:'',year:y,cover:null,status:'wish',prog:'todo',rating:0});
      Object.keys(patch).forEach(function(x){o[x]=patch[x]});
    }
    lbCsv(txt['watchlist.csv']||'').forEach(function(r){var t=(r.name||'').trim(),k=nrm(t)+'|'+(yr(r.year)||'');if(!M[k])put(r,{status:'wish',prog:'todo'})});
    lbCsv(txt['watched.csv']||'').forEach(function(r){put(r,{status:'own',prog:'done'})});
    lbCsv(txt['ratings.csv']||'').forEach(function(r){var v=parseFloat(r.rating);put(r,{status:'own',prog:'done',rating:v>0?Math.max(1,Math.min(5,Math.round(v))):0})});
    // diary.csv ha la data vera di visione ("Watched Date"): tengo la più recente
    var dated={};
    lbCsv(txt['diary.csv']||'').forEach(function(r){
      var d=String(r['watched date']||'').trim();if(!/^\d{4}-\d{2}-\d{2}$/.test(d))return;
      var k=nrm((r.name||'').trim())+'|'+(yr(r.year)||''),v=parseFloat(r.rating),p={status:'own',prog:'done'};
      if(!M[k]||!M[k].dEnd||M[k].dEnd<d)p.dEnd=d;
      if(v>0&&!(M[k]&&M[k].rating))p.rating=Math.max(1,Math.min(5,Math.round(v)));
      put(r,p);if((r.name||'').trim())dated[k]=1;
    });
    return {list:Object.keys(M).map(function(k){return M[k]}),skipped:0,dated:Object.keys(dated).length};
  }
  function lbDownload(name,text){
    var a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+text],{type:'text/csv;charset=utf-8'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500);
  }
  function lbExport(){
    function q(s){s=String(s==null?'':s);return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s}
    var F=items.filter(function(i){return i.cat==='film'}),seen=F.filter(function(i){return i.status!=='wish'&&(i.prog==='done'||i.rating)}),wl=F.filter(function(i){return i.status==='wish'});
    if(seen.length)lbDownload('letterboxd-film-visti.csv','Title,Year,Rating\n'+seen.map(function(i){return [q(i.title),i.year||'',i.rating||''].join(',')}).join('\n'));
    if(wl.length)setTimeout(function(){lbDownload('letterboxd-watchlist.csv','Title,Year\n'+wl.map(function(i){return [q(i.title),i.year||''].join(',')}).join('\n'))},400);
    sySay(seen.length||wl.length?'Letterboxd: scaricati '+(seen.length?'i '+seen.length+' film visti':'')+(seen.length&&wl.length?' e ':'')+(wl.length?'la watchlist ('+wl.length+')':'')+'. Caricali su letterboxd.com/import (per la watchlist spunta l’opzione “watchlist”).':'Letterboxd: non ho film da esportare.');
  }
  function syOpen(){
    if(!SY.ui){
      var ov=el('div','ov');ov.id='sy';ov.hidden=true;
      var card=el('div','card');card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');card.id='syCard';
      card.appendChild(el('h3',null,'Sincronizza'));
      card.appendChild(el('p','st2','Importo da Discogs e TMDB, oppure invio a loro ciò che manca (con anteprima). Non cancello mai nulla, né qui né sui servizi.'));
      function row(id,t,d){var r=el('div','syrow');r.appendChild(el('b',null,t));r.appendChild(el('span','st2',d));var a=el('div','lkrow');a.id=id;r.appendChild(a);card.appendChild(r);return a}
      var rd=row('syD','Discogs','CD e vinili della collezione e della lista dei desideri.');
      var rt=row('syT','TMDB','Film e serie che hai votato (Visti) e quelli da vedere.');
      var rl=row('syL','Letterboxd','Importa lo zip dei tuoi dati (voti, visti, watchlist e date del diario) oppure esporta i film per il loro import.');
      var lg=el('p','st2');lg.id='syLog';lg.setAttribute('aria-live','polite');card.appendChild(lg);
      var ac=el('div','acts');var cl=el('button','btn','Chiudi');cl.type='button';cl.id='syX';ac.appendChild(cl);card.appendChild(ac);
      ov.id='syov';ov.appendChild(card);document.body.appendChild(ov);
      cl.onclick=function(){ov.hidden=true};
      ov.addEventListener('click',function(e){if(e.target===ov)ov.hidden=true});
      document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!ov.hidden&&!SY.busy)ov.hidden=true});
      SY.ui={ov:ov,rd:rd,rt:rt,rl:rl,lg:lg};
    }
    SY.ui.lg.textContent='';SY.ui.ov.hidden=false;syDraw();
  }
  function sySay(t){if(SY.ui)SY.ui.lg.textContent=t}
  function syBtn(box,txt,fn,cls){var b=el('button','btn'+(cls?' '+cls:''),txt);b.type='button';b.onclick=function(){if(SY.busy)return;fn(b)};box.appendChild(b);return b}
  async function syDraw(){
    var u=SY.ui;u.rd.textContent='';u.rt.textContent='';
    u.rl.textContent='';
    var fi=document.createElement('input');fi.type='file';fi.accept='.zip,.csv';fi.multiple=true;fi.hidden=true;fi.id='lbFile';u.rl.appendChild(fi);
    fi.onchange=function(){var fl=[].slice.call(fi.files);fi.value='';if(fl.length)syRun('Letterboxd',function(say){return syLetter(fl,say)})};
    syBtn(u.rl,'Importa zip Letterboxd',function(){fi.click()});
    syBtn(u.rl,'Esporta per Letterboxd',lbExport);
    var dk=await getKey('discogs'),tk=await getKey('tmdb'),ts=await getKey('tmdb_session');
    syBtn(u.rd,dk?'Sincronizza Discogs':'Collega Discogs',async function(){
      if(!dk){var t=prompt('Incolla il tuo token personale Discogs (discogs.com > Settings > Developers > Generate token). Lo salvo nel tuo account, così vale su tutti i dispositivi.');if(!t)return;await setKey('discogs',t.trim())}
      syRun('Discogs',syDiscogs);
    });
    if(dk)syBtn(u.rd,'Invia a Discogs…',function(){syPush('Discogs')});
    if(ts){
      syBtn(u.rt,'Sincronizza TMDB',function(){syRun('TMDB',syTmdb)});
      syBtn(u.rt,'Invia a TMDB…',function(){syPush('TMDB')});
      syBtn(u.rt,'Scollega',async function(){await setKey('tmdb_session','');KEYS.tmdb_session=null;localStorage.removeItem('k_tmdb_session');try{await SB.from('user_keys').delete().eq('name','tmdb_session')}catch(e){}syDraw()},'g');
    }else if(SY.tmTok){
      var a=el('a','btn','1. Autorizza su TMDB');a.href='https://www.themoviedb.org/authenticate/'+SY.tmTok;a.target='_blank';a.rel='noopener';a.style.textDecoration='none';u.rt.appendChild(a);
      syBtn(u.rt,'2. Ho autorizzato',async function(){
        try{
          sySay('TMDB: confermo il collegamento…');
          var s=await tmReq('/authentication/session/new',{},'POST',{request_token:SY.tmTok});
          if(!s.success)throw new Error('no');
          await setKey('tmdb_session',s.session_id);SY.tmTok=null;await syDraw();syRun('TMDB',syTmdb);
        }catch(e){sySay('Non risulta ancora autorizzato: apri il link, tocca "Approva" su TMDB, poi riprova.')}
      },'p');
    }else{
      syBtn(u.rt,tk?'Collega account TMDB':'Imposta chiave TMDB',async function(){
        var k=await getKey('tmdb');
        if(!k){var t=prompt('Incolla la tua chiave TMDB (themoviedb.org > Impostazioni > API: va bene sia la chiave API sia il token di lettura). Lo salvo nel tuo account.');if(!t)return;await setKey('tmdb',t.trim())}
        try{var r=await tmReq('/authentication/token/new');SY.tmTok=r.request_token;sySay('Apri il link, approva l’accesso su TMDB, poi torna qui e tocca “Ho autorizzato”.');syDraw()}
        catch(e){sySay('TMDB non ha accettato la chiave. Controllala e riprova.')}
      });
    }
  }
  async function syRun(name,fn){
    SY.busy=true;var bs=SY.ui.ov.querySelectorAll('button');bs.forEach(function(b){b.disabled=true});
    try{
      var r=await fn(sySay);
      sySay(name+': applico '+r.list.length+' elementi…');
      var a=await syApply(r.list);
      sySay(name+': '+a.made+' nuovi, '+a.upd+' completati, '+a.same+' già presenti'+(r.dated!=null?(r.dated?' · '+r.dated+' con la data dal diario':' · nessuna data: nello zip non c\u2019è il diario'):'')+(r.skipped?' ('+r.skipped+' saltati: formato diverso da CD e vinile)':'')+'.');
    }catch(e){
      var m=e&&e.message||'';
      sySay(m==='nofile'?'Non trovo ratings.csv, watched.csv o watchlist.csv: scegli lo zip di Letterboxd.':(m==='nodec'||m==='zip'?'Non riesco ad aprire lo zip: prova a estrarlo e scegliere i file .csv.':(m==='notoken'?'Manca la chiave: tocca il pulsante per inserirla.':(e&&e.status===401?name+' non ha accettato la chiave: rimettila e riprova.':(e&&e.status===404?name+': profilo o elenco non trovato.':name+': non sono riuscito a leggere i dati ('+(m||'errore')+'). Riprova tra poco.')))));
    }
    SY.busy=false;SY.ui.ov.querySelectorAll('button').forEach(function(b){b.disabled=false});
  }
  (async function(){
    try{
      if(!window.claude||!window.claude.use){throw new Error('no runtime')}
      db=await window.claude.use('db');
      assets=await window.claude.use('assets');
    }catch(e){db=null}
    await SPREADY;$('look').hidden=false;
    if(localStorage.getItem('sp_new')){localStorage.removeItem('sp_new');showNote('Spotify collegato. Apri un disco e tocca Riproduci su Spotify.')}
    var xb=el('button','pill ic');xb.type='button';xb.setAttribute('aria-label','Esci');xb.innerHTML=IC_EXIT;xb.onclick=async function(){await pendFlush();await SB.auth.signOut();wipeLocal();location.reload()};var vb=el('button','pill ic');vb.id='vistaBtn';vb.type='button';vb.onclick=function(){setVista(is2d()?'3d':'2d')};vb.textContent=is2d()?'3D':'2D';vb.title=is2d()?'Passa agli scaffali 3D':'Passa alla griglia 2D leggera';vb.setAttribute('aria-label',vb.title);$('addBtn').parentNode.appendChild(vb);var tlbH=el('button','pill ic');tlbH.type='button';tlbH.id='toolsBtn';tlbH.title='Strumenti e account';tlbH.setAttribute('aria-label',tlbH.title);tlbH.innerHTML='<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/></svg>';tlbH.onclick=function(){toolsOpen();var h=[].filter.call(document.querySelectorAll('#tools h4'),function(x){return x.textContent==='Account e inviti'})[0];if(h)setTimeout(function(){h.scrollIntoView({block:'start'})},60)};$('addBtn').parentNode.appendChild(tlbH);var syb=el('button','pill ic');syb.type='button';syb.id='syBtn';syb.setAttribute('aria-label','Sincronizza con Discogs e TMDB');syb.innerHTML=IC_SYNC;syb.onclick=syOpen;$('addBtn').parentNode.appendChild(syb);$('addBtn').parentNode.appendChild(xb);topMenu();
    if(!assets)$('coverBox').hidden=true;
    if(!db){clearTimeout(timer);ready=true;showNote('Non riesco a collegarmi al database. Ricarica la pagina.');render();return}
    var first=true,rdT=0,lastSig='';
    db.collection('pieces').onSnapshot(function(snap){
      clearTimeout(timer);ready=true;if(OFFLINE)showNote('Sei offline: le modifiche rapide vengono salvate quando torni online, per il resto puoi solo consultare.');
      items=snap.docs.map(function(d){return Object.assign({id:d.id},d.data())});
      var sig=JSON.stringify(items),same=sig===lastSig;lastSig=sig;
      if(first){enter=true;first=false;render();if(PUB){var pi=new URLSearchParams(location.search).get('i'),pit=pi&&items.filter(function(x){return x.id===pi})[0];if(pit)setTimeout(function(){openCard(pit)},900)}}else if(!same){clearTimeout(rdT);rdT=setTimeout(render,items.length>150?700:120)}
      if(!sweepOnce){sweepOnce=true;pplLoad();if(!PUB&&UID)SB.from('user_keys').select('value').eq('name','tkst').maybeSingle().then(function(r){var v=r&&r.data&&r.data.value;if(v==='A'||v==='B')localStorage.setItem('k_tkst',v)},function(){});if(!PUB&&UID)SB.from('user_keys').select('value').eq('name','snd').maybeSingle().then(function(r){var v=r&&r.data&&r.data.value;if(SFX&&(v==='0'||v==='1')&&(v==='1')!==!!SFX.on)SFX.load(v==='1')},function(){});setTimeout(sweepCovers,2500);setTimeout(loanReminder,3500);setTimeout(recNotice,4200);getKey('goals').then(function(v){if(v){try{localStorage.setItem('goals',v)}catch(e){}}}).catch(function(){});setTimeout(novitaAuto,7000)}
    },function(){clearTimeout(timer);ready=true;showNote('Non riesco a leggere la collezione salvata. Riprova più tardi.');render()});
  })();
})();
