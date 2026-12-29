function downloads(){
 const links=(rows)=>rows.map(([n,t])=>dl('downloads/'+n,t,'file')).join('')
 layout('Downloads','Engineering review edition. The PDFs summarize the full online guides. Commercial geometry, native board projects, firmware and prices are excluded.',dl('downloads/MSR-guides.zip','PDF summaries · ZIP','btn primary'),
 '<h2>Guide summaries</h2><div class="filegrid">'+links([['assembly.pdf','Assembly'],['electronics.pdf','Electronics'],['integration.pdf','Integration']])+'</div><h2>Engineering records</h2><div class="filegrid">'+links([['MSR-engineering.xlsx','Workbook · XLSX'],...['parts','axes','routes','interfaces','verification'].map(n=>[n+'.csv',nice(n)+' · CSV'])])+'</div>')
}
function route(){
 detail.close();find.close();$('.menu').setAttribute('aria-expanded','false')
 const legacy={'#electronics/8':'#integration/1','#electronics/10':'#electronics/slider'}
 if(legacy[location.hash])history.replaceState(null,'',legacy[location.hash])
 const [key,val]=location.hash.slice(1).split('/'),k=Object.hasOwn(labels,key)?key:'home'
 $('#nav').innerHTML=Object.keys(labels).map(t=>a(t,labels[t],t===k?'active':'')).join('')
 if(k==='home')home()
 else if(k==='downloads')downloads()
 else if(k==='integration')guide(k,({4:3,5:3,6:3,7:1,8:1,9:3,10:1})[val]||Number(val))
 else if(docs[k])guide(k,k==='electronics'&&val==='slider'?8:Number(val))
 else if(k==='bom')purchasing(val)
 else library(k,val)
 document.title=(k==='home'?'Modular Surgical Research Platform':labels[k])+' | MSR Docs'
 window.scrollTo(0,0)
}
const entries=Object.keys(labels).map(k=>[k,guideLabels[k]||labels[k],'Documentation',k==='bom'?'bill of materials BOM':''])
for(const [k,chapters] of Object.entries(docs))chapters.forEach(([name,body],i)=>entries.push([chapterRoute(k,i+1),name,labels[k]+' · '+(i+1),body.replace(/<[^>]+>/g,' ')]))
entries.push(
 ['electronics/6/station','EK1100 I/O station · Foot pedal and light control','Electronics · 6','Beckhoff digital input voltage output TwinCAT'],
 ['electronics/6/pedal','Foot pedal and Beckhoff input terminal','Electronics · 6','EK1100 I/O E-bus TwinCAT'],
 ['electronics/6/light','Light control and Beckhoff voltage output','Electronics · 6','EK1100 analog output illumination voltage reference TwinCAT'],
 ['electronics/6/bus','EtherCAT wiring and EK1100 station','Electronics · 6','C6920 foot pedal lighting'],
 ['electronics/6/stop','Emergency stop coverage','Electronics · 6','W08 E-stop STO'],
 ['electronics/6/sensor','Photoelectric switch wiring','Electronics · 6','W16 W17 KIT3032S'],
 ['electronics/7/channel','Motor and encoder connections','Electronics · 7','Driver A Driver B U1 U2 J2 J3 ENX 32 DCX 16 S W22 W23 W24 W25 W26 W27 W28 W29']
)
for(const r of cad)entries.push(['cad/'+r[0],nice(r[1]),'CAD · '+r[0],r[6]])
for(const r of bom)entries.push(['bom/'+r[0],r[1],'BOM · '+r[0],r[12]+' '+r[11]])

function results(){
 const q=norm($('#find input').value),list=entries.filter(r=>norm(r[1]+r[2]+r[3]).includes(q)).sort((a,b)=>Number(norm(b[1]+b[2]).includes(q))-Number(norm(a[1]+a[2]).includes(q)))
 $('#results').innerHTML=list.slice(0,q?60:7).map(([url,name,sub])=>a(url,esc(name)+'<small>'+esc(sub)+'</small>')).join('')||'<p>No results. Try a component ID or board name.</p>'
}
$('.menu').onclick=e=>{let b=e.currentTarget;b.setAttribute('aria-expanded',b.getAttribute('aria-expanded')!=='true')}
$('.search').onclick=()=>{find.showModal();$('#find input').value='';results();$('#find input').focus()}
$('#find input').oninput=results
document.addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();detail.close();$('.search').click()}
 if(e.key==='Enter'&&find.open&&e.target.matches('input'))$('#results a')?.click()
})
document.addEventListener('click',e=>{
 const t=e.target.closest('a,button,dialog')
 if(t?.matches('[data-close]'))t.closest('dialog').close()
 if(e.target.matches('dialog')){const r=t.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)t.close()}
 if(t?.matches('a[href^="#"]')){detail.close();find.close();if(t.hash===location.hash)route()}
})
window.addEventListener('hashchange',route);route()
