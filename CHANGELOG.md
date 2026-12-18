# Changelog

All notable changes to **DSControl** will be documented in this file.

## [v0.7.0] - 2026-12-18

### Added
- **Themes**: added *Cosmic Dark*, *Midnight Blue*, *Graphite*, and *Obsidian Gold* (metallic gold gradient for switches, sliders, primary buttons, and dropdown swatch), alongside the default *Dark* and updated *Light* themes.
- **Theme Selector**: replaced the *Light*/*Dark* icon buttons in *Settings → Appearance* with the full `CustomSelect` dropdown showing color swatches for every theme.
- **Footer**: added a *Buy me a coffee* button (`IconCoffee`) to the left of the GitHub button (placeholder URL ready to be set).

### Changed
- **Theme Consistency**: active switches (`.switch.on`) now use each theme's `var(--accent)` and `var(--accent-text)` instead of hardcoded green; updated *Light* theme to `#d61f69` accent.
- **Low Battery Alert**: moved the *Test* play icon button right next to the *Low Battery Alert* label so the toggle switch stays aligned with the rest of the rows.
- **Top Bar**: removed the notification bell (`ShellNotifications`) from the top window bar.

### Removed
- Removed unused *Bubble Gum*, *Pomegranate*, and *Kiwi* theme presets and their localization keys.
- Removed unused *Dark theme* and *Light theme* localization keys.

## [v0.6.0] - 2026-12-17

### Added
- **Touchpad & Gyro (IMU 6-axis)**: new *Touchpad & Gyro* section under *Input* with live WebHID test for 2-finger touch input (DualSense-shaped pad with side light strips) and 6-axis gyroscope/accelerometer tilt preview.
- **Touchpad Mouse Mode**: control the Windows cursor with 1 finger, left/right click (1/2 fingers), and 2-finger vertical scroll; toggleable from the UI or with `PS + Touchpad click`.
- **Gyroscope Mouse Mode**: control the Windows cursor by tilting the controller (`Cross` = left click, `Circle` = right click), with subpixel accumulation, EMA smoothing, rest calibration, deadzone, and `0–100%` sensitivity (mapped to 70% max real sensitivity); toggleable from the UI or with `PS + 2 fingers + Touchpad click`.
- **Persistent Settings**: touchpad/gyro mouse modes, sensitivity, deadzone, and rest calibration are saved in `localStorage`.

### Changed
- **Low Battery Alert**: replaced the long speaker test tone with a shorter, deeper 3-note descending chime (`G4 → E4 → C4`) at higher volume, with immediate playback on toggle and a *Test* button.
- **Notifications**: removed *companion* from the Windows notification `DisplayName` and shortcut description so notifications show **DSControl**.

## [v0.5.8] - 2026-12-16

### Added
- **Trigger Lab**: replaced the generic *Weapon* button with a weapon preset dropdown (*Pistol*, *Shotgun*, *Assault Rifle*, *Sniper*, *SMG*, *Bow*) using distinct trigger modes, automatic per-weapon parameter saving, and per-weapon *Reset*.
- **Joystick Settings**: added manual center `(0,0)` calibration and max range calibration (up to 150%) with live percentage feedback and a saved range indicator outside the stick circle.
- **Lighting**: added *Battery level lightbar color* mode (100–50% green, 49–20% yellow, <20% red) that overrides the active/custom color.
- **Notifications**: added *Low Battery Alert* toggle (≤15%) playing through the controller speaker.
- **System Tray**: added *Profile* submenu to switch quickly between *DualSense* and *Xbox 360* without opening the window.

### Changed
- **Audio Haptics**: widened source and config dropdowns, compact *Mix/Replace* selector, capped gain slider at 160%, and added test duration selector.
- **Trigger Lab & Adaptive Triggers**: removed redundant test/preview buttons and test duration selectors; kept triggers active when force is set to 0%.
- **Branding**: updated `AudioHelper` assembly metadata to *DSControl Audio Helper*.

### Fixed
- Read controller battery percentage from `snapshot.status.batteryPercent` for both battery lightbar color and low-battery sound alert.
- Fixed stick center calibration offset for unsigned `0..255` raw axes.

## [v0.5.0] - 2026-12-15

### Changed
- **Sidebar & Navigation**: removed *System* tab and *Tools* group; moved *Audio Haptics* and *Trigger Lab* under *Input*; renamed *Stick Deadzones* to *Joystick Settings*.
- **Joystick Settings**: unified *Left* and *Right* sticks inside a single card with compact circular previews, clean *Left*/*Right* labels, and centered tickless sliders inside each stick preview.
- **Audio Haptics**: redesigned with a compact tickless slider, centered percentage readout, right-aligned *Test* and power controls, compact source selector, and merged *Response* settings into the same card.
- **Controller & Triggers**: anchored *Audio* controls at the top regardless of *Mute* mode, aligned *Lighting* switches vertically, and aligned *Adaptive Triggers* test buttons vertically next to their labels.
- **Chords & Remapping**: wrapped *Chords* in a single outer card with plain title/subtitle; removed *ProfileSaveStatus* banner and adjusted bottom padding in *Button Remapping*.

