# ATELIER VILLA — Interactive 3D Residence & Vastu CAD Walkthrough

<p align="center">
  <img src="https://img.shields.io/badge/Three.js-0.187-17181A?style=flat-square&logo=threedotjs" alt="Three.js" />
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-6.2-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Vastu_Shastra-North--Facing-A34B2E?style=flat-square" alt="Vastu Compliant" />
  <img src="https://img.shields.io/badge/Assets-100%25_Procedural-3E5641?style=flat-square" alt="100% Procedural" />
</p>

An interactive 3D architectural walkthrough and synced 2D CAD floor plan of a **North-facing, Vastu Shastra compliant 3-Floor + Rooftop Modern Concrete & Glass Residence** on a **4,650 sq.ft. (`18 m × 24 m`) plot** — built completely procedurally with Three.js and TypeScript (zero external 3D models, image URLs, or API keys).

<p align="center">
  <img src="docs/screenshots/night-exterior-pool.png" alt="Atelier Villa Night Exterior with glowing NE swimming pool and rooftop pergola" width="100%" />
</p>

---

## Visual Gallery

| Ground Floor Cutaway (Daylight) | Interactive 2D CAD Floor Plan |
| :---: | :---: |
| <img src="docs/screenshots/ground-floor-cutaway.png" alt="Ground floor cutaway showing living, dining, closed Indian kitchen, dry island, Mandir, NW car/bike bay, and NE pool" /> | <img src="docs/screenshots/2d-cad-floorplan.png" alt="Vastu 2D Architectural CAD Plan with dimensions, door swing arcs, and compass rose" /> |
| *Ground floor cutaway: SW Living, Brahmasthan Dining, SE Closed Kitchen + Pantry, NE Mandir, NW Portico & NE Pool* | *Synced 2D CAD floor plans with metric dimensions, door swing arcs, washroom symbols, and click-to-3D navigation* |

---

## Demo & Concept Videos

All showcase recordings are included in [`assets/videos/`](assets/videos):

* **Live 3D Walkthrough Recording:** [`atelier-villa-3d-walkthrough.mp4`](assets/videos/atelier-villa-3d-walkthrough.mp4) — End-to-end screen capture demonstrating Guided Tour, First-Person Walk, Floor Cutaways, 2D CAD Plan, and Day/Night lighting.
* **Architectural Concept Reel 1:** [`atelier-villa-concept-reel-1.mp4`](assets/videos/atelier-villa-concept-reel-1.mp4) — Edited interior & exterior visualization reel inspired by the residence layout.
* **Architectural Concept Reel 2:** [`atelier-villa-concept-reel-2.mp4`](assets/videos/atelier-villa-concept-reel-2.mp4) — Edited marketing showcase highlighting lighting, pool courtyard, and spatial flow.

---

## Exploration Modes & Controls

| Mode / Feature | Key | Description |
| :--- | :---: | :--- |
| **Guided Tour** | `1` | 10 curated viewpoints across Exterior, Ground, 1st, 2nd, and Rooftop with automatic floor cutaways and `←` / `→` room stepping. |
| **Walk (First-Person)** | `2` | Eye-level walk (`1.62 m`) with floor elevator (`G · 1F · 2F · Roof`). `↑` / `↓` (`W`/`S`) walk forward/back; **`←` / `→` turn head left/right**; `A`/`D` strafe; drag canvas to look freely. |
| **Dollhouse Cutaway** | `3` | Free 360° orbit & zoom with instant floor slicing (`All / Rooftop`, `2nd Floor`, `1st Floor`, `Ground Floor`). |
| **2D Plan (CAD)** | `4` | Architectural top-down SVG floor plans (`Site + Ground`, `1st Floor`, `2nd Floor`, `Rooftop`) with `N ↑` compass rose and click-any-room jump straight into 3D. |
| **Lighting & HUD** | `I` / `H` | Switch **Day / Sunset / Night** (glowing lamps, Mandir diyas, firepit, and underwater pool lights), view **Vastu & Area** specs (`I`), or hide all UI (`H`). Live rotating **Vastu Compass (`N`)** tracks your exact camera heading. |

