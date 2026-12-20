# Tidal Archive

[Download The Return Tide (33 seconds, 13 MB, H.264 MP4)](https://raw.githubusercontent.com/kewanglab/webxr-playground/codex/gallery-light/docs/tidal-archive/return-tide.mp4)

Every spring, the keepers of the [mountain observatory](../observatory/) turn their instruments toward the sea. For years the listening gate has recorded the same two mantas crossing the reef. Tonight the tide gauge has picked up a third pulse.

![Two coral pearl beacons frame the listening gate below a sunlit school of mantas](selection.webp)

## The Return Tide

Open `?theme=tidal-archive&director=return-tide` for the 33-second desktop story. **Explore the labs** takes you into Selection at any point. The film uses the same models as the labs and a separate camera. Its camera moves only on desktop.

![A frame from The Return Tide](return-tide.webp)

For a hands-on session, open `?theme=tidal-archive` or choose **Tidal Archive** in Appearance. **View scene** hides the panels. Press **Escape** or choose **Show controls** to bring them back. Turn off **Reef motion** for a still study. The wildlife starts still when the system requests reduced motion, and the film uses cuts in place of camera moves.

## The instruments

| Light the beacons | Chart the crossing |
| --- | --- |
| ![Coral beacon with a gold-ribbed enamel shell](beacon.webp) | ![Survey crystal framed by brass wire and pearl tips](prism.webp) |
| **Selection** compares hand pinch, direct touch and controller ray. The coral beacon turns aqua on confirmation. | **Placement** shows a solid crystal and its ghost preview on desktop. Enter AR to place the same crystal on a detected surface. |
| ![A hand-held gauge with a shell crest and wave graduations](tidekey.webp) | ![Small coral nursery with a sand bed and a row of tube sponges](nursery.webp) |
| **Manipulation** uses the tide gauge for translation and rotation trials. The linework on the bench maps the seabed. | **Manipulation · zen** opens a coral nursery. Set `labMode` to `zen` to arrange the seven pieces. The soft shadows follow them across the sand. |

## The crossing

**Locomotion** follows the inlaid causeway to the listening gate. The poles and railings give a sense of speed and distance. The shell on the arch matches the crests on the instruments.

![Blue causeway leading through the reef](locomotion.webp)

![The aqua pennant at the listening gate](listening.webp)

| Placement on desktop | Docking station |
| --- | --- |
| ![Two crystals in front of the listening gate](placement.webp) | ![A gauge above a chart table with two enamel fixtures](manipulation.webp) |

![A manta and its calf glide through the light above the station](mantas.webp)

## Rendering and review

All images are Chromium captures of the running Three.js scene. The [capture workflow](../visual-capture.md) includes the four first-person views. The detail images use closer camera positions. The original trial logic, target positions, hit volumes and logging remain in place. Immersive AR keeps the room visible and omits the ocean environment.

| Desktop Selection capture | Draw calls | Triangles submitted |
| --- | ---: | ---: |
| Patina Instrument Lab | 69 | 45,002 |
| Tidal Archive | 55 | 112,986 |

These are single-view WebGL counts from Chromium with SwiftShader at 1120 × 700 using `capture=scene&captureView=headset&lab=selection`. The counts include regular and instanced draws. The reef and gate each use one mesh with precomputed vertex colors. The rays share geometry and animate through two morph weights each. One transparent draw handles the glints and plankton. There are no additional shadow maps or full-screen effects.

The three WebP textures total about 825 KiB on disk. The causeway loads only for Locomotion. To regenerate them, run `python3 scripts/bake-tidal.py` with NumPy, Pillow and SciPy installed. The gallery images stay out of the application bundle.

The lower draw count comes with more geometry. Check sustained frame time, stereo comfort, hand reach, teleport landing and real-surface AR placement on a headset before a study.
