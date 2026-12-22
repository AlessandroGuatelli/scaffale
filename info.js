/* Scaffale: scheda in mini finestra (sinossi, copertina, recensioni) */
(function(){
  var box,tok=0,last;
  var CSS='#info{position:fixed;inset:0;z-index:95;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px}#info[hidden]{display:none}#info .win{width:100%;max-width:520px;max-height:min(84vh,84dvh);overflow-y:auto;overscroll-behavior:contain;background:var(--bg,#16130f);color:var(--ink,#f2ebdd);border:1.5px solid var(--soft,#444);border-radius:20px;padding:16px;box-sizing:border-box;overflow-wrap:anywhere}#info .hd2{position:sticky;top:-16px;z-index:2;margin:-16px -16px 0;padding:16px 16px 8px;background:var(--bg,#16130f);display:flex;justify-content:space-between;align-items:flex-start;gap:10px}#info h3{margin:0;font-size:20px}#info h4{margin:18px 0 6px}#info img{display:block;width:150px;max-width:45%;height:auto;border-radius:10px;margin:12px auto}#info p{margin:8px 0;white-space:pre-line;line-height:1.5}#info .mu{color:var(--mute,#999);font-size:13px}#info .irv{border-top:1px solid var(--soft,#444);padding:10px 0}#info ol{padding-left:22px;margin:6px 0}#info .ac{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}#info a{color:inherit}#info .trb{background:none;border:0;padding:0;min-height:36px;color:var(--mute,#999);font:inherit;font-size:13px;text-decoration:underline}#info .ac a{display:inline-flex;align-items:center;text-decoration:none}';
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function plain(h){var d=new DOMParser().parseFromString(String(h||'').replace(/<br\s*\/?>/gi,'\n').replace(/<\/p>/gi,'\n'),'text/html');return (d.body.textContent||'').replace(/\n{3,}/g,'\n\n').trim()}
  function cut(t,n){return t.length>n?t.slice(0,n).replace(/\s\S*$/,'')+'\u2026':t}
  function web(u){return typeof u==='string'&&/^https:\/\//.test(u)}
  function get(u,o){return fetch(u,o).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})}
  function ani(it){return get('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:'query($s:String){Media(search:$s,type:MANGA){siteUrl title{romaji english} coverImage{large} description(asHtml:false) averageScore volumes reviews(perPage:4,sort:RATING_DESC){nodes{summary score siteUrl user{name}}}}}',variables:{s:it.title}})}).then(function(d){
    var m=d.data&&d.data.Media;if(!m)return null;
    return {lang:'en',title:m.title.english||m.title.romaji,img:m.coverImage&&m.coverImage.large,text:plain(m.description),meta:[m.averageScore?'Voto AniList '+m.averageScore+'/100':'',m.volumes?m.volumes+' volumi':''],src:'AniList',url:m.siteUrl,
      reviews:((m.reviews&&m.reviews.nodes)||[]).map(function(r){return {who:r.user&&r.user.name,vote:r.score+'/100',text:r.summary,url:r.siteUrl}})}})}
  function books(it){
    var q=encodeURIComponent('intitle:'+it.title+(it.credit?' inauthor:'+it.credit:''));
    function ask(x){return get('https://www.googleapis.com/books/v1/volumes?maxResults=5&printType=books&q='+q+x).then(function(d){var a=(d.items||[]).map(function(i){return i.volumeInfo});return a.filter(function(v){return v.description})[0]||a[0]||null})}
    return ask('&langRestrict=it').then(function(v){return v&&v.description?v:ask('').then(function(w){return w||v})}).then(function(v){
      if(!v)return null;
      return {lang:v.language==='en'?'en':'it',title:v.title,img:v.imageLinks&&String(v.imageLinks.thumbnail||'').replace(/^http:/,'https:'),text:plain(v.description),meta:[(v.authors||[]).join(', '),String(v.publishedDate||'').slice(0,4),v.pageCount?v.pageCount+' pagine':'',v.averageRating?'Voto '+v.averageRating+'/5 ('+(v.ratingsCount||0)+')':''],src:'Google Books',url:v.infoLink&&v.infoLink.replace(/^http:/,'https:'),reviews:[]}})}
  function wiki(q){return get('https://it.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=1&prop=extracts%7Cinfo%7Cpageimages&exintro=1&explaintext=1&inprop=url&piprop=thumbnail&pithumbsize=300&gsrsearch='+encodeURIComponent(q)).then(function(d){
    var p=d.query&&d.query.pages&&Object.values(d.query.pages)[0];if(!p)return null;
    return {title:p.title,img:p.thumbnail&&p.thumbnail.source,text:p.extract||'',meta:[],src:'Wikipedia',url:p.fullurl,reviews:[]}})}
  function screen(it,tm){
    var kind=it.cat==='film'?'movie':'tv',q={query:it.title,language:'it-IT'};if(it.year)q[kind==='movie'?'year':'first_air_date_year']=it.year;
    return tm('/search/'+kind,q).then(function(d){
      var r=d&&d.results&&d.results[0];if(!r)return null;
      return tm('/'+kind+'/'+r.id+'/reviews',{language:'en-US'}).catch(function(){return null}).then(function(v){
        return {title:r.title||r.name,img:r.poster_path&&'https://image.tmdb.org/t/p/w300'+r.poster_path,text:r.overview||'',meta:[String(r.release_date||r.first_air_date||'').slice(0,4),r.vote_average?'Voto TMDB '+r.vote_average.toFixed(1)+'/10':''],src:'TMDB',url:'https://www.themoviedb.org/'+kind+'/'+r.id,tmdb:true,
          reviews:((v&&v.results)||[]).slice(0,4).map(function(x){var n=x.author_details&&x.author_details.rating;return {who:x.author,vote:n?n+'/10':'',text:x.content,url:x.url}})}})
    }).catch(function(){return null}).then(function(res){
      if(res&&res.text)return res;
      return wiki(it.title+' '+(it.cat==='film'?'film':'serie televisiva')+' '+(it.year||'')).then(function(w){if(w&&res){w.reviews=res.reviews;w.tmdb=res.tmdb}return w||res})})}
  function album(it){
    return get('https://itunes.apple.com/search?media=music&entity=album&country=IT&limit=5&term='+encodeURIComponent((it.title+' '+(it.credit||'')).trim())).then(function(d){
      var a=d.results&&d.results[0];
      var tr=a?get('https://itunes.apple.com/lookup?id='+a.collectionId+'&entity=song&country=IT').then(function(x){return (x.results||[]).filter(function(s){return s.wrapperType==='track'}).map(function(s){return s.trackName})}).catch(function(){return []}):Promise.resolve([]);
      return Promise.all([tr,wiki((it.title+' album '+(it.credit||'')).trim()).catch(function(){return null})]).then(function(z){
        var t=z[0],w=z[1];if(!a&&!w)return null;
        return {title:a?a.collectionName:w.title,img:a?String(a.artworkUrl100||'').replace('100x100','400x400'):w.img,text:w?w.text:'',meta:a?[a.artistName,String(a.releaseDate||'').slice(0,4),a.primaryGenreName]:[],src:w?'Wikipedia e iTunes':'iTunes',url:w?w.url:a.collectionViewUrl,tracks:t,reviews:[]}})})}
  /* traduzione: prima quella del browser (se c'è), poi MyMemory */
  var TKEY='tr_it',TC={};try{TC=JSON.parse(localStorage.getItem(TKEY)||'{}')}catch(e){}
  var device;
  function onDevice(){if(!('Translator' in window))return Promise.resolve(null);
    if(!device)device=window.Translator.availability({sourceLanguage:'en',targetLanguage:'it'}).then(function(a){return a!=='available'?null:window.Translator.create({sourceLanguage:'en',targetLanguage:'it'})}).catch(function(){device=null;return null});
    return device}
  function chunks(t){
    var enc=new TextEncoder(),out=[],cur='';
    (t.match(/[^.!?\n]+[.!?]*\s*|[.!?\n]+\s*/g)||[t]).forEach(function(p){
      var parts=enc.encode(p).length>450?(p.match(/[\s\S]{1,140}(\s|$)|[\s\S]{1,140}/g)||[p]):[p];
      parts.forEach(function(x){if(enc.encode(cur+x).length>450&&cur){out.push(cur);cur=''}cur+=x})});
    if(cur.trim())out.push(cur);return out}
  function remote(t){
    return chunks(t).reduce(function(p,c){return p.then(function(acc){
      return get('https://api.mymemory.translated.net/get?langpair=en%7Cit&q='+encodeURIComponent(c.trim())).then(function(d){
        var v=d&&d.responseData&&d.responseData.translatedText;
        if(Number(d.responseStatus)!==200||d.quotaFinished||!v)throw new Error('quota');
        acc.push(plain(v)+(/\n\s*$/.test(c)?'\n':' '));return acc})})},Promise.resolve([])).then(function(a){return a.join('').trim()})}
  function translate(t){
    if(TC[t])return Promise.resolve(TC[t]);
    return onDevice().then(function(d){return d?d.translate(t).catch(function(){return remote(t)}):remote(t)}).then(function(v){
      TC[t]=v;var k=Object.keys(TC);if(k.length>60)delete TC[k[0]];try{localStorage.setItem(TKEY,JSON.stringify(TC))}catch(e){}return v})}
  /* paragrafo inglese con traduzione e ritorno all'originale */
  function english(host,p,original,auto){
    var b=el('button','trb','Traduci in italiano'),it=null,shown=false,msg=el('span','mu');b.type='button';
    function run(){b.disabled=true;msg.textContent=' Traduco\u2026';
      translate(original).then(function(v){it=v;shown=true;p.textContent=v;b.textContent='Mostra originale';msg.textContent=' Traduzione automatica';b.disabled=false})
        .catch(function(){msg.textContent=' Traduzione non disponibile ora (limite giornaliero). Riprova domani.';b.disabled=false})}
    b.onclick=function(){if(it===null)return run();shown=!shown;p.textContent=shown?it:original;b.textContent=shown?'Mostra originale':'Mostra traduzione';msg.textContent=shown?' Traduzione automatica':''};
    host.appendChild(b);host.appendChild(msg);if(auto)run();
  }
  function close(){tok++;box.hidden=true;if(last&&last.focus)last.focus()}
  var styled=false;
  window.Info={translate:translate,open:function(it,ctx,host){
    if(!styled){styled=true;var st=el('style');st.textContent=CSS+CSS.replace(/#info\{[^}]*\}|#info\[hidden\]\{[^}]*\}/g,'').replace(/#info /g,'.ifw ');document.head.appendChild(st)}
    if(!host&&!box){
      box=el('div');box.id='info';box.hidden=true;document.body.appendChild(box);
      box.addEventListener('click',function(e){if(e.target===box)close()});
      window.addEventListener('keydown',function(e){if(e.key==='Escape'&&!box.hidden){e.stopImmediatePropagation();close()}},true);
    }
    var my=host?0:++tok,w;
    function gone(){return host?!host.isConnected:my!==tok}
    if(host){w=host;w.classList.add('ifw')}
    else{
      last=document.activeElement;box.hidden=false;box.textContent='';
      w=el('div','win');w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-label',it.title);box.appendChild(w);
      var hd=el('div','hd2');hd.appendChild(el('h3','',it.title));var x=el('button','pill ic','\u2715');x.type='button';x.setAttribute('aria-label','Chiudi');x.onclick=close;hd.appendChild(x);w.appendChild(hd);x.focus();
    }
    var body=el('div');body.appendChild(el('p','mu','Cerco\u2026'));w.appendChild(body);
    var ac=el('div','ac');w.appendChild(ac);
    function link(t,u){var a=el('a','pill',t);a.href=u;a.target='_blank';a.rel='noopener';ac.appendChild(a)}
    var q=encodeURIComponent((it.title+' '+(it.credit||'')).trim()),music=it.cat==='cd'||it.cat==='vinili';
    if(music)link(it.spotifyUrl?'Apri su Spotify':'Cerca su Spotify',ctx.link);
    link('Recensioni sul web','https://www.google.com/search?q='+q+'+'+encodeURIComponent(({libri:'libro',manga:'manga',film:'film',serie:'serie tv',cd:'album',vinili:'album'}[it.cat]||'')+' recensione'));
    if(it.cat==='libri')link('Goodreads','https://www.goodreads.com/search?q='+q);
    if(it.cat==='film')link('Letterboxd','https://letterboxd.com/search/'+encodeURIComponent(it.title)+'/');
    var p=it.cat==='manga'?ani(it):it.cat==='libri'?books(it):music?album(it):screen(it,ctx.tm);
    p.then(function(r){
      if(gone())return;body.textContent='';
      if(!r){body.appendChild(el('p','mu','Non ho trovato nulla con questo titolo. Prova i collegamenti qui sotto.'));return}
      if(web(r.img)){var i=el('img');i.alt='';i.src=r.img;body.appendChild(i)}
      var meta=r.meta.filter(Boolean).join(' \u00b7 ');
      body.appendChild(el('div','mu',(r.title&&r.title!==it.title?'Trovato: '+r.title+(meta?' \u00b7 ':''):'')+meta));
      var sy=el('p','',r.text?cut(r.text,1400):'Nessuna sinossi disponibile.');body.appendChild(sy);
      if(r.text&&r.lang==='en')english(body,sy,cut(r.text,1400),true);
      if(r.tracks&&r.tracks.length){body.appendChild(el('h4','','Tracce'));var ol=el('ol');r.tracks.forEach(function(t){ol.appendChild(el('li','',t))});body.appendChild(ol)}
      body.appendChild(el('h4','','Recensioni'));
      if(!r.reviews.length)body.appendChild(el('p','mu',(it.cat==='film'||it.cat==='serie')&&!r.tmdb?'Per leggerle qui serve la chiave TMDB (Strumenti). Intanto usa i collegamenti qui sotto.':'Nessuna recensione da mostrare qui: usa i collegamenti qui sotto.'));
      r.reviews.forEach(function(v){var d=el('div','irv');d.appendChild(el('b','',(v.who||'Anonimo')+(v.vote?' \u00b7 '+v.vote:'')));var tx=cut(plain(v.text),420),rp=el('p','',tx);d.appendChild(rp);english(d,rp,tx,false);d.appendChild(el('br'));if(web(v.url)){var a=el('a','mu','Leggi tutta');a.href=v.url;a.target='_blank';a.rel='noopener';d.appendChild(a)}body.appendChild(d)});
      var s=el('p','mu','Fonte: ');if(web(r.url)){var a=el('a','',r.src);a.href=r.url;a.target='_blank';a.rel='noopener';s.appendChild(a)}else s.appendChild(document.createTextNode(r.src));body.appendChild(s);
      if(r.tmdb)body.appendChild(el('p','mu','This product uses the TMDB API but is not endorsed or certified by TMDB.'));
    }).catch(function(){if(gone())return;body.textContent='';body.appendChild(el('p','mu','Il servizio non risponde. Riprova tra poco o usa i collegamenti qui sotto.'))});
  }};
})();
