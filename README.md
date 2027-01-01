# Interactive CV

**Live site: https://kylke.github.io/**

| CV | Link | Data |
|---|---|---|
| AUTOSAR | https://kylke.github.io/autosar/ | [`autosar/cv.yaml`](autosar/cv.yaml) |
| General | https://kylke.github.io/general/ | [`general/cv.yaml`](general/cv.yaml) |

Each CV is a [RenderCV](https://github.com/rendercv/rendercv) YAML file, shown as an interactive page.
The page reads the YAML each time it loads. To update a CV, edit its `cv.yaml` and push.
The same YAML still works with RenderCV to make a PDF.

## Layout
```
index.html        landing page linking to each CV
assets/cv.js      shared renderer
assets/cv.css     shared design
<cv>/index.html   loader page for one CV
<cv>/cv.yaml      the CV's content
<cv>/config.js    the CV's settings: hidden header fields, skill-filter tags, banner figures
```
To add a CV, copy a CV folder, edit its `cv.yaml` and `config.js`, and link it from `index.html`.

## Features
- Skill explorer: click a skill to highlight matching experience and projects. Filters can be shared as links, e.g. `autosar/#skills=BMW`
- Collapsible experience timeline with computed durations
- Dark/light mode, mobile layout, and a print/PDF layout (PDF button)

## Preview locally
```bash
python3 -m http.server 8000   # then open http://localhost:8000
```
(Opening the files directly from disk will not work, because browsers block `fetch` on `file://`.)

## Hosting
GitHub Pages, deployed from the `main` branch root. Because the repository is named `kylke.github.io`,
the site is served at https://kylke.github.io/.
