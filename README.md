# Youngkwon Ko portfolio

The live GitHub Pages site uses the root of `main`. The previous illustrated desk site is preserved on [lagacy](https://github.com/K0ykwon/k0ykwon.github.io/tree/lagacy) at `ab2ff8e`.

- `index.html` contains the Home, About, Research, Software, Writing and Contact overviews.
- `portfolio/` contains the original WebP artwork, layout and navigation. Home and the section overviews share one menu. The artwork on Home is hidden on all other routes.
- `portfolio/reader.js` connects the existing bilingual profile, writing, interactive publications and demos to the new layout. The `#blog`, `#blog/<slug>` and `#research/<slug>` links still work. See [content/README.md](content/README.md) for content editing.
- The P2I Atlas and newsletter continue to use their own paths under `apps/`.

Run `npm run dev` to preview the site, and `npm test` to check the routes, artwork and content. No production build step is required.

## Previous desk design notes

The following history refers to the archived desk layout.

GitHub Pages portfolio based on the supplied image(3).png. The transparent foreground retains the desk, handwritten labels, window frame and overlapping plants. A separately generated Seoul/Han River illustration sits behind its true alpha window opening. Site theme does not change the foreground illustration. Incoming light follows Seoul time and weather.

Assets: `assets/desk-cutout-v3.webp` (transparent foreground), `assets/seoul-window-v3.webp` (new outdoor illustration). Built-in image generation/editing was used. Foreground prompt: retain the supplied top-left desk panel and its wording, remove outdoor sky/city/river to transparency while preserving foreground leaves and window frame, remove the baked weather widget. Landscape prompt: a calm painterly panorama across Han River toward Seoul, bridge, mountains and N Seoul Tower, soft blue sky and clouds, detailed watercolor/gouache with fine pencil detail, no window, room, foreground plants or text.

The foreground alpha filter removes near-zero residual opacity and restores near-opaque pixels while retaining antialiased leaf edges. Title-aligned underlines provide hover/focus/selection cues. Navigation opens inline sections below the scene. A real Seoul clock/weather widget replaces sample data from the reference.

Run `npm run dev` or `npm test`. No dependencies are required. Published from main / root.

The foreground was further edited to remove baked sunlight, plant cast shadows and yellow rim highlights. All directional light is rendered in SVG: invert the foreground alpha in the source glass area, project this opening and its leaf occlusion onto the desk, then blend coloured light through that mask. Weather suppresses direct light under cloud/rain/snow; the Seoul hour shifts its projection. The manual site theme does not affect these masks.

Version 4 follows the newly supplied desk reference: lamp/research left, notebook navigation centre, laptop/contact right. `assets/desk-wide-v4.webp` is a 1895×830 transparent neutral foreground. CSS fits its entire aspect ratio within available viewport width and height. No crop/stretch is used. The generated Seoul landscape remains separate behind the alpha opening; light projection is remapped to the new aperture.

Version 5 renames the left paper stack to Blog, clears duplicate navigation from the notebook right page, links the profile name to About, and replaces circular selection marks with short text underlines. Research and Experience remain in the main navigation.

Lighting revision: soft radial spill masked to the opaque interior replaces the projected aperture. `lighting.js` interpolates daylight and dusk continuously from Seoul fractional time and API sunrise/sunset, with conservative fallback times. Weather attenuates and cools the spill. Theme changes animate interface paint over 600ms; saved theme restores before animation is enabled. Hover decorations are removed; pointer cursors and keyboard focus outlines remain.

Final two-source lighting: external daylight plus a warm desk lamp. As external light decreases, the room mask darkens while the lamp pool becomes stronger and wider; no illumination depends on the site's manual interface theme. Separate generated panoramas cover dawn, sunset, night, overcast, rain and snow; the existing daytime panorama is retained. Their geometry/style follows the same base image. Seoul's daily API sunrise/sunset control continuous image crossfades and illumination, rather than fixed phase hours. Reduced-motion disables transitions.

Laptop lighting: a cool, bounded screen emitter and alpha-masked spill lift the keyboard, right notebook and Contact card as daylight decreases. A local reduction of the room shade keeps the screen legible without brightening the whole room. It follows daylight rather than the interface theme and fades with the other lighting properties.

Version 6: locally edited the existing transparent desk using built-in image generation. Prompt: preserve all composition, navigation text and neutral lighting; repair pothos leaves/stems and clean glass transparency; fill only the notebook right page with “Working notes”, “Learning representations”, “Building useful tools”, “From ideas to experiments” and a small three-node pen sketch. Asset: `assets/desk-wide-v6.webp` (1895×830). All illumination masks share the same new foreground alpha. Notebook notes are decorative, not duplicate navigation or invented project status.

Theme stability: removed the universal descendant colour transitions that repeatedly retargeted inherited text colours. Typed palette properties now animate only at the root. Backgrounds fade for 600ms; shared foreground colours switch once at 300ms to avoid fading text through the background colour. Existing scene-light transitions and reduced-motion behaviour remain independent.

Laptop glare correction: screen emission now has zero baseline in daylight (including daytime overcast/rain), follows solar darkness, and is capped at 8% for both the screen overlay and local spill. The nighttime room-shade relief stays so the right desk remains legible. Initial CSS power is zero to avoid startup glow.

Live updates: Seoul clock shows seconds and ticks at wall-clock second boundaries, independently from the 30-second lighting updates. Visibility, focus, pageshow/BFCache and online events resync immediately. Weather refreshes every five minutes while visible, retries failed requests after one minute, bypasses HTTP cache, refreshes solar data on a Seoul date change, and deduplicates in-flight requests. Seconds are excluded from live announcements.

Clock display uses hours and minutes only; the wall-clock timer and resume synchronization remain active, and unchanged display text is not rewritten.

2026-10-29: removed the laptop screen emitter, spill, shade-relief mask, power calculation and screen-only regression test. Window and desk-lamp lighting remain. About now includes a short bio, undergraduate education, interests, working approach, and Email/GitHub/LinkedIn links; Contact also includes LinkedIn. Sources and the remaining content plan are in ABOUT_CONTENT_PLAN.md.

2026-10-29 CV update: used the user-supplied CV to fill education/leave status, five experience entries, two publication citations, two awards, technical skills and ORCID. Future Navy completion is explicitly expected. Research work in progress stays separate from publications.

2026-10-29: Experience uses a full-width header and five chronological vertical timeline entries, with a separate awards rail on desktop and awards section below on narrow screens. All CV content is retained. Window light is stronger and moved onto the desk; the lamp's warm pool is wider with less shadow at its center, preserving darkness elsewhere. Laptop lighting remains removed.

2026-10-29: laptop screen is on by default again, with a 2.5% daytime emission and 7% nighttime cap. Local spill ranges 1.5–7%; a darkness-dependent shade mask keeps the nighttime screen readable. It uses the existing interpolated external-darkness property, independently from manual theme selection.

Research now prioritizes two full-width publication entries with separate metadata and summaries. The Ongoing work section displays only an anonymous count of two manuscripts under double-blind review. The standalone medical image-quality item was removed from Research.

Added the user-supplied multi-CCTV fire/smoke early-warning paper as the third Publication. Title and all five authors follow the PDF; unspecified publication year and venue are omitted.

Sixteen standalone window scenes now cover night/dawn/day/sunset × clear/cloud/rain/snow, all separately edited with built-in image generation from the same daytime panorama. Final assets are `assets/scenes/<time>-<weather>.webp`, 1536×512. Exact generation prompts and asset hashes are in `assets/scenes/manifest.json`. The solar API still controls continuous phase weights, but every phase now selects its own image for the current weather; daytime weather art is never blended into a nighttime scene. At phase boundaries only matching-weather neighbors blend. Images load/decode on demand before fading in; out-of-order loads cannot replace newer weather. Interface theme and interior masks remain independent.


Desk object hover images use five transparent watercolor patches in `assets/hover/`, aligned to the original 1895×830 desk. Object-shaped hit regions and paint masks are recorded in `regions.json`; `generation.json` contains the built-in imagegen prompt and source atlas. Patches appear only on hover (fine pointers) or keyboard focus, below the existing dynamic lighting layers.

Hover example: [software screen preview](hover-preview.jpg).

Hover alignment v2 uses original-contour SVG masks and affine registration of the generated atlas; notebook pages are registered separately. The laptop uses color blending to retain the original mountain luminance and outlines. Registration data: `assets/hover/registration-v2.json`.

Aligned hover preview: [v2](hover-alignment-preview.jpg).

About profile portrait: the supplied original photograph is stored as `assets/youngkwon-ko.jpg`, with responsive display cropping only. [Preview](about-photo-preview.jpg).

Section entrances stream each heading with a following blinking caret and stagger content groups across About, Research, Software, Blog, Experience, and Contact. Motion starts when the heading enters view and respects reduced-motion preferences. [Preview](section-stream-preview.jpg).


Blog now includes all five public BOJ/Python posts from `koykwon`'s Velog. `blog/posts.js` holds the edited articles; the original rendered text, HTML, code blocks, and formulas remain in `blog/source/velog-originals.json`. Each article exposes a downloadable Python solution. Public pages omit Velog links; original snapshots remain in the source archive. Articles belong to 알고리즘, with 비트마스크, DP, and 수론 as subcategories. Devlog and 연구노트 are available as empty categories. Paper review contains five original articles with Korean and English versions in `blog/paper-reviews.js`: Attention Is All You Need, TinyViT, CALM (Continuous Autoregressive Language Models), Nested Learning, and the original 2019 CV-QAOA proposal. Review titles match the original paper titles; reviews follow the main paper sections and end with a summary. Their references link to the papers and official author resources. All ten posts have explicit English content in `blog/posts-en.js`, selected through `blog/localization.js`; section ids, source URLs and downloadable code remain shared across languages. Language changes retain the article route, visible section and native demo controls. `blog/review-demos.js` contains explanatory examples, not trained model outputs. `blog/algorithms.js` powers bounded browser playgrounds, and `tests/blog.test.mjs` plus `tests/blog_code_checks.py` verify the demos and actual Python files against independent results.

Blog routes use `#blog` for the index and `#blog/<slug>` for an article. Search and classification work locally. Article controls, ordinary body clicks, and reselecting the current page preserve the reading view.

Interactive article preview: [N-Queens](blog-demo-preview.jpg).

Paper reviews use locally hosted KaTeX 0.16.22 (`assets/vendor/katex`, MIT) via `blog/math.js`. Explicit `data-math` nodes hold TeX source; rendering produces HTML plus accessible MathML before the article enters the page. Display equations scroll within their own keyboard-focusable containers on narrow screens. Fonts and styles are served from this repository, without a runtime CDN. Reviews include notation, worked algebra, method details and interpretation of experiment limits in both languages.

Paper-review `demos` arrays place any number of independent examples after named sections. Attention includes Q/K/V and sinusoidal positions; CALM includes an exact two-mode energy-loss example and a chunk budget; CV-QAOA includes cost-only amplitude/density and a one-layer kinetic mixer. TinyViT and Nested Learning retain their existing examples. Demo controls are independently mounted and retain their settings through language switches. `blog/extra-review-models.js` contains the explanatory numerical models; the CV example uses a unitary discrete Fourier transform on a periodic one-dimensional grid and is checked against the analytic Gaussian/quadratic update.

The desk notebook has independent navigation: left page → About, right page and its native SVG paper tab → Experience. Registered watercolor masks are split at the binding, so only the relevant page is highlighted on hover, keyboard focus or selection. The tab remains visible on the desk, uses the existing handwriting font and sits under the dynamic lighting.

Desk v7 replaces the right notebook’s Working notes lettering and diagram with Experience → and a five-entry handwritten career timeline (ROK Navy, Root Education, Little Samo, Medisys Lab, Creai+it). The built-in generated edit is integrated only into the page interior; the original pen, surrounding desk and full alpha channel are retained. The temporary SVG paper tab is removed. The same revised foreground is used for both themes and all dynamic illumination masks. The registered hover remains a transparent color wash over the current image. Asset and prompt: `assets/desk-wide-v7.webp`, `assets/source/desk-experience-generation.json`.

Language selection changes explanatory prose only. Navigation, page and article titles, subheadings, table headings, categories, tags and control labels stay in English. Korean articles reuse English heading markup with stable section ids; introductory descriptions, article paragraphs and explanatory demo captions retain their Korean variants.

Section navigation appears once in the site header. Removed the duplicate mobile desk menu and the repeated section menu above page content; Back to the desk buttons remain.

2026-10-31 navigation consolidation: the left notebook page opens About, including the original five-entry career timeline and separate awards; the right page opens Research, with Publications first and brief Ongoing work. Software remains on the laptop. The header has five destinations. Old #experience links resolve to About. Desk v8 replaces only the right-page lettering with Research and publication/research notes, preserving the original alpha and pen; both themes and illumination masks use the same art.

2026-10-31 content organization: portfolio copy now lives in `content/`, with separate research, experience, award and post folders. Each post owns its metadata, Korean and English variants, widget implementation and optional canonical Python solution. The `blog/posts*.js` and `blog/paper-reviews.js` modules are compatibility exports. Editing instructions: [content/README.md](content/README.md). Existing article slugs, comment mappings, heading language policy and desk assets are unchanged.

2026-10-31 Research overview: shortened all three publication summaries to topic and approach in both languages. Added a small HBR-IE source-to-field visualization using an explicitly constructed bilingual example, with linked Unit/Place/Time/Event selection and preserved selection across language changes. The widget and source data live alongside the research entry.

2026-10-31 research articles: all three publication rows now open independent `#research/<slug>` article views. Each has a concise bilingual explanation and its own interactive illustration: hyperspectral patch budgets, HBR-IE evidence links, and multi-camera detection/temporal-check/alert stages. Research list has no inline demo. Article navigation, browser history and selected demo state across language changes are preserved.

2026-10-31 CV: added a two-page English LaTeX CV matching the portfolio palette and typography. About ends with direct PDF and LaTeX downloads, without a separate view or preview. Source and PDF are in `assets/cv/`; build notes are in `assets/cv/README.md`.
