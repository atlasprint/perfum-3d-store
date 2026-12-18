const vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('fs')
const frames=new Map(), events={}, win={}, rootEvents={}
let renders=0,aborts=0,ids=0
const node={style:{setProperty(){}},dataset:{motion:'false',notes:'a',name:'test'},content:{querySelectorAll(){return []}},
querySelector(){return node},querySelectorAll(s){return s==='.scent'?[node]:[]},addEventListener(k,cb){rootEvents[k]=cb},
append(){},replaceChildren(){},setAttribute(){},cloneNode(){return node},getBoundingClientRect(){renders++;return {width:400,height:200,top:0}},get offsetHeight(){renders++;return 300}}
const window={addEventListener(k,cb){win[k]=cb}}
const context={document:{querySelector(){return node},createElement(){return node},addEventListener(k,f){events[k]=f}},window,
innerWidth:390,innerHeight:844,AbortController:class extends AbortController{abort(){aborts++;super.abort()}},
getComputedStyle(){return {getPropertyValue(){return '100'}}},clearInterval,requestAnimationFrame(cb){frames.set(++ids,cb);return ids},cancelAnimationFrame(id){frames.delete(id)}}
vm.runInNewContext(fs.readFileSync('assets/maison.js','utf8'),context)
const start=renders
for(let i=0;i<100;i++)win.scroll()
assert.equal(frames.size,1)
for(const fn of frames.values())fn()
frames.clear()
console.log('scroll layout reads',renders-start)
assert.equal(renders-start,2)
events['shopify:section:unload']({target:{contains:()=>false}})
events['shopify:section:load']({target:{contains:()=>false}})
assert.equal(aborts,0)
win.scroll()
events['shopify:section:unload']({target:{contains:()=>true}})
assert.equal(aborts,1)
assert.equal(frames.size,0)
console.log('PASS lifecycle')
