# Zaid Mayyalleh’s GitHub profile

The banner connects Zaid’s toolkit to his engineering interests through a server and a neural network. The moving lights illustrate data flow. The project diagrams illustrate water flow, release ordering, branch comparison and data preparation. These are conceptual drawings.

The generator embeds the original AI-generated illustration from `assets/signal/neural.jpg` in each banner. The light paths use coordinates on its 1902 × 827 canvas. If the illustration changes, realign the paths in `neuralArt` and `hero`. No remote graphics are loaded.

The artwork pairs a midnight background (`#0b101a`) with periwinkle (`#a8b3ff`), mint (`#60e6d3`) and off-white (`#f4f7ff`). Project headings and the name use outlines from [Space Grotesk Bold](https://github.com/floriankarsten/space-grotesk), designed by Florian Karsten and distributed under the SIL Open Font License 1.1. Body copy uses system fonts.

## Rebuilding the artwork

From the repository root, use Node.js 20 or newer and npm.

```sh
npm install --no-save --no-package-lock --ignore-scripts opentype.js@1.3.4 @fontsource/space-grotesk@5.3.1
node scripts/build_signal.mjs
python -X utf8 -m unittest discover -s tests -v
```

Edit the project list and diagrams in `scripts/build_signal.mjs`. Commit the generated files in `assets/signal/` and keep the link and alt text for each project in `README.md` in sync. No build step runs when someone opens the profile.

Each illustration has four variants. The README selects the mobile layout at widths up to 700 pixels and serves a matching still image when reduced motion is requested. The embedded stylesheet also disables motion when the SVG is opened directly with that preference.

Check the rendered README at desktop and phone widths. Each project should be a single link. Confirm that all five illustrations remain informative with animation disabled.

The [statistics workflow](profile-maintenance.md#statistics) maintains the existing activity charts independently.
