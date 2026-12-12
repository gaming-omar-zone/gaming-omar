/* ARC trial: two-spring glowing arc that stretches between tabs.
   ONE spring per end; the gap between them IS the animation. Draggable. */
(function(){
  var nav=document.querySelector('.bottom-nav'); if(!nav) return;
  var items=[].slice.call(nav.querySelectorAll('.bn-item'));
  var svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('class','bn-arc'); svg.setAttribute('viewBox','0 0 56 16');
  svg.setAttribute('aria-hidden','true');
  svg.innerHTML='<path class="arc-glow" d="M4 14 Q28 -4 52 14"/><path class="arc-core" d="M4 14 Q28 -4 52 14"/>';
  nav.appendChild(svg);
  var W=56, reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // springs for left & right ends (x in nav coords)
  var L={x:0,v:0}, R={x:W,v:0}, target=null, raf=null, dragging=false;
  function centerOf(el){var n=nav.getBoundingClientRect(),r=el.getBoundingClientRect();
    return r.left-n.left+r.width/2;}
  function activeEl(){return nav.querySelector('.bn-item.active')||items[0];}
  function setTarget(cx,el){target=cx;
    // Crown ABOVE the button, never across its icon: the search disc
    // protrudes ~24px above the bar, so its arc rides higher.
    if(el) svg.style.top=el.classList.contains('bn-search')?'-38px':'-15px';}
  function step(){
    var k=0.16,d=0.78; // stiffness, damping -> slight overshoot
    [ [L,target-W/2],[R,target+W/2] ].forEach(function(p){
      var s=p[0]; s.v+=(p[1]-s.x)*k; s.v*=d; s.x+=s.v;});
    var w=Math.max(24,R.x-L.x), cx=(L.x+R.x)/2;
    var stretch=Math.min(1.6,w/W), squash=1/Math.sqrt(stretch);
    svg.style.transform='translateX('+(cx-W/2)+'px) scaleX('+stretch+') scaleY('+squash+')';
    if(Math.abs(L.v)+Math.abs(R.v)>0.05||Math.abs(target-cx)>0.5){raf=requestAnimationFrame(step);}
    else raf=null;
  }
  function go(cx,el){setTarget(cx,el); if(reduced){L.x=cx-W/2;R.x=cx+W/2;target=cx;step();return;}
    if(!raf) raf=requestAnimationFrame(step);}
  function snap(){var el=activeEl();go(centerOf(el),el);}
  // init without animation
  var el0=activeEl(),c0=centerOf(el0); setTarget(c0,el0);
  L.x=c0-W/2;R.x=c0+W/2;target=c0;step();
  new MutationObserver(snap).observe(nav,{subtree:true,attributes:true,attributeFilter:['class']});
  addEventListener('resize',snap);
  // drag the light along the bar
  nav.addEventListener('pointermove',function(e){
    if(e.pointerType==='mouse'&&e.buttons!==1) return;
    if(dragging){var n=nav.getBoundingClientRect();go(e.clientX-n.left);}
  });
  nav.addEventListener('pointerdown',function(e){
    if(e.target.closest('.bn-item')){dragging=true;
      setTimeout(function(){dragging=false;snap();},350);}
  });
})();
