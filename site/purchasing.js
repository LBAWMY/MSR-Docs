function purchasing(val=''){
 layout('Parts list','Design quantities for one Motorpack. Choose one trocar variant. PCB components are already counted within each board. Pricing is withheld.',dl('downloads/MSR-engineering.xlsx','Workbook · XLSX','btn primary')+dl('downloads/parts.csv','Parts · CSV'),
 `<div class="filters"><label>${icon('search')}<input type="search" id="term" placeholder="Search by name or ID" aria-label="Search parts" value="${esc(val)}"></label>${choice('group',['All groups',...new Set(bom.map(r=>r[2]))],'Group')}${choice('status',['All statuses',...new Set(bom.map(r=>r[10]))],'Status')}<span id="count"></span></div><div class="scroll catalog"><table><thead><tr><th>Item</th><th>Group</th><th>Design qty</th><th>Status</th><th>Interface</th></tr></thead><tbody></tbody></table></div>`)
 function update(){
 const res=bom.filter(r=>norm(r.join(' ')).includes(norm($('#term').value))&&(!$('#group').selectedIndex||r[2]===$('#group').value)&&(!$('#status').selectedIndex||r[10]===$('#status').value))
 $('#count').textContent=res.length+' of '+bom.length
 $('tbody').innerHTML=res.map(r=>`<tr><td><button class="item" data-id="${r[0]}">${esc(r[1])}<small>${esc(r[0])}</small></button></td>${[2,4,10,11].map(i=>'<td>'+esc(r[i]||'—')+'</td>').join('')}</tr>`).join('')||'<tr><td colspan="5">No matching parts.</td></tr>'
 all('.item').forEach(b=>b.onclick=()=>record(b.dataset.id,false))
 }
 all('main input,main select').forEach(e=>e.oninput=update);update()
}