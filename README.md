# DSControl

**DSControl** is a wireless bridge and desktop companion project for using a **Sony DualSense** or **DualSense Edge** controller on Windows through a **Raspberry Pi Pico 2 W**.

The controller pairs over **Bluetooth** with the Raspberry Pi Pico 2 W, and the board connects to your PC over **USB**. Windows sees it as a standard USB controller, unlocking full audio, haptics, adaptive triggers, touchpad, gyroscope, and configuration features without the usual limitations of direct PC Bluetooth.

---

## Supported Hardware

- **Raspberry Pi Pico 2 W** (RP2350)
- **Sony DualSense** / **DualSense Edge**

---

## Key Features

- **Stable wireless connection** over Bluetooth between the controller and the Raspberry Pi Pico 2 W.
- **Full audio & haptics:** support for the controller speaker, headset jack, microphone, and HD haptics.
- **Host compatibility modes (Personas):** emulate DualSense, DualSense Edge, DualShock 4, or Xbox modes.
- **Wake-on-LAN:** wake your PC when turning on a paired controller.
- **Firmware maintenance & updates:** manage via the `BOOTSEL` button or from the companion app with physical confirmation on the controller.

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

## License

This project is based on **DS5 Bridge** and is licensed under **AGPL-3.0-only**. See [LICENSE](LICENSE) and [NOTICE](NOTICE) for details.
