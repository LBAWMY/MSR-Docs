"use strict";
// The historical comparison uses source spend (column 8), including both
// trocar variants. The workbook's selected-build column has a different scope.
const externalParts=[
 ['UR5 manipulator arm',28965],['Custom stereo laparoscope',90],['Surgical instrument',45]
]
const money=(value,precision=2)=>value.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:precision,maximumFractionDigits:precision})
function purchasing(query=''){
 const records=bom.map(row=>{
  const [id,name,group,,design,order,pack,unit,total]=row
  const category=group==='Machined'||group==='Printed'?'Fabricated parts':
   id==='COST-63'?'Beckhoff controller':
   ['MSR-COM-006','MSR-COM-009'].includes(id)?'Motors':
   ['MSR-COM-007','MSR-COM-010','MSR-COM-002','MSR-COM-011','MSR-MEC-032','COST-70'].includes(id)?'Drives and electronics':
   id.startsWith('PCB-')?'PCB components':total?'Other hardware and supplies':'Unpriced requirements'
  return {id,name,group,category,scope:id==='COST-63'?1:0,qty:order||design,pack,spec:row[12],brand:row[19],
   unit:unit?Number(unit)/6.78:null,total:total?Number(total)/6.78:null}
 })
 // External costs are already USD from the supplied Table X.
 externalParts.forEach(([name,total],i)=>records.push({id:'Table X · '+(i+1),name,total,unit:total,qty:1,scope:2,group:'Platform',category:'Platform additions',spec:['UR5','Stereo imaging','Instrument'][i]}))
 const tiers=[
  ['Adapter without Beckhoff','Motorpack, motors and drive electronics'],
  ['Adapter with Beckhoff','Adds the C6920 controller'],
  ['Complete MSR platform','Adds the UR5, stereo laparoscope and instrument']
 ]
 const sum=rows=>rows.reduce((s,r)=>s+(r.total??0),0)
 const totals=tiers.map((_,i)=>sum(records.filter(r=>r.scope<=i)))
 const trocar=records.find(r=>r.id==='MSR-MEC-052').total
 const categories=['Fabricated parts','Motors','Drives and electronics','Other hardware and supplies','Beckhoff controller','Platform additions','PCB components','Unpriced requirements']
 let tier=query.startsWith('platform-')?2:1
 if(tier===2)query=externalParts[Number(query.slice(9))]?.[0]||''
 layout(labels.bom,'Compare historical hardware costs in USD. Choose a configuration to see its parts and prices.',
 allBomDownload()+dl(file('bom/master-bom.xlsx'),'Master workbook')+dl(file('bom/master-bom.csv'),'Compare all · USD CSV'),
 `<div class="cost-tiers" role="group" aria-label="Hardware configuration">${tiers.map(([title,desc],i)=>`
 <button type="button" aria-pressed="${i===tier}"><span>${title}</span><strong>${money(totals[i],0)}</strong><small>${desc}</small></button>`).join('')}</div>
 <div class="cost-detail"><section><h2>Cost breakdown</h2><div id="cost-lines" aria-live="polite"></div></section>
 <section><h2>What the prices include</h2>
 <p>All three totals include <strong>both trocar variants</strong>, 1-1 and 1-2. The CAD assembly uses 1-1. The workbook’s default build with Beckhoff and one trocar costs <strong>${money(totals[1]-trocar)}</strong>, a difference of ${money(trocar)}.</p>
 <p>These are historical estimates. The Beckhoff price covers the C6920. The EK1100 station and unpriced items need separate quotes.</p>
 <details><summary>Mechanical ordering notes</summary>
 <p><strong>Linear stage.</strong> Check the ball screw and rail codes against the drawings. Resolve the bearing discrepancy between F606ZZ in CAD and NSK F6066ZZ in the cost record before ordering.</p>
 <p><strong>Contacts.</strong> The stage uses two slots. The cost sheet lists three. Check whether the third is a spare. Copper plate 1 and the two adapter plates lack separate price lines.</p>
 <p><strong>Machined parts.</strong> Use the <a class="link" href="#cad/drawings">machining drawings</a> for materials. Confirm the elastic sheet material from drawing 02 and request updated quotes for that part and the SKD11 parts in drawings 15–17.</p>
 <p><strong>Cable carrier.</strong> Confirm whether the three unpriced components come as a set. The printed cable baffles have no confirmed STEP match.</p>
 <p><strong>Drive electronics.</strong> Check which board the MiniDiver V20 price covers before using it for a quote. Each TMCT0120 uses 245 parts, including two customer-supplied 2023960807 connectors (J4 and J5).</p>
 <p><strong>Pack sizes.</strong> The 9 mm and 11 mm pogo pins come in separate packs of 20. Buckle pins are listed in packs of five. The assembly uses two of each length.</p></details>
 <details><summary>Sources and rounding</summary><p>The adapter totals use the historical exchange rate from the original cost workbook. The controller adds ${money(totals[1]-totals[0])}. Table X adds ${money(28965,0)} for the UR5, ${money(90,0)} for imaging and ${money(45,0)} for the instrument.</p>
 <p>Totals use unrounded line amounts. Headline prices round to whole dollars. PCB components are listed for reference and excluded from the totals to avoid double counting.</p></details></section></div>
 <div class="heading parts-head"><h2>Parts list</h2><button type="button" id="price-export" class="btn">${icon('download')} Download USD list · CSV</button></div>
 <div class="filters"><label>${icon('search')}<input id="term" type="search" aria-label="Search parts" placeholder="Search by part, ID or specification" value="${esc(query)}"></label>
 ${choice('group',['All categories',...categories],'Category')}${choice('pricing',['All prices','Priced','Unpriced','PCB detail'],'Price coverage')}<span id="count" aria-live="polite"></span></div>
 <div class="scroll catalog parts-list"><table><thead><tr>${['Part','Specification','Quantity','Unit (USD)','Subtotal (USD)'].map(t=>'<th>'+t+'</th>').join('')}</tr></thead><tbody></tbody></table></div>
 <p class="fine">Quantities follow the historical purchase list where available. Pack prices apply to the full pack. Select a part for design quantities and review notes. Filters change the list and CSV export only. The export keeps extra decimals so totals round correctly.</p>
 <h2>Board BOMs</h2><div class="actions">${customBoards.map(([name,f],i)=>dl(file(boardFiles[i]),name+' · '+f.split('.').pop().toUpperCase())).join('')}</div>
 <p class="fine">Each Excel file lists quantities for one board. One Motorpack uses two TMCT0120 boards, one ALED00110 and one KIT3032S. ${a('electronics/2','Review board quantities →','link')}</p>`)
 const cards=all('.cost-tiers button'),group=$('#group'),term=$('#term'),pricing=$('#pricing')
 let visible=[]
 const quantity=r=>r.pack?r.qty+' × '+r.pack+' pcs':r.qty||'—'
 const spec=r=>[r.brand,r.spec].filter(Boolean).join(' · ')||r.group
 const price=v=>v==null?'—':money(v)
 function list(){
  const key=norm(term.value)
  visible=records.filter(r=>r.scope<=tier&&(!group.selectedIndex||r.category===group.value)&&
   [true,r.total!=null,r.category==='Unpriced requirements',r.category==='PCB components'][pricing.selectedIndex]&&
   norm([r.id,r.name,r.category,r.group,spec(r)].join(' ')).includes(key))
  $('#count').textContent=visible.length+' of '+records.filter(r=>r.scope<=tier).length
  $('.parts-list').scrollTop=0
  $('#price-export').disabled=!visible.length
  $('.parts-list tbody').innerHTML=visible.map((r,i)=>`<tr><td><button class="item" data-row="${i}">${esc(r.name)}<small>${esc(r.scope===2?'Table X':r.id)}</small></button></td>
   <td>${esc(spec(r))}</td><td>${esc(quantity(r))}</td><td>${price(r.unit)}</td><td>${r.total==null?(r.category==='PCB components'?'PCB detail':'Unpriced'):price(r.total)}</td></tr>`).join('')||'<tr><td colspan="5">No matches in this configuration. Try another search or select the complete platform.</td></tr>'
  all('.parts-list .item').forEach(b=>b.onclick=()=>{
   const r=visible[b.dataset.row]
   if(r.scope===2)modal('<div class="crumb">Table X · Complete platform</div><h2>'+esc(r.name)+'</h2><p>Historical cost for one unit · '+price(r.total)+'</p><p>Only the complete platform includes this item.</p>')
   else record(r.id,false)
  })
 }
 function select(i){
  tier=i
  cards.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  const rows=records.filter(r=>r.scope<=tier)
  const lines=categories.map(t=>[t,sum(rows.filter(r=>r.category===t))]).filter(([,v])=>v>0)
  $('#cost-lines').innerHTML=lines.map(([t,v])=>`<div><span>${t}</span><i><b style="width:${100*v/totals[i]}%"></b></i><span>${money(v)}</span></div>`).join('')+'<div class="cost-total"><span>Total · USD</span><span>'+money(totals[i])+'</span></div>'
  for(const opt of group.options)opt.disabled=!!opt.index&&!rows.some(r=>r.category===opt.value)
  if(group.selectedOptions[0]?.disabled)group.selectedIndex=0
  list()
 }
 cards.forEach((b,i)=>b.onclick=()=>select(i))
 term.oninput=group.onchange=pricing.onchange=list
 $('#price-export').onclick=()=>{
  const rows=[['Configuration','Part','Reference','Category','Specification','Quantity','Unit USD','Subtotal USD'],...visible.map(r=>[tiers[tier][0],r.name,r.scope===2?'Table X':r.id,r.category,spec(r),quantity(r),r.unit?.toFixed(8)??'',r.total?.toFixed(8)??''])]
  const csv=rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
  const url=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}))
  const link=document.createElement('a')
  link.href=url
  link.download='MSR-'+['adapter','adapter-beckhoff','platform'][tier]+'-USD.csv'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(url),10000)
 }
 select(tier)
}