### Fixed
- Wired *Audio Haptics* test button to `runFeedbackTest(false)` / `stopFeedbackTest` so it triggers haptic tests properly.
- Fixed `toggleAudioReactiveHapticsEnabled` reference in *Audio Haptics*.

## [v0.4.8] - 2026-12-15

### Changed
- **Controller** 2×2 grid layout: moved *Shortcuts* under *Adaptive Triggers*, aligned *Audio* bottom with *Adaptive Triggers*, matched *Lighting* height to *Shortcuts*, and added compact *Mute* button behavior sub-controls (*Keyboard Key*, *Press Mode*, modifiers, *Chord Starter*, and *Quiet Toggle*).
- **Devices**: moved *Device* info full-width inside the *DualSense* card, removed redundant *Device/Diagnostics* tabs and *Controller* row, renamed *Firmware* section to *Puente Raspberry Pi Pico*, and tightened vertical spacing.
- **Settings**: moved *Wake PC* into *General* with *Wake PC on Controller* as section heading, removed the *General* toolbar, and kept the main sidebar visible when opening Settings.
- **Sidebar & Navigation**: kept *Input* and *Tools* subgroups always visible without collapse toggles, reserved matching right-hand space on *Dashboard*, *Input*, and *Tools* pages, and made *Button Remapping* profile actions icon-only.

### Fixed
- Preserved UI language (`uiLocale`) when restoring defaults.
- Destroyed tray icon and called `app.exit(0)` on quit so the process terminates cleanly in PowerShell.

## [v0.4.7] - 2026-12-14

### Added
- Unified **Controller** view combining *Haptics* and *Adaptive Triggers* (left column) with *Audio*, *Lighting*, and *Shortcuts* (right column), removing the redundant top tab strip.
- Test duration selector (`3 s`, `5 s`, `7 s`, `10 s`, `15 s`) for *Haptics*, *Classic Rumble*, and *Adaptive Triggers* with real hardware repeat timing.
- Three neon logo-inspired lightbar color presets (*Neon Cyan* `#00F5FF`, *Neon Pink* `#FF2BD6`, and *Neon Orange* `#FF5C00`).
- Slow gold pulse border and gold charging icon on the connected controller sidebar card while charging.

### Changed
- Continuous `1%` slider stepping across *Audio*, *Haptics*, *Classic Rumble*, *Adaptive Triggers*, and *Lighting* with compact `7px` glow-ring thumbs and centered live percentage readouts above each bar.
- Replaced *Speaker Gain* slider with a compact `1–5` dropdown and moved *Audio Buffer* higher.
- Redesigned *Lighting* with compact `16px` circular color swatches, a downward-opening custom color picker popover, and an interactive brightness mute/restore icon button.
- Unified all test actions (*Speaker*, *Mic*, *Haptics*, *Classic Rumble*, and *Adaptive Triggers* modes) with compact `17×17px` blue-accent Play/Stop buttons.
- Refined *Shortcuts* card header casing and removed its top banner, plus made *Firmware / Mount / Erase / Flash* and *Theme* controls more compact.

