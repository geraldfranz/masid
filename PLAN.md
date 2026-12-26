# Masid: build plan

A personal Android game that trains memory and reflexes. Keys on a grid light up, go dark, and the player taps the same keys from memory. "Masid" is Tagalog for "observe". App name: `Masid`. Application ID: `com.masid.game`.

**Status:** phases 1 to 4 are done. The signed APK works on the emulator. Phase 5, playing on the real phone, is next.

## Gameplay

1. **Watch:** after a 0.6 s pause, the pattern lights up all at once, then goes dark.
2. **Your turn:** the player taps the keys that were lit, in any order, before the timer runs out.
3. **Cleared:** all keys found. Unlock the next level.
4. **Failed:** no lives left. Show the keys found on the last try in white, the last wrong key in red, and outline the missed ones. If the last try ended by running out of time, there is no red key. "Try again" replays the same level with a new pattern.

Rules:

- 3 lives per level, which means 3 tries at the same pattern. Lives refill when the player taps "Try again" or starts another level.
- A wrong tap costs 1 life and clears the whole board, including keys already found. The player starts again from zero. The same pattern then flashes once more, very fast, before the next try. There is no flash after the last life.
- Running out of time also costs 1 life, clears the board and flashes the pattern in the same way.
- The flash starts 0.3 s after the mistake effect and lasts 35% of the level's normal visible time, with a minimum of 0.25 s. Taps are ignored and the timer waits.
- The timer refills for every try.
- Taps are ignored during Watch and during the mistake effect. Tapping a key that is already found does nothing.
- If the app goes to the background mid-level, cancel the attempt and restart the level with a new pattern.
- The Android Back button goes from the game to the level list, and from the level list it closes the app.

### Levels

Values move evenly from the first to the last number within each row. Key counts round to the nearest whole number.

| Levels | Grid | Lit keys | Visible for |
|---|---|---|---|
| 1-5 | 3x3 | 2 to 4 | 1.5 to 1.1 s |
| 6-12 | 4x4 | 4 to 6 | 1.4 to 1.0 s |
| 13-20 | 5x5 | 6 to 9 | 1.3 to 0.9 s |
| 21-30 | 6x6 | 8 to 12 | 1.2 to 0.8 s |
| 31-50 | 7x7 | 11 to 18 | 1.1 to 0.6 s |

- After level 50, stay on 7x7. Add 1 key every 10 levels (maximum 24) and take 3 ms off the visible time per level (minimum 0.45 s).
- Tapping time is 2 s plus an allowance per lit key. The allowance falls evenly from 1.1 s at level 1 to 0.55 s at level 50.
- Keep these numbers in one table in `src/config/levels.ts` so they are easy to tune.

## Look: black and white, modern, minimal, tactile 3D

Everything is black, white or neutral gray. Red is the only color, and it appears only for mistakes.

The grid is a tray of raised physical keys. That is the one bold element; everything around it stays quiet.

- **Resting key:** dark gray top face, a darker solid 5 px lower edge for thickness, and a soft shadow.
- **Lit key:** fully filled with white, rises 3 px, and has a soft white glow all around it.
- **Pressed key:** sinks 4 px, so the edge almost disappears.
- **Wrong key:** fully filled with solid red and a red glow, with no icon. It sinks, so it also differs from a lit key by height.
- **Missed key:** stays raised, with a white outline.
- **Tray:** recessed, pure black, with rounded corners. It stays flat, as in the finished designs.
- **Main button:** same key style in white, with black text.

The 3D look comes from edges, gradients and shadows in CSS, not from 3D models. Keys stay full size, so they remain easy to tap.

| Role | Color |
|---|---|
| Background | `#141414` |
| Text | `#FFFFFF` |
| Secondary text | `#A6A6A6` |
| Tray | `#000000` |
| Key, top to bottom | `#404040` to `#2B2B2B` |
| Key edge | `#181818` |
| Locked level key | `#161616` |
| Lit key, top to bottom | `#FFFFFF` to `#E0E0E0` |
| Lit key edge | `#8F8F8F` |
| Lit key glow | `0 2px 24px 3px rgba(255,255,255,.45)` |
| Wrong key glow | `0 0 24px 3px rgba(229,72,77,.6)` |
| Main button glow | `0 6px 24px rgba(255,255,255,.25)` |
| Text on lit keys and the main button | `#000000` |
| Wrong | `#E5484D` |

- Dark is the only theme, whatever the phone's setting. The app's launch background and system bars use the same dark color, so there is no white flash on opening.
- Use the system font in two weights, with sentence case.
- Key movement takes about 120 ms. When a level is cleared, run one short ripple across the keys.
- **Mistake effect (about 0.64 s):** the tapped key turns red first, then 80 ms later every key on the board turns red and glows. The whole grid shakes sideways for 0.42 s with a short vibration. Then the board clears and the pattern flashes again. When time runs out, all keys turn red at once. The page background does not change.
- If the phone asks for reduced motion, skip the ripple and the shake. Keep the red.

### Screens

Finished designs (Levels, Playing, Wrong tap, Cleared, Failed): https://app.subframe.com/c700b148aa23. Use them as the visual reference. Images of all five are in `design/screens/`; the exported React code is not used. The designs are still images, so the shake and the timing are described only here.

1. **Levels:** cleared levels are lit keys, the next level is available, later ones are locked. Keys have no numbers; large text above the tray names the selected level, its grid size and its key count. The selected key has a white outline. A "Play" button sits at the bottom, the sound and vibration switches at the top right, and the app icon's key at the top left. Each page shows 20 levels. From level 21 on, swipe the tray or tap the dots below it to change page.
2. **Game:** level number and lives at the top, then a large message, the timer line, the tray, and a button that appears only when an attempt ends. Reserve the button's space so nothing jumps.

