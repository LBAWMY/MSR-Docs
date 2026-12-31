function downloads(){
 const groups=[
  ['PDF guides',Object.values(guideLabels).join(' · '),file('MSR-guides.zip'),
   [...printEditions]],
  ['Excel BOMs','Master, mechanical, electronics and three board workbooks','guides/yellow/MSR-Excel-BOMs.zip',
   ['bom/master-bom.xlsx',...files.filter(n=>n.endsWith('-bom.xlsx')&&!n.startsWith('bom/')),...boardFiles,'bom/master-bom.csv']],
  ['STEP models','72 mechanical parts and assemblies',file('MSR-STEP.zip'),
   ['mechanical/bom/cad-reconciliation.csv']],
  ['Machining drawings','29 PDFs · 38 sheets and a part index',drawingZip,[]],
  ['PCB projects','TMCT0120, ALED00110 and KIT3032S Altium sources',file('MSR-PCB-projects.zip'),
   customBoards.map(([id])=>id+'.zip')]
 ]
 const names={'master-bom.csv':'USD cost comparison','register-index.csv':'DEN-XCR-E register index','pad-nets.csv':'PCB pad nets','ALED00110-connections.pdf':'ALED00110 connections'}
 const link=n=>{
  const [section]=n.split('/')
  if(printEditions.has(n))return dl(file(n),guideLabels[section],'file')
  const base=n.split('/').pop()
  const title=names[base]||nice(base.replace(/(\.en)?\.[^.]+$/,'')).replace(/\bBom\b/,'BOM').replace(/^Cad /,'CAD ')
  return dl(file(n),title+' · '+base.split('.').pop().toUpperCase(),'file')
 }
 const more=(id,items)=>groups[id]?.[2]===drawingZip?a('cad/drawings','Browse drawings and matching STEP models →','file')+'<p class="material-check">'+drawingMaterialNote+'</p>'+drawingList(drawings):'<div class="filegrid">'+(id===2?a('cad','Browse individual STEP models →','file'):'')+items.map(link).join('')+'</div>'
 const used=new Set(groups.flatMap(g=>g[3]))
 const records=[aledSheet,...files.filter(n=>!used.has(n))]
 const sections=groups.map(([title,desc,zip,items],i)=>
  '<div class="bundle"><details><summary><strong>'+title+'</strong><span>'+desc+'</span></summary>'+more(i,items)+'</details>'+
  '<a class="btn primary" download href="'+zip+'" aria-label="Download '+title+' ZIP">'+icon('download')+' ZIP</a></div>').join('')
 layout('Downloads','Download a ZIP or expand a section to choose individual files.','',
  '<div class="bundles">'+sections+'<details class="records"><summary>Wiring, interfaces and verification</summary>'+more(-1,records)+'</details></div>'+
  '<p class="fine">For engineering review only. PCB projects exclude firmware and are pending manufacturing approval.</p>')
}
// Keep the original chapter URLs as entry points for saved links and bookmarks.
const setupSections = [
 ['Set up the motor drives', [['1', 'TMCT0120 · Instrument motors'], ['2', 'Denali · Slider motor']]],
 ['Configure drives in TwinCAT', [['3', 'Select C6920'], ['3/scan', 'Scan EtherCAT'], ['4', 'Map PLC variables']]],
 ['Connect the server to Beckhoff', [['5', 'Connect Ethernet'], ['5/ads', 'Configure ADS']]],
 ['Set up ROS 2 on the Linux server', [['6/server', 'Prepare Linux'], ['6', 'Launch GUI'], ['6/check', 'Verify ROS 2'], ['6/gui', 'Check connections']]]
]
const setupSteps=setupSections.flatMap(([title,tabs],chapter)=>
 tabs.map(([path,label])=>({title,chapter,label,key:path,path:'integration/'+path})))
