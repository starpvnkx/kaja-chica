# Roadmap de Kaja Chica

Este documento detalla el **proceso de cada milestone**, sus **criterios de aceptación** (Acceptance Criteria), su **Definition of Done** (DoD) y las **fechas estimadas**.

> Para la idea del producto, ver [overview.md](overview.md). Para las decisiones técnicas y los patrones, ver [architecture.md](architecture.md).

---

## Supuestos para las fechas

- **Inicio:** lunes 7 de diciembre de 2026.
- **Dedicación:** medio tiempo, unas **10 a 15 horas por semana**.
- **Semanas de lunes a domingo.** Cada milestone termina en domingo.
- **Fiestas:** del 21 de diciembre al 3 de enero se calcula la mitad del ritmo normal.
- **Colchón:** cada milestone incluye un margen para imprevistos. Si un milestone termina antes, el siguiente se adelanta.
- Las fechas son **aproximadas**. Se revisan al cerrar cada milestone y se actualizan aquí.

## Calendario

| Milestone | Nombre | Inicio | Fin | Duración |
|---|---|---|---|---|
| M0 | Base del proyecto | 7 dic 2026 | 13 dic 2026 | 1 semana |
| M1 | MVP | 14 dic 2026 | 10 ene 2027 | 4 semanas |
| M2 | Bolsillos inteligentes | 11 ene 2027 | 7 feb 2027 | 4 semanas |
| M3 | Estadísticas | 8 feb 2027 | 28 feb 2027 | 3 semanas |
| M4 | Pulido | 1 mar 2027 | 28 mar 2027 | 4 semanas |
| M5 | Respaldo y sincronización | 29 mar 2027 | 11 abr 2027 | 2 semanas |

**Versión 1.0 completa: domingo 11 de abril de 2027** (unas 18 semanas).

```mermaid
gantt
    title Kaja Chica — Roadmap
    dateFormat YYYY-MM-DD
    axisFormat %d %b

    section Fundaciones
    M0 Base del proyecto          :m0, 2026-12-07, 7d
    section Producto
    M1 MVP                        :m1, after m0, 28d
    M2 Bolsillos inteligentes     :m2, after m1, 28d
    M3 Estadísticas               :m3, after m2, 21d
    section Calidad
    M4 Pulido                     :m4, after m3, 28d
    M5 Respaldo y sincronización  :m5, after m4, 14d
```

### Hitos clave

| Fecha | Hito |
|---|---|
| 13 dic 2026 | La app abre en el teléfono con la identidad de Kaja Chica. |
| 10 ene 2027 | **Uso diario real:** ya se pueden registrar gastos por bolsillo. |
| 7 feb 2027 | El flujo completo de ingreso, reparto y gasto funciona. |
| 28 feb 2027 | Se puede ver en qué se gasta más. |
| 28 mar 2027 | La app se siente terminada. |
| 11 abr 2027 | **Versión 1.0:** con respaldo de datos. |

---

## Definition of Done general

Aplica a **todas** las tareas y milestones, además del DoD propio de cada uno.

- [ ] El código sigue los patrones y convenciones de [architecture.md](architecture.md).
- [ ] TypeScript compila sin errores en modo `strict`, sin usar `any`.
- [ ] ESLint y Prettier pasan sin errores.
- [ ] Las funciones nuevas de `domain/` tienen tests unitarios y todos los tests pasan.
- [ ] Probado a mano en un teléfono físico.
- [ ] Todos los textos visibles están en `i18n/es.ts`.
- [ ] Los colores usan solo los tokens de la paleta, sin hex sueltos.
- [ ] Sin `console.log` olvidados ni código comentado.
- [ ] Cambios integrados en `main` con commits en formato Conventional Commits.
- [ ] La documentación en `docs/` está actualizada si algo cambió.

---

## M0: Base del proyecto

**Fechas:** 7 dic → 13 dic 2026 (1 semana)
**Objetivo:** tener el esqueleto técnico funcionando, sin funcionalidad todavía.

### Proceso

