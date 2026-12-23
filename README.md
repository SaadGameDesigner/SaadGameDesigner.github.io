# Saad Ahmed — Game Designer

V3 is a static portfolio built with Vite. Use Node 20.19+ or 22.12+ and npm. On a fresh checkout run `npm ci`, then `npm run dev`. Test with `npm test`. Build with `npm run build` and serve dist using `npm run preview`.

## Media

Put new gameplay videos, screenshots or photos in [assets/incoming](assets/incoming/). Include the project name in the filename. These drafts stay out of the production build. See the [asset guide](assets/README.md) for live filenames and how to connect replacements.

## Add a project to Archives

1. Put the screenshot in assets/archive. A 16:9 WebP works best.
2. In src/content.js, duplicate an object inside the archive array. Update name, kind, image (for example, `archive/my-game.webp`), alt (describe the screenshot) and description (your contribution).
3. Refresh the thumbnails using the [asset guide](assets/README.md) and review the folder list at #archives. The count and project window update automatically. Rebuild before publishing.

The archive in src/archive.js displays a folder list. Hover or focus a row to preview it. Up and Down move between folders. Click or press Enter to open a project, then use Left and Right to browse. Escape closes the project.

The projects array feeds Selected work and the interactive résumé. The cards use responsive screenshots. The résumé also offers the original PDF for download.

Edit the biography and links in index.html. src/main.js connects the project viewer, archive and looping typewriter title. src/styles.css controls motion, colors and typography. The introduction uses inline SVG doodles. The portfolio uses full animation regardless of the system motion preference. The project cards, experience tickets and envelope float continuously. Collecting all three ticket stars triggers full-screen confetti.

## Doodle interactions

Move close to a doodle to nudge it. Drag slowly to place it or release quickly to throw. Escape cancels an active throw before release. Resizing the hero restores the responsive arrangement.

src/doodles.js handles the gestures and uses the original Play Lab solver in src/physics.js. The automated tests include timed pointer events for throwing and settling.

The local portfolio-v1.zip and portfolio-v2.zip backups contain the earlier designs. The physics tests exercise the shared solver.

## Featured projects

Each entry in src/content.js has a unique slug used by project.html?project=slug. Click either side card, swipe the front screen or use the arrows to switch projects. Edit summary for the detail page. The video field identifies a matching MP4 and WebP poster in assets/videos. Gameplay loads when someone opens a recording. Check playback cues and [refresh previews](assets/README.md#refreshing-previews) after replacing footage. The case study layout is in project.html, src/project.css and src/project.js.


## About me

The player pass uses WebP sizes of assets/profile/Profile_Pic.jpeg with the original as a fallback. The .pass-photo frame in src/styles.css crops the square photo and applies grayscale without changing the source file. Adjust width and top on .pass-photo img to fine-tune the crop. The pass and bio are in index.html. Drag horizontally to swing the pass. Click or tap to flip it and reveal the invitation.
