# Art, audio and type credits

## Ninja Adventure

[Pixel-boy](https://pixel-boy.itch.io/) and [AAA](https://www.instagram.com/challenger.aaa/) created the [Ninja Adventure asset pack](https://pixel-boy.itch.io/ninja-adventure-asset-pack). The authors released the pack under [CC0 1.0](free/ninja/LICENSE.txt). Their [original credits](free/ninja/README.md) accompany the source sheets.

| Location | Contents |
| --- | --- |
| `art/free/ninja/Backgrounds/` | Source sheets for the island generator |
| `web/src/features/terrain/art/` and `web/src/features/map/chart.png` | Generated terrain, props and the island chart |
| `web/src/render/ninja/` and `web/src/ui/ninja/` | Characters, creatures, effects, interface art and the bitmap display font |
| `web/src/audio/ninja/` | Music and resampled effects with a [copy of CC0](../web/src/audio/ninja/LICENSE.txt) |

The island layout, shrine court drawing code and map overlays are part of Four Winds. The [island generator](../tools/ninja/build.mjs) reads the background sheets directly. The browser loads its own prepared assets from `web/src`.

## Text

Daniel Linssen (Managore) created [m5x7](https://managore.itch.io/m5x7). Four Winds uses `web/src/ui/fonts/m5x7.ttf` for interface and world text. The supplementary glyphs in `web/src/render/marks.png` and the map markers in `web/src/features/map/markers.png` are original artwork.
