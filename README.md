# Modular Surgical Research Platform

[Explore the interactive MSR documentation](https://lbawmy.github.io/MSR-Docs/)

This research hardware is under engineering review. Physical validation remains pending. For research documentation only. No clinical or manufacturing approval is implied.

Open `site/index.html` locally or serve the site directory. Local assets support rotation, exploded views, PCB inspection and connection diagrams. External reference links lead to vendor documentation.

## Preview scope

The CAD library distinguishes project meshes from illustrative models. The six assemblies, fourteen commercial items and ten unresolved items use simplified geometry. The assembly guide uses numbered part previews. Board bodies and package shapes are illustrative. The project layout retains board dimensions, layers, pads, net names, reference designators and placement information. Driver and wiring diagrams are functional examples. The setup cards summarize workflows.

The three PDFs are condensed guides. The technical workbook and CSV records exclude costs. Some source references point to full internal guides. Native hardware sources, third-party model libraries, vendor screenshots, firmware and configuration files are excluded. Product identifiers describe interfaces. No vendor endorsement is implied.

B/U2 identifies MOTOR4 on W28 and W29. Physical cable verification remains open. The E-stop circuit and photoelectric input allocation are unresolved. Keep motion disabled.

## Maintenance

Run `python3 tools/check.py site` from the repository root. The site.sha256 file locks the reviewed paths and bytes. Review all additions and changes before updating it with `python3 tools/check.py site --refresh`. Inspect the resulting diff and commit the receipt with the site. The Pages workflow validates pushes and pull requests. Deployment requires the main branch and the explicit MSR_PAGES_ENABLED repository variable. Set it to `true` to deploy after validation.
