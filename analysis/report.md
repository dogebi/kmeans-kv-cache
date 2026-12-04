# How this video was made: tweet.mp4

**How it was made**: code / template render 100%

- 0:00 · square 1:1 · 1 shots, 0.3s each on average
- Confidence 94%, based on: tool measurements
- ⚠️ 1 points are uncertain, see “Open questions”

<!--mix-->

![storyboard](storyboard.jpg)

## At a glance: picture, packaging, sound

Any short video splits into three layers: the picture, what is laid on top of it (subtitles, styled text, stickers), and the sound. Remake it one layer at a time.

| Layer | In this video | How to make it | Detail |
|---|---|---|---|
| **Picture** (base) | code / template render 1 shot | screen recording / motion graphics in code | “Remake it yourself” |
| **Packaging** (on top) | none | — | “Packaging layer” |
| **Sound** | silent | — | “Sound” |

## Content and structure

- The whole video's content was not analysed this time (needs AI image reading); subtitle text is under “Packaging layer”

- No narrative line this time (what each shot is doing in the story needs AI image reading); the “Picture” column of the shot list is a start

## Shot list

Picture, Camera and Overlays are what is visible on screen; Made with and Material are the tools' inference, with the basis in the shot-by-shot appendix.

| # | Frames | Time | Length | Picture | Camera | Overlays | Made with (inferred) | Material (inferred) | Remake |
|---|---|---|---|---|---|---|---|---|---|
| 1 | ![#1](shots/shot_001_first.jpg) | 0:00.0 | 0.3s | — | static | — | code / template render 94% | UI screenshot | code render · Part 1 |

## Remake it yourself: do it in this order

Copy the method and the rhythm, not the pictures: keep what each part does and fill it with your own content and material.

This is a motion-graphics explainer. Every number in the steps below was measured on the original; follow them and check yours against it.

1. **Write the content**: the original is one take, described in the shot list; write your own
2. **Collect material**: the real material in the picture (UI screenshot) needs the original files, listed under “What to prepare”
3. **Motion graphics**: `rea-video code-remake <report dir>` writes an editable project and a first cut from the measured layout and motion; change the text and data and rerun; elements and timing per scene under “Code build” below
4. **Put it together and compare**: hand the shots you made to the agent; `rea-video remake` places them on the original timeline, keeps the original where yours are missing, and renders a side-by-side comparison with the original

### What to prepare

- Real files shown in the picture (screenshots, photos, recordings; get the originals):
  - **UI screenshot** (part of the frame x1% y38% w98% h34%): shots #1, 0.3s in all
  - **UI screenshot** (part of the frame x1% y9% w98% h29%): shots #1, 0.3s in all
  - **UI screenshot** (part of the frame x1% y73% w98% h26%): shots #1, 0.3s in all

### Code build

One Remotion / HTML project rebuilt from the text tracks and layout (text and UI are 100% controllable; changing copy is a data change). An LLM can write this project directly.

Start with `rea-video code-remake <breakdown folder>`: it writes `code/spec.json` + `code/render.py` from each scene's sampled points / cut-out, motion and background glow below, matches each scene's amount and brightness to the original, renders `code/remake.mp4` and scores it. Work from that version (edit spec.json, swap the points, or port it to Remotion) instead of writing one from scratch.

- Part 1: shots #1 (0.0–0.3s)

Remake assets (all in the report folder; hand them over together with the data below to whoever writes the code, or to an LLM):
- `shots/shot_XXX_first.jpg` / `_last.jpg`: first / last frame of each shot at full size, for layout, type size and margins
- `shots/shot_XXX_strip.jpg`: key frames about every 0.5 s, to follow the animation
- `shots/shot_XXX_elements.jpg` and `_el_NN.jpg` / `_st_NN.jpg` / `_ly_NN.jpg`: full-size crop of every element once settled, numbered as in the motion timeline; redraw shapes from them, cut out icons, logos and illustrations that cannot be redrawn
- `packaging/overlays.ass`, `packaging/timeline.json`: timing, position and colour of the text

How to build the pictures (by the measured picture type):
- line art / dots: SVG paths drawn on with stroke-dashoffset, or Canvas flow lines from a noise field / dots placed on a target shape; match stroke width, colour and density from the frame

| Shot | Time | Build | Picture | Camera | Colours | On-screen text |
|---|---|---|---|---|---|---|
| #1 | 0.0–0.3s | line art / dots | (to fill from the images: what the elements form and how they move) | static | ground #dbe2ef · #eff4fd #e7eaef #cfd7df #c0c6d0 · drawn #b3bdce #989ea5 #6a6c72 | KV Caching / in LLMs / join.DailyDoseofDS.com / Input / Hidden states / Projection |

**Picture scenes** (a new scene whenever what is drawn moves or changes shape as a whole inside a shot. `frames/` holds first / middle / last full-size frames per scene, `scene_XX_layer.png` the drawn layer of the middle frame (background and text removed, alpha by how strongly it stands out), `frames/points/scene_XX.json` samples of that layer, one `x y r g b a` per row with x, y in 0–1. Place particles, trace lines or redraw shapes from these instead of guessing from a description. `track` in `frames/scenes.json` follows the layer's centre and spread over time)

| Scene | Shot | Time | Ground | Background glow | Drawn colours | Pieces | Area (x0 y0 x1 y1) | Motion |
|---|---|---|---|---|---|---|---|---|
| scene_01 | #1 | 0.0–0.3s | #fefffb | #ced3d8, centre (0.52, 0.53), radius 0.38 | #afbcc9 #848e90 #3d4245 | 294 | 0.00 0.08 0.99 0.99 | — |

When built, score it with `rea-video compare original remake --scenes frames/scenes.json -o dir` (each side's drawn layer is taken against its own ground, so a new ground colour still compares) and fix the lowest-scoring scenes first, from `compare_worst.jpg`.

Per-shot motion timeline (measured: positions in % of frame width / height, colours sampled once the element settles; read together with the key-frame strip)

<details class="ref"><summary>Motion #1 0.0–0.3s · 0 events</summary>

![#1 0.0–0.3s](shots/shot_001_strip.jpg)

- Ground #dbe2ef; other main colours #eff4fd #e7eaef #cfd7df #c0c6d0; drawn layer #b3bdce #989ea5 #6a6c72
Element crops (numbers match the motion list below; L = the continuously moving layer mid-shot and at the end, S = elements that never move), full-size files in `shots/`:

![#1 0.0–0.3s](shots/shot_001_elements.jpg)

- S1. never moves: horizontal line · x 0%–100%, y 0%–10% · #c2c9e0 · text “KV Caching / in LLMs / join.DailyDoseofDS.com” · [crop](shots/shot_001_st_01.jpg)
- S2. never moves: shape / text block · x 1%–10%, y 9%–33% · #9bc3d4 · text “Input / KMeans / is” · [crop](shots/shot_001_st_02.jpg)
- S3. never moves: shape / text block · x 77%–97%, y 16%–32% · #86888f · text “Insight 1 / The network only / needs the last” · [crop](shots/shot_001_st_03.jpg)
- S4. never moves: shape / text block · x 1%–11%, y 42%–64% · #a2c4d9 · text “KMeans / used / is” · [crop](shots/shot_001_st_04.jpg)
- S5. never moves: shape / text block · x 76%–97%, y 47%–66% · #898c94 · text “Insight 2 / state only depends / The last hidden” · [crop](shots/shot_001_st_05.jpg)
- S6. never moves: shape / text block · x 0%–100%, y 61%–73% · #bed3ed · text “for / all key vectors and / query vector and” · [crop](shots/shot_001_st_06.jpg)
- S7. never moves: shape / text block · x 27%–37%, y 74%–99% · #aaacb2 · text “For 7th token” · [crop](shots/shot_001_st_07.jpg)
- S8. never moves: shape / text block · x 76%–99%, y 76%–96% · #808289 · text “The key vectors” · [crop](shots/shot_001_st_08.jpg)
- [crop L1](shots/shot_001_ly_01.jpg) [crop L2](shots/shot_001_ly_02.jpg) · Continuous layer: 3% of the frame moves through the whole shot (x 4%–69%, y 13%–82%), e.g. drifting gradients, particle flow, breathing glow

</details>

### Edit

- Cut in the order and lengths of the shot list
- Rhythm: 0.0 cuts per minute, 0.3s average shot; no live-action shots

## Cast, scenes and props

- No cast extracted this time (needs AI image reading)

## Camera and lighting

- Note: lighting ratio, soft / hard, colour temperature and shot size are measured on the subject's pixels (the face when there is one, otherwise the in-focus region, which is an estimate); platform transcodes crush the shadows, so hardness and fill read conservative; camera angle, light source, catchlight and rim light follow the image readers. Where measurement and readers disagree, both are listed.

## Sound

- No audio track

## Open questions

- The VLM did not run (No VLM; live action / AI / 3D are told apart from pixel statistics only, so confidence is limited. An agent that can see images: run rea-video review, look at each shot and merge with apply-review; otherwise configure a VLM (any OpenAI-compatible multimodal model, e.g. Gemini / GPT-4o / Doubao / Qwen-VL): set REA_VLM_BASE_URL, REA_VLM_API_KEY and REA_VLM_MODEL (several models comma-separated as fallbacks), then rerun with --vlm): live action / AI / 3D is decided by signal forensics alone; configure a multimodal model and rerun with --vlm, or have an agent review the frames

## Appendix

### Shot by shot

Each shot has two parts: what is visible on screen, and how the tools infer it was made (with the basis); remake prompts last. Folded by default.

<details class="ref"><summary>#1 00:00.000–00:00.300 · code / template render; brings in real material (UI screenshot)</summary>

![shot_001](shots/shot_001.jpg)

**Visible on screen** (check against the frames)
- Text track (text in the picture/bottom): For 5th taken / Far 6h token / For 7th token / For 5th token
- Text track (text in the picture/bottom): K3 / - / V3 / V_3
- Text track (text in the picture/bottom): K6 / V6 / Cache them to avoid / Generated on
- Text track (text in the picture/bottom): K-V

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: code / template render 94%, 3D render 2%, screen recording / screenshot 1% (deterministic)
- Material: mixed (includes real material): UI screenshot
  - UI screenshot: a light UI panel holding 42 text items (29 of them small type)
  - UI screenshot: a light UI panel holding 19 text items (7 of them small type)
  - UI screenshot: a light UI panel holding 16 text items (14 of them small type)
- Basis (tool measurements, not necessarily visible to the eye):
  - On a light ground the dark part is almost all thin lines / dots (only 7% shade gently): line art, generative strokes or dot graphics, not a shaded photo or 3D surface
  - Rendered texture: 36% flat colour blocks, 95% of pixels use only 52 colours, 45% axis-aligned edges
  - 98% of background pixels never change frame to frame while local elements move: 2D compositing / code-driven motion graphics

- Remake: Code render: rebuild in Remotion / HTML from the text tracks and layout, 100% controllable, no generative model needed; real material the user must supply: UI screenshot (part of the frame x1% y38% w98% h34%), UI screenshot (part of the frame x1% y9% w98% h29%), UI screenshot (part of the frame x1% y73% w98% h26%)

</details>

### Notes

- Deterministic forensics is reliable on motion, whole-frame pan/zoom, rendered texture and 24→30 fps conversion; telling live action from AI from 3D needs image reading (a VLM or an AI assistant's review), and a look at the frames yourself.
- Platform transcoding usually strips metadata; missing metadata proves nothing.
- The full data is in `breakdown.json`; the package for models starts at `VIDEO.md`.
