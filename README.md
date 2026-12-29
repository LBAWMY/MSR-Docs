# Modular Surgical Research Platform

[Explore the interactive MSR documentation](https://lbawmy.github.io/MSR-Docs/)

This research hardware is under engineering review. Physical validation remains pending. For research documentation only. No clinical or manufacturing approval is implied.

Open `site/index.html` locally or serve the site directory. Local assets support rotation, exploded views, PCB inspection and connection diagrams. External reference links lead to vendor documentation.

## Preview scope

The CAD library includes 72 interactive mesh previews. The illustrated assembly guide links to individual parts and populated boards. The TMCT0120 preview includes reconstructed TMCM-1690 modules and simplified EEPROMs. The project layout retains board dimensions, layers, pads, net names, reference designators and placement information. Driver and wiring diagrams are functional examples. The setup cards summarize workflows.

The Downloads page provides three illustrated guides, six Excel BOMs, 72 STEP models and three Altium projects. Pricing is historical. Commercial names, models and application screenshots identify third-party products and remain subject to their respective terms.

The distribution copies omit local paths and identifying metadata. STEP geometry is preserved. The board archives include the design sources and assembly records. Use the current site workbooks and setup guides in place of legacy office attachments. Relink external libraries and recompile in Altium before fabrication review. The modified projects have not been compiled or validated on hardware. Existing summary links under downloads/ are retained for compatibility.

B/U2 identifies MOTOR4 on W28 and W29. Physical cable verification remains open. The E-stop circuit and photoelectric input allocation are unresolved. Keep motion disabled.

The EtherCAT view includes two downloadable GLB models. The C6920 preview and homepage illustration use the supplied basic configuration STEP geometry. Check the exact fitted options against the [C6920 manual](https://download.beckhoff.com/download/document/ipc/industrial-pc/C6920_en.pdf). The coupler uses [Beckhoff’s EK1100-0000 STEP model](https://download.beckhoff.com/download/technical_drawings/Fieldbus_Components/EtherCAT_Coupler/stp/EK1100.stp.zip) in the EtherCAT, I/O station, pedal and lighting scenes. In the EtherCAT scene the C6920, EK1100, DEN-XCR-E and both TMCT0120 boards use the same scale. Other drive views preserve the relative dimensions of the modeled parts, with independent camera zoom. Generic devices and cable routes are schematic. The socket recesses come from the drawing. Signal markers and terminal assignments are illustrative. The controller link ends at the port pair because the installed adapter assignment is unverified. Confirm mechanical dimensions and connections on the fitted hardware.

## Maintenance

Run `python3 tools/check.py site` from the repository root. The site.sha256 file locks the reviewed paths and bytes. Review all additions and changes before updating it with `python3 tools/check.py site --refresh`. Inspect the resulting diff and commit the receipt with the site. The Pages workflow validates pushes and pull requests. Deployment requires the main branch and the explicit MSR_PAGES_ENABLED repository variable. Set it to `true` to deploy after validation.
