/* temi colore: da sfondo + accento ricavo tutto il resto, controllando il contrasto */
(function(){
  var PRE=[['Sera','#16130f','#E5C07B'],['Carta','#F3EEE4','#8A5A12'],['Notte blu','#0E1524','#7FB4FF'],['Bosco','#101A14','#9BD19B'],
    ['Prugna','#1B1220','#E59BD3'],['Ciliegia','#1E1012','#FF9A92'],['Oceano','#E9F2F5','#0F6272'],['Confetto','#FBEFF2','#A2305B'],['Nero puro','#000000','#FFFFFF']];
  function rgb(h){h=h.replace('#','');return [0,2,4].map(function(i){return parseInt(h.substr(i,2),16)})}
  function hex(c){return '#'+c.map(function(v){return ('0'+Math.round(Math.max(0,Math.min(255,v))).toString(16)).slice(-2)}).join('')}
  function lum(h){var c=rgb(h).map(function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*c[0]+.7152*c[1]+.0722*c[2]}
  function ratio(a,b){var x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
  function mix(a,b,t){var x=rgb(a),y=rgb(b);return hex(x.map(function(v,i){return v+(y[i]-v)*t}))}
  /* avvicina c a verso finché si legge su tutti i fondi */
  function readable(c,bgs,toward,min){for(var i=0;i<=20;i++){var k=mix(c,toward,i/20);if(bgs.every(function(b){return ratio(k,b)>=min}))return k}return toward}
  function derive(bg,acc){
    var light=ratio(bg,'#000000')>ratio(bg,'#ffffff'),end=light?'#ffffff':'#000000',fixed=bg;
    var ink=light?'#1a1712':'#f4efe4';
    for(var i=0;i<=20&&ratio(ink,mix(fixed,ink,.14))<7;i++)fixed=mix(bg,end,i/20);
    bg=fixed;
    var card=mix(bg,ink,.055),raise=mix(bg,ink,.11),bgs=[bg,card,raise];
    var mute=readable(mix(ink,bg,.42),bgs,ink,4.6);
    var accent=readable(acc,bgs,ink,4.6);
    return {light:light,bg:bg,ink:ink,card:card,raise:raise,mute:mute,accent:accent,
      onink:bg,onaccent:ratio('#111111',accent)>ratio('#ffffff',accent)?'#111111':'#ffffff',
      line:'rgba('+rgb(ink).join(',')+',.42)',soft:'rgba('+rgb(ink).join(',')+',.14)',
      danger:readable(light?'#B3261E':'#FF8A80',bgs,ink,4.6),adjusted:fixed.toLowerCase()!==arguments[0].toLowerCase()};
  }
  function ok(v){return /^#[0-9a-f]{6}$/i.test(v||'')}
  function load(){
    try{var t=JSON.parse(localStorage.getItem('sc_tema')||'null');if(t&&ok(t.bg)&&ok(t.accent))return t}catch(e){}
    var old=null;try{old=localStorage.getItem('sc_theme')}catch(e){}
    var p=PRE[old==='light'?1:0];return {bg:p[1],accent:p[2]};
  }
  var cur=load();
  function apply(t,save){
    cur={bg:t.bg,accent:t.accent};
    var d=derive(t.bg,t.accent),r=document.documentElement;
    ['bg','ink','card','raise','mute','accent','onink','onaccent','line','soft','danger'].forEach(function(k){r.style.setProperty('--'+k,d[k])});
    r.setAttribute('data-theme',d.light?'light':'dark');
    var m=document.querySelector('meta[name=theme-color]');if(m)m.content=d.bg;
    if(save){try{localStorage.setItem('sc_tema',JSON.stringify(cur))}catch(e){}}
    return d;
  }
  var box=null;
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
  function open(){
    if(box){box.remove();box=null}
    box=el('div','tmv');box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Colori');
    var w=el('div','tmw');box.appendChild(w);
    var hd=el('div','tmh');hd.appendChild(el('h3','','Colori'));var x=el('button','pill ic','\u2715');x.type='button';x.setAttribute('aria-label','Chiudi');x.onclick=close;hd.appendChild(x);w.appendChild(hd);
    var g=el('div','tmg');w.appendChild(g);
    var bgI=el('input'),acI=el('input'),note=el('p','sub');
    PRE.forEach(function(p){
      var b=el('button','tmp');b.type='button';var d=derive(p[1],p[2]);
      b.style.background=d.bg;b.style.color=d.ink;b.appendChild(el('span','',p[0]));var dot=el('i');dot.style.background=d.accent;b.appendChild(dot);
      b.dataset.k=p[1]+p[2];
      b.onclick=function(){set(p[1],p[2])};g.appendChild(b);
    });
    w.appendChild(el('h4','','Personalizzato'));
    var row=el('div','tmc');w.appendChild(row);
    [[bgI,'Sfondo'],[acI,'Accento']].forEach(function(a){var l=el('label','',a[1]);a[0].type='color';l.appendChild(a[0]);row.appendChild(l);a[0].oninput=function(){set(bgI.value,acI.value)}});
    w.appendChild(note);
    note.setAttribute('role','status');
    function mark(){[].forEach.call(g.children,function(b){b.setAttribute('aria-pressed',String(b.dataset.k===cur.bg+cur.accent))})}
    function set(bg,ac){var d=apply({bg:bg,accent:ac},true);bgI.value=bg.toLowerCase();acI.value=ac.toLowerCase();
      note.textContent=(d.adjusted?'Ho ritoccato lo sfondo scelto, altrimenti le scritte si leggevano male. ':'')+'Testi e pulsanti si adattano da soli.';mark()}
    bgI.value=cur.bg.toLowerCase();acI.value=cur.accent.toLowerCase();mark();
    box.onclick=function(e){if(e.target===box)close()};
    document.body.appendChild(box);x.focus();
  }
  function close(){if(box){box.remove();box=null}}
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
  apply(cur);
  window.Temi={open:open,apply:apply,derive:derive,ratio:ratio,presets:PRE};
})();
