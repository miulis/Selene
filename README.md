<div align="center">

# Selene ꒰ঌ(˶ˆᗜˆ˵)໒꒱

**Español** · [English](README.en.md)
<p align="center">
  <img src="docs/images/desktop.png" width="720" />
</p>


</div>

Selene es una webapp de seguimiento del ciclo menstrual con estética de escritorio Windows 98 y Kawaii Webcore. Corre completamente en el navegador: sin cuenta, sin servidor y sin analítica. Todo lo que cargues queda en el `localStorage` de tu dispositivo.

## Funciones

- **Orbe del ciclo:** un anillo de lunas que muestra día actual, fase y cuenta regresiva aproximada.
- **Calendario y notas:** marcar o cortar días de período, proyecciones, intimidad, energía, sueño y notas diarias con opciones propias.
- **Estadísticas:** promedio de ciclo y período, variación, ranking de síntomas e historial (se desbloquean tras tres ciclos completos).
- **Autocuidado:** consejos diarios (filtrados por fase y/o síntomas) de actividades e infusiones, con advertencias, señales de alarma y fuentes médicas.
- **PWA instalable:** caché offline y notificaciones discretas.
- **Configuración y respaldo:** test inicial o edición de datos, cambio de idioma, exportación e importación de backup `.json`.
- **Responsive:** escritorio con ventanas arrastrables en pantallas grandes; una vista a la vez en celulares.

## Privacidad

Selene no envía datos a ningún lado ([docs/privacy.md](docs/privacy.md)). Si borrás los datos del sitio en el navegador se pierde lo guardado, así que conviene exportar un `.json` antes.

## Instalación

- **Android / Chrome:** botón de instalar en Configuración o desde el menú del navegador.
- **iOS:** Compartir → Agregar a inicio.

## Estructura del proyecto

```
selene/
├── index.html             # Shell principal y carga de scripts
├── manifest.webmanifest   # Manifiesto de la PWA
├── sw.js                  # Service worker (caché offline y avisos)
├── styles/                # Estética
├── src/
│   ├── core/              # Constantes, ciclo, fechas, DOM, i18n, luna, sesión y storage
│   ├── data/              # Categorías, infusiones y consejos diarios
│   ├── features/          # Calendario, orbe, notas, acciones de período, setup, stats, tips
│   ├── ui/                # Diálogos, eventos, renderizado, sprites y gestor de ventanas
│   └── pwa/               # Instalación, caché de metadatos y notificaciones
├── public/                # Íconos e imágenes
└── docs/                  # Documentación y capturas
```

### Aviso de salud

Proyecto informativo, no un dispositivo médico. Estimaciones y consejos no reemplazan una consulta médica. Fuentes en [docs/health-content.md](docs/health-content.md).

### Créditos

- [98.css](https://github.com/jdan/98.css) (MIT)
- [Silkscreen](https://fonts.google.com/specimen/Silkscreen) y [Space Mono](https://fonts.google.com/specimen/Space+Mono) (SIL Open Font License)
