# Línea Base de Bundle — ProSys Frontend (Antes de Optimizar)

- **Comando ejecutado:** `npx ng build --configuration production --stats-json`
- **Tiempo de compilación:** `4.561 s`
- **Total inicial (salida Angular CLI, kB decimales):** `673.57 kB` (transferencia estimada: `147.15 kB`)
- **Advertencias de presupuesto:** `3`
  - `bundle initial` excedió `500.00 kB` por `173.57 kB` (`673.57 kB`)
  - `src/app/pages/login/login.css` excedió `10.00 kB` por `1.61 kB` (`11.61 kB`)
  - `src/app/pages/diagnostico/diagnostico.css` excedió `10.00 kB` por `4.39 kB` (`14.39 kB`)

## Chunks iniciales

| Archivo | Nombre | Tamaño raw (CLI) | Transferencia estimada |
| --- | --- | --- | --- |
| `main-OYBKHCFM.js` | `main` | `415.92 kB` | `77.59 kB` |
| `chunk-7pkryHPs.js` | `-` (`@angular/core`) | `166.26 kB` | `48.26 kB` |
| `chunk-DWyBrDBc.js` | `-` (`@angular/forms` + `common`) | `90.26 kB` | `20.83 kB` |
| `styles-PA6EDLCT.css` | `styles` | `1.14 kB` | `470 bytes` |

## Chunks lazy existentes

| Archivo | Nombre | Tamaño raw (CLI) | Transferencia estimada |
| --- | --- | --- | --- |
| `chunk-DEheBNrc.js` | `admin-modelos` | `593.53 kB` | `148.66 kB` |
| `chunk-MDY9eR8l.js` | `catalogo-cie10` | `22.85 kB` | `6.34 kB` |
| `chunk-Dg8qnnJV.js` | `epidemiologia` | `16.14 kB` | `4.52 kB` |
| `chunk-DNdgjbbY.js` | `configuracion` | `5.23 kB` | `1.94 kB` |

## Auditoría de contenido en el bundle inicial (`stats.json`)

| Elemento auditado | Bytes en bundle inicial | Observación |
| --- | --- | --- |
| `cytoscape` | `0 B` | Ya fuera del bundle inicial (vive en `admin-modelos`) |
| `admin-modelos` | `0 B` | Lazy, pero pesa `593.53 kB` al incluir `GrafoBayesiano` + Cytoscape |
| `epidemiologia` | `0 B` | Ya lazy |
| `catalogo-cie10` (página) | `0 B` | Ya lazy |
| `registro-consulta` (incluye `tabs/enfermedades` CIE-10: `17,028 B`) | `86,798 B` | **Eager en bundle inicial** |
| `diagnostico` + `diagnostico-conclusion` | `64,719 B` | **Eager en bundle inicial** |
| `pacientes` | `37,323 B` | **Eager en bundle inicial** |
| `historial` | `31,766 B` | **Eager en bundle inicial** |
| `dashboard` | `22,358 B` | **Eager en bundle inicial** |
| `usuarios` | `20,940 B` | **Eager en bundle inicial (página admin cargada para todos)** |
| `admin-dashboard` | `18,150 B` | **Eager en bundle inicial (página admin cargada para todos)** |
| `auditoria` | `6,127 B` | **Eager en bundle inicial (página admin cargada para todos)** |
| `login` | `36,012 B` | Ruta pública inicial |
| `@angular/forms` | `70,863 B` | En chunk inicial compartido |
| Font Awesome JS | `0 B` | Cargado vía CDN `<link>` en `index.html` |
