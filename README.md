# Meridian Express · The Star Line (`made-by-opus`)

> **Use this repository as the base.** Make all improvements, bug fixes, and new features directly inside this repo (`Systembugg/made-by-opus`). Take your time and prioritize **visual quality, polish, and bug-free stability** over rushing.

---

## Prompt & Requirements for the Next Build

### Core Vision & Quality Bar
Build on top of this repository to make **Meridian Express · The Star Line** feel cohesive, alive, and handcrafted at every stop. Every other train, station, building, and coach should match the same level of visual care and craftsmanship as the player's flagship **Meridian Express**.

- **Space does not forbid atmosphere.** Give stations real mood, sky/weather, terrain, and natural surroundings.
- **Every station must feel unique.** Avoid copy-pasted layouts. Mix **quiet Japanese-inspired villages, small towns, nature-rich stops, and dense cities**, each with its own architecture, skyline, foliage, props, lighting, and local character.
- **Think carefully about spatial layout**—every booth, door, escalator, track, building, and prop should fit its exact position with zero overlap.

---

### 1. Flying Trains, Tracks & Unique Trails
- **Remove mid-air railway tracks for flying trains**, especially for the player's **Meridian Express**. Fixed floating tracks ruin the fantasy of a flying star train.
- **Keep physical tracks only for rail-specific services** (such as bullet trains / rail-bound trains).
- **Give every flying train its own distinct glowing light trail**, matching the signature style of the player's Meridian Express.

### 2. Restore the Iconic Arrival, Stop & Lift-Off Sequence
- Bring back the highlight animation from the earlier build:
  - When a train **arrives and stops**, it smoothly **settles downward** and **releases steam/gas**.
  - When **departing / starting to drive**, it **lifts slightly upward** before accelerating away.

### 3. Much Bigger Map & More Stations
- **Significantly expand the map** so stations are **much farther apart** and traveling between them feels genuinely meaningful.
- **Increase the station count** by adding both:
  - **More major stations** (larger cities, hubs, distinct landmarks and atmospheres).
  - **Minor / small stops** (villages, rural platforms, nature/scenic halts, small towns).
- Make every station feel different to explore, with unique buildings, environments, and nature across the route.

### 4. Real-World Train Variety & Exterior/Interior Craft
- Add real-world variety across the fleet—**local commuters, regional trains, express services, bullet trains (Shinkansen), etc.**—each serving a clear role with:
  - **Distinct, high-quality exteriors** (replace the cheap-looking outer models).
  - **High-quality windows** matching the player's Meridian Express.
  - **Distinct, fully working interiors** suited to each train type.
- Ensure **every coach functions properly** inside and out, matching the scale suggested by its exterior.

### 5. Audio & Voice Announcements
- **Remove the bad male Japanese TTS voice.**
- **Keep the female English TTS voice** (it sounds good and clear).
- **Improve train sound realism**, especially:
  - **Train passing** (realistic whoosh / Doppler).
  - **Train arriving / slowing / stopping / departing** ambience.

### 6. Critical Bugs & Glitches to Fix
- **Jammed train doors (player trapped):** Fix all boarding/exit doors so you can always get out of the train reliably.
- **Other trains' doors stuck open:** Ensure AI/service train doors properly close before departure and cycle cleanly.
- **Glitched cities at other stations:** Fix rendering, placement, and loading bugs across every secondary station's city.
- **Building rendering glitches:** Fix flickering, clipping, missing geometry, or broken materials on buildings.
- **Overlapping & misplaced objects:** Audit all station and city props for clipping/overlap—specifically fix the **booth blocking the front of the escalator**.
- **Missing ticket counters:** Add proper, well-placed **ticket counters** inside the station.
- **Controls check:** Verify **all controls work cleanly and consistently** (on foot, inside coaches, switching coaches, boarding/exiting, and driving at the helm).

---

