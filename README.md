# unicornhub

Site for [Unicorn](https://github.com/quiro90/unicorn), published with GitHub Pages at https://unicornhub.cloud.

`.github/workflows/deploy.yml` builds it (`npm ci && npm run build`) and publishes `dist/` on every push to `main`.

At build time, the site reads `README.md` from Unicorn to pull the footer support links. The `/release/` page loads `CHANGELOG.md` and `CHANGELOG.ES.md` directly from GitHub in the browser.

## Local

```bash
npm install
npm run dev
```
