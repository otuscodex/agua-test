# Agua Test: reglas del proyecto

App de escritorio para Windows (Electron + React + TypeScript) para gestionar facturas del agua.

## Versionado (SemVer)
- La versión vive en `package.json`.
- **Patch**: súbelo tú automáticamente en cada cambio (0.1.0 → 0.1.1), con
  `npm version <x.y.z> --no-git-tag-version`.
- **Minor / Major**: solo cuando David lo pida explícitamente.

## Cambios y publicación
- Cada cambio va en un pull request hacia `main`; fusionarlo **no publica** nada.
- **Solo se publica cuando David lo pide.** Entonces se lanza a mano el workflow
  `.github/workflows/release.yml` (workflow_dispatch), que publica la versión que haya en
  `package.json` en ese momento: compila en Windows y sube la etiqueta `vX.Y.Z`,
  el instalador, el `.blockmap` y `latest.yml` a GitHub Releases.
- Las apps instaladas se actualizan solas desde ahí (electron-updater, instalación silenciosa).

## Seguridad (el repo es público)
- Nunca subir facturas reales, PDFs, fotos, JSON de datos ni configuración local (ver `.gitignore`).
- Para pruebas, solo datos inventados.
- La clave de la API de Claude nunca va en el código ni en el repo: se guardará en el
  Administrador de credenciales de Windows.
