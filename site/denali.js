"use strict";
// Append the web supplement so the numbered PDF chapters and deep links remain stable.
const stageDrive='DEN-XCR-E'
const stagePart=cad.find(row=>row[0]==='MSR-COM-010')
const denaliManual=(page,label)=>`<a href="https://drives.novantamotion.com/denxcr/${page}" target="_blank" rel="noopener noreferrer">${label}</a>`
const sliderRoutes=[
 ['Motor','stage','W09 · ECXFL32L','P6 pins 1, 2 and 3 carry phases C, B and A. Pin 4 is PE. Verify motor lead identity and protective earth before terminating the cable.','P6',[1,2,3,4]],
 ['Incremental encoder','stage','W10 · ENX 32','P5 differential pairs are A+ / A− on 13 / 11, B+ / B− on 9 / 7 for the two-channel ENX 32 MILE. Its connector has no Z index.','P5',[13,11,9,7]],
 ['Absolute encoder','stage','W11 · SGUI020','P5 has two clock and data interfaces. ABS1 uses CLK− / CLK+ on 21 / 23 and DATA− / DATA+ on 25 / 27. ABS2 uses 22 / 24 and 26 / 28. The harness does not establish the interface or protocol. Confirm both before wiring.','P5',[21,23,25,27,22,24,26,28]],
 ['Limit switches','limits','W12 and W13 · Stage limits','The drawing assigns positive limit Pogo 1 to P2-3 IN1 and negative limit Pogo 2 to P2-5 IN2. Verify contact polarity, reference and the W17 conflict. The other two pogo contacts are instrument seating signals.','P2',[3,5]],
 ['Photoelectric switch','sensor','W16 and W17 · KIT3032S','Pad 2 Output1 goes to P2, but the contact is unresolved. W17 says IN2+, W13 already uses IN2, and AN2+ is an analog input. Do not share or substitute these inputs. Verify the supply on underside pad 5 and the missing ground return on pad 4.','P2',[]],
 ['LED driver','indicator','W18–W21 · ALED00110','P2-7 OUT1 goes to ALED P1-1 RLED. P2-9 OUT2 goes to P1-2 GLED. W20 supplies P1-5 separately. J1 feeds the RGB strip. Confirm voltage compatibility, the ground return and blue command.','P2',[7,9]]
]
docs.electronics.push(['DEN-XCR-E slider drive',`
<p>One Ingenia Denali XCR EtherCAT servo drive controls the Motorpack’s linear slider degree of freedom (DOF). The drive controls the ECXFL32L motor, which turns the ball screw to move the carriage. The two TMCT0120 boards handle the four instrument channels.</p>
<p>Choose a connector to face its socket, then select a pin number or signal. The overlay follows the ${denaliManual('connectors-guide','manufacturer’s front views')}. Verify the mating plug orientation separately.</p>
<section class="pcb denali-view" aria-label="DEN-XCR-E commercial drive"></section>
<h2>3D wiring diagrams</h2>
<div class="wire-tabs">${sliderRoutes.map(([label],i)=>`<button data-wire="${i}">${label}</button>`).join('')}</div>
<div id="wire-info"></div>
<p class="note"><strong>Keep power isolated.</strong> The diagrams show functional paths and schematic endpoints. Confirm the installed hardware, harness continuity and stop circuit before any powered check.</p>
<div class="actions">${dl(stagePart[7],'Drive STEP · '+size(stagePart[8]),'btn primary')}${a('bom/MSR-COM-010','View BOM entry','btn')}${a('assembly/6','Mounting guide','btn')}</div>
<h2>What to purchase</h2>
<p>Order one complete DEN-XCR-E per Motorpack. The project identifies this drive as MSR-COM-010 (C10). It is supplied as a finished unit and is excluded from the three custom PCB assembly orders. Confirm the EtherCAT variant, full order code, hardware revision and mating connectors with the supplier.</p>
<p>In the linear stage assembly, drive [5] mounts on bracket [4], ${a('cad/MSR-MEC-034','MSR-MEC-034')}. Check the mounting pattern, connector access and cable clearance against the actual drive and the ${denaliManual('dimensions','manufacturer’s dimension drawing')}.</p>
<h2>Slider connections</h2>
<p>The table follows the MSR harness drawing. It identifies intended connections only. Check the fitted revision against the ${denaliManual('connectors-guide','Denali connector guide')} before preparing cables.</p>
<div class="scroll"><table><thead><tr><th>Port</th><th>MSR connection</th><th>Harness</th></tr></thead><tbody>
<tr><td>P1</td><td>24 V supply branch shown from XT30U-M</td><td>W02</td></tr>
<tr><td>P2</td><td>Positive and negative limits, KIT3032S photoelectric switch input and indicator signals. Resolve the IN2 and IN2+ labels.</td><td>W12–13, W17–19</td></tr>
<tr><td>P3 / P4</td><td>P3 receives EtherCAT from the lower RJ45 on the EK1100 station. P4 connects to board A J4. ${a('electronics/6/bus','Trace the EtherCAT pins in 3D.')} The connectors also carry safety signals.</td><td>W05–08</td></tr>
<tr><td>P5</td><td>ENX 32 incremental encoder and SGUI020 absolute feedback. Confirm the absolute protocol and feedback selection.</td><td>W10–11</td></tr>
<tr><td>P6</td><td>ECXFL32L slider motor. Phase assignment remains unverified.</td><td>W09</td></tr>
</tbody></table></div>
<p>${a('electronics/6','Power, network and limits')} · ${a('electronics/7','Indicators and instrument channels')} · ${dl(file('electronics/wiring/wiring-harness.pdf'),'Harness drawing','link')}</p>
<p class="note"><strong>Stop circuit unresolved.</strong> The ${denaliManual('safe-torque-off-sto','Denali safety manual')} specifies two safe torque off (STO) inputs. The emergency stop must also cover Drivers A and B. W08 shows only the Denali path. The drawing leaves channel wiring, reset behavior and coverage of the four instrument axes unverified. It is insufficient for commissioning.</p>
<div class="actions">${a('integration/2','Configure the drive in MotionLab 3 →','btn')}</div>
<h2>Manufacturer resources</h2>
<p>${denaliManual('product-description','Denali XCR product description')} · ${denaliManual('denali-xcr-si-product-manual','Product manual')} · ${denaliManual('connectors-guide','Connector guide')} · ${denaliManual('safe-torque-off-sto','Safety manual')}</p>
`])
function showDenali(){
 modal('<h2>DEN-XCR-E slider drive</h2><section class="pcb denali-view"></section>',true)
 mountAssembly($('#inner .denali-view'),stageDrive)
 detail.addEventListener('close',()=>$('#inner').replaceChildren(),{once:true})
}
function wireExplorer(){
 const buttons=all('article [data-wire]'),body=$('#wire-info')
 const drive=$('article .denali-view')
 function draw(b){
  buttons.forEach(t=>t.setAttribute('aria-pressed',t===b))
  const [label,key,title,description,ref,nums]=sliderRoutes[b.dataset.wire]
  const [, , ,legend,note,colors]=routeViews(key!=='indicator').find(r=>r[1]===key)
  const palette=colors||(key==='indicator'?['#df9410','#de333e','#129d60','#7750bc']:['#df9410','#2273d2'])
  body.innerHTML=`<h3>${title}</h3><p>${description}</p>
  <div class="wire-tabs">${nums.length?nums.map(n=>`<button data-contact="${n}">${ref}-${n} · ${drivePorts[ref][6].split(' ')[n-1]}</button>`).join(''):'<button>Inspect P2 overview</button>'}</div>
  <section class="pcb"></section><div class="route-key">${legend.map((t,j)=>`<span style="border-color:${palette[j]}">${t}</span>`).join('')}</div>
  ${key==='sensor'?a('electronics/5','Inspect KIT3032S pads →','link'):key==='indicator'?a('electronics/4','Inspect ALED00110 pins →','link'):''}`
  body.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{
   drive.choosePort(ref,Number(btn.dataset.contact)||0)
   drive.scrollIntoView({block:'start'})
  })
  if(['stage','limits','sensor','indicator'].includes(key)){
   body.querySelector('.route-key').remove()
   const mount={stage:mountSlider,limits:mountLimits,sensor:mountSwitch,indicator:mountIndicators}[key]
   mount(body.querySelector('section'))
  }else mountAssembly(body.querySelector('section'),key+'-link',note)
 }
 buttons.forEach(b=>b.onclick=()=>draw(b))
 draw(buttons[0])
}
