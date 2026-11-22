# Comparación Cuantitativa de Rendimiento — ProSys Frontend (Antes vs. Después)

## 1. Tabla Comparativa General

| Métrica | Antes | Después | Diferencia | Porcentaje |
| --- | --- | --- | --- | --- |
| **Bundle inicial total (raw CLI)** | `673.57 kB` | `390.95 kB` | `-282.62 kB` | **`-41.96%`** |
| **Bundle inicial total (transferencia estimada)** | `147.15 kB` | `101.71 kB` | `-45.44 kB` | **`-30.88%`** |
| **Chunk `main-*.js` (raw CLI)** | `415.92 kB` | `211.35 kB` | `-204.57 kB` | **`-49.18%`** |
| **Chunk `main-*.js` (transferencia estimada)** | `77.59 kB` | `49.31 kB` | `-28.28 kB` | **`-36.45%`** |
| **Chunk lazy `admin-modelos` al abrir la ruta (raw CLI)** | `593.53 kB` | `70.17 kB` | `-523.36 kB` | **`-88.18%`** |
| **Chunk lazy `admin-modelos` al abrir la ruta (transferencia)** | `148.66 kB` | `14.85 kB` | `-133.81 kB` | **`-90.01%`** |
| **Cytoscape.js al abrir `/admin/modelos-probabilisticos` (pestaña Resumen)** | `582.30 kB` (eager en ruta) | `0.00 kB` (diferido a `Estructura`) | `-582.30 kB` | **`-100.00%`** |
| **Páginas protegidas incluidas en `main-*.js` (bytes)** | `288,171 B` (`9` páginas eager) | `0 B` (`0` páginas protegidas eager) | `-288,171 B` | **`-100.00%`** |
| **Rutas protegidas con carga perezosa (`loadComponent`)** | `4` de `13` (`30.77%`) | `13` de `13` (`100.00%`) | `+9 rutas` | **`+225.00%`** |
| **Chunks JS lazy generados** | `4` | `26` | `+22 chunks` | **`+550.00%`** |
| **CSS `login.css` compilado** | `11.61 kB` | `10.92 kB` | `-0.69 kB` (`-685 B`) | **`-5.94%`** |
| **Advertencias de presupuesto Angular** | `3` (`initial`, `login.css`, `diagnostico.css`) | `2` (`login.css`, `diagnostico.css`) | `-1 advertencia` | **`-33.33%`** |
| **Peticiones `GET /auth/mi-cuenta` al iniciar sesión y cargar layout + dashboard** | `3 a 4` peticiones simultáneas | `1` petición compartida en memoria | `-2 a -3 peticiones` | **`-66.67% a -75.00%`** |

## 2. Desglose de Páginas Extraídas del Bundle Inicial (`stats.json`)

| Página / Módulo | Antes (en `main-OYBKHCFM.js`) | Después (en `main-FPBDVPK7.js`) | Nuevo chunk lazy dedicado |
| --- | --- | --- | --- |
| `registro-consulta` (incluye `tabs/enfermedades` CIE-10 `17,028 B`) | `86,798 B` | `0 B` | `chunk-CTux8B0h.js` (`77.75 kB` / `12.86 kB` transf.) |
| `diagnostico` + `diagnostico-conclusion` | `64,719 B` | `0 B` | `chunk-LmTvLfTR.js` (`31.57 kB`) + `chunk-Cdk1mcMi.js` (`25.80 kB`) |
| `pacientes` (incluye `paciente-form`) | `37,323 B` | `0 B` | `chunk-DoY7Pfyj.js` (`30.41 kB` / `7.57 kB` transf.) |
| `historial` | `31,766 B` | `0 B` | `chunk-DiIbuTuj.js` (`28.35 kB` / `7.07 kB` transf.) |
| `dashboard` | `22,358 B` | `0 B` | `chunk-lb2KJqLw.js` (`19.96 kB` / `5.41 kB` transf.) |
| `usuarios` (solo administrador) | `20,940 B` | `0 B` | `chunk-DwmTPO_A.js` (`18.63 kB` / `4.78 kB` transf.) |
| `admin-dashboard` (solo administrador) | `18,150 B` | `0 B` | `chunk-o3l0P50C.js` (`16.39 kB` / `4.25 kB` transf.) |
| `auditoria` (solo administrador) | `6,127 B` | `0 B` | `chunk-BaAdfxJl.js` (`5.74 kB` / `2.06 kB` transf.) |
| `MainLayout` + `Header` + `Sidebar` | `38,034 B` | `1,121 B` (solo constantes compartidas) | `chunk-BZ3KtTZ_.js` (`31.74 kB` / `7.34 kB` transf.) |

## 3. División con `@defer` en `/admin/modelos-probabilisticos`

| Subcomponente diferido | Condición `@defer` | Chunk independiente | Tamaño raw | Transferencia estimada |
| --- | --- | --- | --- | --- |
| `GrafoBayesianoComponent` (+ Cytoscape.js) | `when tabActiva() === 'estructura'` | `chunk-BlVky7re.js` | `471.68 kB` | `126.61 kB` |
| `FichaModeloComponent` | `when tabActiva() === 'ficha'` | `chunk-BdjNs1jh.js` | `14.76 kB` | `4.22 kB` |
| `SimuladorModeloComponent` | `when tabActiva() === 'simulador'` | `chunk-BHIpQnHy.js` | `13.93 kB` | `3.96 kB` |
| `TablaCpdComponent` | `when tabActiva() === 'cpds'` | `chunk-D3ibs9pg.js` | `11.23 kB` | `3.28 kB` |
| `SimuladorNoClinicoComponent` | `when tabActiva() === 'simulador'` | `chunk-DH3Mkl56.js` | `11.07 kB` | `3.29 kB` |
