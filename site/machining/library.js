const drawingMap=new Map(drawings.map(d=>[d.id,d]))
const drawingZip='machining/Machining Drawings.zip'
const drawingPath=d=>'machining/'+d.file
const drawingMaterialNote='Drawing 02 lists PPSU/PSI/PEEK for the elastic sheet. Drawings 15–17 specify SKD11 for the spline shaft, nut and slider. The BOM lists 7075-T6 for all four. Confirm the intended material and revision before manufacture.'
function drawingLink(d){
 return '<a class="link" href="'+drawingPath(d)+'" target="_blank" rel="noopener" aria-label="Open drawing '+d.no+' for '+esc(d.name)+'">PDF '+d.no+' ↗</a>'
}
function drawingList(items){
 return '<div class="filegrid">'+items.map(d=>dl(drawingPath(d),'M'+d.id.slice(-2)+' · '+d.name+' · PDF '+d.no,'file')).join('')+'</div>'
}
function assemblyDrawings(n){
 const items=drawings.filter(d=>d.chapters.includes(n))
 if(!items.length)return
 $('article .key').insertAdjacentHTML('afterend','<details class="drawing-set"><summary>Machining drawings · '+items.length+' PDFs</summary>'+drawingList(items)+'</details>')
}
function machiningLibrary(){
 layout('Machining drawings','29 part drawings across 38 sheets. The original PDFs include Chinese manufacturing notes. Match the drawing number to the CAD ID and check every sheet alongside the STEP model.',
 dl(drawingZip,'All drawings · ZIP','btn primary')+dl('machining/index.csv','Part index · CSV'),
 `<p class="material-check"><strong>Material check.</strong> ${drawingMaterialNote}</p>
 <div class="filters"><label>${icon('search')}<input id="drawing-query" type="search" aria-label="Find a drawing" placeholder="Part name, ID or drawing no."></label>
 ${choice('drawing-filter',['All chapters',...docs.assembly.slice(1,11).map(([name],i)=>(i+2)+' · '+name)],'Assembly chapter')}
 <span id="count" aria-live="polite"></span></div>
 <div class="scroll catalog"><table><thead><tr><th>Drawing</th><th>Part · 3D preview</th><th>Sheets</th><th>Drawing material</th><th>Download</th></tr></thead><tbody></tbody></table></div>
 ${a('cad','← All CAD models','link')}`)
 function update(){
  const query=norm($('#drawing-query').value),chapter=$('#drawing-filter').selectedIndex+1
  const list=drawings.filter(d=>(chapter===1||d.chapters.includes(chapter))&&(/^\d{1,2}$/.test(query)?Number(d.no)===Number(query):norm(['Drawing '+d.no,d.name,d.id,'M'+d.id.slice(-2),d.material].join(' ')).includes(query)))
  $('#count').textContent=list.length+' of '+drawings.length
  $('tbody').innerHTML=list.map(d=>{
   const model=cad.find(r=>r[0]===d.id)
   return `<tr><td>${drawingLink(d)}</td><td><button class="item" data-id="${d.id}">${esc(d.name)}<small>${d.id}</small></button></td><td>${d.sheets}</td><td>${d.material}${d.check?'<small>Differs from BOM</small>':''}</td><td><div class="drawing-files">${dl(drawingPath(d),'PDF','link')}${dl(model[7],'STEP','link')}</div></td></tr>`
  }).join('')||'<tr><td colspan="5">No matching drawings. Try another chapter or part ID.</td></tr>'
  all('tbody .item').forEach(b=>b.onclick=()=>record(b.dataset.id,true))
 }
 $('#drawing-query').oninput=$('#drawing-filter').onchange=update
 update()
}