| # | Paso | Estimado |
|---|---|---|
| 1 | Instalar Node LTS y Expo Go en el teléfono. | 0.5 días |
| 2 | Crear el proyecto con `create-expo-app` (TypeScript + Expo Router) dentro del repo. | 0.5 días |
| 3 | Crear la estructura de carpetas de [architecture.md](architecture.md). | 0.5 días |
| 4 | Instalar y configurar NativeWind con los tokens de la paleta. | 1 día |
| 5 | Instalar `expo-sqlite` y Drizzle; crear `db/client.ts`, un `schema.ts` inicial y la primera migración. | 1 día |
| 6 | Aplicar migraciones al iniciar la app con `useMigrations`. | 0.5 días |
| 7 | Configurar ESLint, Prettier y Jest (`jest-expo`), con un test de ejemplo. | 0.5 días |
| 8 | Pantalla de inicio vacía con fondo `ink` y el logo **kaja chica.** | 0.5 días |

### Entregables

- Proyecto Expo funcionando en el repositorio.
- `tailwind.config.js` con la paleta.
- Base de datos que se crea y migra al abrir la app.
- Scripts `lint`, `format` y `test` en `package.json`.

### Acceptance Criteria

- **Dado** que clono el repo e instalo dependencias, **cuando** ejecuto `npx expo start` y escaneo el QR, **entonces** la app abre en mi teléfono sin errores.
- **Dado** que la app abre, **entonces** veo el fondo `ink` y el logo "kaja chica." con el punto en `lime`.
- **Dado** que abro la app por primera vez, **entonces** la base de datos se crea y las migraciones se aplican sin errores.
- **Dado** que ejecuto `npm run lint` y `npm test`, **entonces** ambos terminan sin errores.

### DoD de M0

- [x] Todos los Acceptance Criteria se cumplen.
- [x] El `README.md` explica cómo instalar y ejecutar el proyecto.
- [x] La estructura de carpetas coincide con [architecture.md](architecture.md).

---

## M1: MVP

**Fechas:** 14 dic 2026 → 10 ene 2027 (4 semanas, con fiestas a medio ritmo)
**Objetivo:** poder usar la app en el día a día para registrar gastos por bolsillo.

### Proceso

| # | Paso | Estimado |
|---|---|---|
| 1 | Dominio de dinero: `Cents`, `toCents`, `formatMoney`, `sum`, con tests. | 2 días |
| 2 | Esquema y migración de `pockets` y `transactions`. | 1 día |
| 3 | Repositorios de bolsillos y movimientos. | 2 días |
| 4 | Primitivos de UI: `Button`, `Card`, `Text`, `ProgressBar`, `NumPad`. | 3 días |
| 5 | Crear, editar, archivar y borrar bolsillos (servicios, hooks y formulario). | 3 días |
| 6 | Pantalla de inicio: total y lista de bolsillos con barra de progreso. | 2 días |
| 7 | Registro rápido de gasto: teclado numérico, selector de bolsillo, guardar. | 3 días |
| 8 | Detalle del bolsillo con historial de movimientos. | 2 días |
| 9 | Editar y borrar movimientos. | 1.5 días |
| 10 | Prueba de uso real durante una semana y corrección de errores. | Colchón |

### Entregables

- CRUD completo de bolsillos.
- Registro rápido de gastos.
- Pantalla de inicio con saldos y barras de progreso.
- Historial por bolsillo con edición y borrado.

### Acceptance Criteria

**Bolsillos**
- **Dado** que estoy en Inicio, **cuando** creo un bolsillo con nombre, ícono, color y presupuesto, **entonces** aparece en la lista con su barra vacía.
- **Dado** que intento guardar un bolsillo sin nombre o con presupuesto negativo, **entonces** veo un error junto al campo y no se guarda.
- **Dado** que archivo un bolsillo, **entonces** desaparece de Inicio pero sus movimientos se conservan.
- **Dado** que edito el presupuesto de un bolsillo, **entonces** la barra de progreso se recalcula al instante.