## Quick Verification Checklist
- [ ] All changes made directly in this repo (`Systembugg/made-by-opus`)
- [ ] Player's Meridian Express and other flying trains fly **without** floating air tracks and each has a unique trail
- [ ] Bullet/rail-specific trains keep appropriate tracks
- [ ] Trains settle down & release steam on stop, and lift up before departing
- [ ] No jammed doors on player train; other trains' doors open and close cleanly
- [ ] All coaches function properly and exteriors + windows match the Express's quality
- [ ] Distinct train types (local, express, bullet) with matching interiors
- [ ] Bigger map with more distant major stations and minor stops
- [ ] Each station has unique atmosphere, nature, architecture, and zero glitched cities
- [ ] Building rendering glitches and overlapping props fixed (including escalator booth)
- [ ] Ticket counters added
- [ ] Male Japanese TTS removed; female English TTS kept
- [ ] Passing and arriving train audio upgraded
- [ ] All controls verified working properly

---

## Existing Project Overview

A train you drive, on a line that runs with or without you. Built on [Systembugg/meridian-express-max-2-by-b-crazy](https://github.com/Systembugg/meridian-express-max-2-by-b-crazy), brought into Vite + React.

- **One open world.** Five stations stand at fixed places on a ring, joined by rails of light. You can see the next one from the last, with its name and distance over it
- **A real network.** Twenty-two trains on five lines, each one a single object with a position. How many run is worked out from the round trip and the shortest safe gap at a platform, so two trains never want the same track. Locals and steamers run the whole way on the rails; expresses pull away, then warp
- **Drive her.** One power-and-brake handle, P5 to EB. ATC watches the braking curve, and the stop is measured to the centimetre. Hold A or D to leave the rails and fly
- **What the hull holds is what you walk through.** Every vehicle of every train is its own room at true scale: Gran Class, Green Car, café, tatami salon, commuter benches, compartments, berths, footplate
- **First person everywhere.** Platform, carriage and shop are one walk
- **Two cities at every stop.** A lantern-lit old town to the east. Downtown to the west: a scramble crossing, stacked signs, traffic that obeys the lights
- **The Sky Concourse**, over the gold train: boards, ticket gates, a clock to meet under
- **Train sound made the way a train makes it**: each axle over each rail joint, four exhaust beats to the wheel, inverters climbing a scale

`npm run dev` to run, `npm run build` to build. Serve `dist/` over HTTP: models and audio load from `dist/assets`.

| Key | |
| --- | --- |
| **V** | Drive: straight to the controls |
| **W / S** | One notch of power, one notch of brake |
| **Space** | Emergency brake |
| **G / Tab** | Depart / automatic |
| **A, D / X** | Leave the rails / find them again |
| **N** | Line chart, with every train on it live |
| **T / P** | Departures, and call the Express / places |
| **F / E** | Board or step off / interact |

| Where | What |
| --- | --- |
| `src/express/city/net.js` | the map, lines, formations, timetable, platform clocks |
| `src/express/city/fleet.js`, `models.js` | every train where the network says it is; warp gates, rails, beacons |
| `src/express/city/rides.js` | interiors of the other trains, car by car |
| `src/express/city/metro.js` | downtown and the Sky Concourse |
| `src/express/city/roles.js` | who works in each coach of the Express, and what guests do there |
| `src/express/core/sim.js` | driving, ATC, the path the coaches follow |
| `src/express/core/trainsound.js` | wheels, exhaust, motors, brakes, Doppler |
| `src/express/int/coaches/cab.js` | the driver's desk |
| `src/express/ext/onfoot.js` | walking the station |
| `src/express/main.js` | the loop that ties it together |

## Credits

- Original train, assets and engine: ASTRALEXP
- People: figure and walking approach adapted from [Unsung Vale](https://github.com/Leonxlnx/unsung-vale), MIT, © its authors
- Living-world idea (tempers, memory, newspaper): inspired by the enRAGE mod for Red Dead Redemption 2; no code used
- Japanese lettering: Yuji Syuku, SIL Open Font License
- Furniture, props and surface scans: Poly Haven (CC0). Concept car: Khronos CarConcept (CC BY 4.0)
- Music: Kevin MacLeod (CC BY 4.0). Whistle: Wikimedia Commons (CC BY 4.0). Carol melodies are traditional
