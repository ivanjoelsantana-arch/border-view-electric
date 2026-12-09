# Border View Electric website

Single-page website for Border View Electric Ltd., electrical contractors in Winkler, Manitoba since 1988.

Live: https://border-view-electric.vercel.app

## What's here

This folder is the finished static site. Nothing needs to be built to serve it.

- `index.html`: the page
- `site.css`, `site.js`, `loader.js`: page styles, interactions and the loading animation
- `_shared/`: shared animation engine
- `assets/`: the company's own photos and logo

## Updating

The page is generated from `site-kit/site.config.mjs` in the parent project. Edit the config, run `./build.sh` in `site-kit/` (it copies the new build into this folder), then commit and push. Vercel redeploys on every push to `main`.
