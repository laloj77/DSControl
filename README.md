# DSControl

**DSControl** es un puente inalámbrico y aplicación de escritorio para usar un mando **Sony DualSense** o **DualSense Edge** en Windows mediante una **Raspberry Pi Pico 2 W**.

El mando se empareja por **Bluetooth** con la Raspberry Pi Pico 2 W, y esta se conecta por **USB** al PC. Windows reconoce el conjunto como un mando USB estándar, permitiendo aprovechar funciones avanzadas de audio, háptica y configuración sin las limitaciones habituales del Bluetooth directo en PC.

---

## Hardware compatible

- **Raspberry Pi Pico 2 W** (RP2350)
- **Sony DualSense** / **DualSense Edge**

---

## Características principales

- **Conexión inalámbrica estable** mediante Bluetooth entre el mando y la Raspberry Pi Pico 2 W.
- **Audio y háptica completos:** soporte para altavoz del mando, jack de auriculares, micrófono y háptica HD.
- **Modos de compatibilidad (Personas):** emulación como DualSense, DualSense Edge, DualShock 4 o Xbox.
- **Wake-on-LAN:** despierta el PC desde el mando al encenderlo.
- **Mantenimiento y actualización de firmware:** gestión mediante botón `BOOTSEL` o desde la aplicación con confirmación física en el mando.

---

## Inicio rápido (Firmware en Raspberry Pi Pico 2 W)

1. Descarga o compila el archivo `.uf2` del firmware para **Raspberry Pi Pico 2 W**.
2. Con la Pico 2 W desconectada, mantén pulsado el botón `BOOTSEL` y conéctala por USB al PC.
3. Copia el archivo `.uf2` en la unidad de almacenamiento que aparece en Windows.
4. Pulsa brevemente `BOOTSEL` una vez y espera ~1 segundo para abrir la ventana de emparejamiento.
5. Pon el mando DualSense en modo emparejamiento manteniendo pulsados `Create` + `PS` hasta que la barra de luz parpadee en azul rápidamente.
6. Espera a que el mando se empareje con la Pico 2 W.

---

## Controles del botón `BOOTSEL`

| Gesto | Acción |
| --- | --- |
| **1 pulsación breve** | Si no hay mando conectado, abre el modo emparejamiento. Si hay uno conectado, lo desconecta conservando el emparejamiento. |
| **2 pulsaciones breves** | Reinicia la Raspberry Pi Pico 2 W. |
| **3 pulsaciones breves** | Reinicia en modo bootloader USB para cargar un nuevo `.uf2`. |
| **Mantener ~1.5 segundos** | Borra todos los emparejamientos guardados y abre una nueva ventana de emparejamiento. |

---

## Licencia

Este proyecto está basado en **DS5 Bridge** y se distribuye bajo la licencia **AGPL-3.0-only**. Consulta los archivos [LICENSE](LICENSE) y [NOTICE](NOTICE) para más detalles.
