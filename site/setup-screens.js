"use strict";
// Unmodified source captures. Numbering matches the embedded TMCF0120 guide images.
const setupViews={
 firmware:[
 ['Write in progress','The example shows COM4, a TMCM-1690 in bootloader mode and a write at 6%. The log shows pages being written. Confirm completion and check the version after reconnecting.','firmware']
 ],
 ams:[
 ['Tray menu','Open the TwinCAT tray menu on the controller and locate About TwinCAT.','ams-menu'],
 ['AMS Net ID','The AMS Net Id field is on the right. The example machine identifiers are hidden.','ams-id']
 ],
 pdo:[
 ['Drive 4 · Process Data','The highlighted PDO entry shows its index and bit length. Compare it with the linked PLC variables in the lower table. Leave assignments unchanged during review.','process-data']
 ],
 diagnostics:[
 ['State and Error code','This example shows ADAPTOR INIT with error 45. If a fault appears, stop and record the state and code for diagnosis before proceeding.','plc-status']
 ],
 offline:[
 ['Offline startup','On the Arms tab, both status indicators read Not Connected and PSM1 reads DISABLED. The zero values are placeholders. Use your own network settings when you connect.','gui']
 ],
 gui:[
 ['Connected','Both status indicators are green, but PSM1 still reads DISABLED. Check the console below the joint table for connection messages.','gui_connect'],
 ['Enabled example','The PSM1 indicator is green and State reads ENABLED. This example shows the difference between connection and enablement. Leave power off during setup.','gui_poweron'],
 ['PSM1 panel','The PSM1 tab shows the selected instrument, Cartesian pose, UR5 joints and MotorPack joints. Read the measured values in the Read rows. The Move rows contain command targets.','gui_panel']
 ],
 tmclConnection:[
 ['Serial connection','Match the selected TMCM-1690 and COM port to the channel you recorded. COM5 is the example in the source guide.'],
 ['Firmware dialog','Tools → Firmware Update opens the file selector. Check the module identity and approved firmware revision before any update.',10],
 ],
 tmcl:[
 ['Motor wiring','Under Axis 0 → Motor settings, compare the motor and feedback types with the fitted hardware.',2],
 ['ADC offsets','The ADCs tab shows each phase separately. The original guide reports 1860–1866 in its example. This range has not been validated for your board.',3],
 ['Motor parameters','Locate the pole pairs, RMS current limits and PWM frequency. Use the approved data for the individual motor.',4],
 ['Encoder','Check the feedback type and Steps against the encoder specification and decoding mode.',5],
 ['Current control','Review the current-loop gains and Limits panel together. The red boxes mark the fields in the source example.',7],
 ['Velocity control','Compare the low- and high-velocity settings and the ramp profile with the axis record.',8],
 ['Position control','Review the position controller and ramp. Record the approved values separately for each axis.',9],
 ],
 tmclBackup:[
 ['Store and export','Under Control loop settings, find Parameters → Store at the bottom and Import/Export in the left tree. The Export button under Filters covers filters only.',6]
 ],
 target:[
 ['Choose Target System','Use Search (Ethernet) if the controller is missing. The listed devices belong to Beckhoff’s example.',5878694667],
 ['Add Route','Check the host name and AMS Net ID before choosing Add Route. Use the identity from your installation.',5878697227]
 ],
 drives:[
 ['Denali inputs','Drive 3 → Process Data. Read the Input rows across to Linked to. Check the actual position and status word against the slider PLC variables.','motorpack_link_variable'],
 ['Denali outputs','This detail shows the control word, position and velocity setpoints, operating mode and digital outputs. Check each symbol and array index.','motorpack_link_varable'],
 ['TMCM inputs','Drive 4 → Process Data. Compare the actual position, velocity and status feedback with the corresponding instrument channel.','link_variable1'],
 ['TMCM outputs','Scroll to the Output rows. Check target position, target velocity, operating mode and control word for the same channel.','link_variable2']
 ],
 declaration:[
 ['Existing drive declarations','The upper pane of MAIN shows DriverCurVel in the PLC inputs and DriverTarPos in the outputs. Confirm the array index for the physical axis.','declare']
 ],
 linking:[
 ['Select the PLC input','This example links an EL1809 pedal input. The Attach Variable dialog shows a BOOL symbol. Use the appropriate drive symbol for motor data.','attach'],
 ['Verify Linked to','The selected EL1809 row now displays the PLC symbol in Linked to. Check this column after each assignment.','linked']
 ],
 scan:[
 ['Open the Devices menu','In Solution Explorer, right-click I/O → Devices. Scan is disabled in this MSR capture. Confirm the target and Config Mode before continuing.','motorpack_scan_device'],
 ['Select Scan','Choose Scan in the Devices menu. This Beckhoff example shows where to start hardware discovery.',2604618379],
 ['Choose the EtherCAT adapter','Select only the dedicated EtherCAT adapter. Confirm Scan for boxes. Decline automatic axis creation and Free Run.',2604973067],
 ['Compare the device tree','Expand Device 4 (EtherCAT). The saved MSR project shows the EK1100, Denali and four TMCM-1690 devices. Compare your scan with the installed hardware.','beckhoff_project']
 ]
}
function screenSource(group,id=1){
 if(typeof id==='string')return 'media/setup/msr-'+id+'.png'
 return group.startsWith('tmcl')?(id===1?'media/tmcl-serial.png':'media/setup/tmcl-'+id+'.png'):'media/setup/beck-'+id+'.png'
}
function screenSequence(group,label=''){
 const frames=setupViews[group]
 const heading=label&&frames.length>1?`<h3>${esc(label)}</h3>`:''
 return heading+frames.map(([title,note,id],i)=>{
  const caption=frames.length>1?(i+1)+'. '+title:label?label+' · '+title:title
  return `<section class="setup-gallery" data-group="${group}" data-frame="${i}">
  <div class="setup-head"><strong>${esc(caption)}</strong></div>
  <button class="setup-zoom" type="button"><img src="${screenSource(group,id)}" alt="${esc(title)}"><b>Enlarge</b></button>
  <div class="setup-caption">${esc(note)}</div></section>`
 }).join('')
}
function mountScreens(section){
 const {group,frame}=section.dataset
 const [title,note,id]=setupViews[group][frame]
 section.querySelector('.setup-zoom').onclick=()=>modal('<h2>'+esc(title)+'</h2><img class="setup-full" src="'+screenSource(group,id)+'" alt="'+esc(title)+'"><p>'+esc(note)+'</p>',true)
}
