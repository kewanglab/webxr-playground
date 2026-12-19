# The mountain observatory

[View the interactive instruments and close-ups](instruments.md) · [Visit the submerged Tidal Archive](../tidal-archive/)

Four experiments share one optical instrument. The arch is its measuring arc, the floor is a graduated brass plate, and the locomotion path is the approach to the instrument. The mountain ridges give the eye stable distance cues when the user moves. All captures below are from the app in Chromium at 1280 × 800.

## 01 · Night watch

Recommended default. The cool valley separates the warm targets from the environment. White highlights show the curvature of the orbs. The arch retains its original opening and the floor carries the reflected light.

![Night watch](night.webp)

## 02 · Last light

Open with `?theme=default&sky=sunset`. The low sun and amber ridges work well for a guided introduction. The ray marker has less contrast against the warmer sky.

![Last light](sunset.webp)

## 03 · Cloud Park

Choose Cloud Park or open with `?theme=cloud-park`. The day palette gives the instrument an ivory finish and uses teal ridges for depth. Check small secondary labels on a headset before choosing this for a study.

![Cloud Park](day.webp)

## Previous view

![Original selection lab](original.webp)

## Across the labs

![Placement, desktop preview](place.webp)

![Manipulation, hero camera](manip.webp)

![Locomotion approach](route.webp)

## Rendering budget and validation

- The same Selection capture on def3192 and the observatory branch recorded 63 and 66 WebGL draw calls respectively. Measured with counters on drawArrays, drawElements and their instanced variants in Chromium with SwiftShader. This comparison measures submission count only.
- A single vertex-colored landscape mesh holds 3,600 triangles. The arch uses one instanced batch of 89 box details. Each route wall remains a single draw. No extra lights, shadow passes or post-processing.
- The static 2048 × 1024 sky and 1024 × 1024 dial use about 16 MiB combined as RGBA8 with mipmaps. They are generated on palette change and released on unmount. The review images are outside the app bundle.
- Compare views by appending `&lab=selection&capture=scene&captureView=headset` to the theme URL. Use `lab=placement`, `lab=locomotion` or `lab=manipulation` for the other scenes.
- Before merging, check sustained frame time on device, stereo alignment, moving through the full route, pinch and touch feedback, and AR surface placement. Immersive AR excludes the observatory scenery.