## [v0.4.6] - 2026-12-13

### Changed
- Restored the numeric system tray battery icon with 5-state color coding (gray disconnected, blue charging, green ≥ 50%, yellow 21%–49%, red ≤ 20%).
- Added *General* and *Notifications* section headings in *Settings → General*.
- Renamed *Connection & Power* to *Power & Firmware*, hid its redundant top heading, moved *Bridge LED* into *Firmware*, and removed *Last Restart*.

## [v0.4.5] - 2026-12-13

### Added
- Pin buttons (`DashboardPinButton`) on *Audio* and *Adaptive Triggers* pages to pin/unpin them directly to the Dashboard.
- Inline editable controls directly on Dashboard cards (*Language*, *Theme*, *Haptics*, *Player LEDs*, *Button Remapping*, and *Chords*).

### Changed
- Replaced the lightbulb icon for *Lighting* with a modern radiating light icon (`IconSunHigh`).
- Replaced the *Haptics* sparkles icon with a custom DualSense vibration icon (`IconHapticsController`).
- Removed redundant *Low / Medium / High* and deadzone preset button rows from *Audio*, *Haptics*, *Audio Haptics*, *Adaptive Triggers*, *Lighting*, and *Stick Deadzones*, leaving only the sliders.

### Fixed
- Enabled clean vertical scrolling on the Dashboard when multiple rows of modules are added.
- Fixed a renderer crash when pinning *Adaptive Triggers* or *Stick Deadzones* to the Dashboard.
- Localized the *Theme* label on the Dashboard *Settings* card.

## [v0.4.0] - 2026-12-13

### Added
- **Editable Dashboard:** toggleable *Edit / Done / Reset* mode with smooth live drag-and-drop reordering, trash-can removal, an *Add module* tray with 10 modules (*Connection*, *Audio*, *Wireless*, *Haptics*, *Adaptive Triggers*, *Lighting*, *Stick Deadzones*, *Button Remapping*, *Chords*, *Settings*), and `localStorage` persistence.
- `DashboardPinButton` component (integrated in *Stick Deadzones*) to pin/unpin modules directly to the Dashboard.

### Changed
- Removed forced minimum heights on option module cards so each card sizes cleanly to its content.

### Fixed
- Fixed bottom panel overlap on the Dashboard when customizing modules.
- Fixed a renderer crash when adding the *Settings* card to the Dashboard.

## [v0.3.9] - 2026-12-13

### Changed
- Painted the white DualSense zones in the *Button Remapping* SVGs with the controller card's Cosmic Red (`#9e1747` / `#750f33`), and turned the reassignment arrow green (`#39d77d`) when a button is remapped.
- Redesigned all toggle switches as compact iPhone/iOS-style pill switches (`20×12 px`, green `#34c759` when active), including in *Trigger Lab*.
- Compacted range sliders (`3px` track, `11×11 px` thumb, `max-width: 220px`) across the app, including *Audio Buffer Length*.
- Removed the duplicate *Audio Path* card from the *Dashboard*.

## [v0.3.8] - 2026-12-12

### Changed
- Reduced the global typography scale and compacted module card padding, spacing, and heights across the app.
- Removed the search bar from the *Settings* sidebar.
- Aligned the *Controller* navigation label with the rest of the sidebar items.

## [v0.3.7] - 2026-12-12

### Changed
- Replaced the system tray battery icon with color-coded **DSControl** logo variants (gray when disconnected, blue when charging, green ≥ 50%, yellow 21%–49%, red ≤ 20%).
- Removed the *Devices* header and *Connected / Not connected* status line from controller cards, and renamed *Power* to *Battery*.
- Removed the *Controls* section label from the left sidebar.
- Moved the GitHub, version, and update footer into the bottom row of the left sidebar alongside *Settings* (right-aligned) and anchored the row at the bottom.

