# DSControl

<p align="center">
  <img src="assets/dscontrol-logo.png" width="180" alt="DSControl logo">
</p>

**DSControl** is a wireless bridge and desktop companion project for using a **Sony DualSense** or **DualSense Edge** controller on Windows through a **Raspberry Pi Pico 2 W**.

The controller pairs over **Bluetooth** with the Raspberry Pi Pico 2 W, and the board connects to your PC over **USB**. Windows sees it as a standard USB controller, unlocking full audio, haptics, adaptive triggers, touchpad, gyroscope, and configuration features without the usual limitations of direct PC Bluetooth.

---

## Supported Hardware

- **Raspberry Pi Pico 2 W** (RP2350)
- **Sony DualSense** / **DualSense Edge**

### 3D Printable Case

A custom slim 3D-printable enclosure for the Raspberry Pi Pico 2 W is included in [`3D_Print_case/DSControl_Slim_Case.stl`](3D_Print_case/DSControl_Slim_Case.stl).

---

## Key Features

- **Easy Firmware Installation:** simple drag-and-drop `.uf2` firmware installation on the Raspberry Pi Pico 2 W (no complex flashing tools required).
- **Firmware Maintenance & Updates:** manage pairing, reboot, and USB flashing via the `BOOTSEL` button or from the companion app with physical button confirmation on the controller.
- **Low-latency wireless connection:** Bluetooth HID link between the DualSense and the Raspberry Pi Pico 2 W, bridged to the PC over **USB (1000 Hz / 1 ms polling rate)** for responsive, lag-free input.
- **Full Audio Support:** wireless routing for the controller's built-in speaker, 3.5 mm headset jack, and microphone.
- **HD Haptics & Classic Rumble:** full DualSense haptic feedback and traditional rumble support, including audio-driven haptics.
- **Adaptive Triggers:** dynamic resistance and trigger effects forwarded directly to the controller's L2/R2 motors.
- **Touchpad & Gyroscope:** full pass-through of multi-touch touchpad input (coordinates & click) and 6-axis IMU motion data (gyroscope + accelerometer).
- **Host Compatibility Modes (Personas):** switch between DualSense, DualSense Edge, DualShock 4, and Xbox modes.
- **Wake-on-LAN:** wake your sleeping or shut-down PC simply by turning on a paired controller.

---

## Quick Start (Raspberry Pi Pico 2 W Firmware)

1. Download or build the `.uf2` firmware file for **Raspberry Pi Pico 2 W**.
2. With the Pico 2 W unplugged, hold `BOOTSEL` and connect it to your PC via USB.
3. Copy the `.uf2` file onto the storage drive that appears in Windows.
4. Briefly press `BOOTSEL` once and wait ~1 second to open the controller pairing window.
5. Put the DualSense controller into pairing mode by holding `Create` + `PS` until the lightbar rapidly blinks blue.
6. Wait for the controller to pair with the Pico 2 W.

---

## `BOOTSEL` Button Gestures

| Gesture | Action |
| --- | --- |
| **1 brief press** | If no controller is connected, opens pairing mode. If connected, disconnects the controller while keeping its saved pairing. |
| **2 brief presses** | Reboots the Raspberry Pi Pico 2 W. |
| **3 brief presses** | Reboots into USB bootloader mode to flash a new `.uf2` file. |
| **Hold ~1.5 seconds** | Forgets all saved pairings and opens a fresh pairing window. |

---

## Security, Unsigned Builds & Verification

DSControl is an open-source project distributed **without a paid Windows code-signing certificate**. Because of this, Windows Defender SmartScreen may display an *"Unknown publisher"* warning when running the installer or portable executable for the first time (click **More info → Run anyway** if you trust the build).

To verify that your download has not been tampered with, you can check its **SHA-256** hash in PowerShell (`Get-FileHash <filename> -Algorithm SHA256`) against the official release checksums below, or inspect/build directly from the [source code](https://github.com/laloj77/DSControl) and [GitHub Releases](https://github.com/laloj77/DSControl/releases):

### Latest Release Checksums (`v0.5.8`)

| File | SHA-256 |
| --- | --- |
| `DSControl-Setup-0.5.8.exe` | `872385e34586e567eb2fea37757dc04da86fe7ee5a2c1321a98316cdba458e07` |
| `DSControl-Portable-0.5.8.exe` | `931cc2c3337c54fe6b016fb06faa65ad69ce44be205ccc5f04899826ca543839` |
| `DSControl_Firm.uf2` | `700a4cd2edf54abc378e463c19cb29a34d5b52194a1de1ce7b50c770af186513` |

## Code signing policy

Free code signing provided by [SignPath.io](https://about.signpath.io/), certificate by [SignPath Foundation](https://signpath.org/).

- **Committers and reviewers:** [laloj77](https://github.com/laloj77)
- **Approvers:** [laloj77](https://github.com/laloj77)

---

## License

This project is licensed under **AGPL-3.0-only**. See [LICENSE](LICENSE) and [NOTICE](NOTICE) for details.
