# Portfolio assets

Drop new material into **incoming/** and tell me which project it belongs to. A filename like ball-runner-level-2.mp4 is helpful. No edits to the site are needed just to store a file. Drafts here are excluded from the production build. Use dist/ for publishing.

## Live media

| Project | screenshots/ | videos/ (clip and poster) |
| --- | --- | --- |
| Save Your Lucky Number | lucky-select.webp, lucky-gameplay.webp, lucky-warning.webp | lucky-number.mp4 and lucky-number.webp |
| Find the Difference | difference-menu.webp and difference-living-room.webp | find-the-difference.mp4 and find-the-difference.webp |
| Life Skills Adventure | town-menu.webp, town-grocery.webp, town-bus.webp | life-skills-adventure.mp4 and life-skills-adventure.webp |

- **archive/** holds the six earlier project screenshots.
- **profile/** contains the portrait source Profile_Pic.jpeg and its smaller versions saad-400.webp and saad-800.webp.
- **previews/** contains smaller WebP files for project cards, the résumé, the archive and case studies.
- **icons/mark.svg** is the Classic logo and favicon.
- **studio/** holds the skyline, web artwork, Comic cursors and both sets of lightweight WebP fallbacks.
- **cursors/** holds the orange pointer, pointing hand, diagonal link arrow, open hand and closed hand.
- **doodles/** holds reusable SVG exports of the 11 hero illustrations. The animated originals and other inline interface drawings stay in index.html. Fonts come from npm.
- **legacy/** preserves unused artwork and the former portrait outside the production build.

## Updating the site

For a direct replacement, save the old file elsewhere first and use the same filename, format and capitalization. Match the existing aspect ratio. Use H.264 MP4 with fast start for streaming. Update the poster, captions, timestamps and alt text to match the recording.

For different filenames, put reviewed files in the relevant live folder. In src/content.js set image or detailImage to the relative path, for example screenshots/level-one.webp. Set video to the path without an extension, for example videos/level-one for a matching .mp4 and .webp pair. The archive uses archive/filename.webp. The pass loads its portraits from src/studio/models.js. Update about.webp in both studio/classic and studio/comic if the portrait changes. Logos and cursors are referenced in the HTML, src/studio/mode.js and the theme stylesheets.

## Refreshing previews

The site uses the previews stored in this folder. Normal installs and builds do not need FFmpeg.

1. For a new filename or image size, update the original dimensions and smaller widths in `src/previews.js`. Use distinct image names. The preview script also produces a 128px archive thumbnail.
2. After replacing media, run `node scripts/refresh-previews.mjs` from the project root with FFmpeg and libwebp installed. Set `FFMPEG_PATH` if the executable is outside your PATH. This refreshes the smaller images, portrait sizes and the two Life Skills Adventure stills using the grocery and bus timestamps in `src/content.js`.
3. Check the refreshed images, run `npm test` and `npm run build`, and include the generated files with the change. Edit the source files in assets/ because every build replaces dist/.
