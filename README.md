# AXIOM · Virtual Engineering Lab

A browser-based lab for building a quadcopter or an electric vertical takeoff and landing (eVTOL) aircraft. Wire a circuit, diagnose a failed start, then fly the same configuration through a simulated course.

**[Open the demo file](./index.html)** · **[Test results](./docs/validation.md)** · **[Asset credits](./ASSET_CREDITS.md)**

![A passenger eVTOL and its assembly, flight and route controls in AXIOM](docs/hangar.webp)

## Try a 90-second experiment

Download the raw **index.html** file and open it in a browser with JavaScript enabled. The single file includes the model, textures, audio and simulator. No API key is needed.

1. Choose **eVTOL flying car → Build & wire → Test → Polarity**. The simulation blocks takeoff.
2. Open **JARVIS** and check which pads are reversed. Use **Repair first**, or reconnect the two leads in **Wire**.
3. Open **Power**. Compare the Sprint and Range packs. Inspect the motor windings, then choose **Data → Train ML** to compare predicted and simulated climb times.
4. Choose **Hangar → City → Auto route**. Move either stick to take control. The left stick changes heading and height. The right stick moves the aircraft.
5. To try the quadcopter, return to the hangar and select **Drone → Snap kit → Fly**.

| Motor inspection | Flight to the city |
| --- | --- |
| ![Stator and copper windings in the motor cutaway](docs/stator.webp) | ![Air taxi flying toward a landing pad in the city](docs/city.webp) |

## What the code does

- **Circuit checks** trace six connections across ten selectable eVTOL assemblies and identify open lines, short circuits, reverse polarity and mismatched fan outputs.
- **Flight simulation** updates motion in fixed time steps. Pack, propulsion, payload and wind settings change the simulated outcome. A motor fault or a depleted battery can force a descent.
- **Machine learning** uses a distance-weighted three-neighbour regressor to estimate time to climb 4 m. On 27 held-out simulated configurations, MAE was **0.025 s** and R² was **0.966**. The training set contained 54 simulated configurations.
- **JARVIS** uses deterministic diagnostic tools to explain build state. The comparison workflow evaluates nine pack and drive pairs. A separate optional local Ollama adapter can explain drone results.
- **Multiplayer** uses a local Python WebSocket host for room membership, timing, ordered checkpoints and position updates. The browser simulates flight.

This is an educational simulator. It uses fictional vehicle settings, point-mass flight and illustrative failure scenarios. The results do not validate real aircraft or establish hardware safety. City buildings are scenery. The public edition uses procedural drone geometry. See [model provenance](ASSET_CREDITS.md).

## Architecture

```mermaid
flowchart TD
  A["Assembly and wiring"] --> B["Preflight checks"]
  B -->|Issue| C["JARVIS diagnosis"]
  C -->|Repair| A
  B -->|Ready| D["Fixed-step simulator"]
  D --> E["Flight telemetry"]
  E --> F["Configuration comparison and ML"]
  E --> G["Local multiplayer host"]
```

| Entry point | Responsibility |
| --- | --- |
| [Core lab](src/00-core.js) | Component state, editing, rendering and the quadcopter solver |
| [eVTOL workbench](src/32-build27.js) | Fit dependencies, wiring and design history |
| [Flight](src/30-taxi-flight.js) and [energy](src/33-flight27.js) | Motion, charge, recovery and scoring |
| [Cutaways](src/34-systems27.js) | Procedural motor, circuit and battery geometry |
| [Analysis](src/35-coach27.js) | Simulator trials, regression, diagnostics and CSV export |
| [Host](racing.py) | Checkpoint and race state shared by connected players |

## Run from source

Python 3.10+ and Node.js 24 are used for development. The checked-in HTML works independently of these tools.

```sh
python -m pip install -r requirements.txt
python build.py
python verify.py
python start.py
```

For a private Wi-Fi session run `python start.py --party` on a trusted laptop. Open the printed URL on both devices. On each device choose **eVTOL → Race**. One pilot hosts and the other joins using the room code. Both choose Ready. After the climb hold the right stick forward through the three gates. The host is intended for trusted local networks only.

The optional online map and language-model adapters are separate from the default offline workflow. Provider SDKs and credentials are not bundled. Browser storage is local to the current file or origin.

## Next experiments

- Compare the rotor model with measured, attributed propeller data and report uncertainty.
- Profile touch input on physical Android hardware and measure GPU rendering performance.
- Evaluate more payload and wind combinations against independent data.
