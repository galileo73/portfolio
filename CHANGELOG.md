# Changelog
## 0.1.0-alpha.1 — 2026-12-30
- Editorial aerospace design; new hero layout with interactive procedural orbit visualization, opt-in audio and controls.
- Independent project summaries (ExoSpace, Rewebra AI, GALAXIA, Maleficum); no commercial integration.
- Updated career context and public CV summary; no original private CV bundled.
- EN/CZ UI preserved; bilingual privacy draft with personal-contact link.
- Security headers, dependency remediation, mobile fixes, updated end-to-end tests, build and preview commands.
- No new production deployment. Alpha review required.

## 0.2.0-beta.1 — 2026-12-30
- Photographic Earth surface, clouds, day/night lighting, atmosphere, detailed original satellite meshes and optional orbit paths.
- Pointer rotation, scroll-responsive camera, zoom, pause and photographic 2D poster; reduced motion support.
- Original opt-in ambient loop, interface cue and volume control; no autoplay.
- Expanded profile portrait, scroll-aware navigation, accessible expandable career timeline and realistic concept illustrations for all four independent ventures.
- Regression verification; local assets only, no new dependencies or commercial integration.

## 0.3.0-rc.1 — 2026-12-30
- Approved Beta identity and project artwork retained, including Maleficum. No changes to original audio files or Earth texture assets.
- Poster-first, visibility-gated 3D; stop scheduling renders when paused, offscreen or backgrounded; lower mobile GPU pixel ratio cap.
- Improved keyboard navigation, focus, accessible labels, Czech audio/scene labels, heading order and contrast.
- SEO metadata and JavaScript-disabled summary; canonical domain retained pending owner confirmation.
- Strengthened configured CSP, referrer policy and permissions; hashed static asset cache policy. Node 24 recommended for builds.
- Revised EN/CZ privacy notice, security assessment and explicit publication gates. No tracking, Rewebra integration or live deployment.

- Release preparation: owner-supplied profile photo, updated social-sharing card and corrected Maleficum spelling in the public CV.

## RC mobile and audio refinement — 2026-12-31
- Enabled single-finger horizontal drag, preserving vertical scroll and pinch zoom; earlier lazy initialization, lighter mobile WebGL rendering, explicit 2D fallback and retry status.
- Replaced ambient music with an original loop-friendly cinematic piano-and-strings soundtrack; removed interface sound effects. Sound remains opt-in.
- Added a mobile touch regression test; real-device Safari acceptance remains pending.

## iOS compatibility refinement — 2026-12-31
- Hide embedded UI from the legacy static orbital poster so the live localized labels appear only once.
- Respect reduced motion by default; explicit 3D activation enables animation and pause control.
- Added a lightweight interactive CPU sphere projection for browsers where WebGL cannot initialize; clear compatible-mode status and retry.
- Added reduced-motion and forced-WebGL-failure tests, including WebKit mobile emulation. Physical iPhone acceptance remains required.

## Default 3D mode — 2026-12-31
- Prefer 3D on all devices, including iPhone with reduced motion enabled; render a static interactive globe when reduced motion is requested and expose an explicit Play button.
- Preserve automatic CPU-compatible fallback on WebGL failure, lazy loading, manual 2D and paused controls. Test default mobile startup and reduced-motion behavior in Chromium and WebKit.
