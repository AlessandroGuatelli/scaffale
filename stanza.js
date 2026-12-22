/* Scaffale: La tua stanza (home facoltativa) */
(function(){
  var CSS='.a-app[data-v=stanza]{gap:0}'
  +'.rm{flex:1;min-height:0;display:grid;gap:8px;padding:10px;border-radius:22px;overflow:hidden;position:relative;color:#f3e9d8;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,.9fr) minmax(0,1.15fr) minmax(0,.95fr);background:linear-gradient(var(--w1),var(--w2));box-shadow:inset 0 0 60px rgba(0,0,0,.35)}'
  +'.rm[data-t=giorno]{--w1:#c9ab84;--w2:#9c7c5b;--sky1:#7fc3f0;--sky2:#d8efff;--glow:0}.rm[data-t=tramonto]{--w1:#a96f58;--w2:#66433a;--sky1:#4b4a8f;--sky2:#ff9d5c;--glow:.6}.rm[data-t=notte]{--w1:#2c2a40;--w2:#17151f;--sky1:#070b22;--sky2:#24305e;--glow:1}'
  +'.rm .rm-z{min-height:0;min-width:0;display:flex;flex-direction:column;gap:5px;position:relative;z-index:1}'
  +'.rm .rm-top{flex-direction:row;gap:10px;align-items:stretch}'
  +'.rm .rm-win{width:34%;flex:none;position:relative;border:6px solid #5d412c;border-radius:10px;background:linear-gradient(var(--sky1),var(--sky2));overflow:hidden;box-shadow:0 6px 14px rgba(0,0,0,.35)}'
  +'.rm .rm-win:before,.rm .rm-win:after{content:"";position:absolute;background:#5d412c}.rm .rm-win:before{left:calc(50% - 2px);top:0;bottom:0;width:4px}.rm .rm-win:after{top:calc(50% - 2px);left:0;right:0;height:4px}'
  +'.rm .rm-orb{position:absolute;width:30px;height:30px;border-radius:50%;right:12%;top:12%;background:#fff2a8;box-shadow:0 0 22px 8px rgba(255,230,140,.6)}'
  +'.rm[data-t=tramonto] .rm-orb{top:58%;background:#ffb066}.rm[data-t=notte] .rm-orb{background:#e8ecff;box-shadow:0 0 16px 4px rgba(200,210,255,.45)}'
  +'.rm .rm-st{position:absolute;width:2px;height:2px;border-radius:2px;background:#fff;animation:rmtw 3s ease-in-out infinite}@keyframes rmtw{50%{opacity:.2}}'
  +'.rm .rm-tvz{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}'
  +'.rm button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}'
  +'.rm .rm-tv{flex:1;min-height:0;position:relative;border:5px solid #0b0a0c;border-radius:10px;background:#111;overflow:hidden;box-shadow:0 8px 18px rgba(0,0,0,.45),0 0 calc(var(--glow)*34px) rgba(120,160,255,.45)}'
  +'.rm .rm-tv .cv{position:absolute;inset:0;width:100%;height:100%;border-radius:0}.rm .rm-tv .cv img{width:100%;height:100%;object-fit:cover;object-position:50% 25%}'
  +'.rm .rm-tv span.rm-nm{position:absolute;left:0;right:0;bottom:0;padding:14px 8px 5px;font-size:12px;font-weight:600;color:#fff;background:linear-gradient(transparent,rgba(0,0,0,.85));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
  +'.rm .rm-dvds{flex:none;height:30%;display:flex;gap:4px;align-items:flex-end;overflow:hidden;border-bottom:7px solid #6b4a30}'
  +'.rm .rm-obj{flex:none;height:100%;aspect-ratio:2/3;transition:transform .18s;display:block}.rm .rm-obj .cv{width:100%;height:100%;border-radius:3px}.rm .rm-obj .cv img{width:100%;height:100%;object-fit:cover}.rm .rm-obj.rm-sq{aspect-ratio:1/1}'
  +'.rm .rm-obj .ci,.rm .rm-spine .ci{font-size:7px;line-height:1.1}.rm .rm-obj .gc,.rm .rm-obj .dk,.rm .rm-obj .bk{display:none}.rm .rm-obj .gt{font-size:8px}'
  +'.rm .rm-case{flex:1;min-height:0;display:flex;flex-direction:column;gap:6px;background:#4a3120;border:6px solid #6b4a30;border-radius:8px;padding:4px 6px 0;box-shadow:0 8px 18px rgba(0,0,0,.4)}'
  +'.rm .rm-shelf{flex:1;min-height:0;display:flex;align-items:flex-end;gap:2px;overflow:hidden;border-bottom:7px solid #6b4a30;box-shadow:inset 0 14px 18px -10px rgba(0,0,0,.6)}'
  +'.rm button.rm-spine{flex:none;border-radius:3px 3px 0 0;writing-mode:vertical-rl;overflow:hidden;font-size:10px;font-weight:600;line-height:1;padding:5px 0;white-space:nowrap;text-overflow:ellipsis;box-shadow:inset 3px 0 6px rgba(255,255,255,.18),inset -3px 0 6px rgba(0,0,0,.35);transition:transform .18s}'
  +'.rm .rm-bot{flex-direction:row;gap:10px;align-items:stretch}'
  +'.rm .rm-deck{width:40%;flex:none;display:flex;flex-direction:column;justify-content:flex-end}'
  +'.rm .rm-plate{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;background:#2b1d14;border-radius:10px 10px 0 0;padding:6px;position:relative}'
  +'.rm .rm-disc{height:100%;max-width:100%;aspect-ratio:1/1;border-radius:50%;position:relative;background:repeating-radial-gradient(circle,#141416 0 2px,#232327 3px 4px);animation:rmspin 5s linear infinite}@keyframes rmspin{to{transform:rotate(360deg)}}'
  +'.rm .rm-disc .rm-lbl{position:absolute;inset:27%;border-radius:50%;overflow:hidden}.rm .rm-disc .rm-lbl .cv{width:100%;height:100%}.rm .rm-disc .rm-lbl img{width:100%;height:100%;object-fit:cover}.rm .rm-disc .ci,.rm .rm-disc .dk{display:none}'
  +'.rm .rm-arm{position:absolute;right:12%;top:8%;width:4px;height:55%;background:#cfc8ba;border-radius:4px;transform:rotate(28deg);transform-origin:top}'
  +'.rm .rm-crate{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:flex-end;gap:5px}'
  +'.rm .rm-recs{flex:1;min-height:0;display:flex;gap:4px;align-items:flex-end;overflow:hidden;border:6px solid #6b4a30;border-top:0;border-radius:0 0 8px 8px;background:#4a3120;padding:4px}.rm .rm-recs .rm-obj{height:min(100%,92px)}'
  +'.rm .rm-signs{flex:none;display:flex;gap:5px;flex-wrap:nowrap}.rm button.rm-sign{flex:1;min-width:0;min-height:30px;padding:0 6px;border-radius:9px;background:rgba(0,0,0,.45);color:#f7efdf;font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
  +'.rm .rm-obj:active,.rm button.rm-spine:active,.rm .rm-up{transform:translateY(-8px) scale(1.04)}.rm button:focus-visible{outline:2px solid #ffd98a;outline-offset:2px}'
  +'.rm .rm-floor{position:absolute;left:0;right:0;bottom:0;height:9%;background:repeating-linear-gradient(90deg,#5a3b25 0 46px,#4c311f 46px 48px);opacity:.9}'
  +'.rm .rm-lamp{position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 86% 30%,rgba(255,196,110,.34),transparent 55%);opacity:var(--glow);mix-blend-mode:screen;z-index:2;transition:opacity .4s}.rm.rm-off .rm-lamp{opacity:0}'
  +'.rm button.rm-light{position:absolute;right:14px;top:14px;z-index:3;width:38px;height:38px;border-radius:50%;background:rgba(0,0,0,.55);font-size:18px}'
  +'@media(min-width:900px){.rm{grid-template-columns:minmax(0,1.15fr) minmax(0,1.2fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr);gap:22px;padding:22px 22px 40px}.rm .rm-books{grid-column:1;grid-row:1}.rm .rm-top{grid-column:2;grid-row:1;flex-direction:column}.rm .rm-win{width:100%;height:36%}.rm .rm-bot{grid-column:3;grid-row:1;flex-direction:column}.rm .rm-deck{width:100%;height:55%}.rm .rm-shelf{gap:3px}}'
  +'@media(prefers-reduced-motion:reduce){.rm .rm-disc,.rm .rm-st{animation:none}}html.lite .rm .rm-disc,html.lite .rm .rm-st{animation:none}'
  +'.rm .rm-plate{container-type:size}.rm .rm-plate .rm-disc{width:min(100cqw,100cqh);height:min(100cqw,100cqh);max-width:none;flex:none}'
  +'.rm .rm-recs{container-type:size}.rm .rm-recs .rm-obj{width:min(92px,100cqh);height:min(92px,100cqh)}'
  +'.rm .rm-win button.rm-light{top:auto;right:auto;left:6px;bottom:6px;width:36px;height:36px}';
  var styled=false,ro=null;
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function btn(c,label,fn){var b=el('button',c);b.type='button';b.setAttribute('aria-label',label);b.onclick=fn;return b}
  function h(s){var n=0;s=String(s);for(var i=0;i<s.length;i++)n=(n*31+s.charCodeAt(i))>>>0;return n}
  function moment(){var x=new Date().getHours();return x>=7&&x<17?'giorno':x>=17&&x<19?'tramonto':'notte'}
  window.Stanza={render:function(box,C){
    if(!styled){styled=true;var st=el('style');st.textContent=CSS;document.head.appendChild(st)}
    var rm=el('section','rm');rm.dataset.t=moment();rm.setAttribute('aria-label','La tua stanza');box.appendChild(rm);
    /* prima quello che stai leggendo o guardando, poi i più recenti */
    function list(ids){return C.items.filter(function(i){return ids.indexOf(i.cat)>=0&&(i.status||'own')!=='wish'}).sort(function(a,b){return (b.prog==='doing')-(a.prog==='doing')||(b.createdAt||0)-(a.createdAt||0)})}
    function take(node,it){node.classList.add('rm-up');setTimeout(function(){node.classList.remove('rm-up');C.open(it)},170)}
    function obj(it,sq){var b=btn('rm-obj'+(sq?' sq':''),it.title,function(){take(b,it)});var cv=C.cover(it);var im=cv.querySelector('img');if(im){im.loading='lazy';im.draggable=false}b.appendChild(cv);return b}
    function signs(ids){var s=el('div','rm-signs');ids.forEach(function(id){var c=C.cats.filter(function(x){return x.id===id})[0];if(!c)return;var n=C.items.filter(function(i){return i.cat===id}).length;var b=btn('rm-sign','Apri '+c.name,function(){C.go(id)});b.textContent=c.short+' \u00b7 '+n+' \u203a';s.appendChild(b)});return s}
    var top=el('div','rm-z rm-top'),win=el('div','rm-win'),orb=el('i','rm-orb');win.appendChild(orb);
    if(rm.dataset.t==='notte')for(var k=0;k<14;k++){var s=el('i','rm-st');s.style.left=(h('x'+k)%94)+'%';s.style.top=(h('y'+k)%88)+'%';s.style.animationDelay=(k%6)*.5+'s';win.appendChild(s)}
    top.appendChild(win);
    var tvz=el('div','rm-tvz'),video=list(['film','serie']),tv=btn('rm-tv','Televisore',function(){if(video[0])C.open(video[0]);else C.add('film')});
    if(video[0]){tv.appendChild(C.cover(video[0]));tv.appendChild(el('span','rm-nm',video[0].title));tv.setAttribute('aria-label','In TV: '+video[0].title)}else tv.textContent='+ Aggiungi un film';
    var dv=el('div','rm-dvds');video.slice(1,13).forEach(function(it){dv.appendChild(obj(it))});
    tvz.appendChild(tv);tvz.appendChild(dv);tvz.appendChild(signs(['film','serie']));top.appendChild(tvz);rm.appendChild(top);
    var books=el('div','rm-z rm-books'),cs=el('div','rm-case'),shelves=[['libri',el('div','rm-shelf')],['manga',el('div','rm-shelf')]];
    shelves.forEach(function(x){cs.appendChild(x[1])});books.appendChild(cs);books.appendChild(signs(['libri','manga']));rm.appendChild(books);
    var bot=el('div','rm-z rm-bot'),music=list(['vinili','cd']),deck=el('div','rm-deck'),plate=btn('rm-plate','Giradischi',function(){if(music[0])C.open(music[0]);else C.add('vinili')});
    var disc=el('span','rm-disc'),lbl=el('span','rm-lbl');if(music[0]){lbl.appendChild(C.cover(music[0]));plate.setAttribute('aria-label','Sul piatto: '+music[0].title)}disc.appendChild(lbl);plate.appendChild(disc);plate.appendChild(el('i','rm-arm'));deck.appendChild(plate);
    var crate=el('div','rm-crate'),recs=el('div','rm-recs');music.slice(1,11).forEach(function(it){recs.appendChild(obj(it,true))});
    crate.appendChild(recs);crate.appendChild(signs(['vinili','cd']));bot.appendChild(deck);bot.appendChild(crate);rm.appendChild(bot);
    rm.appendChild(el('i','rm-floor'));rm.appendChild(el('i','rm-lamp'));
    if(rm.dataset.t!=='giorno'){var lt=btn('rm-light','Accendi o spegni la lampada',function(){rm.classList.toggle('rm-off')});lt.textContent='\ud83d\udca1';win.appendChild(lt)}
    /* sugli scaffali solo i dorsi che ci stanno interi */
    var lastW=0;
    function fill(){
      if(!rm.isConnected||!cs.clientWidth||cs.clientWidth===lastW)return;lastW=cs.clientWidth;
      shelves.forEach(function(x){
        var sh=x[1],all=list([x[0]]),used=0,W=sh.clientWidth,H=sh.clientHeight-4;sh.textContent='';
        if(!all.length){var a=btn('rm-sign','Aggiungi',function(){C.add(x[0])});a.textContent='+ Aggiungi '+x[0];sh.appendChild(a);return}
        for(var i=0;i<all.length;i++){
          var it=all[i],n=h(it.id+it.title),w=20+n%12;if(used+w+2>W)break;used+=w+(W>500?3:2);
          (function(it){var col=C.colors(it),b=btn('rm-spine',it.title,function(){take(b,it)});b.textContent=it.title;b.style.width=w+'px';b.style.height=Math.round(H*(.74+(n>>4)%24/100))+'px';b.style.background=col.bg;b.style.color=col.fg;sh.appendChild(b)})(it);
        }
      });
    }
    if(ro)ro.disconnect();
    if(window.ResizeObserver){ro=new ResizeObserver(function(){requestAnimationFrame(fill)});ro.observe(cs)}
    requestAnimationFrame(fill);
  }};
})();
