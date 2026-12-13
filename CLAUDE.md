# Agua Test: reglas del proyecto

App de escritorio para Windows (Electron + React + TypeScript) para gestionar facturas del agua.

## Versionado (SemVer)
- La versión vive en `package.json`.
- **Patch**: súbelo tú automáticamente en cada cambio que se publique (0.1.0 → 0.1.1).
- **Minor / Major**: solo cuando David lo pida explícitamente.

## Cómo se publica una versión
1. Subir la versión en `package.json` (y `package-lock.json` con `npm version <x.y.z> --no-git-tag-version`).
2. Commit en la rama de trabajo y fusionarla en `main`.
3. Crear y subir la etiqueta `vX.Y.Z` sobre ese commit.
4. El workflow `.github/workflows/release.yml` compila en Windows y publica el instalador y `latest.yml`
   en GitHub Releases. Las apps instaladas se actualizan solas desde ahí (electron-updater).

## Seguridad (el repo es público)
- Nunca subir facturas reales, PDFs, fotos, JSON de datos ni configuración local (ver `.gitignore`).
- Para pruebas, solo datos inventados.
- La clave de la API de Claude nunca va en el código ni en el repo: se guardará en el
  Administrador de credenciales de Windows.