const setupContent={}
function splitSetup(page,heading,tab){
 const html=docs.integration[page-1][1],offset=html.indexOf('<h2>'+heading)
 if(offset<0)throw Error('Missing setup section: '+heading)
 setupContent[page]=html.slice(0,offset)
 setupContent[page+'/'+tab]=html.slice(offset)
}
setupContent[1]=docs.integration[0][1]
setupContent[2]=docs.integration[1][1]
setupContent[4]=docs.integration[3][1]
splitSetup(3,'Scan a new project','scan')
splitSetup(5,'2. Set up ADS routing','ads')
splitSetup(6,'2. Verify the node before connecting','check')
const launchStart=setupContent[6].indexOf('<h2>1. Start the GUI offline')
if(launchStart<0)throw Error('Missing GUI launch instructions')
setupContent['6/server']=setupContent[6].slice(0,launchStart)
setupContent[6]=setupContent[6].slice(launchStart)
const guiStart=setupContent['6/check'].indexOf('<h2>3. Connect on an approved bench only')
if(guiStart<0)throw Error('Missing Motorpack GUI instructions')
setupContent['6/gui']=setupContent['6/check'].slice(guiStart)
setupContent['6/check']=setupContent['6/check'].slice(0,guiStart)
setupContent['3/scan']=setupContent[3].match(/<p class="note">.*?<\/p>/)[0]+setupContent['3/scan']
setupContent['6/check']='<p>Start the PSM1 GUI first. Keep the hardware disconnected while checking the ROS 2 node.</p>'+setupContent['6/check']
const setupChapters=setupSections.map(([name,items])=>[name,'integration/'+items[0][0]])
const setupGuide=[
 'Use TMCL-IDE over UART for the four instrument motors. Review the Denali slider drive in MotionLab 3. Live access to Denali requires an EtherCAT master.',
 'In TwinCAT XAE, select the Beckhoff C6920. Scan the EtherCAT devices for a new installation or check the drive-to-PLC links in the saved MSR project.',
 'Connect Linux to the C6920 over Ethernet. Configure ADS so the Motorpack GUI can exchange data with the TwinCAT PLC. Keep the EtherCAT port separate.',
 'Prepare the Python environment, launch the GUI offline and verify its ROS 2 node. On an approved bench, check the Motorpack and UR connections separately.'
]
const setupLocation={
 '1':'Setup PC · TMCL-IDE → 3.3 V UART → one U1 or U2 header',
 '2':'Setup PC · MotionLab 3 → EtherCAT master → Denali',
 '3':'Engineering PC · TwinCAT XAE → Beckhoff C6920',
 '3/scan':'Beckhoff C6920 → EtherCAT → EK1100 → Denali → Driver A → Driver B',
 '4':'TwinCAT XAE · Drive inputs and outputs ↔ PLC variables',
 '5':'Linux server ↔ Ethernet ↔ C6920 engineering port',
 '5/ads':'Linux ADS client ↔ TwinCAT PLC on the C6920',
 '6/server':'Linux server · ROS 2 environment and Python dependencies',
 '6':'Linux server · Graphical terminal → MSR Console',
 '6/check':'Linux server · Second terminal → ROS 2 node and topics',
 '6/gui':'MSR Console · ADS to the C6920 and RTDE to the UR controller'
}
const setupChecks={
 '1':'Record the firmware and settings backup for A/U1, A/U2, B/U1 and B/U2. Remove the UART adapter with power isolated.',
 '2':'Record the Denali revision, motor and encoder details. Wait for an EtherCAT master before reading live settings.',
 '3':'Confirm the controller identity and system AMS Net ID. For a saved solution, continue to Map PLC variables.',
 '3/scan':'Save the detected devices and flag any unknown revisions. A scan alone does not install the MSR PLC program.',
 '4':'Save the hardware comparison and confirm the PLC links for all five axes. Leave activation pending approval.',
 '5':'Confirm the Linux interface and source IP used to reach the C6920. Check ADS separately.',
 '5/ads':'Match the controller ID, client return route, PLC runtime port and exported symbols to the installation.',
 '6/server':'Confirm that the GUI script is present, the Python imports succeed and the ROS 2 commands are available.',
 '6':'Confirm that the Arms and PSM1 tabs are visible, both connections are offline and the arm is disabled.',
 '6/check':'Confirm one joint-state publisher and three command subscriptions. Resolve unexpected publishers before connecting.',
 '6/gui':'On an approved bench, verify both connection indicators and the disabled arm state. Stop on faults or stale feedback.'
}
function setupOverview(){
 const stages=setupGuide.map((text,i)=>{
  const [name,tabs]=setupSections[i]
  return `<li><span aria-hidden="true">0${i+1}</span><div><h2>${a(setupChapters[i][1],name)}</h2>
  <p>${text}</p><div class="setup-jumps">${tabs.map(([key,label])=>a('integration/'+key,label+' →')).join('')}</div></div></li>`
 }).join('')
 return `<p><strong>Beckhoff C6920</strong> is the controller. It runs <strong>TwinCAT</strong> to control the five motor axes. The <strong>Linux server</strong> runs the Motorpack GUI and its ROS 2 node.</p>
 <p class="note"><strong>Start offline.</strong> Review ${a('electronics/6','power, stop and EtherCAT wiring')} first. Keep power isolated until the stop circuit and a torque-inhibited bench test have been approved.</p>
 <ol class="setup-map">${stages}</ol>
 <h2>How the systems connect</h2>
 <div class="setup-path"><strong>Motorpack GUI</strong> ↔ ADS over Ethernet ↔ <strong>TwinCAT PLC on the C6920</strong></div>
 <div class="setup-path"><strong>C6920</strong> → EtherCAT → EK1100 → Denali → Driver A → Driver B</div>
 <div class="setup-path"><strong>Motorpack GUI</strong> ↔ RTDE ↔ <strong>UR controller</strong></div>
 <p>Keep the server connection separate from EtherCAT. The USB-to-UART adapter is only for individual drive setup.</p>`
}
function setupSidebarGroup(chapter,activeKey){
 const [title,sections]=setupSections[chapter]
 const links=sections.map(([key,label])=>`<a href="#integration/${key}"${activeKey===key?' class="current" aria-current="page"':''}>${label}</a>`).join('')
 return `<div class="setup-heading"><small>${String(chapter+1).padStart(2,'0')}</small>${title}</div><div role="navigation" class="setup-subpages" aria-label="${title}">${links}</div>`
}
function setupPage(num,tab){
 if(!num)return {chapters:setupChapters,idx:-1,title:'Setup overview',body:setupOverview(),prev:a('electronics','<small>Previous section</small>Electronics &amp; Wiring'),next:a('integration/1','<small>Start setup</small>Set up the motor drives')}
 const step=setupSteps.find(s=>s.path==='integration/'+num+(tab?'/'+tab:''))||
  setupSteps.find(s=>s.path==='integration/'+num)||setupSteps[0]
 const index=setupSteps.indexOf(step)
 const adjacent=(s,dir)=>a(s.path,'<small>'+dir+'</small>'+s.label)
 return {
  chapters:setupChapters,
  idx:step.chapter,title:step.title,activeKey:step.key,
  body:'<div class="setup-location">'+setupLocation[step.key]+'</div>'+setupContent[step.key]+
    '<div class="setup-check"><strong>Checkpoint</strong><p>'+setupChecks[step.key]+'</p></div>',
  prev:index?adjacent(setupSteps[index-1],'Previous'):a('integration','<small>Previous</small>Setup overview'),
  next:step.key==='3'?'<div class="setup-route-options">'+a('integration/3/scan','<small>New installation</small>Scan EtherCAT →')+a('integration/4','<small>Saved solution</small>Map PLC variables →')+'</div>':setupSteps[index+1]?adjacent(setupSteps[index+1],'Next'):a('downloads','<small>Resources</small>All downloads')
 }
}
const resourceKeys=['cad','bom','downloads']
function mainNavigation(k){
 const primary=['home','assembly','electronics','integration'].map(t=>a(t,labels[t],t===k?'active':'')).join('')
 return primary+'<details class="resources"><summary class="'+(resourceKeys.includes(k)?'active':'')+'">Resources</summary><div>'+
  resourceKeys.map(t=>a(t,labels[t],t===k?'current':'')).join('')+'</div></details>'
}
function closeResources(){
 const menu=$('#nav .resources')
 if(menu)menu.open=false
}
document.addEventListener('click',e=>{if(!e.target.closest('.resources'))closeResources()})
document.addEventListener('focusin',e=>{if(!e.target.closest('.resources'))closeResources()})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('.resources[open]')){
  closeResources()
  $('.resources summary').focus()
 }
})

