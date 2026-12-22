/* Scaffale: funzionamento offline */
var V='scaffale-v31';
var CORE=['./','index.html','temi.js','app.js','spazi.js','stanza.js','info.js','privacy.html','manifest.webmanifest','icon.svg','icon-32.png','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return Promise.all(CORE.map(function(u){return c.add(u).catch(function(){})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
  var r=e.request;if(r.method!=='GET')return;
  var u=new URL(r.url),same=u.origin===location.origin,cdn=/(^|\.)(cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname);
  var cover=/\/storage\/v1\/object\/public\/covers\//.test(u.pathname);
  if(!(same||cdn||cover))return;
  e.respondWith(caches.open(V).then(function(c){
    return c.match(r,{ignoreSearch:same}).then(function(hit){
      var net=fetch(r,same?{cache:'no-cache'}:undefined).then(function(res){if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res}).catch(function(){return hit});
      if(!hit||!same)return hit||net;
      // i file del sito: prima la rete (così gli aggiornamenti si vedono subito), la copia salvata se è lenta o assente
      return Promise.race([net,new Promise(function(ok){setTimeout(function(){ok(hit)},3000)})]);
    });
  }));
});
