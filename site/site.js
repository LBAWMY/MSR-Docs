"use strict";
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const {cad,bom,docs}=DATA
const files=DATA.files.map(n=>n==='integration/Drive Setup Guide.pdf'?'integration/System Setup Guide.pdf':n)
const labels={home:'Overview',cad:'CAD library',assembly:'Mechanical Assembly',electronics:'Electronics & Wiring',integration:'System Setup',bom:'Parts & costs',downloads:'Downloads'}
const icons={search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',close:'<path d="m5 5 14 14M5 19 19 5"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',rotate:'<path d="M4 9a9 9 0 1 1 0 7M4 3v6h6"/>',full:'<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',cube:'<path d="m12 2 9 5v10l-9 5-9-5V7l9-5Zm0 10 9-5m-9 5L3 7m9 5v10"/>',drag:'<path d="m6 8-4 4 4 4m12-8 4 4-4 4M2 12h20"/>',sheet:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M10 9v11"/>'}
const icon=k=>'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>'
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
const nice=s=>s.replaceAll('-',' ').replace(/^./,x=>x.toUpperCase()).replace('ur5','UR5')
const fmt=x=>Number(x).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
const size=x=>x>1048576?(x/1048576).toFixed(1)+' MB':Math.ceil(x/1024)+' KB'
const dl=(url,title,cls='btn')=>`<a class="${cls}" href="${url}" download>${icon('download')}${esc(title)}</a>`
const allBomDownload=()=>dl('guides/yellow/MSR-Excel-BOMs.zip','All 6 Excel BOMs · ZIP','btn primary')
const printEditions=new Set(files.filter(n=>n.endsWith(' Guide.pdf')))
function file(n){
 if(['bom/master-bom.xlsx','mechanical/bom/mechanical-bom.xlsx','electronics/bom/electronics-bom.xlsx'].includes(n)||(n.startsWith('electronics/boards/')&&n.endsWith('-BOM.xlsx')))return 'guides/yellow/'+n
 if(n==='bom/master-bom.csv')return 'guides/'+n
 if(n==='MSR-guides.zip')return 'guides/yellow/MSR-guides-yellow.zip'
 if(n==='electronics/ALED00110-connections.pdf')return 'guides/'+n
 return (printEditions.has(n)?'guides/yellow/':'files/')+n
}
const guideLabels={assembly:'Assembly Guide',electronics:'Electronics Guide',integration:'System Setup Guide'}
docs.assembly[0][0]=guideLabels.assembly
docs.electronics[0][0]=guideLabels.electronics
const pdf=k=>file(k+'/'+guideLabels[k]+'.pdf')
const a=(k,s,cls='')=>`<a class="${cls}" href="#${k}">${s}</a>`
const main=$('main'),detail=$('#detail'),find=$('#find')
all('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i))
function modal(html,wide=false){$('#inner').innerHTML=html;detail.className=wide?'wide':'';if(!detail.open)detail.showModal();detail.scrollTop=0}
function viewer(){
 let current=0,ex=2,origin=null
 const captions={1:'Exploded Motorpack with the LND aligned to the drive through the transfer adapter',2:'Assembled Motorpack with a translucent Large Needle Driver (LND) passing through the trocar'}
 const el=$('.viewer'),im=el.querySelector('img')
 function paint(){
 im.src='media/white/'+ex+'-'+current+'.webp'+(ex===2?'?v=lnd-seat-74':'?v=lnd-exploded');im.alt=captions[ex];im.setAttribute('aria-label',im.alt+'. Drag or use left and right keys to rotate.');im.title=im.alt;el.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.mode)===ex))}
 el.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{ex=+b.dataset.mode;paint()})
 im.onpointerdown=e=>{origin=[e.clientX,current];im.setPointerCapture(e.pointerId)}
 im.onpointermove=e=>{if(origin){let next=(origin[1]+Math.round((e.clientX-origin[0])/12)%32+32)%32;if(next!==current){current=next;paint()}}}
 im.onlostpointercapture=()=>origin=null
 im.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();current=(current+(e.key==='ArrowRight'?1:31))%32;paint()}}
 el.querySelector('.reset').onclick=()=>{current=0;paint()}
 el.querySelector('.full').onclick=()=>modal('<img src="'+im.getAttribute('src')+'" alt="'+im.alt+'">',true)
 paint()
}
function home(){
 const cards=[
  ['assembly',esc(labels.assembly),'Build the linear stage, assemble the Motorpack and fit the robot adapter flange.'],
  ['electronics',esc(labels.electronics),'Identify the boards and trace power, EtherCAT, motor and sensor connections.'],
  ['integration',esc(labels.integration),'Configure the drives and TwinCAT, connect the server and launch the ROS 2 GUI.','drive-setup.svg?v=system','C6920 controller and setup interface']
 ]
 main.innerHTML=`<section class="hero"><div class="wrap heroIn"><div class="intro"><div class="eyebrow"><i></i>Hardware documentation</div>
 <h1>Modular Surgical<br>Research Platform</h1><p>Explore the MSR Motorpack with a Large Needle Driver (LND), then switch to Exploded to see how the instrument meets the drive through the transfer adapter.</p>
 <div class="actions">${a('assembly',icon('book')+'Start assembly','btn primary')}${a('cad',icon('cube')+'Browse CAD','btn')}</div></div>
 <div class="viewer"><div class="grid"></div><img draggable="false" tabindex="0" aria-label="Motorpack. Drag or use left and right keys to rotate."><div class="tools"><div class="switch"><button data-mode="2">Assembled</button><button data-mode="1">Exploded</button></div><button class="reset" title="Reset angle" aria-label="Reset angle">${icon('rotate')}</button><button class="full" title="Enlarge view" aria-label="Enlarge view">${icon('full')}</button></div><span class="hint">${icon('drag')}Drag to rotate</span></div></div></section>
 <div class="wrap home"><div class="heading"><h2>Build and configure the Motorpack</h2></div><div class="cards">${cards.map(([k,t,p,image=k+'.webp',alt=''],i)=>a(k,`<div class="art">${k==="integration"?'<span class="drive-art"><img src="media/'+image+'" alt=""><img src="media/c6920.png?v=cad6920" alt="'+esc(alt)+'"></span>':'<img src="media/'+image+'" alt="">'}</div><h3><span>0${i+1}</span>${t}</h3><p>${p}</p>`,'card')).join('')}</div>
 <section class="resource-row"><h2>Resources</h2>${resourceKeys.map((key,i)=>a(key,icon(['cube','sheet','download'][i])+labels[key],'file')).join('')}</section>
 <div class="scope"><h2>Before you build</h2><p>This platform is for research only. Mechanical documentation has been reviewed. Clinical suitability and sterility have not been established. The LND view illustrates instrument placement. Its fit and travel have not been verified. The assembled preview omits the loose ${a('assembly/4','C09 motor leads')}. Their installed route is unverified. Hardware tests, calibration and safety validation remain open. Review the ${a('integration/3/scan','verification requirements')} before fabrication or commissioning. No open-source license has been approved for this draft.</p></div></div>`
 viewer()
}
function boardDialog(name){
 modal('<h2>'+esc(name)+' assembly</h2><div id="board-preview"></div>',true)
 inspectBoard($('#board-preview'),name)
 detail.addEventListener('close',()=>$('#inner').replaceChildren(),{once:true})
}
function chapterRoute(k,n){
 return k==='electronics'&&n===8?'electronics/slider':k+'/'+n
}
// The source IDs are stable deep links. Each sidebar section has its own numbering.
const boardSections=[
 {name:'Electronics',ids:[1,2,3,4,5,8,9]},
 {name:'Wiring',ids:[6,7]}
]
function boardSection(id){
 return boardSections.find(section=>section.ids.includes(id))
}
function chapterLabel(k,id){
 if(k!=='electronics')return labels[k]+' · '+id
 const {name,ids}=boardSection(id)
 return name+' · '+(ids.indexOf(id)+1)
}
function boardNavigation(id){
 const section=boardSection(id),order=[]
 const sidebar=boardSections.map(group=>{
  const links=group.ids.map((n,i)=>{
   const url=chapterRoute('electronics',n),title=docs.electronics[n-1][0]
   const number='<small>'+String(i+1).padStart(2,'0')+'</small>'
   const selected=n===id&&group.name==='Wiring'?url+'/'+wiringView(n===6)[1]:url
   const item=(path,label,prefix='')=>{
    const active=n===id&&path===selected
    order.push({path,label,active,group})
    return '<a href="#'+path+'"'+(active?' class="current" aria-current="page"':'')+'>'+prefix+label+'</a>'
   }
   if(group.name!=='Wiring')return item(url,title,number)
   const topics=routeViews(n===6).map(([label,key])=>item(url+'/'+key,label)).join('')
   return '<div class="wiring-heading">'+number+title+'</div><div class="wiring-topics">'+topics+'</div>'
  })
  return '<details class="board-section" '+(innerWidth>900&&group===section?'open':'')+'><summary>'+group.name+'</summary><div>'+links.join('')+'</div></details>'
 }).join('')
 const index=order.findIndex(entry=>entry.active)
 const link=({path,label,group},caption)=>a(path,'<small>'+caption+(group===section?'':' · '+group.name)+'</small>'+label)
 const wiring=section.name==='Wiring'
 return {sidebar,heading:order[index].label,
  crumb:section.name+' / '+(wiring?docs.electronics[id-1][0]:'Page '+(section.ids.indexOf(id)+1)+' of '+section.ids.length),
  prev:index?link(order[index-1],'Previous'):'<span></span>',
  next:index+1<order.length?link(order[index+1],'Next'):a('integration','<small>Next section</small>'+labels.integration)}
}
function guide(k,num){
 const source=docs[k],pos=source[num-1]?num-1:0
 const {chapters:ch,idx,title,body,prev,next,activeKey}=k==='integration'?setupPage(num,location.hash.split('/')[2]):{
  chapters:source.map(([name],i)=>[name,chapterRoute(k,i+1)]),idx:pos,title:source[pos][0],body:source[pos][1]
 }
 const extras=k==='electronics'?['TMCT0120','ALED00110','KIT3032S'].map(b=>dl(file(b+'.zip'),b+' Project','file')).join(''):k==='integration'?dl(file('electronics/wiring/wiring-harness.pdf'),'Harness drawing','file'):a('cad',icon('cube')+'CAD library','file')+a('cad/drawings',icon('sheet')+'Machining drawings','file')
 const grouped=k==='electronics'?boardNavigation(idx+1):null
 const sidebar=grouped?.sidebar??`<details ${innerWidth>850?'open':''}><summary>${labels[k]} chapters</summary><div>${k==='integration'?a('integration','Setup overview',idx===-1?'current':''):''}${ch.map(([t,url],i)=>k==='integration'?setupSidebarGroup(i,activeKey):a(url,'<small>'+String(i+1).padStart(2,'0')+'</small>'+t,i===idx?'current':'')).join('')}</div></details>`
 const crumb=k==='integration'?(idx<0?labels.integration:a('integration',labels.integration)+' / Chapter '+(idx+1)+' of '+ch.length):grouped?.crumb??`${labels[k]} / Page ${idx+1} of ${ch.length}`
 main.innerHTML=`<div class="wrap doc"><aside>${sidebar}<div class="extras">${dl(pdf(k),guideLabels[k]||'Guide PDF','file')}${extras}</div></aside><article><div class="crumb">${a('home','Overview')} / ${crumb}</div><h1>${grouped?.heading??title}</h1>${body}<div class="pages">${grouped?.prev??prev??(idx?a(chapterRoute(k,idx),'<small>Previous</small>'+ch[idx-1][0]):'<span></span>')}${grouped?.next??next??(idx+1<ch.length?a(chapterRoute(k,idx+2),'<small>Next</small>'+ch[idx+1][0]):k==='assembly'?a('electronics','<small>Next section</small>Electronics &amp; Wiring'):a('integration','<small>Next section</small>System Setup'))}</div></article></div>`
 if(k==='integration'&&activeKey&&innerWidth>850){
  const aside=$('.doc aside'),current=aside.querySelector('[aria-current="page"]')
  if(current&&current.offsetTop+current.offsetHeight>aside.clientHeight)
   aside.scrollTop=current.offsetTop-aside.clientHeight/2
 }
 if(k==='integration'&&$('#uart-board'))inspectBoard($('#uart-board'),'TMCT0120')
 if(k==='assembly'){
  assemblyDrawings(idx+1)
  if(idx===0)$('article .pages').insertAdjacentHTML('beforebegin','<p>'+a('bom','Parts &amp; costs · Ordering notes','link')+'</p>')
  const figures={1:'overview',3:'contacts',4:'motor',6:'drivers',10:'pack'}
  const figure=$('article .figure'),plate=figures[idx+1]
  if(plate)figure.querySelector('img').src='media/guide/'+plate+'.webp'
  if(idx===6){
   figure.setAttribute('aria-label','Enlarge instrument drive and spring detail')
   const image=figure.querySelector('img')
   image.src='media/guide/drive-axial.png'
   image.alt='Four conical compression springs [8], each aligned between a spline shaft [3] and its nut and slider pair [4].'
  }
  const board={3:['KIT3032S','Optical sensor · 8'],4:['ALED00110','LED driver · 5 · reference only'],6:['TMCT0120','Instrument drivers · 3']}[idx+1]
  if(board){
   const [name,label]=board
   figure.querySelector('img').alt+=' with populated '+name+' board'+(idx===5?'s and the DEN-XCR-E slider drive':'')
   const row=document.createElement('div')
   row.className='inspect-board'
   row.innerHTML='<span>'+label+'</span><button class="link">'+icon('rotate')+' Rotate '+name+' in 3D</button>'
   row.querySelector('button').onclick=()=>boardDialog(name)
   figure.after(row)
  }
 }
 if(k==='assembly'&&idx===5){
  const drive=document.createElement('div')
  drive.className='inspect-board'
  drive.innerHTML='<span>Slider drive · 5</span><button class="link">'+icon('rotate')+' Rotate DEN-XCR-E in 3D</button>'
  drive.querySelector('button').onclick=showDenali
  $('.inspect-board').after(drive)
 }
 if(k==='electronics'&&idx===7){mountAssembly($('article .denali-view'),stageDrive);wireExplorer()}
 if(k==='electronics'&&idx===5){
  $('article h1').insertAdjacentHTML('afterend',a('electronics/slider','DEN-XCR-E slider drive guide →','link'))
 }
 if(k==='electronics'&&idx===0){
  $('article p').outerHTML=`<section class="driver-panel"><button class="figure" aria-label="Rotate the TMCT0120 assembly in 3D"><img src="media/board.webp" alt="Assembled TMCT0120 with two populated TMCM-1690 modules"><span>${icon("rotate")} Rotate in 3D</span></button><div><small>Instrument drive · TMCT0120</small><h2>Two boards, four channels</h2><p>Each driver controls two instrument motors. Both boards are custom PCB assemblies.</p>${a('electronics/3','Board assembly guide →','link')}</div></section>
  <small>The two TMCM-1690 modules are visual reconstructions. Confirm the fitted revision against the board markings.</small>
  <section class="driver-panel"><button class="figure denali" aria-label="Rotate the DEN-XCR-E slider drive in 3D"><img src="media/denali.webp" alt="DEN-XCR-E servo drive with connectors and mounting plate"><span>${icon('rotate')} Rotate in 3D</span></button><div><small>Commercial servo drive · DEN-XCR-E</small><h2>One drive for the slider</h2><p>The Denali XCR controls the linear axis over EtherCAT. Purchase one complete drive per Motorpack.</p>${a('electronics/slider','Slider drive guide →','link')}</div></section>
  <h2>Can a supplier assemble the custom boards?</h2><p>Yes. A printed circuit board assembly (PCBA) supplier can fabricate and populate the boards once the components and manufacturing files are ready. If you already have populated boards, verify their revision and inspection records before integration.</p>
  ${supplierSlots}<p class="note"><strong>Pending review.</strong> The current package is not ready for a production order. Resolve the connector and capacitor discrepancies and approve the fabrication outputs first.</p>
  <div class="actions">${a('electronics/2','Board BOM downloads','btn')}${dl(file('TMCT0120.zip'),'Driver project','btn')}</div><h2>Boards for one Motorpack</h2><p>Each TMCT0120 uses <strong>245 parts</strong>. The customer supplied two 2023960807 connectors (J4 and J5) per board because HQchip was out of stock. Both boards together require four of these connectors.</p>`
 }
 if(k==='electronics' && idx>=2 && idx<=4) inspectBoard($('article .figure'),title.split(' ')[0])
 if(k==='electronics'&&idx===4)$('#sensor-route').onclick=showSensorRoute
 if(k==='electronics'&&idx===3)$('#led-route').onclick=showLedRoute
 if(k==='electronics'&&[5,6].includes(idx))showRoutes(idx===5)
 all('.setup-gallery').forEach(mountScreens)
 all('.setup-control button').forEach(button=>button.onclick=()=>modal('<h2>Control loop settings</h2><img src="media/setup/tmcl-6.png" alt="Import/Export in the device tree and Store under Parameters">',true))
 all('.figure').forEach(b=>b.onclick=()=>{
  if(!b.closest('.driver-panel'))return modal(b.innerHTML,true)
  if(b.classList.contains('denali'))return showDenali()
  boardDialog('TMCT0120')
 })
 const p=$('article p')
 if(p&&p.textContent.startsWith('Source model')){let id=p.textContent.match(/MSR-ASM-\d+/)[0],r=cad.find(z=>z[0]===id);p.innerHTML=dl(r[7],id+' · STEP · '+size(r[8]),'link')}
 all('.key li').forEach(li=>{li.innerHTML=li.innerHTML.replace(/\b([AMC])(\d\d)\b/g,(_,l,n)=>a('cad/'+('MSR-'+({A:'ASM',M:'MEC',C:'COM'})[l]+'-0'+n),l+n))})
}
function layout(t,p,tools,body){main.innerHTML=`<section class="wrap library"><div class="crumb">${a('home','Overview')} / ${t}</div><div class="heading"><h1>${t}</h1><div class="actions">${tools}</div></div><p class="lead">${p}</p>${body}</section>`}
const choice=(id,items,label)=>`<select id="${id}" aria-label="${label}">${items.map(i=>'<option>'+esc(i)+'</option>').join('')}</select>`
const usd=value=>'$'+fmt(Number(value)/6.78)
function library(k,q=''){
 if(q==='drawings')return machiningLibrary()
 layout(labels[k],'Open any of the 72 models to rotate and zoom. Download the STEP file for exact geometry.',a('cad/drawings',icon('sheet')+'Machining drawings · 29','btn')+dl(file('MSR-STEP.zip'),'All STEP files · ZIP','btn primary'),
 `<div class="filters"><label>${icon('search')}<input id="term" type="search" aria-label="Filter library" placeholder="Search by name or ID" value="${esc(q)}"></label>${choice('group',['All groups',...new Set(cad.map(r=>r[6]))],'Group')}<span id="count"></span></div>
 <div class="scroll catalog"><table><thead><tr><th>Model · 3D preview</th><th>Group</th><th>File size</th><th>Download</th></tr></thead><tbody></tbody></table></div><p class="fine">Preview meshes are simplified for display. Assembly counts include nested components.</p>`)
 function update(){
  const g=$('#group'),query=norm($('#term').value)
  const res=cad.filter(r=>(!g.selectedIndex||r[6]===g.value)&&norm(r.join(' ')).includes(query))
  $('#count').textContent=res.length+' of '+cad.length
  $('tbody').innerHTML=res.map(r=>`<tr><td><button class="item preview-item" data-id="${r[0]}">${icon('cube')}${esc(nice(r[1]))}<small>${r[0]}</small></button></td><td>${r[6]}</td><td>${size(r[8])}</td><td><div class="drawing-files">${dl(r[7],'STEP','link')}${drawingMap.has(r[0])?drawingLink(drawingMap.get(r[0])):''}</div></td></tr>`).join('')||'<tr><td colspan="4">No matches. Try another name or group.</td></tr>'
  all('.item').forEach(b=>b.closest('td').onclick=()=>record(b.dataset.id,true))
 }
 all('main input,main select').forEach(el=>el.oninput=update);update()
}
function record(id,isCad){
 const m=cad.find(r=>r[0]===id),b=bom.find(r=>r[0]===id),data=isCad?[['Immediate parent',m[3]],['Occurrences in ASM-001',m[2]],['File',m[5].split('/').pop()]]:[['Parent or basis',b[3]],['Design quantity',b[4]],['Source quantity',b[5]],['Pack size',b[6]],['Unit price (USD)',b[7]?usd(b[7]):''],['Source worksheet row',b[13]],['PCB pattern or path',b[15]],['Source brand',b[19]]]
 if(id==='MSR-ASM-001')data.push(['Motor leads','The CAD includes loose C09 leads. Their installed routing is unverified.'])
 if(b)data.push(['Specification',b[12]],['Interface',b[11]],['Review',b[10]],['Evidence',b[14]])
 const preview=isCad?`<div class="orbit"><canvas tabindex="0" aria-label="Rotate ${esc(nice(m[1]))} with drag or arrow keys"></canvas><output role="status">Loading 3D model…</output><div class="zoom"><button data-out aria-label="Zoom out">−</button><button data-in aria-label="Zoom in">+</button><button data-fit>Reset</button></div></div><small class="drag-tip">Drag or use arrow keys to rotate · Scroll to zoom</small>`:''
 const drawing=drawingMap.get(id)
  if(drawing)data.push(['Drawing '+drawing.no,drawing.sheets+' sheet'+(drawing.sheets===1?'':'s')+' · '+drawing.material])
  modal(`<div class="crumb">${id}</div><h2>${esc(isCad?nice(m[1]):b[1])}</h2>${preview}<dl>${data.filter(r=>r[1]).map(([t,v])=>'<dt>'+t+'</dt><dd>'+esc(v)+'</dd>').join('')}</dl>${drawing?.check?'<p class="material-check">Drawing '+drawing.no+' lists '+drawing.material+'. The BOM lists '+drawing.bom+'. Resolve the material before manufacture.</p>':''}<div class="actions">${drawing?dl(drawingPath(drawing),'Machining drawing · PDF'):''}${m?dl(m[7],'STEP · '+size(m[8]),'btn primary'):''}${isCad&&b?a('bom/'+id,'View BOM','btn'):''}${!isCad&&b[11]?a(interfaceRoute(b[11]),'Interface guide','btn'):''}</div>`)
 if(id==='MSR-COM-010')$('#inner .actions').insertAdjacentHTML('beforeend',a('electronics/slider','Slider drive guide','btn'))
 if(isCad){detail.classList.add('model-dialog');inspectModel(id)}
}

function interfaceRoute(code){
 if(code.startsWith('M'))return Number(code.slice(1,3))>4?'assembly/14':'assembly/13'
 if(['E01','E02','E03','E04','E05','E06'].includes(code.slice(0,3)))return 'electronics/6'
 if(['E07','E08'].includes(code.slice(0,3)))return 'electronics/7'
 if(code.startsWith('C01'))return 'integration/2'
 if(code.startsWith('C02'))return 'integration/1'
 return 'integration/3'
}