function route(){
 detail.close();find.close();$('.menu').setAttribute('aria-expanded','false')
 const legacy={'#electronics/8':'#integration/1','#electronics/10':'#electronics/slider'}
 if(legacy[location.hash])history.replaceState(null,'',legacy[location.hash])
 const [key,val]=location.hash.slice(1).split('/'),k=Object.hasOwn(labels,key)?key:'home'
 $('#nav').innerHTML=mainNavigation(k)
 if(k==='home')home()
 else if(k==='downloads')downloads()
 else if(k==='integration')guide(k,({7:1,8:1,9:3,10:1})[val]||Number(val))
 else if(docs[k])guide(k,k==='electronics'&&val==='slider'?8:Number(val))
 else if(k==='bom')purchasing(val)
 else library(k,val)
 $('footer .wrap>span').textContent=k==='assembly'?'Research hardware · Mechanical Assembly':'Research hardware · Engineering review draft'
 document.title=(k==='home'?'Modular Surgical Research Platform':labels[k])+' | MSR Docs'
 window.scrollTo(0,0)
}
const entries=Object.keys(labels).map(k=>[k,guideLabels[k]||labels[k],'Documentation',k==='bom'?'bill of materials BOM pricing':k==='integration'?'Setup overview Drive setup Software setup Beckhoff ROS 2 guide workflow setup order five axes':''])

