/* Scaffale: La tua stanza (home facoltativa) */
(function(){
  var CSS='.a-app[data-v=stanza]{gap:0}'
  +'.rm{flex:1;min-height:0;display:flex;flex-direction:column;gap:10px;padding:12px;border-radius:24px;overflow:hidden;color:#f3e9d8;background:radial-gradient(120% 70% at 50% 0,#4a3527,#1d1511 75%)}'
  +'.rm button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;min-height:0}'
  +'.rm button:focus-visible{outline:2px solid #ffd98a;outline-offset:2px}'
  +'.rm .rm-win{position:relative;flex:1.5;min-height:0;border:7px solid #5d412c;border-radius:130px 130px 12px 12px;overflow:hidden;background:#0b1024;box-shadow:0 10px 26px rgba(0,0,0,.45)}'
  +'.rm canvas{position:absolute;inset:0;width:100%;height:100%;display:block}'
  +'.rm .rm-tools{position:absolute;left:0;right:0;bottom:8px;display:flex;gap:6px;justify-content:center}.rm button.rm-pick{padding:7px 14px;border-radius:99px;background:rgba(0,0,0,.45);font-size:12px;font-weight:600;white-space:nowrap}.rm button.rm-pick[aria-pressed=true]{background:#f3e9d8;color:#241a12}'
  +'.rm .rm-shelf{flex:1;min-height:0;display:flex;align-items:flex-end;justify-content:center;gap:4px;overflow:hidden;border-bottom:8px solid #6b4a30;box-shadow:0 8px 10px -6px rgba(0,0,0,.6)}'
  +'.rm .rm-shelf button.rm-spine{flex:none;border-radius:4px 4px 0 0;writing-mode:vertical-rl;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:12px;font-weight:600;line-height:1;padding:7px 0;box-shadow:inset 3px 0 6px rgba(255,255,255,.16),inset -3px 0 6px rgba(0,0,0,.35);transition:transform .25s}'
  +'.rm .rm-media{flex:1;min-height:0;display:flex;gap:12px}'
  +'.rm button.rm-thing{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:4px;transition:transform .25s}'
  +'.rm .rm-stage{flex:1;min-height:0;width:100%;container-type:size;display:flex;align-items:center;justify-content:center}'
  +'.rm .rm-disc{width:min(100cqw,100cqh);height:min(100cqw,100cqh);border-radius:50%;position:relative;background:repeating-radial-gradient(circle,#101012 0 2px,#242428 3px 4px);animation:rmspin 9s linear infinite}@keyframes rmspin{to{transform:rotate(360deg)}}'
  +'.rm .rm-lbl{position:absolute;inset:27%;border-radius:50%;overflow:hidden}.rm .rm-lbl .cv,.rm .rm-scr .cv{width:100%;height:100%;border-radius:0}.rm .rm-lbl img,.rm .rm-scr img{width:100%;height:100%;object-fit:cover}.rm .rm-lbl .ci,.rm .rm-lbl .dk{display:none}'
  +'.rm .rm-scr{width:min(100cqw,150cqh);height:min(100cqh,66.6cqw);border:5px solid #0b0a0c;border-radius:10px;overflow:hidden;background:#111;box-shadow:0 0 26px rgba(130,165,255,.35)}.rm .rm-scr img{object-position:50% 25%}'
  +'.rm .rm-cap{flex:none;max-width:100%;font-size:12px;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
  +'.rm .rm-shelf button.rm-up,.rm button.rm-up{transform:translateY(-10px) scale(1.04)}'
  +'.rm .rm-cats{flex:none;display:grid;grid-template-columns:repeat(6,1fr);gap:4px}.rm .rm-cats button{min-width:0;min-height:36px;border-radius:10px;background:rgba(255,255,255,.08);font-size:11px;font-weight:600;overflow:hidden}'
  
  +'@media(min-width:900px){.rm{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr) minmax(0,1.1fr) auto;column-gap:28px;padding:24px}.rm .rm-win{grid-column:1;grid-row:1/4;border-radius:220px 220px 14px 14px}.rm .rm-shelf{grid-column:2;grid-row:1}.rm .rm-media{grid-column:2;grid-row:2}.rm .rm-cats{grid-column:2;grid-row:3}}'
  +'html.lite .rm .rm-disc{animation:none}@media(prefers-reduced-motion:reduce){.rm .rm-disc{animation:none}}';
  var SCENES=[['pioggia','Pioggia'],['camino','Camino'],['stelle','Stelle'],['neve','Neve']];
  var styled=false,ro=null,snd=null,soundOn=false,watch=0;
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function btn(c,label,fn){var b=el('button',c);b.type='button';if(label)b.setAttribute('aria-label',label);b.onclick=fn;return b}
  function hash(s){var n=0;s=String(s);for(var i=0;i<s.length;i++)n=(n*31+s.charCodeAt(i))>>>0;return n}
  function scene(){var s=localStorage.getItem('stanzaScena');return SCENES.some(function(x){return x[0]===s})?s:'pioggia'}
  function still(){return document.documentElement.classList.contains('lite')||matchMedia('(prefers-reduced-motion:reduce)').matches}

  /* paesaggio animato: si ferma da solo quando il canvas esce dalla pagina */
  function paint(cv,name){
    var g=cv.getContext('2d'),P=[],W=0,H=0,t=0,last=0;
    function rnd(a,b){return a+Math.random()*(b-a)}
    function size(){var d=Math.min(2,window.devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;if(w===W&&h===H)return;W=w;H=h;cv.width=w*d;cv.height=h*d;g.setTransform(d,0,0,d,0,0);P=[];var n={pioggia:110,camino:70,stelle:120,neve:90}[name];for(var i=0;i<n;i++)P.push({x:rnd(0,w),y:rnd(0,h),v:rnd(.4,1),r:rnd(.5,2.4),a:rnd(0,6.28),l:rnd(0,1)})}
    function sky(a,b){var l=g.createLinearGradient(0,0,0,H);l.addColorStop(0,a);l.addColorStop(1,b);g.fillStyle=l;g.fillRect(0,0,W,H)}
    function hill(y,amp,col,ph){g.fillStyle=col;g.beginPath();g.moveTo(0,H);for(var x=0;x<=W+8;x+=8)g.lineTo(x,H*y+Math.sin(x/W*5+ph)*H*amp+Math.sin(x/W*13+ph*2)*H*amp*.3);g.lineTo(W,H);g.fill()}
    function frame(now){
      if(!cv.isConnected)return;
      if(!still())requestAnimationFrame(frame);
      if(now-last<30&&W===cv.clientWidth)return;last=now;size();if(!W)return;t+=.016;
      g.globalCompositeOperation='source-over';
      if(name==='pioggia'){sky('#17233b','#4a6078');hill(.68,.06,'#1c2b3a',1);hill(.8,.04,'#101a24',4);g.strokeStyle='rgba(200,225,255,.45)';g.lineWidth=1;g.beginPath();P.forEach(function(p){p.y+=p.v*9;p.x-=p.v;if(p.y>H){p.y=-14;p.x=rnd(0,W*1.2)}g.moveTo(p.x,p.y);g.lineTo(p.x-1.4,p.y+9*p.v+4)});g.stroke()}
      else if(name==='neve'){sky('#27324f','#8c9ab8');hill(.7,.07,'#c9d3e6',2);hill(.83,.04,'#eef2fa',5);g.fillStyle='#fff';P.forEach(function(p){p.y+=p.v*.7;p.x+=Math.sin(t+p.a)*.35;if(p.y>H){p.y=-4;p.x=rnd(0,W)}g.globalAlpha=.4+p.l*.6;g.beginPath();g.arc(p.x,p.y,p.r,0,7);g.fill()});g.globalAlpha=1}
      else if(name==='stelle'){sky('#03051a','#22305c');g.fillStyle='#fff';P.forEach(function(p){g.globalAlpha=.25+.7*Math.abs(Math.sin(t*p.v+p.a));g.beginPath();g.arc(p.x,p.y*.8,p.r*.6,0,7);g.fill()});g.globalAlpha=1;g.fillStyle='#eef0ff';g.shadowColor='#cdd5ff';g.shadowBlur=24;g.beginPath();g.arc(W*.74,H*.24,Math.min(W,H)*.07,0,7);g.fill();g.shadowBlur=0;var s=(t%9)/.8;if(s<1){g.strokeStyle='rgba(255,255,255,'+(1-s)+')';g.beginPath();g.moveTo(W*(.15+s*.35),H*(.1+s*.18));g.lineTo(W*(.15+s*.35)-34,H*(.1+s*.18)-17);g.stroke()}hill(.74,.07,'#0b1030',3);hill(.86,.04,'#05081a',6)}
      else{sky('#120806','#2a110a');var by=H*.9,gl=g.createRadialGradient(W/2,by,0,W/2,by,Math.max(W,H)*.7);gl.addColorStop(0,'rgba(255,130,40,'+(.42+.06*Math.sin(t*7)+.04*Math.sin(t*13))+')');gl.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gl;g.fillRect(0,0,W,H);g.globalCompositeOperation='lighter';P.forEach(function(p,i){p.l+=.008+p.v*.012;if(p.l>1){p.l=0;p.x=W/2+rnd(-1,1)*W*.17;p.a=rnd(0,6.28)}var k=1-p.l,x=p.x+Math.sin(t*2+p.a)*9*p.l+(W/2-p.x)*p.l*.6,y=by-p.l*H*(i%9===0?.75:.34);g.fillStyle=i%9===0?'rgba(255,200,110,'+k+')':'rgba(255,'+(90+k*130|0)+',30,'+k*.3+')';g.beginPath();g.arc(x,y,i%9===0?1.4:k*Math.min(W*.07,26),0,7);g.fill()});g.globalCompositeOperation='source-over';g.strokeStyle='#3a2012';g.lineWidth=11;g.lineCap='round';g.beginPath();g.moveTo(W*.3,by+9);g.lineTo(W*.68,by-2);g.moveTo(W*.32,by-2);g.lineTo(W*.7,by+9);g.stroke()}
    }
    requestAnimationFrame(frame);
  }

  /* suoni generati sul momento, solo se li accendi */
  function sound(){
    var A=window.AudioContext||window.webkitAudioContext;if(!A)return null;
    var c=new A(),out=c.createGain(),nodes=[],timer=0;out.gain.value=0;out.connect(c.destination);
    function noise(brown){var n=c.sampleRate*3,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0),l=0;for(var i=0;i<n;i++){var w=Math.random()*2-1;if(brown){l=(l+.02*w)/1.02;d[i]=l*3.5}else d[i]=w}var s=c.createBufferSource();s.buffer=b;s.loop=true;s.start();nodes.push(s);return s}
    function filt(type,f){var x=c.createBiquadFilter();x.type=type;x.frequency.value=f;return x}
    function chain(a){for(var i=1;i<a.length;i++)a[i-1].connect(a[i]);a[a.length-1].connect(out)}
    function vol(v){var x=c.createGain();x.gain.value=v;return x}
    function lfo(target,f,depth){var o=c.createOscillator(),d=vol(depth);o.frequency.value=f;o.connect(d);d.connect(target);o.start();nodes.push(o)}
    function tone(f,at,v,len){var o=c.createOscillator(),x=vol(0);o.frequency.value=f;x.gain.setValueAtTime(0,at);x.gain.linearRampToValueAtTime(v,at+.02);x.gain.exponentialRampToValueAtTime(.0001,at+len);o.connect(x);x.connect(c.destination);o.start(at);o.stop(at+len)}
    function stop(){clearInterval(timer);nodes.forEach(function(n){try{n.stop();n.disconnect()}catch(e){}});nodes=[]}
    return{
      play:function(name){stop();c.resume();
        if(name==='pioggia')chain([noise(),filt('highpass',500),filt('lowpass',2600),vol(.16)]);
        else if(name==='camino'){chain([noise(true),filt('lowpass',500),vol(.5)]);timer=setInterval(function(){if(Math.random()<.55)tone(900+Math.random()*2600,c.currentTime+Math.random()*.2,.015+Math.random()*.04,.03)},190)}
        else if(name==='neve'){var f=filt('bandpass',380),v=vol(.22);chain([noise(true),f,v]);lfo(f.frequency,.07,160)}
        else{[110,165,220.5].forEach(function(hz,i){var o=c.createOscillator(),v=vol(.035/(i+1));o.frequency.value=hz;o.connect(v);v.connect(out);lfo(v.gain,.05+i*.03,.012/(i+1));o.start();nodes.push(o)})}
        out.gain.cancelScheduledValues(c.currentTime);out.gain.setTargetAtTime(1,c.currentTime,.8)},
      mute:function(){stop();out.gain.value=0},
      pause:function(){c.suspend()},resume:function(){c.resume()}
    };
  }
  function hush(){soundOn=false;clearInterval(watch);if(snd)snd.mute()}
  document.addEventListener('visibilitychange',function(){if(snd&&soundOn){if(document.hidden)snd.pause();else snd.resume()}});

  window.Stanza={render:function(box,C){
    if(!styled){styled=true;var st=el('style');st.textContent=CSS;document.head.appendChild(st)}
    var rm=el('section','rm');rm.setAttribute('aria-label','La tua stanza');box.appendChild(rm);
    /* prima quello che stai leggendo o guardando, poi i più recenti */
    function list(ids){return C.items.filter(function(i){return ids.indexOf(i.cat)>=0&&(i.status||'own')!=='wish'}).sort(function(a,b){return (b.prog==='doing')-(a.prog==='doing')||(b.createdAt||0)-(a.createdAt||0)})}
    function take(node,it){node.classList.add('rm-up');setTimeout(function(){node.classList.remove('rm-up');C.open(it)},220)}
    var win=el('div','rm-win'),cv=el('canvas'),tools=el('div','rm-tools');
    var pick=btn('rm-pick','Cambia paesaggio',function(){var i=SCENES.map(function(s){return s[0]}).indexOf(scene());localStorage.setItem('stanzaScena',SCENES[(i+1)%SCENES.length][0]);view();if(soundOn)snd.play(scene())});
    var sb=btn('rm-pick','Suono d\u2019ambiente',function(){if(soundOn)hush();else{snd=snd||sound();if(!snd)return;soundOn=true;snd.play(scene());clearInterval(watch);watch=setInterval(function(){if(!document.querySelector('.rm'))hush()},400)}press()});
    function press(){sb.textContent=soundOn?'\ud83d\udd0a Suono':'\ud83d\udd07 Suono';sb.setAttribute('aria-pressed',soundOn)}
    press();tools.appendChild(pick);tools.appendChild(sb);win.appendChild(cv);win.appendChild(tools);rm.appendChild(win);
    function view(){var n=el('canvas');win.replaceChild(n,cv);cv=n;var s=SCENES.filter(function(x){return x[0]===scene()})[0];pick.textContent=s[1]+' \u21bb';paint(cv,s[0])}
    view();
    var shelf=el('div','rm-shelf');rm.appendChild(shelf);
    var media=el('div','rm-media');rm.appendChild(media);
    function thing(ids,kind,label,empty,addCat){
      var it=list(ids)[0],b=btn('rm-thing',it?label+': '+it.title:empty,function(){if(it)take(b,it);else C.add(addCat)}),stage=el('span','rm-stage'),o=el('span',kind);
      if(kind==='rm-disc'){var l=el('span','rm-lbl');if(it)l.appendChild(C.cover(it));o.appendChild(l)}else if(it)o.appendChild(C.cover(it));
      stage.appendChild(o);b.appendChild(stage);b.appendChild(el('span','rm-cap',it?it.title:empty));media.appendChild(b);
    }
    thing(['vinili','cd'],'rm-disc','Sul piatto','+ Aggiungi un disco','vinili');
    thing(['film','serie'],'rm-scr','In TV','+ Aggiungi un film','film');
    var cats=el('div','rm-cats');C.cats.forEach(function(c){if(['libri','manga','film','serie','cd','vinili'].indexOf(c.id)<0)return;var b=btn('','Apri '+c.name,function(){C.go(c.id)});b.textContent=c.short;cats.appendChild(b)});rm.appendChild(cats);
    /* pochi dorsi, larghi e centrati */
    var lastW=0,lastH=0;
    function fill(){
      var W=shelf.clientWidth,H=shelf.clientHeight-10;if(!rm.isConnected||!W||(W===lastW&&H===lastH))return;lastW=W;lastH=H;shelf.textContent='';
      var all=list(['libri','manga']),used=0;
      if(!all.length){var a=btn('rm-pick',null,function(){C.add('libri')});a.textContent='+ Aggiungi un libro';shelf.appendChild(a);return}
      for(var i=0;i<all.length&&i<14;i++){
        var it=all[i],n=hash(it.id+it.title),w=30+n%10;if(used+w+4>W-12)break;used+=w+4;
        (function(it){var col=C.colors(it),b=btn('rm-spine',it.title,function(){take(b,it)});b.textContent=it.title;b.style.width=w+'px';b.style.height=Math.max(0,Math.round(H*(.8+(n>>4)%20/100)))+'px';b.style.background=col.bg;b.style.color=col.fg;shelf.appendChild(b)})(it);
      }
    }
    if(ro)ro.disconnect();
    if(window.ResizeObserver){ro=new ResizeObserver(function(){requestAnimationFrame(fill)});ro.observe(shelf)}
    requestAnimationFrame(fill);
  }};
})();
