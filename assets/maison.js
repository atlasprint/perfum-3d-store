(()=>{
let destroy
function setup(){
 destroy?.()
 const root=document.querySelector('main[data-motion]')
 if(!root)return
 const $=s=>root.querySelector(s), all=[...root.querySelectorAll('.scent')], n=all.length
 if(!n){$('#collection').hidden=$('#details').hidden=true;$('.cta').hidden=true;$('#bag').hidden=true;$('#menu').hidden=true;return}
 const ctrl=new AbortController(),on=(el,event,f)=>el.addEventListener(event,f,{signal:ctrl.signal})
 const cfg=root.dataset
 const animate=root.dataset.motion==='true'&&!matchMedia('(prefers-reduced-motion: reduce)').matches
 const speed=Number(getComputedStyle(root).getPropertyValue('--speed'))/100
 const len=animate&&cfg.smooth==="true"&&window.Lenis?new Lenis({autoRaf:true,lerp:.11}):null
 destroy=()=>{ctrl.abort();len?.destroy();clearInterval(timer);window.gsap?.killTweensOf(rotor)}
 const dialog=$('#drawer'), basket=[], pad=x=>String(x).padStart(2,'0'),money=x=>'$'+(x/100).toFixed(2)
 let current=0,detail=-1,variant,timer,rotor={value:0},paused=false
 function draw(i){
  const a=all[i],d=a.dataset
  $('#collection').style.setProperty('--tint',d.tint)
  $('#number').textContent=pad(i+1)+' / '+pad(n)
  $('#selected').textContent=d.name
  }
 function orbit(i){
  const {width,height}=$('.ring').getBoundingClientRect()
  all.forEach((x,j)=>{
   let angle=2*Math.PI*(j-i)/n, z=(1+Math.cos(angle))/2
   let rx=innerWidth<700? .165+.31*z:.115+.385*z
   x.style.transform='translate(-50%,-50%) translate('+Math.sin(angle)*rx*width+'px,'+((z-.62)*.55*cfg.depth/100*height)+'px) scale('+(.34+.66*z)+')'
   x.style.zIndex=Math.round(z*100)
   x.style.filter='blur('+(1-z)*cfg.blur+'px)'
   x.style.opacity=.35+.65*z
   x.style.transitionDuration='0s'
   x.setAttribute('aria-pressed',j===current)
  })
 }
 function show(i){
  if(detail===i)return
  detail=i
  const a=all[i],d=a.dataset
  $('.stage').style.setProperty('--tint',d.tint)
  $('#name').textContent=d.name;$('#index').textContent='Nº '+pad(i+1)+' / '+pad(n)
  $('#notes').replaceChildren(...d.notes.split(/[·,|]/).map(note=>{
   const el=document.createElement('span');el.textContent=note.trim();return el
  }))
  if(d.family)$('#index').textContent+='　·　'+d.family
  if(animate&&window.gsap)gsap.fromTo(root.querySelectorAll('article h2, #copy, #notes span'),{y:11,opacity:.18},{y:0,opacity:1,duration:.45/speed,stagger:.045,overwrite:true})
  $('#copy').textContent=d.copy
  $('#sizes').replaceChildren()
  const options=[...a.querySelector('template').content.querySelectorAll('option')]
  variant=null;$('#add').disabled=true;$('#add').textContent=cfg.sold
  for(const option of options){
   const b=document.createElement('button')
   b.textContent=option.textContent;b.disabled=option.disabled;$('#sizes').append(b)
   b.onclick=()=>{
    variant={id:i,label:b.textContent,price:+option.dataset.price,formatted:option.dataset.money||money(+option.dataset.price)}
    for(const e of $('#sizes').children)e.setAttribute('aria-pressed',e===b)
    $('#add').disabled=false;$('#add').textContent=cfg.add+'　—　'+variant.formatted
   }
   if(!variant&&!b.disabled)b.click()
  }
 }
 const imgs=all.map(x=>x.querySelector('img').cloneNode())
 $('.stage').replaceChildren(...imgs)
 const hero=imgs[0].cloneNode()
 if(cfg.cover){hero.src=cfg.cover;hero.removeAttribute('style')}
 $('.still').replaceChildren(hero)
 $('#edition').textContent='Nº 01　/　'+all[0].dataset.name
 if(animate&&window.gsap)gsap.from('.still img, h1 span, h1 i',{y:25,opacity:0,duration:1.1/speed,stagger:.1,ease:'power3.out'})
 function choose(i){
  current=(i+n)%n
  const end=current+n*Math.round((rotor.value-current)/n)
  if(animate&&window.gsap)gsap.to(rotor,{value:end,duration:.86/speed,ease:'power2.inOut',overwrite:true,onUpdate:()=>orbit(rotor.value)})
  else orbit(rotor.value=end)
  draw(current);show(current)
  render()
 }
 on($('#prev'),'click',()=>choose(current-1));on($('#next'),'click',()=>choose(current+1))
 if(cfg.spin==='true'&&n>1&&animate&&!window.Shopify?.designMode){
  timer=setInterval(()=>{
   const rect=$('#collection').getBoundingClientRect()
   if(!paused&&!dialog.open&&!document.hidden&&rect.top<innerHeight*.25&&rect.bottom>innerHeight*.75)choose(current+1)
  },Number(cfg.interval)*1000)
 }
 for(const event of ['pointerdown','keydown','focusin'])on($('#collection'),event,()=>paused=true)
 let x0=null,suppress=false
 on($('.ring'),'pointerdown',e=>{x0=e.clientX;suppress=false})
 on(window,'pointerup',e=>{if(x0!==null&&Math.abs(x0-e.clientX)>32){suppress=true;choose(current+Math.sign(x0-e.clientX))}x0=null})
 on(window,'pointercancel',()=>x0=null)
 all.forEach((a,i)=>on(a,'click',e=>{if(suppress&&e.detail)return;if(current===i)go('#details');else choose(i)}))
 on($('#collection'),'keydown',e=>{if(e.key==='ArrowRight')choose(current+1);if(e.key==='ArrowLeft')choose(current-1)})
 function render(){
  const h=$('.sticky').offsetHeight,dist=$('#details').offsetHeight-h
  const t=dist>0?Math.min(n-1,Math.max(0,-$('#details').getBoundingClientRect().top/dist*(n-1))):0
  const active=(current+Math.round(t))%n
  show(active);$('.progress').style.transform='scaleX('+((t+1)/n)+')'
  imgs.forEach((img,i)=>{
   const delta=(i-current+n)%n-t, f=Math.min(1,Math.abs(delta))
   img.style.visibility=f===1?'hidden':'visible'
   if(f<1){
    img.style.opacity=1-f
    img.style.transform='translateY('+delta*70+'%) scale('+(1-f*.25)+')'
    img.style.filter=(all[i].querySelector('img').style.filter||'')+' blur('+f*15+'px) drop-shadow(0 15px 12px #0002)'
   }
  })
  if(animate&&cfg.parallax==='true'&&scrollY<innerHeight*1.3){
   const amount=scrollY/innerHeight
   $('.still').style.transform='translateY('+scrollY*.12+'px) scale('+(1+amount*.08)+')'
   $('.land').style.transform='scale('+(1+amount*.075)+')'
   $('h1').style.opacity=Math.max(0,1-amount*1.9)
  }
 }
 function layout(){
  $('#details').style.height=animate&&innerHeight>660?$('.sticky').offsetHeight*(1+.68*(n-1))+'px':'auto'
  draw(current);orbit(rotor.value);render();len?.resize()
 }
 on(window,'resize',layout);on(window,'scroll',render);layout()
 function go(hash){
  if(dialog.open){dialog.close();len?.start()}
  if(len)len.scrollTo($(hash),{duration:1.15/speed,force:true})
  else $(hash).scrollIntoView()
 }
 root.querySelectorAll('a[href^="#"]').forEach(a=>on(a,'click',e=>{e.preventDefault();go(a.hash)}))
 function openBag(bag){
  $('#basket').hidden=!bag;$('#links').hidden=bag
  if(!dialog.open){dialog.showModal();len?.stop()}
 }
 on(dialog,'close',()=>{len?.start();window.gsap?.killTweensOf(dialog);dialog.style.transform=''})
 on($('.close'),'click',()=>dialog.close());on($('#menu'),'click',()=>openBag(false));on($('#bag'),'click',()=>openBag(true))
 function refresh(){
  $('#items').replaceChildren()
  let count=0,total=0
  basket.forEach((row,k)=>{
   const line=document.createElement('div'),label=document.createElement('span')
   label.textContent=all[row.id].dataset.name+' · '+row.label+' × '+row.qty+' · '+row.formatted
   line.append(all[row.id].querySelector('img').cloneNode(),label)
   for(const delta of [-1,1]){
    const b=document.createElement('button');b.textContent=delta===1?'+':'−'
    b.onclick=()=>{row.qty+=delta;if(!row.qty)basket.splice(k,1);refresh()}
    line.append(b)
   }
   $('#items').append(line);count+=row.qty;total+=row.qty*row.price
  })
  $('#count').textContent=count;$('#total').textContent=count?cfg.preview+' · '+(basket.some(r=>r.formatted!==money(r.price))?'Checkout disabled':cfg.subtotal+' '+money(total)):cfg.empty
 }
 on($('#add'),'click',()=>{
  if(!variant)return
  const old=basket.find(r=>r.id===variant.id&&r.label===variant.label)
  if(old)old.qty++;else basket.push({...variant,qty:1})
  refresh();openBag(true)
  if(animate&&window.gsap){
   gsap.fromTo(dialog,{xPercent:100},{xPercent:0,duration:.42/speed,ease:'power3.out',overwrite:true})
   if(cfg.fly==='true'){
    const from=imgs[detail].getBoundingClientRect()
    const dest=$('#items').children[basket.indexOf(old??basket.at(-1))].firstChild
    const box=dest.getBoundingClientRect()
    gsap.fromTo(dest,{x:from.left+from.width/2-box.left-box.width/2,y:from.top+from.height/2-box.top-box.height/2,rotation:-15,scale:2.5,opacity:.1},{x:0,y:0,rotation:0,scale:1,opacity:1,duration:.7/speed,ease:'power3.out'})
   }
  }
 })
 refresh()
 on(document,'shopify:block:select',e=>{let i=all.indexOf(e.target);if(i>=0){choose(i);go('#collection')}})
}
setup()
document.addEventListener('shopify:section:load',setup)
document.addEventListener('shopify:section:unload',()=>destroy?.())

})();