for(const step of setupSteps){
 const body=setupContent[step.key]
 entries.push([step.path,step.title+' · '+step.label,labels.integration+' · '+(step.chapter+1),body.replace(/<[^>]+>/g,' ')])
}
for(const [k,chapters] of Object.entries(docs))if(k!=='integration')chapters.forEach(([name,body],i)=>entries.push([chapterRoute(k,i+1),name,chapterLabel(k,i+1),body.replace(/<[^>]+>/g,' ')]))
entries.push(
 ['cad/drawings','Machining drawings','CAD library','manufacturing engineering drawings PDF machining part index'],
 ...drawings.map(d=>['cad/'+d.id,'Drawing '+d.no+' · '+d.name,'Machining drawing · '+d.id,'PDF '+d.material+' M'+d.id.slice(-2)]),
 ['electronics/6/supply','24 V power supply',chapterLabel('electronics',6),'XT30U-M Denali W01 W02 W03 W04'],
 ['electronics/6/stage','Slider motor and feedback',chapterLabel('electronics',6),'Linear stage encoder W09 W10 W11'],
 ['electronics/6/limits','Limits and seat contacts',chapterLabel('electronics',6),'Pogo W12 W13 W14 W15'],
 ['electronics/7/indicator','Indicators and RGB strip',chapterLabel('electronics',7),'ALED00110 W18 W19 W20 W21'],
 ['electronics/6/station','EK1100 I/O station · Foot pedal and light control',chapterLabel('electronics',6),'Beckhoff digital input voltage output TwinCAT'],
 ['electronics/6/pedal','Foot pedal and Beckhoff input terminal',chapterLabel('electronics',6),'EK1100 I/O E-bus TwinCAT'],
 ['electronics/6/light','Light control and Beckhoff voltage output',chapterLabel('electronics',6),'EK1100 analog output illumination voltage reference TwinCAT'],
 ['electronics/6/bus','EtherCAT wiring and EK1100 station',chapterLabel('electronics',6),'C6920 foot pedal lighting'],
 ['electronics/6/stop','Emergency stop coverage',chapterLabel('electronics',6),'W08 E-stop STO'],
 ['electronics/6/sensor','Photoelectric switch wiring',chapterLabel('electronics',6),'W16 W17 KIT3032S'],
 ['electronics/7/channel','Motor and encoder connections',chapterLabel('electronics',7),'Driver A Driver B U1 U2 J2 J3 ENX 32 DCX 16 S W22 W23 W24 W25 W26 W27 W28 W29']
)
for(const r of cad)entries.push(['cad/'+r[0],nice(r[1]),'CAD · '+r[0],r[6]])
for(const r of bom)entries.push(['bom/'+r[0],r[1],'BOM · '+r[0],r[12]+' '+r[11]])
externalParts.forEach(([name],i)=>entries.push(['bom/platform-'+i,name,'BOM · Complete platform','Table X']))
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
