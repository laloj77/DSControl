# DSControl Roadmap

Este documento recoge la hoja de ruta de **DSControl** organizada en **3 bloques principales** para ir completando y añadiendo detalles paso a paso.

---

## Bloque 1: Repositorio, Licencia, Hardware y Firmware (Raspberry Pi Pico 2 W)

- [x] Creación del repositorio independiente `laloj77/DSControl` en GitHub.
- [x] Licencia **AGPL-3.0-only** (`LICENSE`) y atribución (`NOTICE`).
- [x] Subida de la base del firmware para **Raspberry Pi Pico 2 W** (BTstack + TinyUSB + audio/háptica + personas).
- [x] Documentación inicial en `README.md` enfocada a Raspberry Pi Pico 2 W.
- [x] Diseño y subida de la carcasa 3D (`3D_Print_case/DSControl_Slim_Case.stl`, material recomendado: **PLA**).
- [x] Compilación y verificación del firmware `.uf2` para Pico 2 W (`firmware/DSControl_Firm.uf2`).
- [x] Compilación y prueba de conexión con la Raspberry Pi Pico 2 W.
- [x] Documentación de builds sin firmar, checksums SHA-256 y política de firma de código con **SignPath.io** en `README.md`.
- [ ] Ajustes de branding USB/identidad del dispositivo en firmware (si aplica).

---

## Bloque 2: Identidad Visual, Entorno y Base de la App

- [x] Logo principal de DSControl (`assets/dscontrol-logo.png`).
- [x] Iconos de la aplicación (`assets/dscontrol-icon.ico`, `assets/dscontrol-icon-256.png`, bandeja del sistema).
- [x] Imagen del mando Cosmic Red para la tarjeta lateral (`assets/controllers/dualsense-cosmic-red.png`).
- [x] Preparación del entorno de desarrollo para la app de escritorio (Node.js / TypeScript / Vite / Electron / .NET 10).
- [x] Clonado y rebranding base de la app companion a **DSControl** (nombre, tipografía, logo, textos y limpieza de banners).
- [ ] Ajustes finales de paleta/estilos propios.
- [x] Cambiar iconos y color de los botones encendido/apagado.
- [x] Reordenar Ajustes, vista general, mando, entrada y herramientas.
- [x] Ajustes: en *Ayuda e información*, quitar Discord, dejar versión de la app y botón de GitHub hacia la web del proyecto.
- [x] Ajustes: unificar *General*, *Apariencia* y *Notificaciones* en 2 columnas compactas sin scroll, mover *Firmware* a *Conexión y alimentación*, quitar cabeceras/descripciones redundantes y dejar icono de Ajustes + botón *Atrás*.
- [x] Dispositivos: reemplazar menú de 3 puntos por iconos directos de *Renombrar* y *Eliminar*, y simplificar navegación a *Mando*.
- [ ] Cambiar los temas de entorno de la app.
- [x] Reasignación de botones: usar la imagen actual pintando la zona blanca del mando en el rosa del icono de la app.
- [x] Barra inferior derecha: mostrar versión de la app e icono de actualización (verde si está al día, rojo si hay nueva versión en GitHub) con modal de descarga/instalación y barra de progreso verde minimalista.
- [x] Eliminar *Mando → Dispositivos* de la navegación (basta con el botón de *Mando Desconectado*).
- [x] Puente 1: quitar el desplegable y colocar a la derecha el icono del lápiz (renombrar) y el círculo de refrescar.
- [ ] Puente 1: mostrar icono de **Raspberry Pi Pico 2 W** cuando se usa el puente, y el icono de **USB** si el mando se conecta directo por cable.
- [x] Arreglar el botón de GitHub en la barra inferior derecha.
- [x] Arreglar el icono de batería en la bandeja del sistema (no aparece).
- [x] Tarjeta DualSense (barra lateral): mover botones de renombrar y refrescar debajo de *Desconectado*, eliminar el desplegable *"No se ha detectado..."* y mostrar un icono de estado en la tarjeta superior.
- [x] Popover de actualización (abajo a la derecha): diseño compacto con transición suave, cierre automático a los 2 s si está al día y apertura automática con botón *Descargar e instalar* + barra de progreso verde si hay nueva versión.
- [x] Vista principal (abajo): eliminar *Ahorro de energía* y *Notificaciones*, dejando solo *Atajos* por el momento.
- [x] Vista general / Dashboard: eliminar el texto de cabecera y dejar solo los módulos.
- [x] Reducir el tamaño general de la fuente en toda la app y compactar el tamaño de los módulos.
- [ ] Añadir botón y enlace de *"Regálame un café"* (apoyo al proyecto).
- [x] Ajustar el tamaño de los módulos de opciones para que no sean excesivamente grandes respecto a la información que contienen.
- [ ] Crear una línea de vida del *Changelog* dentro de la app.

---

## Bloque 3: Características Principales y Nuevas Funcionalidades

- [x] **Conexión y latencia:** puente Bluetooth HID ↔ USB (1000 Hz / 1 ms).
- [x] **Audio completo:** altavoz del mando, jack de auriculares 3.5 mm y micrófono.
- [x] **Háptica HD y vibración:** soporte completo y *Audio Haptics*.
- [x] **Gatillos adaptativos:** control de fuerza y efectos L2/R2.
- [x] **Touchpad y giroscopio:** soporte completo de entrada táctil e IMU (6 ejes).
- [x] **Modo ratón con Touchpad y Giroscopio:** control del cursor en Windows desde la sección *Touchpad & Gyro* (combinaciones `PS + Touchpad` y `PS + 2 dedos + Touchpad`, scroll con 2 dedos, calibración y sensibilidad).
- [x] **Modos de compatibilidad (Personas):** DualSense, DualSense Edge, DualShock 4 y Xbox.
- [ ] **Wake-on-LAN:** despertar el PC desde el mando.
- [ ] **Acceso rápido (barra superior):** cambiar icono de campana por icono de acceso rápido; quitar cabecera *Notificaciones* e incluir *Estado del Mando*, *Batería baja*, *Silenciar micrófono* (verde/rojo), *Silenciar altavoz* (verde/rojo), *Poner el mando en reposo* y *Color de luz del dispositivo* (selector cuadrado).
- [x] **Dashboard editable:** renombrar *Vista general* a **Dashboard** y hacerlo editable (añadir, eliminar y reordenar módulos de opciones/ajustes).
- [x] **Indicador de batería en la barra LED:** cambio automático de color según el porcentaje de batería (verde 100–50 %, amarillo 49–20 %, rojo < 20 %).
- [x] **Alerta sonora de batería baja:** sonido corto y grave por el altavoz al bajar del 15 %, con reproducción inmediata al activar y botón **Test**.
- [x] **Calibración y centrado manual de joysticks:** calibración de centro `(0,0)` y rango máximo (hasta 150 %) por stick.
- [x] **Cambio rápido de perfil desde la bandeja del sistema (Tray):** menú contextual para cambiar entre *DualSense* y *Xbox 360*.
- [x] **Presets de armas en Laboratorio de Gatillos:** desplegable con guardado automático por arma y restablecimiento individual.
- [ ] **Depurar el código de la app:** limpieza de código muerto, refactorización y optimización general.