**Gastos**
- **Dado** que toco "Registrar gasto", **cuando** escribo un monto, elijo un bolsillo y guardo, **entonces** el gasto se registra en **menos de 5 segundos** desde que abrí el modal.
- **Dado** que registro un gasto de $12.50 en Comida, **entonces** la barra y el saldo de Comida, y el total de Inicio, se actualizan sin recargar.
- **Dado** que escribo un monto de 0 o lo dejo vacío, **entonces** no puedo guardar y veo un mensaje claro.
- **Dado** que registro un gasto, **entonces** puedo cambiar la fecha para anotar uno de días anteriores.

**Historial**
- **Dado** que abro un bolsillo, **entonces** veo sus movimientos ordenados del más reciente al más antiguo.
- **Dado** que edito o borro un movimiento, **entonces** el saldo del bolsillo y el total se recalculan.
- **Dado** que borro un movimiento, **entonces** la app me pide confirmación antes.

**Dinero**
- **Dado** que registro $0.10 + $0.20, **entonces** el total muestra exactamente $0.30.

### DoD de M1

- [x] Todos los Acceptance Criteria se cumplen.
- [x] Tests unitarios de `domain/money.ts` con casos borde (centavos, 0, montos grandes).
- [x] Tests de los servicios de bolsillos y gastos.
- [x] Usado durante al menos 5 días seguidos para registrar gastos reales.
- [x] Sin errores conocidos que bloqueen el uso diario.

---

## M2: Bolsillos inteligentes

**Fechas:** 11 ene → 7 feb 2027 (4 semanas)
**Objetivo:** que el flujo "llega dinero, se reparte, se gasta" funcione sin hacer cuentas a mano.

### Proceso

| # | Paso | Estimado |
|---|---|---|
| 1 | Dominio de periodos: estrategias semanal y mensual, con tests. | 2 días |
| 2 | Dominio de saldos: gastado en el periodo, disponible, sobrante y excedido, con tests. | 2.5 días |
| 3 | Registro de ingreso con reparto manual entre bolsillos. | 3 días |
| 4 | Dominio de repartos: estrategia por porcentajes con ajuste de centavos, con tests. | 1.5 días |
| 5 | Esquema, CRUD y pantalla de reglas de reparto guardadas. | 3 días |
| 6 | Transferencias entre bolsillos. | 2 días |
| 7 | Opción de pasar el sobrante al siguiente periodo, por bolsillo. | 1.5 días |
| 8 | Alerta visual en `coral` para bolsillos excedidos. | 1 día |
| 9 | Deshacer un reparto completo (por `group_id`). | 1 día |
| 10 | Pruebas de uso real y correcciones. | Colchón |

### Entregables

- Ingresos con reparto manual o por regla.
- Reglas de reparto guardadas.
- Transferencias entre bolsillos.
- Periodos con reinicio automático y sobrante opcional.
- Alertas de presupuesto excedido.

### Acceptance Criteria

**Ingresos y repartos**
- **Dado** que registro un ingreso de $1,000 y lo reparto a mano, **entonces** no puedo guardar hasta que la suma de las partes sea exactamente $1,000, y veo cuánto falta o sobra.
- **Dado** que tengo una regla 50% Comida, 30% Ahorro y 20% Ocio, **cuando** la aplico a $1,000, **entonces** cada bolsillo recibe $500, $300 y $200.
- **Dado** que aplico una regla de 3 partes iguales a $100.00, **entonces** las partes suman exactamente $100.00 (por ejemplo $33.34, $33.33 y $33.33).
- **Dado** que una regla no suma 100%, **entonces** no se puede guardar.
- **Dado** que deshago un reparto, **entonces** se eliminan todas sus partes a la vez.

**Transferencias**
- **Dado** que transfiero $30 de Ocio a Comida, **entonces** Ocio baja $30, Comida sube $30 y el total no cambia.
- **Dado** que elijo el mismo bolsillo como origen y destino, **entonces** no puedo guardar.

**Periodos**
- **Dado** un bolsillo mensual, **cuando** empieza un nuevo mes, **entonces** su barra de "gastado" vuelve a 0 sin que yo haga nada.
- **Dado** un bolsillo con sobrante activado, presupuesto de $500 y $100 sin gastar el mes anterior, **entonces** este mes tiene $600 disponibles.
- **Dado** un bolsillo semanal, **entonces** su periodo va de lunes a domingo.