Tap targets: Android recommends 48 dp. On a 360 dp wide phone, 7x7 keys fall slightly below that, so taps in a gap count toward the nearest key.

### App icon

The icon is finished: a raised white key with an eye, whose pupil is a smaller key. Do not redraw it.

- `assets/icon/android-res/` holds the Android files: adaptive icon with background, foreground and one-color themed layers. The browser tab uses `masid-icon.svg` and the Levels screen uses `masid-foreground.svg`. In Phase 4, copy its contents over `android/app/src/main/res/`, replacing files with the same name.
- `assets/icon/masid-icon.svg` and `masid-icon-1024.png` are the full icon. `masid-mark.svg` is the plain black version.
- `assets/icon/make_icon.py` rebuilds the SVG and XML files. The PNG files are rendered from the SVGs.

## Technology

Versions are the latest ones on 2026-12-26.

| Tool | Version | Job |
|---|---|---|
| HTML and CSS | | Screens, 3D keys, glow, shake. No game engine or UI framework |
| TypeScript | 7.1 | Language. Catches many mistakes before the game runs |
| Vite | 8.4 | Dev server with instant reload, and the production build |
| Vitest | 5.1 | Automatic tests for the game rules |
| Capacitor (phase 4) | 9.2 | Packages the web build as an Android app |
| Capacitor plugins (phase 4) | 9.x | Haptics (vibration), Preferences (saving), App (Back button and background events) |

- Minimum Android 8 (API 26) and compile SDK 37, which are Capacitor 9's defaults. Portrait only.
- The game works offline, with every file inside the APK. The `INTERNET` permission is removed from the app.

### How to build it well

- **Keep the rules separate from the screen.** Pattern, lives, timer length and win or lose live in plain TypeScript with no DOM and no clock of their own, so Vitest can test them.
- **One key, many states.** Every key is the same element, and its state (off, lit, wrong, missed, locked) only changes CSS.
- **Animate only opacity and movement.** Each glow is its own layer that fades in. Animating shadows on up to 49 keys could be slow on a phone.
- **Shake only the tray**, so the text and buttons stay still.
- **React on touch down**, not on release, so taps register at once.
- **Safe areas:** keep the top bar and main button clear of the status bar, camera cutout and navigation bar.
- **Sound:** short generated tones, no audio files needed.

### This PC

Already installed and compatible:

- Node.js 26 (Capacitor 9 needs 24 or newer)
- Android Studio 2026.2.2 (Capacitor 9 needs 2026.1.4 or newer)
- Android SDK platform 37 and build-tools 36.0.0
- VS Code with the Claude Code extension

Notes:

- Capacitor 9 compiles for Java 21, so the separate JDK 17 is too old. Set `JAVA_HOME` to Android Studio's own JDK 25: `C:\Program Files\Android\Android Studio\jbr`.
- The first install and the first Android build download packages and Gradle, so they need internet.
- The existing virtual devices belong to other projects. Start one with `-read-only`.

### Files

`PLAN.md`, `assets/` and `design/` already exist in the project folder. Set up the project around them and keep them.

```
assets/icon/              finished app icon
design/screens/           images of the five screens
index.html, package.json, vite.config.ts, capacitor.config.ts
src/main.ts               start-up, screen switching, Back
src/config/levels.ts      level table
src/config/timings.ts     timings and number of lives
src/core/                 rules, no DOM (round, pattern, progress)
src/screens/              levels, game
src/ui/                   key, grid, icons
src/services/             sound and vibration, saving
src/styles/               colors, keys, screens
tests/                    Vitest tests for src/core and the level table
android/                  created by Capacitor in phase 4
```

### Commands

- `npm run dev`: play in the browser on this PC.
- `npm run dev:phone`: also open it on a phone on the same Wi-Fi, using the Network address it prints.
- `npm test`: run the tests.
- `npm run apk`: build the signed APK into `android/app/build/outputs/apk/release/`. Set `JAVA_HOME` first, as described above, and raise `versionCode` in `android/app/build.gradle` for every update.

## Phases

1. **Project and core game.** Vite, TypeScript and Vitest set up. One 4x4 grid with watch, tap, mistakes, win and lose, in the browser with plain boxes.
   Done when: tests cover a win, a wrong tap that clears the board, running out of time, and losing all 3 lives, and the same cases work by hand.
2. **Levels and saving.** Level table, Levels scene, unlocking, saved progress.
   Done when: progress survives a reload and tests confirm the grid size and key count for every row of the table.
3. **Final look and feel.** Black and white keys, glow, shake, red mistake effect, sound, clear ripple.
   Done when: all five images in `design/screens/` are matched, and 3x3 and 7x7 both fit a 360x640 and a 412x915 screen without scrolling.
4. **APK, after the browser version is approved.** Capacitor, vibration, Back button, the finished icon, signed release build.
   Done when: the APK passes signature verification, and on the emulator it installs, plays, saves, handles Back, and shows the Masid icon in the launcher.
5. **Phone.** Copy the APK to the phone, allow installs from that source, install and play.
   Done when: it runs smoothly on 7x7 levels, and vibration and safe areas are right.

The signing key and its password are in `masid-signing` in the Windows user folder, outside this project. Back up that whole folder and never commit it. Updates must be signed with the same key, or the phone will require uninstalling the old version first, which erases progress.

## Helpful skills

`ui-ux-pro-max` for layout, `animation-principles` for key movement.

## Later, not in the first version

Stars for speed and accuracy, one-by-one sequence mode, special levels such as rotated grids or decoy colors.
