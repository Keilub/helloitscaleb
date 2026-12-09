# Installing the refresh

This package holds everything that changed. Your `static/` folder (images, fonts, résumé, favicon) stays as it is, apart from the few images below.

1. In your repo, delete the old theme and demo content:
   `layouts/`, `assets/`, `resources/`, `content/`, `.hugo_build.lock`
2. Copy everything from this folder into the repo root (overwriting `config.toml` and `README.md`).
3. Images:
   - New files in `static/images/` (already included): `script2–7.jpg`, `graph.jpg` (converted from TIFF, which Chrome and Firefox can't show) and `Cover_Aquatic-Product-Brochure.jpg` (renamed without spaces).
   - You can delete `script2–7.tiff`, `graph.tiff` and `Cover_Aquatic Product Brochure.jpg`.
4. Run `hugo server` to preview, then push. Netlify builds it the same as before.

No Hugo Extended or Sass needed anymore: styles are plain CSS in `assets/css/main.css`.
