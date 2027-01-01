# Interactive CV

**Live site: https://kylke.github.io/interactive-cv-asr/**

An interactive web CV built from `Pierre_Estadieu_CV.yaml` (RenderCV format).
`index.html` loads the YAML when the page opens. To update the site, edit the YAML and push.

## Features
- Skill explorer: click a skill (Autosar, Bootloader, BMW, S32K…) to highlight matching experience. Filters can be shared as links, e.g. `#skills=BMW`
- Collapsible experience timeline with computed durations
- Dark/light mode, mobile layout, and a print/PDF layout (PDF button)

## Preview locally
```bash
python3 -m http.server 8000   # then open http://localhost:8000
```
(Opening `index.html` directly from disk will not work, because browsers block `fetch` on `file://`.)

## Deploy to GitHub Pages
1. Create a repository on GitHub and push this folder.
2. In the repository, go to **Settings → Pages → Build and deployment**, choose *Deploy from a branch*, select `main` / `(root)`, and save.
3. The site will be live at `https://<username>.github.io/<repo>/` (this one: https://kylke.github.io/interactive-cv-asr/).
   Name the repo `<username>.github.io` to serve the site at the root URL.
