# DU: drive units, Model Y Performance (US, 2026, Juniper)

## Key findings
- **Front = 3DU induction motor.** Assembly 1120960-11-H, inverter 1079914-12-A "3DU 600A". These part numbers match the legacy 2020-24 catalog. The SM titles say "Front Drive Unit - 3DU" and the owner's manual says "AC induction". The viewer label is **correct**.
- **Rear = "Performance 4DU".** Tesla's blog (2025-08-29) says the Model Y Performance uses the Performance 4DU first fitted to the 2024 Model 3 Performance. The US catalog group "4DU - Drive Unit" lists 1663000-TL-C (short magnet), 1666000-T1-E, reman 1901998-S8-A (short magnet, high current) and reman 1901998-L8-L ("uncorked"). The catalog has no per-trim tag, so which suffix is the Performance unit is **unresolved**. The parts are "Requires VIN". The motor is PMSM (owner's manual, and the "short magnet" naming), so the viewer's "rear PMSM" is **correct**. Codes like "3D6/3D7/4D1" come only from a community wiki (DU-S23). Treat them as low confidence.
- **Inverter on LH, motor on RH.** SM "Drive Unit Number" says the inverter casting is on the left side of the drive unit. The top-view CAD (GUID-9D26A278) shows, from LH to RH: inverter/gear cover → gearcase (oil filter) → motor (RH bushing). This **supports** the viewer layout for the rear. For the front 3DU, in-car orientation is only implied: the text is generic, and a secondary source (DU-S21) says the front DU is "mounted upside down and on an angle".
- **Gearbox is not centred.** In the CAD the gear cover and gearcase take about 60% of the unit's width, on the LH side. The motor takes the RH ~40%. The viewer's frontGear/rearGear sit at x ±149, centred, with the motor at x 20..372 and the inverter at x −367..−91. That means the gear and motor boxes overlap by 129 mm in x. A better arrangement is gear x ≈ −300..+50 and motor x ≈ +50..+370 (calibrated estimate from pixel ratios only, no scale bar).
- **Ratio.** The owner's manual gives a single 9:1. The documented 3DU tooth counts are 81/31 × 83/24 = **9.036:1** (DU-S21). So the README's "9, −3, 1" relative speeds are rounded. The real intermediate shaft speed is 9.036/2.613 = 3.458 × output. **No source gives a separate 4DU ratio.**
- **Mounts.**
  - Rear 4DU: 3 bolts to the subframe (LH, RH, rear), 18 mm, 80 Nm. The LH mount assembly bolts to the DU with 3× M10 (E14, 35 Nm + 55°). The RH and gearcase (rear) points use bushings.
  - Front 3DU: LH and RH mounts each go by 1 bolt (105 Nm) into body-mounted isolators. Each isolator has 3× M10 bolts to the body/rail at 62 Nm, and the upper bolt is reached from the frunk. One front mount bolt goes to the front subframe (80 Nm).
- **Half-shafts.**
  - Front: a single part number is listed qty 2, so LH and RH are **equal length**. Shaft bar is 25 mm × 565 mm.
  - Rear: 28 mm × 580 mm, listed qty 2, so also equal length. 25 mm × 580 and 25 mm × 570 variants exist, probably for other trims (inference).
  - Hub nut: M24, 300 Nm.
- **Oil cooler.** Plate-type heat exchanger, 2 bolts. Front 1716767-00-A, rear 4DU 1631640-00-B. The 4DU inverter→oil-cooler hose runs between the LH mount. Which side of the casting the cooler sits on was not determined. The viewer puts the front and rear coolers on the RH (x 99..217) without evidence.
- **Oil.** 4DU takes 2.3 L of KAF1.

## Discrepancies vs viewer
1. `frontGear`/`rearGear` (x −149..149) overlap `frontMotor`/`rearMotor` (x 20..372). The real unit has the gear section offset to the LH, next to the inverter. Proposed test: assert gear.maxx ≤ motor.minx + 10 for both DUs.
2. The README says "9∶1" and the gear stages are illustrative. Proposed test: assert input/output ratio ≈ 9.036 ± 0.01 for the front 3DU. Flag the rear as unknown, or keep 9 with a note.
3. Half-shaft spans: shaftfl is x −808..−136 (672 mm) and shaftfr is x 136..808 (672 mm). This is consistent with equal-length shafts. The bar is 565 mm and the CV joints add to it, so the spans are plausible. No change. Proposed test: |len(shaftfl) − len(shaftfr)| < 5 mm.
4. Mount topology: the viewer has no mount parts. The front DU actually hangs mostly from body isolators, not only from the subframe. For the rear, a test could check 3 mount points (LH, RH, rear).
5. `frontCooler`/`rearCooler` on the RH: no evidence either way. Mark them as unverified.
6. Fore/aft position: the motors sit about 190 mm behind the front axle and about 190 mm ahead of the rear axle (viewer). No source found confirms or contradicts the motor-axis offset. This is a gap.

## Gaps
- Exact Performance 4DU part number and suffix. Needs a VIN-filtered catalog or a salvage label.
- 4DU gear ratio and tooth counts.
- EPA per-axle motor kW: fueleconomy.gov and the EPA FOIA PDF were not reachable.
- Catalog exploded diagrams did not render in the browser (blank canvas), so callout positions were not observed.
- Teardown videos (Ingineerix WNNhWYogBe4, Munro) were not watched, so there are no timestamps. The Ingineerix unit is a base Austin rear unit, not the Performance unit.
- Unit dimensions (overall length, width, height) were not found in any primary source.

## Rejected / limited sources
- Fellten/aftermarket 3.54:1 gearsets: these are conversion parts, not OEM.
- TMC forum thread: no primary data.
- Search snippets were not used.

## Search log
SM 2025 TOC (captured from the nav of the 4DU R&I page) → sections 39/40 GUIDs. Torque pages 41E8EB1F / 22BBA924. Drive Unit Number page. Mount, heat-exchanger, halfshaft and oil-cooler pages. parts.tesla.com epcapi JSON (categories + systemgroups) for current and legacy catalogs. Tesla blog. Owner's manual specs. InsideEVs ×2. autoevolution. TFF wiki. Edmunds. EPA and fueleconomy were unavailable.