## [v0.3.5] - 2026-12-12

### Changed
- Smoothed the update status popover fade/slide entrance and exit animation (320ms) and auto-opened it when a new GitHub release is available with one-click download/install and a minimalist green progress bar.
- Replaced the *Controller* navigation icon with a custom DualSense silhouette mask that adapts to light/dark themes and active states.
- Kept the *Dashboard* navigation icon in neutral text color instead of turning blue when selected.
- Removed the top header text from *Input → Stick Deadzones*, leaving only the joystick deadzone modules.

## [v0.3.0] - 2026-12-12

### Changed
- Renamed *Overview* to **Dashboard** and removed its header title, subtitle, and duplicate bridge status badge, leaving only the modules.
- Moved bridge status icon (green/red), *Rename*, and *Refresh* buttons inside the DualSense sidebar card right below *Disconnected*, and removed the *"No bridge detected"* dropdown.
- Replaced the update modal with a sleek, compact floating popover above the bottom-right footer that auto-dismisses after 2 seconds when up to date (without close `X` or *Check again* buttons).

### Fixed
- Whitelisted `https://github.com/laloj77/DSControl` in `isAllowedExternalUrl` so the bottom-right GitHub button opens the repository.
- Fixed Windows executable icon and metadata in `electron-builder-after-pack.cjs` to embed `assets/dscontrol-icon.ico` and `DSControl` product info for desktop shortcut and taskbar.

## [v0.2.0] - 2026-12-12

### Added
- Bottom-right app footer showing current version, GitHub repository button (`laloj77/DSControl`), and GitHub update indicator (green when up to date, red when an update is available) with a minimalist green progress bar download/install modal.

### Changed
- Merged *General*, *Appearance*, and *Notifications* into a single compact 2-column *General* settings tab (no vertical scroll), moved *Language* above *Launch at Startup*, replaced theme dropdown with Light/Dark icon buttons, and removed inner section headings and redundant option descriptions.
- Moved *Bridge Firmware* into *Controller & Bridge → Connection & Power* and stacked firmware actions vertically with aligned buttons (`Erase Pico Flash`, `Reboot Pico into UF2 mode`, `Select UF2 firmware`).
- Icon-only *Settings* button in the sidebar and shortened *Back to app* to *Back*.
- Removed *Devices* button from *Controller* sidebar group and flattened single-tab *Controller* navigation.
- Replaced 3-dots menu on device cards with direct inline *Rename* (left) and *Delete* (right) icon buttons.
- Removed *Power Saving* and *Notifications* from the bottom bar of *Overview*, keeping *Shortcuts*.
- Cleaned up *Connection & Power* and *Wake PC* headers and bridge notices, and refined Spanish translations (`Cerrar App al salir`, `Borrar`).

## [v0.1.0] - 2026-12-11

### Added
- Initial **DSControl** repository, AGPL-3.0-only license, and `NOTICE`.
- Raspberry Pi Pico 2 W firmware base (`src/`) and precompiled `firmware/DSControl_Firm.uf2`.
- 3D-printable slim case (`3D_Print_case/DSControl_Slim_Case.stl`, recommended material: PLA).
- Windows companion app (`companion/`) with GitHub Actions workflow for NSIS installer (`DSControl-Setup-0.1.0.exe`) and portable executable (`DSControl-Portable-0.1.0.exe`).
- Custom **DSControl** branding, neon controller logo (`assets/dscontrol-logo.png`), app icons (`.ico` / `.png`), PS5-style typography, and Cosmic Red controller art.

### Changed
- Removed Ko-fi and Kitsune Input promotional banners.
- Compacted startup tutorial modal with Montserrat font, red/green `OFF`/`ON` status, and DSControl logo button.
- Simplified *Settings → General* (dynamic `DSControl v0.1.0` version, GitHub link to `laloj77/DSControl`, removed Discord and inner section headings, removed *Help & About* from *System*).
