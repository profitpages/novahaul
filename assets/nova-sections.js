(() => {
  const reduceMotion=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const observers=new WeakMap();
  function init(scope=document){
    scope.querySelectorAll('[data-rail]:not([data-rail-ready])').forEach(rail=>{
      rail.dataset.railReady='true';const wrap=rail.closest('[data-rail-wrap]');
      const update=()=>{const max=rail.scrollWidth-rail.clientWidth;wrap.querySelector('[data-rail-button="-1"]').disabled=rail.scrollLeft<=2;wrap.querySelector('[data-rail-button="1"]').disabled=rail.scrollLeft>=max-2;};
      rail.addEventListener('scroll',update,{passive:true});const resize=new ResizeObserver(update);resize.observe(rail);observers.set(rail,resize);update();
    });
    scope.querySelectorAll('[data-nova-video]:not([data-video-ready])').forEach(video=>{
      video.dataset.videoReady='true';const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(!entry.isIntersecting||entry.intersectionRatio<.2)video.pause();});},{threshold:[0,.2]});observer.observe(video);observers.set(video,observer);
    });
  }
  document.addEventListener('click',event=>{const button=event.target.closest('[data-rail-button]');if(!button)return;const rail=button.closest('[data-rail-wrap]').querySelector('[data-rail]');const first=rail.firstElementChild;const gap=parseFloat(getComputedStyle(rail).columnGap)||0;const step=(first?.getBoundingClientRect().width||rail.clientWidth)+gap;rail.scrollBy({left:Number(button.dataset.railButton)*step,behavior:reduceMotion()?'auto':'smooth'});});
  document.addEventListener('play',event=>{if(!event.target.matches('[data-nova-video]'))return;document.querySelectorAll('[data-nova-video]').forEach(video=>{if(video!==event.target)video.pause();});},true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)document.querySelectorAll('[data-nova-video]').forEach(video=>video.pause());});
  document.addEventListener('shopify:section:load',event=>init(event.target));
  document.addEventListener('shopify:section:unload',event=>{event.target.querySelectorAll('[data-rail],[data-nova-video]').forEach(node=>{observers.get(node)?.disconnect();if(node.matches('video'))node.pause();});});
  init();
})();
