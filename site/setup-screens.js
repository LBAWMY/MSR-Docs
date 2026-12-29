"use strict";
// Original workflow diagrams
const setupViews={
 tmcl:[
 ['Serial connection','Match the selected TMCM-1690 and COM port to the channel in your axis map. COM5 is the example in the source guide.'],
 ['Firmware dialog','Tools → Firmware Update opens the file selector. Check the module identity and approved firmware revision before any update.',10],
 ['Motor wiring','Under Axis 0 → Motor settings, compare the motor and feedback types with the fitted hardware.',2],
 ['ADC offsets','The ADCs tab shows each phase separately. The original guide reports 1860–1866 in its example. This range has not been validated for your board.',3],
 ['Motor parameters','Locate the pole pairs, RMS current limits and PWM frequency. Use the approved data for the individual motor.',4],
 ['Encoder','Check the feedback type and Steps against the encoder specification and decoding mode.',5],
 ['Current control','Review the current-loop gains and Limits panel together.',7],
 ['Velocity control','Compare the low- and high-velocity settings and the ramp profile with the axis record.',8],
 ['Position control','Review the position controller and ramp. Record the approved values separately for each axis.',9],
 ['Store and export','Under Control loop settings, find Parameters → Store at the bottom and Import/Export in the left tree. The Export button under Filters covers filters only.',6]
 ],
 target:[
 ['Choose Target System','Use Search (Ethernet) if the controller is missing.',5878694667],
 ['Add Route','Check the host name and AMS Net ID before choosing Add Route. Use the identity from your installation.',5878697227]
 ],
 scan:[
 ['Scan I/O devices','The Scan command appears in the context menu for I/O → Devices.',2604618379],
 ['Select the adapter','Identify the dedicated EtherCAT adapter for your controller.',2604973067],
 ['Read the device tree','Expand the EtherCAT device and its terminals. Locate the EK1100 if present. Compare your tree with the installed MSR hardware.',2605436299]
 ]
}
function screenSource(group,id=1){
 const list=setupViews[group],i=list.findIndex(f=>(f[2]||1)===id)
 const paths=[['Serial port','Channel','Module ID'],['Tools','Firmware update','Revision'],['Axis 0','Motor settings','Motor type'],['Motor settings','ADCs','Read offsets'],['Motor settings','Pole pairs','Current limits'],['Feedback','Encoder type','Steps'],['Control loop','Current gains','Limits'],['Control loop','Velocity','Ramp profile'],['Control loop','Position','Ramp'],['Parameters','Store','Import / Export'],['Target system','Search','Controller'],['Host name','AMS Net ID','Add route'],['I/O','Devices','Scan'],['Network adapters','EtherCAT port','Confirm identity'],['EtherCAT','EK1100','I/O terminals']]
 const j=i+(group==='tmcl'?0:group==='target'?10:12)
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 330" width="900" height="330"><rect width="900" height="330" fill="#f6f6f3"/><g font-family="Arial,sans-serif" fill="#191919"><rect width="900" height="9" fill="#ffda00"/><text x="45" y="65" font-weight="bold" font-size="18">${group==='tmcl'?'TMCL-IDE':'TwinCAT 3'}   /   WORKFLOW   ${i+1} OF ${list.length}</text><text x="45" y="120" font-size="34" font-weight="bold">${esc(list[i][0])}</text>${paths[j].map((name,k)=>`<rect x="${45+k*280}" y="165" width="246" height="94" rx="9" fill="${k===2?'#ffda00':'white'}" stroke="#ddd"/><text x="${168+k*280}" y="220" font-size="23" text-anchor="middle">${name}</text>${k===2?'':'<text x="'+(295+k*280)+'" y="220" font-size="23">→</text>'}`).join('')}</g></svg>`)
}
function screenGallery(group,label){
 const frames=setupViews[group]
 return `<section class="setup-gallery" data-group="${group}" aria-label="${label}">
 <div class="setup-head"><strong>${label}</strong><span></span></div>
 <button class="setup-zoom" type="button"><img alt=""><b>Enlarge</b></button>
 <div class="setup-caption" aria-live="polite"></div>
 <div class="setup-choices">${frames.map(([title,,id],i)=>`<button type="button"><img src="${screenSource(group,id)}" alt=""><span>${i+1}. ${title}</span></button>`).join('')}</div>
 </section>`
}
function mountScreens(section){
 const group=section.dataset.group,frames=setupViews[group]
 const buttons=[...section.querySelectorAll('.setup-choices button')]
 const zoom=section.querySelector('.setup-zoom'),img=zoom.querySelector('img')
 function select(i){
  const [title,note,id]=frames[i]
  img.src=screenSource(group,id)
  img.alt=title
  section.querySelector('.setup-head span').textContent=(i+1)+' / '+frames.length
  section.querySelector('.setup-caption').innerHTML='<strong>'+esc(title)+'</strong> · '+esc(note)
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
  zoom.onclick=()=>modal('<h2>'+esc(title)+'</h2><img class="setup-full" src="'+screenSource(group,id)+'" alt="'+esc(title)+'"><p>'+esc(note)+'</p>',true)
 }
 buttons.forEach((b,i)=>b.onclick=()=>{
  select(i)
  if(section.getBoundingClientRect().top<80)section.scrollIntoView({block:'start'})
 })
 select(0)
}