**Alertas**
- **Dado** que gasto más que el presupuesto de un bolsillo, **entonces** su barra y su monto se ven en `coral`.

### DoD de M2

- [x] Todos los Acceptance Criteria se cumplen.
- [x] Tests de `domain/period.ts`, `domain/balance.ts` y `domain/distribution.ts`, incluyendo cambios de mes, años bisiestos y redondeo de centavos.
- [x] Todas las escrituras de varias filas usan transacciones.
- [x] Probado un cambio de periodo real, o simulado cambiando la fecha del teléfono.

---

## M3: Estadísticas

**Fechas:** 8 feb → 28 feb 2027 (3 semanas)
**Objetivo:** responder "¿en qué gasté más este mes?" de un vistazo.

### Proceso

| # | Paso | Estimado |
|---|---|---|
| 1 | Consultas agregadas en los repositorios: gasto por bolsillo y por mes. | 2 días |
| 2 | Instalar Victory Native y crear componentes de gráfica con la paleta. | 1.5 días |
| 3 | Gráfica de gasto por bolsillo en el periodo actual. | 1.5 días |
| 4 | Gráfica de evolución mes a mes (últimos 6 meses). | 2 días |
| 5 | Búsqueda y filtros por fecha, bolsillo y monto en el historial. | 2.5 días |
| 6 | Migrar el historial a FlashList con paginación. | 1 día |
| 7 | Exportar movimientos a CSV y compartirlos. | 1.5 días |
| 8 | Correcciones. | Colchón |

### Entregables

- Pestaña de Estadísticas con dos gráficas.
- Historial con búsqueda y filtros.
- Exportación a CSV.

### Acceptance Criteria

- **Dado** que abro Estadísticas, **entonces** veo cuánto gasté en cada bolsillo en el periodo actual, ordenado de mayor a menor.
- **Dado** que tengo varios meses de datos, **entonces** veo una gráfica con el gasto total de cada uno de los últimos 6 meses.
- **Dado** que toco una barra de la gráfica, **entonces** veo el monto exacto.
- **Dado** que no tengo datos suficientes, **entonces** veo un mensaje que me invita a registrar gastos, no una gráfica vacía.
- **Dado** que filtro por bolsillo y rango de fechas, **entonces** solo veo los movimientos que cumplen ambos filtros.
- **Dado** que busco "uber", **entonces** veo los movimientos cuya nota contiene "uber", sin importar mayúsculas.
- **Dado** que tengo más de 1,000 movimientos, **entonces** el historial se desplaza sin trabarse.
- **Dado** que exporto a CSV, **entonces** obtengo un archivo con fecha, tipo, bolsillo, monto y nota que abre bien en una hoja de cálculo.

### DoD de M3

- [x] Todos los Acceptance Criteria se cumplen.
- [x] Las sumas de las gráficas coinciden con los saldos de Inicio.
- [x] Probado con un conjunto de datos de prueba de al menos 1,000 movimientos.
- [x] Las gráficas solo usan colores de la paleta.

---

## M4: Pulido

**Fechas:** 1 mar → 28 mar 2027 (4 semanas)
**Objetivo:** que la app se sienta terminada y agradable de usar.

### Proceso

| # | Paso | Estimado |
|---|---|---|
| 1 | Onboarding de 3 pantallas con bolsillos sugeridos y elección de moneda. | 3 días |
| 2 | Modo claro con variantes `dark:` y opción en Ajustes (claro, oscuro o sistema). | 3 días |
| 3 | Vibración al registrar, transferir y repartir. | 0.5 días |
| 4 | Animaciones en barras de progreso y transiciones de pantallas. | 2 días |
| 5 | Bloqueo con huella o Face ID, activable en Ajustes. | 2 días |
| 6 | Recordatorio diario opcional con hora configurable. | 1.5 días |
| 7 | Diseño del logo, ícono de la app y pantalla de carga (*splash*). | 2 días |
| 8 | Revisión de accesibilidad: tamaños de texto, contraste y lectores de pantalla. | 1.5 días |
| 9 | Correcciones. | Colchón |

### Entregables

