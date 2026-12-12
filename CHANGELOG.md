# Changelog

Todos los cambios relevantes de **Kaja Chica** se documentan en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto sigue [Conventional Commits](https://www.conventionalcommits.org/).

## [Unreleased]

### Added

- **M5 — Respaldo y sincronización (completado · Versión 1.0)**
  - **Formato de respaldo JSON versionado y migraciones (`domain/backup.ts`)**: esquema `kaja-chica` v3 validado con Zod (bolsillos, movimientos, reglas de reparto, ítems de reglas y ajustes), validación de integridad referencial y migración automática desde versiones anteriores (v1/v2 → v3) con errores tipados (`INVALID_BACKUP_FORMAT`, `UNSUPPORTED_BACKUP_VERSION`).
  - **Exportar e importar respaldo completo (`services/backupService.ts`, `services/shareBackupFile.ts`, `hooks/useBackup.ts`)**: exportación a archivo JSON compartible vía `expo-file-system` (`File`/`Paths`) + `expo-sharing`, selección e importación con pre-validación segura (archivos dañados nunca alteran la base actual) y confirmación destructiva antes de reemplazar los datos.
  - **Recordatorio de respaldo > 30 días en `Ajustes` (`stores/settingsStore.ts`, `app/(tabs)/settings.tsx`)**: guarda `last_backup_at` en SQLite y muestra un aviso en ámbar cuando pasan más de 30 días desde el último respaldo.
  - **Puerto de sincronización `SyncPort` y PoC `SupabaseSyncAdapter` (`domain/sync.ts`, `lib/sync/supabaseSyncAdapter.ts`)**: interfaz desacoplada con `NoopSyncAdapter` por defecto (100% offline) y prueba de concepto `SupabaseSyncAdapter` basada en `fetch`/PostgREST documentada en `docs/architecture.md` (ADR-013).
  - **Pruebas M5 (28 suites, 171 tests, 100% cobertura en `domain/`)**: pruebas unitarias de respaldo/migraciones/recordatorio de 30 días, round-trip completo entre dos bases SQLite independientes (simulando dos teléfonos), protección ante archivos corruptos y pruebas de `SyncPort`/`SupabaseSyncAdapter`.
- **M4 — Pulido (completado · pasos 1–9)**
  - **Cortes de periodo en medianoche local (`domain/period.ts`, `transactionRepository`)**: semanal (lunes 00:00 local), quincenal (1–15 y 16–fin 00:00 local) y mensual (día 1 00:00 local), más agrupación mensual SQLite en `'localtime'`.
  - **Recordatorio diario opcional (`expo-notifications`, `lib/notifications.ts`, `hooks/useDailyReminder.ts`)**: interruptor y selector de hora configurable en `Ajustes` (9:00 p. m. por defecto, pasos de ±30 min y accesos rápidos `8:00 / 9:00 / 10:00 p. m.`).
  - **Logo "El recibo" (Concepto 05), 3 variantes e ícono/splash (`assets/images/`, `BrandMark`)**: ícono principal `icon.png` / `icon-ink.png` (`ink` + moneda `volt`), variante `icon-rose.png` (`rose` + moneda `white`), variante `icon-light.png` (`white` + recibo `ink` + moneda `rose`), Android Adaptive Icon (`foreground`, `background`, `monochrome`), splash `#0D0303`, favicon y componente vectorial `<BrandMark />` en `Inicio`, onboarding y bloqueo biométrico.
  - **Auditoría de accesibilidad y escalado de fuente**: límites seguros de `maxFontSizeMultiplier` en `Text`, `HeroAmount` (`adjustsFontSizeToFit`) y etiquetas del dock inferior para evitar desbordes al agrandar la fuente del sistema.
  - **Onboarding de 3 pantallas (`OnboardingFlow`, `completeOnboarding`)**: bienvenida editorial Neon Luxe, selección de moneda (`NIO` / `USD` con `1 USD = C$36.62`) y selección de bolsillos sugeridos en un toque persistida en SQLite (`onboarding_completed`), con auto-detección para bases existentes.
  - **Animaciones en barras de progreso y transiciones de pantalla**: `ProgressBar` animado suavemente con `Animated.timing` (360ms `Easing.out(Easing.cubic)`) y transiciones fluidas `ios_from_right` / `fade_from_bottom` en `app/_layout.tsx`.
  - **Bloqueo biométrico (`expo-local-authentication`, `BiometricLockGate`)**: opción activable en `Ajustes` (oculta automáticamente si el teléfono no cuenta con biometría configurada) que solicita huella o Face ID al abrir la app y al regresar tras 1 minuto en segundo plano.
  - **Retroalimentación háptica completa**: confirmación táctil en gastos, ingresos, transferencias, bolsillos, reglas, onboarding, bloqueo biométrico y reinicio de datos.
  - **Restablecer datos locales en `Ajustes` (`services/resetLocalData.ts`)**: opción con confirmación destructiva para borrar bolsillos, movimientos y reglas locales, cancelar recordatorios y volver al onboarding inicial desde el teléfono.
- **M3 — Estadísticas y gráficas (completado · pasos 1–7)**
  - **Gráfica de evolución de los últimos 6 meses (`MonthlyTrendChart`)**: helpers `getRecentMonths` y `getRecentMonthsIsoRange` en `domain/period.ts`, integración reactiva en `useStats` y gráfica interactiva Neon Luxe en `Estadísticas` que muestra el monto exacto del mes al tocar cada barra.
  - **Historial completo con búsqueda, filtros y `FlashList` paginado (`app/history/index.tsx` y `app/pocket/[id].tsx`)**: búsqueda insensible a mayúsculas por nota, filtros combinables por rango de fechas, bolsillo y monto mínimo/máximo (adaptado a `NIO`/`USD`), paginación incremental sobre `@shopify/flash-list` y prueba automatizada con 1,050 movimientos.
  - **Exportación a CSV y compartir (`lib/csv.ts`, `services/exportTransactionsCsv.ts`, `hooks/useExportCsv.ts`)**: archivo RFC 4180 con BOM UTF-8 (`Fecha,Tipo,Bolsillo,Monto,Moneda,Nota`) compatible con Excel y Google Sheets, accesible desde `Historial` (respetando filtros activos) y desde `Ajustes` usando `expo-file-system` y `expo-sharing`.
  - **Selector de moneda `NIO` (`C$`) / `USD` (`$`) con tasa `1 USD = C$36.62`**: persistido en SQLite mediante `settingsStore`, conmutador en `Ajustes`, conversión exacta en centavos enteros (`convertFromBaseNio` / `convertToBaseNio` / `formatBaseMoney`) para visualización y formularios (`useCurrency`, `useFormatMoney`).
  - **Consultas SQL agregadas (`transactionRepository`)**: `findSpendingByPocketInRangeQuery` (ordenadas de mayor a menor gasto), `findMonthlySpendingSeriesQuery` (serie mensual agrupada por `YYYY-MM`), `findFilteredQuery` y `countFilteredQuery`, más hook reactivo `hooks/useStats.ts`.
  - **Componentes de gráficas Neon Luxe (`components/charts/`)**: `DonutChart`, `PocketSpendingBars` y `MonthlyTrendChart` usando exclusivamente colores de la paleta oficial (`rose`, `white`/`ink`, `volt`, `amber`, `flame`) con selección interactiva al tocar para inspeccionar el monto exacto y porcentaje.
  - **Pantalla de Estadísticas (`app/(tabs)/stats.tsx`)**: selector de periodo (`Este mes` / `Esta semana`), tarjeta exclusiva de resumen del periodo anterior (_Gastado_ y _Ahorrado / Sobrante_, removiendo el aviso previo de `Bolsillos`), gráfica circular, barras ordenadas por bolsillo, evolución de 6 meses, acceso rápido a `Historial` y estado vacío guiado cuando no hay gastos.
  - **Pruebas M3 y moneda**: 20 suites (149 tests), 100% cobertura en `domain/`, persistencia de moneda en `settingsStore`, agregaciones/filtros/paginación de 1,050 filas en `transactionRepository`, serialización CSV en `lib/csv.ts` y componentes `StatsCharts` con RNTL.
- **M2 — Bolsillos inteligentes (completado)**
  - **Paleta definitiva Neon Luxe editorial**: base en negro profundo (`ink #0D0303`, `surface #171112`) y blanco glacial (`white #EFF8FF`) con acentos dosificados en **Neon Rose** (`rose #FF0055` para punto del logo, botón `+` flotante y glow del Hero) y **Acid Volt** (`volt #BBEF1F` esporádico para transacciones positivas y progreso), más alertas diferenciadas **Amber** (`#F59E0B` en 50%–90%) y **Flame** (`#FF4D1A` en >90% / excedido) en toda la app, docs y Google Slides.
  - **Transferencias entre bolsillos y deshacer agrupado**: `transferBetweenPockets`, `TransferForm`, modal [app/transfer/new.tsx](app/transfer/new.tsx) accesible desde `Bolsillos`, impacto neto en el presupuesto del periodo del bolsillo, y `undoTransactionGroup` por `group_id`.
  - **Toggle de sobrante (`carryOver`) por bolsillo**: interruptor en `PocketForm` para activar/desactivar que el presupuesto no gastado del periodo anterior se sume al periodo actual.
  - **Central de dinero (`Inicio`) vs. Presupuestos (`Bolsillos`)**: dock inferior simétrico (`Inicio · Bolsillos · (+) · Estadísticas · Ajustes`), pantalla `Inicio` con balance mensual (`Ingresos − Gastos`), libre sin comprometer vs. reservado y actividad reciente del mes, y pestaña `Bolsillos` dedicada a presupuestos.
  - **Ingresos generales y ahorro reservado del periodo anterior**: `pocket_id` nullable en `transactions` (migración `0003`), registro directo de ingresos en `Inicio` (`IncomeDistributor`), y cálculo de `savedFromPreviousCents` (`calculatePeriodSavings`) en `domain/balance.ts` para mostrar el presupuesto no gastado del periodo anterior en `Bolsillos` y estadísticas sin alterar los topes de los bolsillos.
  - **Período quincenal (`biweekly`)** del 1–15 y 16–fin de mes UTC en `domain/period.ts`, `PocketForm`, `PocketCard` y `usePockets`.
  - **Pulido visual y alertas**: fondo oscuro charcoal (`#16181D`), `royal` y `lime` más luminosos, degradados `heroLight` / `glassLightSheen` adaptados al modo claro, alerta ámbar-naranja (`amber` `#F5A623`) entre el 50% y el 90% del presupuesto, alerta crítica `coral` al superar el 90%, porción verde (`emerald`) para `carryOver`, lista `FlatList` minimalista scrolleable en `Inicio` y eliminación de la opción duplicada de reglas en `Ajustes`.
  - Motor de períodos (`domain/period.ts`) con patrón _Strategy_ para presupuestos semanales (lunes a domingo UTC) y mensuales (1º al último día del mes UTC), más `getPreviousPeriod`, `isDateInPeriod` y `periodToIsoRange`.
  - Cálculo de `carryOver` entre períodos, presupuesto efectivo y saldo de bolsillo en `domain/balance.ts`, integrado reactivamente en `usePockets` y `PocketCard`.
  - Motor de distribución de ingresos (`domain/distribution.ts`) con estrategias de porcentaje (ajuste de centavos al primer bolsillo con porcentaje positivo), reparto equitativo y manual, respaldado por esquemas Zod en `domain/schemas.ts`.
  - Esquema SQLite (`distribution_rules` y `distribution_rule_items`), migración Drizzle `0002` y repositorio `distributionRuleRepository`.
  - Registro de ingresos con reparto entre bolsillos (`services/distributeIncome.ts`, `IncomeDistributor`, `app/income/new.tsx`, opción **Nuevo ingreso** en `QuickActionMenu`) y CRUD de reglas de reparto guardadas (`services/*DistributionRule.ts`, `DistributionRuleForm`, `app/rules/index.tsx`, `app/rules/new.tsx`, acceso desde `Ajustes`).
  - Suite de pruebas unitarias (100% de cobertura en `domain/`), integración SQLite en memoria y componentes RNTL para períodos, reparto de ingresos y reglas guardadas.
- **M1 — MVP (completado)**
  - Botón `+` central en el dock inferior flotante que abre un mini menú _Liquid Glass_ (`QuickActionMenu`) para elegir entre **Nuevo gasto** o **Nuevo bolsillo** desde cualquier pestaña.
  - Modo Claro / Oscuro / Sistema (`darkMode: 'class'` en NativeWind, `settingsRepository`, `settingsStore` con Zustand persistido en SQLite y selector _Apariencia_ en `Ajustes`) + `GlassBackdrop` multiplataforma que elimina las advertencias de `BlurView` (`dimezisBlurView`) en Android.
  - Pulido visual estilo iOS (_Liquid Glass_): dock inferior flotante tipo píldora con `expo-blur`, glassmorfismo real con bordes especulares y fondo ambiental (`AmbientBackground`), montos hero con decimales atenuados (`HeroAmount`), encabezados tipo iOS Sheet con _grab handle_ (`SheetHeader`), _Segmented Control_ en `PocketForm`, lista _inset-grouped_ en `TransactionList`, físicas _spring_ (`SpringPressable`) y respuesta háptica (`expo-haptics`).
  - Registro rápido de gastos en menos de 5 segundos (`app/expense/new.tsx`, `ExpenseEditor` con `NumPad`, selector de bolsillo, fecha retrocedible y nota), servicios `createExpense`, `updateTransaction` y `deleteTransaction`, e historial reactivo editable en el detalle de cada bolsillo (`TransactionRow`, `TransactionList`).
  - Pruebas de integración de gastos y movimientos (incluyendo `C$0.10 + C$0.20 = C$0.30`) y pruebas RNTL de `ExpenseEditor`.
  - CRUD completo de bolsillos (crear, editar, archivar y borrar) con esquemas Zod compartidos (`domain/schemas.ts`), lógica de progreso (`domain/balance.ts`), servicios transaccionales (`services/`) y hooks reactivos con `useLiveQuery` (`hooks/`).
  - Navegación por tabs (`Inicio`, `Estadísticas`, `Ajustes`), pantalla principal con tarjeta Hero en gradiente semifuturista y lista de bolsillos _glass_ con barras de progreso, modal de crear/editar bolsillo (`app/pocket/new.tsx`) y vista de detalle (`app/pocket/[id].tsx`).
  - Pruebas unitarias y de integración para `domain/balance.ts`, servicios CRUD de bolsillos y `PocketForm`.
  - Primitivos de UI en `components/ui/` siguiendo `docs/design.md`: `Text` (con `tabular-nums`), `Card` (`default`, `glass` y `hero` con gradiente `expo-linear-gradient`), `Button` (`primary`, `secondary`, `danger`, `ghost`), `ProgressBar` (`lime`/`coral` accesible) y `NumPad` (3×4 táctil con `applyNumPadKey`), más tokens centralizados en `lib/theme.ts` y pruebas con React Native Testing Library.
  - Sistema de diseño y dirección visual en `docs/design.md` (glassmorfismo sutil, gradientes semifuturistas y acentos neón) enlazado al deck de Google Slides con moodboard y wireframes conceptuales.
  - Tipos del dominio para bolsillos y movimientos (`domain/types.ts`) y utilidades de fechas UTC (`lib/date.ts`).
  - Esquema SQLite (`db/schema.ts`) y migración `0001` para `pockets` y `transactions` con claves foráneas e índices, más `PRAGMA foreign_keys = ON` en `db/client.ts`.
  - Repositorios `pocketRepository` y `transactionRepository` con soporte para transacciones, `useLiveQuery`, borrado lógico, archivado y agregaciones SQL (`SUM(CASE ...)`).
  - Pruebas de integración de repositorios sobre SQLite real en memoria (`node:sqlite`) aplicando las migraciones de Drizzle.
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
