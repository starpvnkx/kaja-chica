# Changelog

Todos los cambios relevantes de **Kaja Chica** se documentan en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto sigue [Conventional Commits](https://www.conventionalcommits.org/).

## [Unreleased]

### Added

- **M1 — MVP (en curso)**
  - Errores tipados del dominio (`domain/errors.ts`) con mensajes en español en `i18n/es.ts`.
  - Módulo puro de dinero (`domain/money.ts`) con tipo branded `Cents`, `cents`, `toCents`, `add`, `subtract`, `sum`, `percentOf` y `formatMoney` usando Córdobas nicaragüenses (`NIO` / `es-NI`) por defecto.
  - Tests unitarios con 100% de cobertura sobre `domain/money.ts` y `domain/errors.ts` (incluyendo casos borde de redondeo decimal y desbordamiento).
- **M0 — Base del proyecto**
  - Proyecto base con Expo (SDK 58), React Native, TypeScript en modo `strict` y Expo Router (`app.json`, `tsconfig.json`, `package.json`).
  - Estructura oficial de carpetas por capas (`app/`, `components/`, `hooks/`, `services/`, `domain/`, `db/`, `stores/`, `lib/`, `i18n/`, `__tests__/`).
  - Configuración de NativeWind v4 + Tailwind CSS v3 con los tokens de la paleta Kaja Chica (`ink`, `navy`, `royal`, `lime`, `white`, `coral`).
  - Configuración de almacenamiento local-first con `expo-sqlite` (`enableChangeListener: true`) y Drizzle ORM (`db/client.ts`, `db/schema.ts`, `drizzle.config.ts`), incluyendo tabla inicial `settings` y primera migración SQL.
  - Layout raíz (`app/_layout.tsx`) con ejecución automática de migraciones vía `useMigrations` y `ErrorBoundary` base.
  - Pantalla inicial (`app/index.tsx`) en modo oscuro (`ink`) con el logo **kaja chica.** (punto en `lime`) y textos centralizados en `i18n/es.ts`.
  - Herramientas de calidad y pruebas: ESLint 9 (`no-explicit-any`, `no-console`), Prettier, Jest (`jest-expo`) con prueba inicial de `i18n/es.ts`.
  - Guía de instalación y ejecución en `README.md`.
- **Documentación inicial**
  - Visión general del producto, identidad visual y stack técnico (`docs/overview.md`).
  - Arquitectura por capas, patrones de diseño, modelo de datos y ADR (`docs/architecture.md`).
  - Roadmap detallado por milestones con Acceptance Criteria y Definition of Done (`docs/roadmap.md`).