- Onboarding.
- Modo claro.
- Bloqueo biométrico.
- Recordatorio diario.
- Logo, ícono y splash.

### Acceptance Criteria

- **Dado** que abro la app por primera vez, **entonces** veo el onboarding, puedo elegir moneda y crear bolsillos sugeridos con un toque.
- **Dado** que ya completé el onboarding, **entonces** no vuelve a aparecer.
- **Dado** que elijo modo claro, **entonces** todas las pantallas cambian y el texto se lee bien (contraste AA como mínimo).
- **Dado** que activo el bloqueo, **cuando** abro la app o vuelvo a ella después de 1 minuto en segundo plano, **entonces** me pide huella o Face ID.
- **Dado** que el teléfono no tiene biometría, **entonces** la opción de bloqueo no aparece.
- **Dado** que activo el recordatorio a las 9:00 p. m., **entonces** recibo una notificación diaria a esa hora.
- **Dado** que registro un gasto, **entonces** siento una vibración corta de confirmación.
- **Dado** que agrando el tamaño de texto del sistema, **entonces** la interfaz no se rompe.

### DoD de M4

- [x] Todos los Acceptance Criteria se cumplen.
- [x] Revisadas todas las pantallas en modo claro y oscuro.
- [x] Probado en Android y, si es posible, en iOS.
- [x] Ícono y splash visibles en Expo Go y en una build de desarrollo.

---

## M5: Respaldo y sincronización

**Fechas:** 29 mar → 11 abr 2027 (2 semanas)
**Objetivo:** que los datos nunca se pierdan.

### Proceso

| # | Paso | Estimado |
|---|---|---|
| 1 | Formato de respaldo JSON con versión del esquema. | 1 día |
| 2 | Exportar el respaldo completo y compartirlo. | 1.5 días |
| 3 | Importar un respaldo con validación Zod y confirmación previa. | 2.5 días |
| 4 | Recordatorio para hacer respaldo si pasaron más de 30 días. | 1 día |
| 5 | *(Opcional)* Prueba de concepto de `SupabaseSyncAdapter` detrás de `SyncPort`. | 3 días |
| 6 | Pruebas de respaldo y restauración entre dos teléfonos. | Colchón |

### Entregables

- Exportar e importar respaldo JSON.
- Recordatorio de respaldo.
- *(Opcional)* Prueba de concepto de sincronización.

### Acceptance Criteria

- **Dado** que exporto un respaldo, **entonces** obtengo un archivo JSON con todos los bolsillos, movimientos, reglas y ajustes.
- **Dado** que importo ese respaldo en otro teléfono, **entonces** veo exactamente los mismos bolsillos, saldos e historial.
- **Dado** que importo un archivo dañado o que no es de Kaja Chica, **entonces** veo un error claro y mis datos actuales no cambian.
- **Dado** que voy a importar, **entonces** la app me avisa que reemplazará mis datos actuales y me pide confirmación.
- **Dado** un respaldo de una versión anterior del esquema, **entonces** se importa aplicando las migraciones necesarias.
- **Dado** que pasaron más de 30 días desde mi último respaldo, **entonces** veo un aviso en Ajustes.

### DoD de M5

- [x] Todos los Acceptance Criteria se cumplen.
- [x] Probada la restauración completa en un teléfono distinto.
- [x] Tests de validación del formato de respaldo.
- [x] Si se hizo la prueba de sincronización, documentada en [architecture.md](architecture.md) y el ADR-013 actualizado.

---

## Seguimiento

| Milestone | Estado | Fin estimado | Fin real |
|---|---|---|---|
| M0 | ✅ Completado | 13 dic 2026 | 7 dic 2026 |
| M1 | ✅ Completado | 10 ene 2027 | 7 dic 2026 |
| M2 | ✅ Completado | 7 feb 2027 | 9 dic 2026 |
| M3 | ✅ Completado | 28 feb 2027 | 10 dic 2026 |
| M4 | ✅ Completado | 28 mar 2027 | 12 dic 2026 |
| M5 | ✅ Completado | 11 abr 2027 | 12 dic 2026 |

Al cerrar cada milestone se actualiza esta tabla y, si hubo retraso, se recalculan las fechas siguientes.
