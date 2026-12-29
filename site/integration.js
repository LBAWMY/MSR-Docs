"use strict";
const stationIO = `<section class="station-io" aria-label="EK1100 station signals">
 <h3>EK1100 station · Foot pedal and lighting</h3>
 <div class="io-path"><strong>Foot pedal</strong><span>→</span><b>Digital input · 0/1</b><span>→</span><strong>TwinCAT</strong></div>
 <div class="io-path"><strong>TwinCAT</strong><span>→</span><b>Voltage output terminal</b><span>→</span><strong>Light control input</strong></div>
 <p>The EK1100 connects the I/O terminals to EtherCAT. The input terminal reads the pedal. The output terminal produces the control voltage for the light. Treat this voltage as a control signal. Verify the light’s power connection separately.</p>
 <p><a href="#electronics/6/station">Combined I/O station in 3D</a> · <a href="#electronics/6/pedal">Foot pedal in 3D</a> · <a href="#electronics/6/light">Light control in 3D</a></p>
 </section>`
const stationWiring=` <p>Before wiring, identify the fitted terminal models and channels. Check the pedal’s electrical output and input voltage compatibility and the light controller’s accepted voltage range, reference and polarity. These details are missing from the harness drawing.</p>
 <h2>EtherCAT cables</h2>

 <p>Use the dedicated EtherCAT adapter on the C6920. Keep the engineering network on a separate port. On the <a href="https://www.beckhoff.com/en-en/products/i-o/ethercat-terminals/ek-ec1xxx-bk1xx0-ethercat-coupler/ek1100.html" target="_blank" rel="noopener noreferrer">Beckhoff EK1100</a>, the upper RJ45 receives EtherCAT and the lower RJ45 continues to Denali.</p>
 <div class="scroll"><table><thead><tr><th>Route</th><th>From</th><th>To</th></tr></thead><tbody>
 <tr><td>Coupler input</td><td>C6920 EtherCAT port</td><td>EK1100 upper RJ45</td></tr>
 <tr><td>Coupler output</td><td>EK1100 lower RJ45</td><td>Denali P3</td></tr>
 <tr><td>W06</td><td>Denali P4</td><td>Board A J4</td></tr>
 <tr><td>W07</td><td>Board A J5</td><td>Board B J4</td></tr>
 </tbody></table></div>
 <p><strong>Drawing note.</strong> W05 shows a direct controller-to-Denali cable. This build uses two cables through the EK1100 instead. The original BOM omits the station.</p>
 <p>Board B J5 is the end of this chain. Check the combined network and safety connector pinout against the harness drawing.</p>
`
// Organize the web workflow independently of the archived print chapter numbers.
{
 const setup = 'integration/1'
 const axisMap = dl(file('integration/configuration/axis-map.csv'),'Axis map · CSV')
 const beckhoff = (path,label) => `<a href="https://infosys.beckhoff.com/content/1033/${path}.html" target="_blank" rel="noopener noreferrer">${label}</a>`
 const records=docs.integration
 docs.assembly.push(...records.slice(2,5))
 const shortcut = `<p>${a(setup,'3.3 V UART and firmware setup →','link')}</p>`
 docs.electronics[2][1] += shortcut
 const config=docs.electronics[7][1]
 const splitAt=config.indexOf('<h2>TMCL-IDE')
 const release=docs.electronics[8][1]
 const checks=release.indexOf('<h2>PCB release records')
 if(splitAt<0||checks<0)throw Error('Check the electronics chapter headings')
 const denali=config.slice(0,splitAt)
 docs.electronics[8]=['PCB release checks','<p>Review the manufacturing package and record the inspection results before integration.</p>'+release.slice(checks)]
 const reference=i=>`<details class="drive-ref"><summary>${records[i][0]}</summary>${records[i][1]}</details>`
 docs.electronics[6][1]+=reference(6)
 docs.electronics[5][1]+=reference(5)
 docs.integration=[
 ['TMCT0120 · TMCL-IDE setup',`
 <p>Two <strong>TMCT0120</strong> boards control four instrument motors. Each board has two chips, U1 and U2. Use a 3.3 V USB-to-UART adapter and TMCL-IDE to program one chip at a time. Leave EtherCAT disconnected.</p>
 <p>Next, prepare the ${a('integration/2','commercial Denali slider drive')}. Finally, ${a('integration/3','connect the drives to Beckhoff TwinCAT')}.</p>
 <h2>1. Locate the UART headers</h2>
 <p>Choose <strong>U1</strong> or <strong>U2</strong> to zoom in on that chip’s P1 header. The labels show the board signals. Connect only one chip at a time with power isolated.</p>
 <div id="uart-board"></div>
 <p>Check the board revision and 3.3 V logic levels. The optional P1 headers have mirrored pin order. Identify pin 1 separately on each side using the ${a('electronics/3','TMCT0120 layout')}.</p>
 <div class="scroll"><table><thead><tr><th>USB–UART adapter</th><th>Selected P1 on U1 or U2</th></tr></thead><tbody>
 <tr><td>GND</td><td>Pin 1 · GND</td></tr>
 <tr><td>TX</td><td>Pin 2 · RXD</td></tr>
 <tr><td>RX</td><td>Pin 3 · TXD</td></tr>
 </tbody></table></div>
 <p>Leave the adapter’s power pin disconnected. Disconnect USB and isolate board power before changing the leads.</p>
 <h2>2. Record the channel assignments</h2>
 <p>Use the ${a('electronics/7/channel','motor and encoder schedule, W22–W29')} to record the physical axis and serial numbers for each channel. Driver B U2 serves MOTOR4. Verify W28 and W29 by continuity before enabling the axis.</p>
 <div class="actions">${axisMap}</div>
 <h2>3. Install firmware and set motor parameters</h2>
 <p class="note"><strong>Begin with power isolated.</strong> The emergency stop must cover Denali and both TMCT0120 boards. W08 shows only the Denali path. The Denali requires two safe torque off inputs, and stop coverage for the four instrument motors is unverified. Limit work to offline preparation until a qualified engineer has validated the stop circuit and approved a torque-inhibited bench test. Do not enable motion.</p>
 <p>The source package identifies TMCM-1690-CoE hardware 1.00 and firmware 9.1. Compatibility is unconfirmed. Obtain a verified image and recovery procedure before flashing. The website contains no firmware or approved tuning values. Leave any unidentified motor unconfigured.</p>
 <p><strong>Four passes, two per board.</strong> Complete the following sequence for A/U1, A/U2, B/U1 and B/U2. Each UART connection reaches one chip.</p>
 <ol>
 <li><strong>Identify the module.</strong> Connect TMCL-IDE through the adapter’s serial port. Check the selected module and hardware revision. Record its firmware version and back up existing settings.</li>
 <li><strong>Install firmware.</strong> Open <strong>Tools → Firmware Update</strong>, select the connected module and choose the approved firmware file for that revision. Start the update and wait for completion without interrupting power. Reconnect and verify the reported version.</li>
 <li><strong>Set motor parameters.</strong> Check ADC offsets in the ADCs tab using Update. Enter the matched motor’s pole pairs, maximum RMS current, open-loop RMS current and PWM frequency. For a quadrature encoder using ×4 decoding, set Steps to four times its line count. Review current limits and velocity and position loop settings against the approved axis data.</li>

 </ol>
 <p><a href="https://support.analog.com/en-US/knowledgebase/article/KA-10735" target="_blank" rel="noopener noreferrer">Analog Devices firmware instructions</a></p>
 ${screenGallery('tmcl','TMCL-IDE 4.4.0 · Parameter screens')}
 <p class="setup-source">From the supplied TMCF0120 guide. Select a thumbnail to inspect the screen. The displayed values are examples and have not been approved for the MSR axes.</p>
 <h2>4. Store settings and export a backup</h2>
 <div class="setup-control"><button aria-label="Enlarge the Store control"><span class="store-shot"></span></button>
 <p><strong>Store on the module.</strong> In Control loop settings, locate <strong>Parameters → Store</strong>. After an approved change, reconnect and compare the readback with the axis record.</p></div>
 <div class="setup-control"><button aria-label="Enlarge the Import/Export entry"><span class="export-shot"></span></button>
 <p><strong>Export to a file.</strong> Open <strong>Import/Export</strong> under the selected module. Check which parameter groups your version supports and export those records. The separate <strong>Filters → Export</strong> control only covers filters.</p></div>
 <p>Keep separate files for the original and verified settings. Include the board, channel, serial number, firmware and date in the file name. Record the file location and any settings omitted from the export in the axis map. The supplied screenshots show the controls but omit the final file dialog.</p>
 <p>Isolate power before changing P1 connections. After all four readbacks match, isolate power and disconnect the UART adapter.</p>
 <details class="drive-ref"><summary>Source identifiers and tuning notes</summary>${config.slice(config.indexOf('<h2>Encoder and loop review'))}</details>
 `],
 ['DEN-XCR-E · MotionLab 3 setup',`
 <p>One <strong>Denali DEN-XCR-E</strong> controls the linear slider. It drives the ECXFL32L motor through P6 and reads feedback through P5. Use MotionLab 3 for this drive. The TMCL-IDE procedure applies only to the custom boards.</p>
 <h2>1. Identify the installed drive</h2>
 <p class="note"><strong>P1 is the Denali supply connector.</strong> Keep power isolated. Never connect the UART adapter to this port.</p>
 <p>Check the fitted revision against the ${a('electronics/slider','DEN-XCR-E model and connector table')}. Review the ${a('electronics/6/stage','slider motor and feedback paths')} before comparing settings.</p>
 <h2>2. Prepare the MotionLab 3 settings</h2>
 <p>Record the order code, revision and serial number. Compare the installed motor and encoder specifications with the archived values below. Preserve the installed settings before considering an import.</p>
 ${denali.slice(denali.indexOf('<h2>Read the XCF'))}
 <details class="drive-ref"><summary>Archived MotionLab version and drive identity</summary>${denali.slice(0,denali.indexOf('<h2>Read the XCF'))}</details>
 <p>The live MotionLab 3 connection requires an EtherCAT master. Complete the ${a('integration/3','TwinCAT setup')} before reading or backing up the drive settings.</p>
 <div class="actions">${dl(file('electronics/motor-drivers/denali-xcr-e/register-index.csv'),'Denali register index · CSV')}</div>
 `],
 ['TwinCAT 3 and axis verification',`
 <p>With power isolated, remove the UART adapter and check the ${a('electronics/6/bus','3D EtherCAT pin maps and EK1100 wiring')} before configuring the controller. The ${a('bom/COST-63','Beckhoff C6920-1150-0060')} is the example runtime target. Connect the engineering PC over Ethernet.</p>
 <p class="note"><strong>Begin with power isolated.</strong> The emergency stop must cover Denali and both TMCT0120 boards. W08 shows only the Denali path. The Denali requires two safe torque off inputs, and stop coverage for the four instrument motors is unverified. Limit work to offline preparation until a qualified engineer has validated the stop circuit and approved a torque-inhibited bench test. Do not enable motion.</p>
 <h2>Prepare TwinCAT 3</h2>
 <p>On the engineering PC, open TwinCAT XAE and create a TwinCAT project. Obtain the manufacturer’s ${beckhoff('el6070/1036998411','EtherCAT device descriptions (ESI XML)')} for the actual Denali and instrument modules. Install them in the engineering system’s EtherCAT device directory and reopen XAE. The saved Denali XCF contains drive parameters and cannot replace an ESI.</p>
 <p>For a remote C6920, connect to its engineering network and open <strong>Choose Target System → Search (Ethernet)</strong>. Enter the controller name or IP address. Verify the target identity, choose <strong>Add Route</strong> and authenticate. Select the C6920 and check its AMS Net ID. If XAE runs on the controller itself, select the local runtime.</p>
 ${screenGallery('target','TwinCAT 3 · Select the target')}
 <p class="setup-source">Screenshots © Beckhoff Automation · ${beckhoff('tf7xxx_tc3_vision/5404060939','Choose Target System')}. These examples show Beckhoff’s network.</p>
 <h2>Compare the scan with the harness</h2>
 <p><strong>Approved bench only.</strong> With torque independently inhibited and the target safe to interrupt, switch the target to Config Mode. Under <strong>I/O → Devices</strong>, select <strong>Scan</strong>. Choose only the dedicated EtherCAT adapter and accept the scan for connected devices. Decline automatic axis creation and Free Run.</p>
 <p>Expand the EtherCAT tree. Verify the EK1100 and its attached I/O terminals upstream of Denali, then check board A and board B. Resolve discrepancies before assigning axes. Record each device’s identity, revision, address and parent board in the axis map. Five motor axes do not establish the number of EtherCAT devices. If a device is missing, check the selected adapter and the cable after the last recognized device with power isolated. For an unknown revision, verify its ESI before continuing.</p>
 ${screenGallery('scan','TwinCAT 3 · Review scanned devices')}
 <p class="setup-source">Screenshots © Beckhoff Automation · ${beckhoff('el6090/2584719371','TwinCAT 3 device scan')}. The MSR installation has no verified scan record.</p>
 <h2>Map the station channels</h2>
 <p>Match the digital pedal input (0/1) and <a href="#electronics/6/light">light-control output</a> to the actual terminal positions and channel numbers in TwinCAT. Record the pedal’s released and pressed states and the verified voltage scaling for the light. Keep the output disabled until the range and safe startup value are confirmed.</p>
 <p>The harness lists Denali’s red and green commands separately under ${a('electronics/7','RGB indicators, W18–W21')}. See the ${a('electronics/4','ALED00110 connection sheet')} for the RGB strip. The harness shows no station output wired to this board.</p>
 <h2>Review Denali settings before mapping axes</h2>
 <p>For the slider, follow the <a href="https://drives.novantamotion.com/mot3/ethercat" target="_blank" rel="noopener noreferrer">MotionLab 3 external master guide</a> for the fitted variant. With TwinCAT as master, MotionLab uses Ethernet over EtherCAT (EoE). Back up the installed settings and compare motor and feedback parameters with the ${a('integration/2','MotionLab configuration record')}. Leave the archived XCF unapplied.</p>
 <h2>Check all five axes</h2>
 <p>Save the project and scan results for review. The project lacks a verified process data object (PDO) map, cycle time and axis scaling. Keep outputs disabled and leave configuration activation, homing and motion tests pending verification.</p>
 <p>Confirm each motor and encoder pair, feedback direction, units and limits. Record the installed firmware and parameter backup for each channel. Compare the configured stop and fault behavior with the approved safety design before testing.</p>
 <p>Record results and independent review in the verification matrix. Keep any axis with unresolved wiring, safety or calibration marked as blocked.</p>
 <p>Archive the tested TwinCAT build, device descriptions, project backup, synchronization and watchdog settings with the verification matrix. Use the configuration and calibration rows in that matrix for sign-off.</p>
 <div class="actions">${axisMap}${dl(file('integration/verification/verification-matrix.csv'),'Verification matrix · CSV')}</div>

 `]]
}
