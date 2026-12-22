# Portfolio assets

Drop new material into **incoming/** and tell me which project it belongs to. A filename like ball-runner-level-2.mp4 is helpful. No edits to the site are needed just to store a file. Drafts here are excluded from the production build. Use dist/ for publishing.

## Live media

| Project | screenshots/ | videos/ (clip and poster) |
| --- | --- | --- |
| Save Your Lucky Number | lucky-select.webp for the card, lucky-gameplay.webp for details | SaveLuckNumber_Clip.mp4 and SaveLuckNumber_Clip.webp |
| Find the Difference | Screenshot 2026-12-22 181417.png and difference-living-room.webp | find-the-difference.mp4 and find-the-difference.webp |
| Life Skills Adventure | Life Skill Adventure Game.png | life-skills-adventure.mp4 and life-skills-adventure.webp |

- **archive/** holds the six earlier project screenshots.
- **profile/Profile_Pic.jpeg** is the live portrait. The original in Image/ is preserved.
- **icons/mark.svg** is the mascot, envelope seal and favicon.
- **cursors/** holds the orange pointer, link, open hand and closed hand.
- **doodles/** holds reusable SVG exports of the 11 hero illustrations. The animated originals and other inline interface drawings stay in index.html. Fonts come from npm.
- **legacy/** preserves unused artwork and the former portrait outside the production build.

## Updating the site

For a direct replacement, save the old file elsewhere first and use the same filename, format and capitalization. Use 16 by 9 images and H.264 MP4 video where practical. Update both the clip and its poster. Check the description, image alt text and mockup labels when swapping in actual gameplay.

For different filenames, put reviewed files in the relevant live folder. In src/content.js set image or detailImage to the relative path, for example screenshots/level-one.webp. Set video to the path without an extension, for example videos/level-one for a matching .mp4 and .webp pair. The archive uses archive/filename.webp. The portrait and logo paths are in the HTML and the cursor paths are in src/styles.css.

The build includes supported files in screenshots/, videos/ and archive/. Keep unreviewed footage in incoming/. Run npm test and npm run build after making changes. Never edit dist/assets directly because each build regenerates it.
