# DSControl Roadmap

Este documento recoge la hoja de ruta de **DSControl** organizada en **3 bloques principales** para ir completando y añadiendo detalles paso a paso.

---

## Bloque 1: Repositorio, Licencia, Hardware y Firmware (Raspberry Pi Pico 2 W)

- [x] Creación del repositorio independiente `laloj77/DSControl` en GitHub.
- [x] Licencia **AGPL-3.0-only** (`LICENSE`) y atribución (`NOTICE`).
- [x] Subida de la base del firmware para **Raspberry Pi Pico 2 W** (BTstack + TinyUSB + audio/háptica + personas).
- [x] Documentación inicial en `README.md` enfocada a Raspberry Pi Pico 2 W.
- [x] Diseño y subida de la carcasa 3D (`3D_Print_case/DSControl_Slim_Case.stl`, material recomendado: **PLA**).
- [ ] Compilación y verificación del firmware `.uf2` para Pico 2 W.
- [ ] Ajustes de branding USB/identidad del dispositivo en firmware (si aplica).

---

## Bloque 2: Identidad Visual, Entorno y Base de la App

- [x] Logo principal de DSControl (`assets/dscontrol-logo.png`).
- [ ] Iconos de la aplicación (`.ico`, `.png`, bandeja del sistema).
- [ ] Preparación del entorno de desarrollo para la app de escritorio (Node.js / TypeScript / Vite / Electron).
- [ ] Clonado y rebranding de la app companion a **DSControl** (nombre, paleta, estilos y textos).
- [ ] Compilación y prueba de conexión con la Raspberry Pi Pico 2 W.

---

## Bloque 3: Características Principales y Nuevas Funcionalidades

- [ ] **Conexión y latencia:** puente Bluetooth HID ↔ USB (1000 Hz / 1 ms).
- [ ] **Audio completo:** altavoz del mando, jack de auriculares 3.5 mm y micrófono.
- [ ] **Háptica HD y vibración:** soporte completo y *Audio Haptics*.
- [ ] **Gatillos adaptativos:** control de fuerza y efectos L2/R2.
- [ ] **Touchpad y giroscopio:** soporte completo de entrada táctil e IMU (6 ejes).
- [ ] **Modos de compatibilidad (Personas):** DualSense, DualSense Edge, DualShock 4 y Xbox.
- [ ] **Wake-on-LAN:** despertar el PC desde el mando.
- [ ] **Nuevas características propias de DSControl:** *(pendiente de especificar)*.
