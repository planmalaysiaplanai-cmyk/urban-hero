# VFX Lab VR preview — Meta Quest 2 / 3 / 3S

This revision adds an optional WebXR tabletop mode to `/?lab` (VFX Lab / Free Play). All six existing powers and all four training arenas use the existing simulation, damage, cooldown and reset behavior. Strategy missions and Junior remain desktop/mobile modes in this revision.

## Running

Use Node compatible with the repository's Vite dependency, then `npm ci`, `npm test`, `npm run dev`. Open `http://localhost:5173/?lab` for desktop testing. `npm run build` produces the static `dist/` directory.

For Quest, serve `dist/` from an HTTPS host and open `/?lab` directly in Meta Quest Browser. A plain HTTP LAN address does not meet WebXR's secure-context requirement. Use physical Quest controllers. Choose **VR** beside **Cara Main**, then **Masuk VR** after the app finishes loading and accept the browser's immersive-session permission.

- Point either controller at a panel button and press trigger to select a power or arena.
- Point at the arena ground and press trigger to cast. Existing minimum range and cooldown apply.
- Press grip to cycle powers.
- The floating panel provides all six powers, four arenas, reset, clear effects, audio and exit.
- Select **Keluar VR** or end the immersive session using the headset controls. Desktop camera, controls, render path and paused state are restored.
- Use Quest's own view-reset control to centre the view before entering. No artificial locomotion, camera shake or automatic camera movement is applied in VR.

## Rendering choices and limits

The existing arena is viewed at miniature scale (10 world units per real metre). The panel and controller rays remain in the headset reference space. WebXR drives the animation loop. Layers 1 and 2 are reserved for XR eyes; VFX, distortion and contact layers use 4, 5 and 6, so transparent effects appear in both eyes.

VR uses direct stereo rendering with a 0.8 framebuffer scale and foveation where supported. Desktop bloom, screen-space refraction/grading, soft-depth intersections, directional shadows and contact-shadow passes are bypassed in VR; ordinary depth testing and the existing effect geometry/particles remain. Desktop rendering is restored on exit. The desktop VFX parameter editor is not exposed inside the headset. Hand tracking is not implemented.

## Validation on 7 December 2026

- Production Vite build passed.
- All 19 original strategy/playground tests passed.
- Four VR tests passed: six-power aim/range and stale-target prevention; both-eye layer visibility; simulated session/controller lifecycle (power menu, six casts, cooldown, four arenas, mute, reset, disconnect, repeated re-entry, exit restoration); unsupported/permission-rejected XR fallback.
- Lifecycle tests use a fake XR manager and a stub canvas. They test actual ray mathematics and adapter event handlers, **not** browser WebXR rendering.
- Initial VR implementation browser checks were blocked (the compact-entry checks below use a working serverless Chromium): the host Chromium executable is missing, the browser download returned HTTP 403, and the separate cloud browser could not reach the local preview server.
- Physical Quest playback, tracking, stereo image, shader appearance, text readability, audio gesture behavior, frame rate and comfort are **not yet verified**. Do not label this hardware-certified or production-ready until those checks pass.

## Quest acceptance run

From the actual VFX Lab entry point, enter VR, view each of the six powers with both eyes, use both controllers, hit/destroy targets, switch all four arenas, reset/clear, mute/unmute, exit and re-enter three times. Confirm no duplicate sessions or controller rays, and normal mouse/touch play after exit. Test seated and standing views and measure frame timing on Quest 2 as well as Quest 3/3S. Repeat the existing non-VR mission and Junior browser smoke checks before merging.

## Optional VR control

The Lab navigation always shows a compact **VR** button. Capability checks do not show banners or open dialogs. Tapping VR opens a dismissible note with an entry button only when supported; checking/unsupported states can be closed without changing gameplay or audio. The entry button calls requestSession directly from its click handler. Closing a pending request does not cancel the browser permission flow, but late failures stay hidden until the player opens VR again.

### Compact-entry regression checks

Run `npm test`, `npm run build`, then `node scripts/check-vr-entry.mjs` with Playwright/Chromium installed in the test environment. For external browser packages, the script accepts the same `PLAYER_GUIDE_BROWSER_MODULE` and optional `PLAYER_GUIDE_CHROMIUM_MODULE` paths documented in `docs/player-guide.md`. It serves `dist` temporarily on port 4175. Optional `VR_ENTRY_SCREENSHOT` saves the 360px default view.

The browser suite uses real WebGL and actual UI actions on the Lab route and the main-menu Lab link. It checks 360/390px touch emulation, desktop keyboard interaction, no default VR overlay, note dismissal and focus return, existing help and ordinary controls. Supported XR is simulated: requestSession records browser user activation, while a renderer-session stub drives the actual adapter entry/exit lifecycle three times. This does not verify physical Quest tracking, stereo rendering or iPhone Safari.
