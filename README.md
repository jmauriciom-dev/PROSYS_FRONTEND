# ProSys Frontend — Sistema Experto Respiratorio

Aplicación web SPA desarrollada con **Angular 22** y **TypeScript** para el sistema experto respiratorio **ProSys**.

> **Aviso académico y clínico:** Este repositorio es una versión limpia para portafolio de un **proyecto académico desarrollado en equipo en la Universidad Nacional José Faustino Sánchez Carrión (UNJFSC)** con fines **educativos y demostrativos**. Los resultados mostrados provienen de modelos experimentales y **no sustituyen la evaluación ni el diagnóstico médico profesional**.

<!-- TODO: Agregar enlace al repositorio público del Backend (PROSYS_BACKEND) -->
- **Backend asociado:** `<!-- TODO: https://github.com/<usuario>/PROSYS_BACKEND -->`

---

## Stack tecnológico

- **Framework:** Angular `22.1` (Standalone Components, Signals, `OnPush`, `@defer`)
- **Lenguaje:** TypeScript `6.0`
- **Visualización de grafos:** Cytoscape.js `3.35` (cargado de forma diferida para el inspector de redes bayesianas)
- **Estado y HTTP:** RxJS `7.8`, interceptores funcionales JWT y guards por rol
- **Pruebas unitarias:** Vitest `4.0` + `jsdom`
- **Estilos y calidad:** CSS modular, Prettier, EditorConfig

---

## Módulos principales

- **Autenticación y control de acceso (RBAC):** inicio de sesión, registro de solicitudes (especialista/estudiante), cambio de contraseña y rutas protegidas según rol (`admin`, `especialista`, `estudiante`).
- **Paneles diferenciados por rol:** dashboard de especialista, panel administrativo y vista aislada para estudiantes.
- **Gestión clínica:** listado y registro de pacientes, formulario multipestaña de consulta (signos vitales, síntomas en tres estados, antecedentes, exámenes/pruebas y enfermedades CIE-10) e historial clínico.
- **Diagnóstico probabilístico y clustering:** visualización del ranking bayesiano multi-etiqueta, conclusiones clínicas, modelos experimentales y perfil de cluster del paciente.
- **Catálogo CIE-10 y anatomía respiratoria:** explorador interactivo de afecciones respiratorias con enlaces oficiales a la clasificación CIE-10 de la OMS y vista educativa de anatomía respiratoria.
- **Administración avanzada:** gestión de usuarios y roles, tabla de auditoría con filtros e **inspector de modelos probabilísticos** (resumen, estructura de grafo bayesiano con Cytoscape.js, tablas CPD, ficha técnica y simuladores).

---

## Optimización de rendimiento

Todas las rutas protegidas utilizan carga perezosa (`loadComponent`) y los subcomponentes pesados del módulo administrativo se cargan bajo demanda con `@defer`. El detalle cuantitativo antes/después está documentado en [reports/performance/bundle-comparison.md](reports/performance/bundle-comparison.md):

- Reducción del **bundle inicial** en `-41.96%` (`673.57 kB` → `390.95 kB` raw CLI).
- Reducción del chunk `admin-modelos` en `-88.18%` (`593.53 kB` → `70.17 kB`).
- Diferimiento completo (`-100%`) de `Cytoscape.js` hasta abrir la pestaña *Estructura*.

---

## Instalación y ejecución local

### 1. Requisitos previos
- Node.js (LTS compatible con Angular 22)
- npm `11.x`

### 2. Instalar dependencias

```bash
npm ci
```

### 3. Configurar URL del Backend

La URL base de la API se define en `src/app/core/config/api.ts`:
- En desarrollo (`isDevMode()`): `http://127.0.0.1:8000`
- En producción: actualiza `baseUrl` con la URL pública de tu instancia del backend.

### 4. Comandos disponibles

```bash
# Servidor de desarrollo (http://localhost:4200/)
npm start

# Compilación de producción (genera dist/)
npm run build

# Pruebas unitarias con Vitest
npm test
```

---

## Estructura principal

```text
PROSYS_FRONTEND/
├── public/                     # Recursos estáticos (imágenes, favicon, _redirects para SPA)
├── reports/performance/        # Métricas comparativas del bundle Angular
├── src/
│   └── app/
│       ├── core/               # Servicios, guards, interceptor JWT, modelos y utilidades
│       ├── layout/             # MainLayout, header, sidebar y rutas protegidas
│       └── pages/              # Módulos de negocio, administración, catálogo CIE-10 y anatomía
├── angular.json
├── package.json
└── tsconfig*.json
```

---

## Despliegue

El proyecto incluye `public/_redirects` para soportar enrutamiento SPA en plataformas como Cloudflare Pages. Solo requiere compilar con `npm run build` y publicar el directorio de salida `dist/`.

---

## Mi participación

<!-- TODO: Completa esta sección con tu rol y contribuciones específicas dentro del equipo -->
- **Rol:** `[Completa tu rol, ej. Desarrollador Frontend / Optimización / Integración API]`
- **Aportes clave:**
  - `[Ej. Integración de autenticación JWT, guards por rol y flujos de consulta/diagnóstico]`
  - `[Ej. Implementación y mejora responsiva del catálogo CIE-10 con enlaces OMS]`
  - `[Ej. Optimización del bundle inicial con lazy loading y @defer]`
