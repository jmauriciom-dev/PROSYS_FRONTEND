# Medición Final de Bundle — ProSys Frontend (Después de Optimizar)

- **Comando ejecutado:** `npx ng build --configuration production --stats-json --verbose`
- **Tiempo de compilación:** `5.476 s`
- **Total inicial (salida Angular CLI, kB decimales):** `390.95 kB` (transferencia estimada: `101.71 kB`)
- **Advertencias de presupuesto:** `2` (se eliminó la advertencia de `bundle initial`)
  - `src/app/pages/login/login.css` excedió `10.00 kB` por `921 bytes` (`10.92 kB`, reducido desde `11.61 kB`)
  - `src/app/pages/diagnostico/diagnostico.css` excedió `10.00 kB` por `4.39 kB` (`14.39 kB`)

## Chunks iniciales

| Archivo | Nombre | Tamaño raw (CLI) | Transferencia estimada |
| --- | --- | --- | --- |
| `main-FPBDVPK7.js` | `main` | `211.35 kB` | `49.31 kB` |
| `chunk-SWLCJP-A.js` | `-` (`@angular/core`) | `176.64 kB` | `51.27 kB` |
| `chunk-CbaFyf_V.js` | `-` (utilidades compartidas) | `1.82 kB` | `653 bytes` |
| `styles-PA6EDLCT.css` | `styles` | `1.14 kB` | `470 bytes` |
| **Total inicial** | **4 archivos** | **`390.95 kB`** | **`101.71 kB`** |

## Chunks lazy (rutas + `@defer`)

| Archivo | Nombre / Origen | Tamaño raw (CLI) | Transferencia estimada |
| --- | --- | --- | --- |
| `chunk-BlVky7re.js` | `grafo-bayesiano` (`@defer` + Cytoscape.js) | `471.68 kB` | `126.61 kB` |
| `chunk-CTux8B0h.js` | `registro-consulta` (ruta `/consulta` + CIE-10) | `77.75 kB` | `12.86 kB` |
| `chunk-DjHMxbFm.js` | `admin-modelos` (ruta `/admin/modelos-probabilisticos`) | `70.17 kB` | `14.85 kB` |
| `chunk-BZ3KtTZ_.js` | `-` (`MainLayout` + `Header` + `Sidebar` compartido) | `31.74 kB` | `7.34 kB` |
| `chunk-LmTvLfTR.js` | `diagnostico` (ruta `/diagnostico`) | `31.57 kB` | `6.93 kB` |
| `chunk-DoY7Pfyj.js` | `pacientes` (ruta `/pacientes`) | `30.41 kB` | `7.57 kB` |
| `chunk-DiIbuTuj.js` | `historial` (ruta `/historial`) | `28.35 kB` | `7.07 kB` |
| `chunk-Cdk1mcMi.js` | `diagnostico-conclusion` (ruta `/diagnostico/conclusion`) | `25.80 kB` | `6.13 kB` |
| `chunk-DiLQkgBI.js` | `catalogo-cie10` (ruta `/catalogo-cie10`) | `22.85 kB` | `6.34 kB` |
| `chunk-lb2KJqLw.js` | `dashboard` (ruta `/dashboard`) | `19.96 kB` | `5.41 kB` |
| `chunk-DwmTPO_A.js` | `usuarios` (ruta `/usuarios`) | `18.63 kB` | `4.78 kB` |
| `chunk-o3l0P50C.js` | `admin-dashboard` (ruta `/admin`) | `16.39 kB` | `4.25 kB` |
| `chunk-DfSXrMjI.js` | `epidemiologia` (ruta `/epidemiologia`) | `16.22 kB` | `4.54 kB` |
| `chunk-BdjNs1jh.js` | `ficha-modelo` (`@defer` pestaña Información técnica) | `14.76 kB` | `4.22 kB` |
| `chunk-BHIpQnHy.js` | `simulador-modelo` (`@defer` pestaña Simulación clínica) | `13.93 kB` | `3.96 kB` |
| `chunk-D3ibs9pg.js` | `tabla-cpd` (`@defer` pestaña Tablas de probabilidad) | `11.23 kB` | `3.28 kB` |
| `chunk-DH3Mkl56.js` | `simulador-no-clinico` (`@defer` pestaña Simulación epi/exp) | `11.07 kB` | `3.29 kB` |
| `chunk-BaAdfxJl.js` | `auditoria` (ruta `/auditoria`) | `5.74 kB` | `2.06 kB` |
| `chunk-BMRY16UC.js` | `configuracion` (ruta `/configuracion`) | `5.26 kB` | `1.95 kB` |
| `chunk-DM2xRqeo.js` | `protected-routes` (`loadChildren` área autenticada) | `1.76 kB` | `590 bytes` |
| `chunk-0uPmFONk.js` | `-` (servicios/modelos compartidos entre rutas) | `3.12 kB` | `1.27 kB` |
| `chunk-DJlDRIO5.js` | `-` (utilidades compartidas) | `1.65 kB` | `671 bytes` |
| `chunk-joOc-NOW.js` | `-` (servicios compartidos) | `1.09 kB` | `515 bytes` |
| `chunk-8lvkCd9b.js` | `-` (modelos compartidos) | `974 bytes` | `974 bytes` |
| `chunk-C-FPkEuB.js` | `-` (`adminGuard`) | `841 bytes` | `841 bytes` |
| `chunk-BhfAgnYY.js` | `-` (utilidades compartidas) | `688 bytes` | `688 bytes` |

## Verificación de aislamiento en el bundle inicial (`stats.json`)

| Módulo / Página | Bytes en bundle inicial | Estado |
| --- | --- | --- |
| `cytoscape` (`node_modules/cytoscape`) | `0 B` | Aislado en `chunk-BlVky7re.js` (`grafo-bayesiano` vía `@defer`) |
| `admin-modelos` | `0 B` | Lazy route + subcomponentes diferidos con `@defer` |
| `registro-consulta` (incl. `tabs/enfermedades` CIE-10) | `0 B` | Lazy route (`chunk-CTux8B0h.js`) |
| `diagnostico` y `diagnostico-conclusion` | `0 B` | Lazy routes (`chunk-LmTvLfTR.js` y `chunk-Cdk1mcMi.js`) |
| `pacientes` | `0 B` | Lazy route (`chunk-DoY7Pfyj.js`) |
| `historial` | `0 B` | Lazy route (`chunk-DiIbuTuj.js`) |
| `dashboard` | `0 B` | Lazy route (`chunk-lb2KJqLw.js`) |
| `usuarios` | `0 B` | Lazy route (`chunk-DwmTPO_A.js`) |
| `admin-dashboard` | `0 B` | Lazy route (`chunk-o3l0P50C.js`) |
| `auditoria` | `0 B` | Lazy route (`chunk-BaAdfxJl.js`) |
| `catalogo-cie10` | `0 B` | Lazy route (`chunk-DiLQkgBI.js`) |
| `epidemiologia` | `0 B` | Lazy route (`chunk-DfSXrMjI.js`) |
| `configuracion` | `0 B` | Lazy route (`chunk-BMRY16UC.js`) |
