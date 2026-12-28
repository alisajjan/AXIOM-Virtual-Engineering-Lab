# Validation · R28 portfolio build

## Reproduce the results

Use `python verify.py` in the repository root after installing the packages in requirements.txt. The runner rebuilds the offline file in memory, checks byte equality, runs six Node.js simulation suites and runs four Python integration suites. The socket checks use loopback. The optional Ollama bridge test uses an isolated protocol fixture and does not require a live model.

| Scenario | Observed result |
| --- | --- |
| Electrical checks | Missing assemblies, incorrect polarity, shorts, open lines and mismatched outputs prevented launch. Repair and undo restored valid states. |
| Pack and drive comparison | 81 completed Summit flights across three packs, three drives, three payloads and three wind settings. |
| Navigation | 54 completed outbound and return legs across three destinations and nine load and wind combinations. |
| Failure exercises | Battery depletion and loss of fan 1 ended flight without success XP. A valid landing earned points once. |
| Room protocol | Six JavaScript clients completed the course in the local protocol test. |
| Interactive eVTOL sprint | Two browser profiles joined the same local host, took off, passed all three gates and saw peer positions. |

## Climb-time regression

The [experiment](../src/35-coach27.js) trains on six intermediate payload levels for each of nine pack and drive combinations. It holds out the three menu payload levels for those same nine configurations. Each of the 27 test predictions is compared with the simulator's time to reach 4 m. Inputs are relative mass, drive power and capacity. Results are rounded to three decimal places.

| Metric | Result |
| --- | ---: |
| Training observations | 54 |
| Held-out observations | 27 |
| Mean absolute error | 0.025 s |
| Coefficient of determination | 0.966 |

This measures agreement with the same calm-air simulator at other payload settings. It supplies no evidence of performance on physical aircraft, novel propulsion systems or independent flight telemetry.

## Browser evidence

The screenshots in this repository were captured from the R28 offline build. Browser checks used Qt WebEngine 5.15 with software rendering at 1366 × 768 and touch emulation at 390 × 844. They exercised assembly, six manually connected leads, reverse-polarity diagnosis, repair, the ML comparison, a failed motor, City touchdown, design persistence and the drone launcher. A pair of local browser profiles separately exercised the hosted sprint.

For a fresh browser profile displaying the app, run `python tests/lab27.py phone` or `python tests/lab27.py desk` with local debugging on port 9282. Use `python tests/two27.py phone` with two profiles on ports 9282 and 9283 showing the same party host. These optional tests write screenshots to a local ignored evidence folder. Keep debugging restricted to loopback and close the test profiles afterwards.

Remaining checks include physical phone behaviour, accelerated WebGL, speech recognition, separate machines over Wi-Fi and direct WebRTC pairing.
