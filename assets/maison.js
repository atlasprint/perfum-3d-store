(()=>{
let destroy,activeRoot
function setup(event){
 const root=document.querySelector('main[data-motion]')
 if(event && root===activeRoot && !event.target.contains(root))return
 destroy?.()
 destroy=undefined
 activeRoot=root
 if(!root)return
 const $=s=>root.querySelector(s), all=[...root.querySelectorAll('.scent')], n=all.length
 if(!n){$('#collection').hidden=$('#details').hidden=true;$('.cta').hidden=true;$('#bag').hidden=true;$('#menu').hidden=true;return}
 const ctrl=new AbortController(),on=(el,event,f)=>el.addEventListener(event,f,{signal:ctrl.signal})
 const cfg=root.dataset
 const animate=root.dataset.motion==='true'&&!matchMedia('(prefers-reduced-motion: reduce)').matches
 const speed=Number(getComputedStyle(root).getPropertyValue('--speed'))/100
 const len=animate&&cfg.smooth==="true"&&window.Lenis?new Lenis({autoRaf:true,lerp:.11}):null
 let frame=0,resizePending=false
 destroy=()=>{cancelAnimationFrame(frame);ctrl.abort();len?.destroy();clearInterval(timer);window.gsap?.killTweensOf(rotor)}
 const dialog=$('#drawer'), pad=x=>String(x).padStart(2,'0')
 let busy=false,current=0,detail=-1,variant,timer,rotor={value:0},paused=false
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
  $('#notes').replaceChildren(...d.notes.split(/[·,|]/).filter(note=>note.trim()).map(note=>{
   const el=document.createElement('span');el.textContent=note.trim();return el
  }))
  if(d.family)$('#index').textContent+='　·　'+d.family
  if(animate&&window.gsap)gsap.fromTo(root.querySelectorAll('article h2, #copy, #notes span'),{y:11,opacity:.18},{y:0,opacity:1,duration:.45/speed,stagger:.045,overwrite:true})
  $('#copy').textContent=d.copy
  const sizes=$('#sizes'), add=$('#add')
  sizes.replaceChildren()
  $('#buyError').textContent=''
  const options=[...a.querySelector('template').content.querySelectorAll('option')]
  variant=null
  add.disabled=true
  add.textContent=options.length?cfg.sold:cfg.preview
  function select(o){
   if(!o||o.disabled||!/^\d+$/.test(o.value))return
   variant=o.value
   const photo=imgs[i]
   const src=o.dataset.image||a.querySelector('img').getAttribute('src')
   if(src)photo.src=src;else photo.removeAttribute('src')
   add.disabled=busy
   add.textContent=cfg.add+'　—　'+o.dataset.money
   for(const b of sizes.querySelectorAll('button'))b.setAttribute('aria-pressed',b.value===variant)
  }
  if(options.length>4||options.some(o=>o.textContent.trim().length>16)){
   const list=document.createElement('select')
   list.setAttribute('aria-label','Product options')
   for(const o of options){const opt=o.cloneNode(true);opt.textContent=o.textContent.trim()+' · '+o.dataset.money;list.append(opt)}
   sizes.append(list)
   list.onchange=()=>select(list.selectedOptions[0])
   if(!list.selectedOptions[0]||list.selectedOptions[0].disabled)list.selectedIndex=options.findIndex(o=>!o.disabled)
   select(list.selectedOptions[0])
  }else{
   for(const o of options){
    const b=document.createElement('button')
    b.value=o.value;b.textContent=o.textContent.trim()+' · '+o.dataset.money
    b.disabled=o.disabled;b.onclick=()=>select(o);sizes.append(b)
   }
   select(options.find(o=>!o.disabled&&o.defaultSelected)||options.find(o=>!o.disabled))
  }
 }
 const imgs=all.map(x=>x.querySelector('img').cloneNode())
 $('.stage').replaceChildren(...imgs)
 if(!cfg.cover)$('.still').replaceChildren(imgs[0].cloneNode())
 $('#edition').textContent='Nº 01　/　'+all[0].dataset.name
 if(animate&&window.gsap)gsap.from(root.querySelectorAll('h1 span, h1 i'),{y:25,opacity:0,duration:1.1/speed,stagger:.1,ease:'power3.out'})
 function choose(i){
  current=(i+n)%n
  const end=current+n*Math.round((rotor.value-current)/n)
  if(animate&&window.gsap)gsap.to(rotor,{value:end,duration:.86/speed,ease:'power2.inOut',overwrite:true,onUpdate:()=>orbit(rotor.value)})
  else orbit(rotor.value=end)
  draw(current);show(current);renderedIndex=-1
  render()
 }
 on($('#prev'),'click',()=>choose(current-1));on($('#next'),'click',()=>choose(current+1))
 if(cfg.spin==='true'&&n>1&&animate&&!window.Shopify?.designMode){
  timer=setInterval(()=>{
   if(paused||dialog.open||document.hidden)return
   const rect=$('#collection').getBoundingClientRect()
   if(rect.top<innerHeight*.25&&rect.bottom>innerHeight*.75)choose(current+1)
  },Number(cfg.interval)*1000)
 }
 for(const event of ['pointerdown','keydown','focusin'])on($('#collection'),event,()=>paused=true)
 let x0=null,suppress=false
 on($('.ring'),'pointerdown',e=>{x0=e.clientX;suppress=false})
 on(window,'pointerup',e=>{if(x0!==null&&Math.abs(x0-e.clientX)>32){suppress=true;choose(current+Math.sign(x0-e.clientX))}x0=null})
 on(window,'pointercancel',()=>x0=null)
 all.forEach((a,i)=>on(a,'click',e=>{if(suppress&&e.detail)return;if(current===i)go('#details');else choose(i)}))
 on($('#collection'),'keydown',e=>{if(e.key==='ArrowRight')choose(current+1);if(e.key==='ArrowLeft')choose(current-1)})
 let renderedIndex=-1,renderedStep=-1
 function render(){
  const h=$('.sticky').offsetHeight,dist=$('#details').offsetHeight-h
  const t=dist>0?Math.min(n-1,Math.max(0,-$('#details').getBoundingClientRect().top/dist*(n-1))):0
  const active=(current+Math.round(t))%n
  if(current!==renderedIndex||t!==renderedStep){
   renderedIndex=current;renderedStep=t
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
  }
  // The landscape and bottle share the same fixed position inside the hero.
  if(animate&&cfg.parallax==='true'){
   const amount=Math.max(0,-$('#home').getBoundingClientRect().top)/$('#home').offsetHeight
   $('h1').style.opacity=Math.max(0,1-amount*1.9)
  }
 }
 function layout(){
  $('#details').style.height=animate&&innerHeight>660?$('.sticky').offsetHeight*(1+.68*(n-1))+'px':'auto'
  draw(current);orbit(rotor.value);render();len?.resize()
 }
 function schedule(resize){
  resizePending=resizePending||resize
  if(frame)return
  frame=requestAnimationFrame(()=>{
   frame=0
   if(ctrl.signal.aborted)return
   const needsLayout=resizePending
   resizePending=false
   if(needsLayout)layout()
   else render()
  })
 }
 on(window,'resize',()=>schedule(true))
 on(window,'scroll',()=>schedule(false))
 layout()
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
 on($('.close'),'click',()=>dialog.close())
 on($('#menu'),'click',()=>openBag(false))
 on($('#bag'),'click',()=>{openBag(true);sync()})
 const base=window.Shopify?.routes?.root||'/'
 const pay=$('#payForm')
 let ready=false
 function lock(flag){
  busy=flag
  $('#add').disabled=busy||!variant
  pay.querySelector('button').disabled=busy||!ready
  for(const b of $('#items').querySelectorAll('button'))b.disabled=busy||!ready
 }
 async function api(action,body){
  const res=await fetch(base+'cart'+action+'.js',{
   method:body?'POST':'GET',cache:'no-store',signal:ctrl.signal,
   headers:{Accept:'application/json','Content-Type':'application/json'},
   body:body?JSON.stringify(body):undefined
  })
  if(res.headers.get('content-type')?.includes('text/html'))throw Error('Store access required. Open View bag to check your cart.')
  const data=await res.json()
  if(!res.ok||data.status>=400)throw Error(data.description||data.message||'Please check availability.')
  return data
 }
 function display(cart){
  const format=new Intl.NumberFormat(document.documentElement.lang||'en',{style:'currency',currency:cart.currency,currencyDisplay:'code'})
  const money=amount=>format.format(amount/100)
  const items=$('#items')
  items.replaceChildren()
  for(const row of cart.items){
   const line=document.createElement('div'),label=document.createElement('span')
   line.dataset.id=row.variant_id
   if(row.image){
    const photo=new Image()
    photo.src=row.image;photo.alt=''
    line.append(photo)
   }
   label.textContent=row.product_title
   const info=document.createElement('small')
   info.textContent=[row.variant_title,'× '+row.quantity,money(row.final_line_price)].filter(Boolean).join(' · ')
   label.append(info);line.append(label)
   for(const delta of [-1,1]){
    const b=document.createElement('button')
    b.textContent=delta===1?'+':'−'
    b.setAttribute('aria-label',(delta===1?'Increase ':'Decrease ')+row.title)
    b.onclick=()=>sync('/change',{id:row.key,quantity:row.quantity+delta})
    line.append(b)
   }
   items.append(line)
  }
  $('#count').textContent=cart.item_count
  $('#total').textContent=cart.item_count?cfg.subtotal+'　'+money(cart.total_price):cfg.empty
  ready=cart.item_count>0
  pay.hidden=!ready
 }
 function reveal(id,index){
  openBag(true)
  if(!animate||!window.gsap)return
  const dest=$('#items').querySelector('[data-id="'+id+'"] img')
  if(dest&&cfg.fly==='true'){
   const from=imgs[index].getBoundingClientRect(),box=dest.getBoundingClientRect()
   gsap.fromTo(dest,{x:from.left+from.width/2-box.left-box.width/2,y:from.top+from.height/2-box.top-box.height/2,rotation:-15,scale:2.5,opacity:.1},{x:0,y:0,rotation:0,scale:1,opacity:1,duration:.7/speed,ease:'power3.out'})
  }
  gsap.fromTo(dialog,{xPercent:100},{xPercent:0,duration:.42/speed,ease:'power3.out',overwrite:true})
 }
 async function sync(action='',body,index){
  if(busy)return
  lock(true)
  $('#bagError').textContent=$('#buyError').textContent=''
  let changed=false
  try{
   let cart=await api(action,body)
   changed=!!action
   if(action==='/add')cart=await api('')
   if(ctrl.signal.aborted)return
   display(cart)
   if(action==='/add')reveal(body.id,index)
  }catch(err){
   if(ctrl.signal.aborted)return
   ready=false;pay.hidden=true
   const msg=changed?'Cart changed. Open View bag to confirm before adding again.':err.message
   $('#bagError').textContent=msg
   if(action==='/add')$('#buyError').textContent=msg
   if(action&&!changed){
    try{display(await api(''))}catch{}
   }
  }finally{lock(false)}
 }
 on($('#add'),'click',()=>{if(variant&&!busy)sync('/add',{id:variant,quantity:1},detail)})
 on(pay,'submit',e=>{if(busy||!ready)e.preventDefault()})
 on(window,'pageshow',e=>{if(e.persisted)sync()})
 on(document,'shopify:block:select',e=>{let i=all.indexOf(e.target);if(i>=0){choose(i);go('#collection')}})
}
setup()
document.addEventListener('shopify:section:load',setup)
document.addEventListener('shopify:section:unload',event=>{
 if(!activeRoot||!event.target.contains(activeRoot))return
 destroy?.()
 destroy=activeRoot=undefined
})

})();
