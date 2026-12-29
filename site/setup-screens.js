"use strict";
// Unmodified source captures. Numbering matches the embedded TMCF0120 guide images.
const setupViews={
 tmcl:[
 ['Serial connection','Match the selected TMCM-1690 and COM port to the channel in your axis map. COM5 is the example in the source guide.'],
 ['Firmware dialog','Tools → Firmware Update opens the file selector. Check the module identity and approved firmware revision before any update.',10],
 ['Motor wiring','Under Axis 0 → Motor settings, compare the motor and feedback types with the fitted hardware.',2],
 ['ADC offsets','The ADCs tab shows each phase separately. The original guide reports 1860–1866 in its example. This range has not been validated for your board.',3],
 ['Motor parameters','Locate the pole pairs, RMS current limits and PWM frequency. Use the approved data for the individual motor.',4],
 ['Encoder','Check the feedback type and Steps against the encoder specification and decoding mode.',5],
 ['Current control','Review the current-loop gains and Limits panel together. The red boxes mark the fields in the source example.',7],
 ['Velocity control','Compare the low- and high-velocity settings and the ramp profile with the axis record.',8],
 ['Position control','Review the position controller and ramp. Record the approved values separately for each axis.',9],
 ['Store and export','Under Control loop settings, find Parameters → Store at the bottom and Import/Export in the left tree. The Export button under Filters covers filters only.',6]
 ],
 target:[
 ['Choose Target System','Use Search (Ethernet) if the controller is missing. The listed devices belong to Beckhoff’s example.',5878694667],
 ['Add Route','Check the host name and AMS Net ID before choosing Add Route. Use the identity from your installation.',5878697227]
 ],
 scan:[
 ['Scan I/O devices','The Scan command appears in the context menu for I/O → Devices.',2604618379],
 ['Select the adapter','Beckhoff’s example lists multiple devices. Identify the dedicated EtherCAT adapter for your controller. The checkboxes shown are example selections.',2604973067],
 ['Read the device tree','Expand the EtherCAT device and its terminals. This example shows an EK1100 under Device 3. Compare your tree with the installed MSR hardware.',2605436299]
 ]
}
function screenSource(group,id=1){
 return group==='tmcl'?(id===1?'media/tmcl-serial.png':'media/setup/tmcl-'+id+'.png'):'media/setup/beck-'+id+'.png'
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
