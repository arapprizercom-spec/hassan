const $=s=>document.querySelector(s)
const mobile=matchMedia('(max-width:850px)'), reduced=matchMedia('(prefers-reduced-motion:reduce)')
const face=$('#portrait'),nav=$('nav')
$('.badge polygon').setAttribute('points',Array.from({length:36},(_,n)=>{
 const a=n*Math.PI/18,r=n%2?43:55
 return [r*Math.cos(a),r*Math.sin(a)]
}).join(' '))
$('.ticker div').innerHTML=['تصميم جرافيك','صناعة محتوى','ذكاء اصطناعي','سوشيال ميديا','معالجة الصور','تجارب بصرية'].map(t=>'<span><strong>✳</strong>'+t+'</span>').join('').repeat(4)
face.onpointermove=e=>{
 if(e.pointerType==='touch'||reduced.matches)return
 const box=face.getBoundingClientRect()
 face.style.setProperty('--x',e.clientX-box.x+'px')
 face.style.setProperty('--y',e.clientY-box.y+'px')
 face.classList.add('peek')
}
face.onpointerleave=()=>face.classList.remove('peek')
face.onclick=()=>{
 face.classList.remove('peek')
 face.ariaPressed=String(face.ariaPressed!=='true')
}
$('#menu').onclick=()=>nav.classList.toggle('open')
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))nav.classList.remove('open')})
$('#copy').onclick=async e=>{
 const btn=e.currentTarget
 try{await navigator.clipboard.writeText('@js58_');btn.textContent='تم النسخ'}
 catch{prompt('انسخ المعرّف','@js58_')}
}
const projects=[
 ['photo','كيف تكتب وصف صورة؟','ذكاء اصطناعي','شلون توصف الصورة اللي ببالك؟ نبدأ بالموضوع، نحدد زاوية الكاميرا، ونختار الضوء.',1],
 ['product','تصوير المنتجات بالذكاء الاصطناعي','ذكاء اصطناعي','لون واحد يجمع العبوة والفاكهة، وقطرات الماء تعطي اللقطة إحساس البرودة والحركة.',0],
 ['trends','مو كل ترند لازم تستخدمه','محتوى تصميم','هل يخدم الترند الرسالة؟ جرّب تقارن بين صورة كلاسيكية وتفصيل عصري يغيّر معناها.',3],
 ['social','تصاميم السوشيال ميديا','تصميم','قلم يتحول إلى صاروخ. استعارة بصرية تختصر لحظة انطلاق الفكرة.',2]
]
const gallery=$('#gallery'),slides=$('#slides'),mode=$('#mode'),modal=$('dialog')
let list=projects,index=0,grid=false
function render(){
 const count=grid?list.length:Math.min(mobile.matches?1:3,list.length)
 gallery.classList.toggle('grid',grid)
 gallery.innerHTML=Array.from({length:count},(_,n)=>{
 const [slug,title,,,img]=list[(index+n)%list.length]
 return '<a href="#work/'+slug+'"><img src="art'+img+'.webp" alt="">'+title+' ↖</a>'
 }).join('')
 slides.hidden=count===list.length
 $('#slides output').textContent=(index+1)+' / '+list.length
}
for(const name of new Set(['الكل',...projects.map(p=>p[2])])){
 const b=document.createElement('button')
 b.textContent=name
 b.onclick=()=>{
 $('#filters .selected')?.classList.remove('selected')
 b.className='selected'
 list=projects.filter(p=>name==='الكل'||p[2]===name)
 index=0;render()
 }
 $('#filters').append(b)
}
$('#filters button').click()
mode.onclick=()=>{grid=!grid;index=0;mode.textContent=grid?'عرض منزلق ⇆':'عرض شبكي ⊞';render()}
function shift(n){if(!slides.hidden){index=(index+n+list.length)%list.length;render()}}
slides.firstElementChild.onclick=()=>shift(-1)
slides.lastElementChild.onclick=()=>shift(1)
let origin
gallery.onpointerdown=e=>origin=e.clientX
gallery.onpointerup=e=>{
 if(origin!=null&&Math.abs(e.clientX-origin)>45){
 shift(Math.sign(e.clientX-origin));gallery.onclick=e=>e.preventDefault()
 setTimeout(()=>gallery.onclick=null,300)
 }
 origin=null
}
gallery.ondragstart=e=>e.preventDefault()
$('#works').onkeydown=e=>{if(e.key==='ArrowLeft')shift(1);if(e.key==='ArrowRight')shift(-1)}
function route(){
 const n=projects.findIndex(p=>location.hash==='#work/'+p[0])
 if(n<0){modal.close();return}
 const [,title,category,desc,img]=projects[n]
 $('article').innerHTML=`<img src="art${img}.webp" alt=""><p>${category} · معاينة مولّدة</p><h2>${title}</h2><p>${desc}</p><button>العمل التالي ←</button> <a href="#works">ارجع للمعرض</a>`
 $('article button').onclick=()=>location.replace('#work/'+projects[(n+1)%projects.length][0])
 modal.showModal();modal.scrollTop=0
}
onhashchange=route;route()
$('#close').onclick=()=>location.replace('#works')
modal.oncancel=$('#close').onclick
const track=$('#track'),scene=$('#scene')
let chapter=-1
const compact=()=>mobile.matches||reduced.matches
function show(n){
 if(n===chapter)return
 chapter=n
 const [title,desc,html]=[
 ['النظرة','أول شي يلفتني؟ التفاصيل','<svg><use href="#glasses"/></svg><button>قارن الصورتين</button>'],
 ['الفكرة','قبل ما أكتب الوصف، أتخيّل اللقطة','<div><button>إضاءة</button><button>زاوية</button><button>خامة</button></div><div id="example">ضوء جانبي ناعم يكشف ملمس الكوب</div>'],
 ['التكوين','أرتّب العناصر حتى تنقري الفكرة من أول نظرة','<div class="layers"><img src="art1.webp" alt=""><b>كيف تكتب وصف صورة؟</b></div><button>فكّك التصميم</button>'],
 ['النشر','وهنا تصير الفكرة منشور','<a href="#work/photo"><img src="art1.webp" alt="كيف تكتب وصف صورة؟"></a>']
 ][n]
 scene.innerHTML='<h2>'+title+'</h2><p>'+desc+'</p>'+html
 $('#prev').disabled=!n
 $('#next').textContent=n===3?'المعرض ←':'التالي ←'
 $('.stage output').textContent='0'+(n+1)+' / 04'
 scene.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
 if(!n){$('#scene svg')?.remove();if(!$('.compare'))b.insertAdjacentHTML('beforebegin','<div class="compare"></div>');$('.compare').classList.toggle('alt')}
 if(n===1)$('#example').textContent=['ضوء جانبي ناعم يكشف ملمس الكوب','لقطة من أسفل تعطي الشخصية حضورًا أقوى','سطح لامع يعكس ألوان الاستوديو'][i]
 if(n===2)b.textContent=$('.layers').classList.toggle('split')?'جمّع التصميم':'فكّك التصميم'
 })
}
function go(n){
 if(n>=4){exitTrip();return}
 show(n)
 if(!compact())scrollTo({top:track.offsetTop-84+n*(track.offsetHeight-innerHeight+84)/4,behavior:'instant'})
}
function exitTrip(){
 track.hidden=true;$('.invite').hidden=false;chapter=-1
 $('#works').scrollIntoView({behavior:'instant'})
}
document.querySelectorAll('.start').forEach(b=>b.onclick=()=>{
 $('.invite').hidden=true;track.hidden=false
 go(0);track.scrollIntoView({behavior:'instant'})
 $('.stage a').focus({preventScroll:true})
})
$('.stage a').onclick=exitTrip
$('#prev').onclick=()=>go(chapter-1)
$('#next').onclick=()=>go(chapter+1)
function update(){
 if(!track.hidden&&!compact()){
 const progress=(84-track.getBoundingClientRect().top)/(track.offsetHeight-innerHeight+84)
 if(progress>=1)exitTrip()
 else{show(Math.max(0,Math.floor(progress*4)));scene.style.setProperty('--zoom',1+Math.max(0,progress)*1.4)}
 }
 let active='#home'
 nav.querySelectorAll('a').forEach(a=>{if($(a.hash).getBoundingClientRect().top<innerHeight*.36)active=a.hash})
 nav.querySelectorAll('a').forEach(a=>a.classList.toggle('active',a.hash===active))
}
function resize(){
 $('.hint').firstChild.textContent=mobile.matches?'اضغط للتبديل':'مرّر على النظارة'
 render();update()
}
onscroll=update;onresize=resize;resize()
