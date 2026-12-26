# Saad Ahmed — Game Designer

This is a static Vite portfolio with two themes, Classic and Comic. New visitors start in Classic. The theme follows visitors between the portfolio, résumé and project pages. The switch plays a swing animation. Escape skips it.

## Local development

Use Node 20.19+ or 22.12+ and npm. On a fresh checkout, run `npm ci` and `npm run dev`. Run `npm test`, then `npm run build` and `npm run preview` to check the production output. The optional browser suite in `scripts/check-portfolio.cjs` needs Playwright and Chrome. With the preview running on port 4173, run `node scripts/check-portfolio.cjs`. Set `PORTFOLIO_URL` to use another local server.

The GitHub Pages workflow runs the install, tests and build on pushes to main. It publishes only `dist/`. Commit the source, assets and lockfile together. Keep generated files, drafts and backups local.

## Homepage and themes

- Edit the introduction, biography, experience, education and contact links in `index.html`.
- `src/studio/studio.js` controls navigation, the game, project selection and the static fallback. `src/studio/scene.js` loads separately on WebGL 2 devices. Browsers with Data Saver enabled use the lightweight version.
- `src/studio/models.js` builds both sets of objects. Drag the models to rotate them. Click the profile pass to flip it. `src/studio/pass.js` draws the reverse in both modes.
- `src/studio/mode.js` handles the switch. `src/studio/home.css` loads the shared layout and scoped theme rules.
- The handheld loops a balloon flight. Hold the screen, Lift or Space to rise and release to descend. Use the arrows to steer and down to dive. A collision restarts the run. Comic mode offers an optional web rescue. The simulation and sprites live in `src/studio/balloon-game.js` and `src/studio/balloon-art.js`. The two landscapes are in `classic-game.js` and `comic-game.js`.
- Select all three experience tickets to trigger confetti. The replay button clears the collection. The tabs support arrow keys, Home and End.

## Editing projects

Keep draft gameplay clips and screenshots in [assets/incoming](assets/incoming/). See the [asset guide](assets/README.md) for live files and preview sizes.

Edit the projects and archive arrays in `src/content.js`. Each case study uses `project.html?project=slug`. The video field identifies the MP4 and matching WebP poster. Videos load on request. The résumé links to the same projects and offers the original PDF.

To add an archive entry, add a reviewed screenshot to `assets/archive/` and duplicate an archive object in the data file. Update the title, category, image, alt text, description and skills. Add a matching TV image for each theme in `assets/studio/`. The first fallback is `archives.webp`, then `archives1.webp`, `archives2.webp` and so on. Run the tests and review the project in both modes.
