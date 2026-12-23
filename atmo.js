/* Scaffale: atmosfera (paesaggio animato e suono) dietro il riquadro in alto */
(function(){
  var SCENES=[['pioggia','Pioggia'],['camino','Camino'],['stelle','Stelle'],['neve','Neve']];
  var soundOn=false,snd=null,watch=0;
  function scene(){var v=null;try{v=localStorage.getItem('stanzaScena')}catch(e){}return SCENES.some(function(s){return s[0]===v})?v:SCENES[0][0]}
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
  function b(cls,label,fn){var x=document.createElement('button');x.type='button';x.className=cls;x.setAttribute('aria-label',label);x.onclick=function(e){e.stopPropagation();fn()};return x}
  window.Atmo={mount:function(host){
    host.classList.add('atmo');
    var cv=document.createElement('canvas');cv.className='atmo-cv';cv.setAttribute('aria-hidden','true');host.insertBefore(cv,host.firstChild);
    var box=document.createElement('div');box.className='atmo-tools';
    var pick=b('atmo-b','Cambia paesaggio',function(){var i=SCENES.map(function(s){return s[0]}).indexOf(scene());try{localStorage.setItem('stanzaScena',SCENES[(i+1)%SCENES.length][0])}catch(e){}view();if(soundOn)snd.play(scene())});
    var sb=b('atmo-b atmo-s','Suono d\u2019ambiente',function(){if(soundOn)hush();else{snd=snd||sound();if(!snd)return;soundOn=true;snd.play(scene());clearInterval(watch);watch=setInterval(function(){if(!document.querySelector('.atmo'))hush()},400)}press()});
    function press(){sb.textContent=soundOn?'\ud83d\udd0a':'\ud83d\udd07';sb.setAttribute('aria-pressed',String(soundOn))}
    function view(){var n=cv.cloneNode(false);host.replaceChild(n,cv);cv=n;var s=SCENES.filter(function(x){return x[0]===scene()})[0];pick.textContent=s[1]+' \u21bb';paint(cv,s[0])}
    press();box.appendChild(pick);box.appendChild(sb);host.appendChild(box);view();
  }};
})();