---

## Vastu Shastra Directional Architecture (`-Z = North`)

| Element | Vastu Zone | Architectural Implementation |
| :--- | :--- | :--- |
| **Main Entry & Porch** | North (`Kubera`) | Pillared pedestrian gate + columned North entry porch opening to framed main teak double doors. |
| **Car & 2-Bike Portico** | North-West (`Vayuvya`) | Sliding vehicle gate & covered NW carport keeping the North-East open and unobstructed. |
| **Swimming Pool & Courtyard** | North-East (`Ishanya`) | Private walled NE courtyard with recessed `6.0 m × 5.2 m` tiled pool, submerged steps, and teak sun deck. |
| **Mandir Sanctuary** | North-East (`Ishanya`) | Quiet prayer room with teak jali screen, zero shared bath walls, and East-wall altar (worshipper faces **East**). |
| **Indian Kitchen & Pantry** | South-East (`Agneya`) | Closed cooking kitchen with East-facing 4-burner hob + chimney; water sink separated onto North counter + quartz Dry Island + stocked Pantry. |
| **Parents' & Master Suites** | South-West (`Nairutya`) | Heavy SW massing across 1F & 2F with king headboards anchored on the **South wall** (Master opens North onto a pool-facing balcony). |
| **Dog-Leg Staircase** | South (`Clockwise`) | Aligned U-shaped staircase (`G → 1F → 2F → Roof`) climbing clockwise (`S → W → N`) outside the NE and open center **Brahmasthan**. |
| **All 5 Washrooms** | NW & SE Shafts | Stacked vertically across Ground Powder, 1F Parents' & Children's En-Suites, and 2F Master Tub En-Suite & Study/Gaming Bath. |

---

## Space & Area Schedule

* **Plot Area:** `~4,650 sq.ft.` (`59 ft × 79 ft` / `18 m × 24 m` · North-Facing)
* **Total Enclosed Built-Up:** `~4,600 sq.ft.` (`~1,535 sq.ft.` per enclosed floor + `~190 sq.ft.` cantilevered balcony + stair bulkhead)
* **NE Courtyard & Pool:** `~1,550 sq.ft.`
* **Open Rooftop Terrace:** `~1,420 sq.ft.` (slatted teak pergola firepit lounge + 3-stool sunset bar + glass parapet)

---

## Tech Stack & Project Structure

* **Core:** Vite `6` · TypeScript `5.7` · Three.js `0.187` (`OrbitControls`, `RoomEnvironment`, `PCFShadowMap`) · Procedural HTML5 Canvas textures & SVG CAD renderer.

```text
dream-villa-3d/
├── index.html                  # HUD shell, Vastu compass, Area & Specs modal
├── src/
│   ├── main.ts                 # Mode switching, keyboard/walk controls, compass sync
│   ├── data/rooms.ts           # 10 Tour stops, coordinates, Vastu checks, sq.ft. schedule
│   ├── styles/main.css         # Architectural typography, Day/Night HUD & 2D plan styling
│   ├── ui/floorplan2d.ts       # Interactive SVG CAD floor plans (4 levels)
│   └── scene/
│       ├── materials.ts        # Procedural parquet, travertine, marble, wallpapers & art
│       ├── furniture.ts        # Framed doors, clockwise stairs, baths, kitchen, Mandir
│       ├── villa.ts            # Full 3-floor + rooftop + recessed pool 3D assembly
│       └── stage.ts            # Camera choreography, Walk head-turning & lighting
├── docs/screenshots/           # README preview captures
└── assets/videos/              # Walkthrough & edited concept showcase videos
```

---

## Quick Start

```bash
git clone https://github.com/MasterRohitPatil/atelier-villa-3d.git
cd atelier-villa-3d
npm install
npm run dev
```

To create a production build:

```bash
npm run build
```
