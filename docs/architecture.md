# Arquitectura de Kaja Chica

Este documento reúne **todas las decisiones de diseño técnico** del proyecto: cómo está organizada la app, qué patrones se usan una y otra vez, y por qué. Si una decisión técnica no está aquí, todavía no está tomada.

> Para la idea del producto, el tech stack y la identidad visual, ver [overview.md](overview.md). Para las fechas y los milestones, ver [roadmap.md](roadmap.md).

---

## 1. Visión general

Kaja Chica es una app **local-first** y **sin servidor propio**. El "backend" vive dentro del teléfono: una base de datos SQLite y una capa de lógica de negocio escrita en TypeScript puro.

La arquitectura es **por capas**. Cada capa solo conoce a la de abajo:

```mermaid
flowchart TD
    UI["UI<br/>app/ (pantallas) · components/"]
    H["Hooks<br/>hooks/ (lectura reactiva y acciones)"]
    S["Servicios (casos de uso)<br/>services/"]
    D["Dominio<br/>domain/ (lógica pura, sin dependencias)"]
    R["Repositorios<br/>db/repositories/"]
    DB[("SQLite<br/>expo-sqlite + Drizzle")]
    Z["Estado de UI<br/>stores/ (Zustand)"]

    UI --> H
    UI --> Z
    H --> S
    H --> R
    S --> D
    S --> R
    R --> DB
```

| Capa | Carpeta | Responsabilidad | No puede |
|---|---|---|---|
| **UI** | `app/`, `components/` | Dibujar pantallas y responder a gestos. | Hablar directo con la base de datos ni tener lógica de negocio. |
| **Hooks** | `hooks/` | Conectar la UI con los datos: lecturas reactivas y acciones. | Contener reglas de negocio. |
| **Servicios** | `services/` | Orquestar casos de uso ("registrar gasto", "repartir ingreso") dentro de una transacción. | Importar nada de React. |
| **Dominio** | `domain/` | Reglas de negocio puras: dinero, saldos, periodos, repartos. | Importar React, Expo, Drizzle ni nada con efectos secundarios. |
| **Repositorios** | `db/repositories/` | Leer y escribir en SQLite. | Tomar decisiones de negocio. |
| **Estado de UI** | `stores/` | Estado efímero: borradores, filtros, ajustes. | Guardar datos que ya viven en la base de datos. |

**Regla de oro:** el **dominio** es el corazón de la app y no depende de nada. Se puede probar con tests unitarios sin teléfono, sin base de datos y sin React.

---

## 2. Estructura de carpetas

```
kaja-chica/
├── app/                        # Rutas (Expo Router). Pantallas delgadas.
│   ├── _layout.tsx             # Providers: DB, tema, migraciones
│   ├── (tabs)/
│   │   ├── index.tsx           # Inicio: total + bolsillos
│   │   ├── stats.tsx           # Estadísticas
│   │   └── settings.tsx        # Ajustes
│   ├── pocket/[id].tsx         # Detalle de un bolsillo
│   ├── pocket/new.tsx          # Crear o editar bolsillo (modal)
│   ├── expense/new.tsx         # Registro rápido de gasto (modal)
│   ├── income/new.tsx          # Ingreso con reparto (modal)
│   └── transfer/new.tsx        # Transferencia (modal)
├── components/
│   ├── ui/                     # Primitivos: Button, Card, Text, ProgressBar, NumPad
│   ├── pockets/                # PocketCard, PocketList, PocketForm
│   └── transactions/           # TransactionRow, TransactionList
├── hooks/                      # usePockets, usePocketSummary, useCreateExpense…
├── services/                   # Casos de uso: createExpense, distributeIncome…
├── domain/                     # Lógica pura + tipos del dominio
│   ├── money.ts
│   ├── period.ts
│   ├── balance.ts
│   ├── distribution.ts
│   ├── errors.ts
│   └── types.ts
├── db/
│   ├── client.ts               # Conexión SQLite + instancia de Drizzle
│   ├── schema.ts               # Tablas
│   ├── migrations/             # Generadas por drizzle-kit
│   └── repositories/           # pocketRepository, transactionRepository…
├── stores/                     # Zustand: uiStore, settingsStore
├── lib/                        # Utilidades genéricas: ids, fechas, formato
├── i18n/
│   └── es.ts                   # Todos los textos de la interfaz
├── __tests__/                  # Tests (espejo de las carpetas)
└── docs/
```

Esta es la estructura oficial del proyecto. La lógica de negocio (dinero, saldos, periodos) vive en `domain/`; `lib/` es solo para utilidades genéricas.

---

## 3. Patrones de diseño

Estos son los patrones que se usan constantemente. Cualquier código nuevo debe seguirlos.

### 3.1 Repository (capa de datos)

Cada tabla principal tiene un repositorio que encapsula las consultas de Drizzle. El resto de la app nunca escribe SQL ni consultas de Drizzle directamente.

```ts
// db/repositories/pocketRepository.ts
export const pocketRepository = {
  findAll: (db: Db) => db.select().from(pockets).where(isNull(pockets.deletedAt)).orderBy(pockets.sortOrder),
  findById: (db: Db, id: string) => /* … */,
  insert: (db: Db, data: NewPocket) => /* … */,
  update: (db: Db, id: string, data: Partial<NewPocket>) => /* … */,
  softDelete: (db: Db, id: string) => /* … */,
};
```

- Todos los métodos reciben `db` como primer argumento. Así funcionan igual con la conexión normal o dentro de una transacción.
- **¿Por qué?** Si mañana cambia la base de datos o se agrega sincronización, solo cambian los repositorios.

### 3.2 Service / Use Case (lógica de aplicación)

Cada acción del usuario que modifica datos es una función en `services/`. Valida la entrada, aplica las reglas del dominio y escribe **dentro de una transacción**.

```ts
// services/createExpense.ts
export async function createExpense(db: Db, input: CreateExpenseInput): Promise<Transaction> {
  const data = createExpenseSchema.parse(input);         // 1. Validar (Zod)
  return db.transaction(async (tx) => {                  // 2. Transacción
    const pocket = await pocketRepository.findById(tx, data.pocketId);
    if (!pocket) throw new DomainError('POCKET_NOT_FOUND');
    return transactionRepository.insert(tx, {            // 3. Escribir
      id: newId(),
      type: 'expense',
      amount: data.amount,
      pocketId: data.pocketId,
      occurredAt: data.occurredAt,
      note: data.note,
    });
  });
}
```

Casos de uso previstos: `createPocket`, `updatePocket`, `archivePocket`, `createExpense`, `updateTransaction`, `deleteTransaction`, `distributeIncome`, `transferBetweenPockets`, `exportCsv`, `exportBackup`, `importBackup`.

### 3.3 Unit of Work (transacciones)

Toda operación que escribe más de una fila va dentro de `db.transaction()`. Por ejemplo, repartir un ingreso entre 4 bolsillos crea 4 filas: o se crean todas, o ninguna.

### 3.4 Value Object: `Money`

El dinero **siempre** se maneja como un entero de centavos. Nunca se usa `number` con decimales para montos.

```ts
// domain/money.ts
export type Cents = number & { readonly __brand: 'Cents' };

export const toCents = (input: string): Cents => /* "12.50" -> 1250 */;
export const formatMoney = (cents: Cents, currency: string): string =>
  new Intl.NumberFormat('es', { style: 'currency', currency }).format(cents / 100);
export const sum = (values: Cents[]): Cents => values.reduce((a, b) => a + b, 0) as Cents;
export const percentOf = (total: Cents, percent: number): Cents => Math.floor((total * percent) / 100) as Cents;
```

- El tipo `Cents` es *branded*: TypeScript no deja mezclar centavos con números normales por accidente.
- La conversión a texto con decimales solo ocurre en la UI, con `formatMoney`.

### 3.5 Strategy (reglas intercambiables)

Se usa en dos lugares donde el comportamiento cambia según una configuración:

**Periodos:** cada tipo de periodo sabe calcular su inicio y su fin.

```ts
// domain/period.ts
interface PeriodStrategy {
  current(now: Date): { start: Date; end: Date };
  previous(period: { start: Date; end: Date }): { start: Date; end: Date };
}
export const periodStrategies: Record<PeriodType, PeriodStrategy> = {
  weekly: weeklyStrategy,
  monthly: monthlyStrategy,
};
```

**Repartos:** un ingreso se puede repartir por porcentajes, por montos fijos o a mano.

```ts
// domain/distribution.ts
interface DistributionStrategy {
  allocate(total: Cents, items: DistributionItem[]): Allocation[];
}
```

Al repartir por porcentajes, los centavos que sobran por redondeo se asignan al primer bolsillo, para que la suma de las partes **siempre** sea igual al total.

### 3.6 Observer: lecturas reactivas

La UI no "pide" los datos y los guarda en memoria: **se suscribe** a ellos. Se usa `useLiveQuery` de Drizzle (con `enableChangeListener` de expo-sqlite), que vuelve a ejecutar la consulta cada vez que la tabla cambia.

```ts
// hooks/usePockets.ts
export function usePockets() {
  const { data } = useLiveQuery(pocketRepository.findAllQuery(db));
  return data;
}
```

- **Consecuencia:** después de registrar un gasto no hace falta "refrescar" nada. La pantalla de inicio se actualiza sola.
- **La base de datos es la única fuente de verdad.** Zustand nunca guarda copias de bolsillos ni movimientos.

### 3.7 Custom Hooks (puente UI ↔ datos)

Las pantallas solo usan hooks. Hay dos tipos:

| Tipo | Ejemplo | Devuelve |
|---|---|---|
| Lectura | `usePockets()`, `usePocketSummary(id)`, `useTransactions(filters)` | Datos reactivos. |
| Acción | `useCreateExpense()`, `useTransfer()` | `{ run, isPending, error }`. |

```ts
// hooks/useCreateExpense.ts
export function useCreateExpense() {
  return useAction((input: CreateExpenseInput) => createExpense(db, input));
}
```

`useAction` es un hook genérico que maneja el estado de carga, los errores y la vibración de confirmación.

### 3.8 Presentational vs. Container (componentes)

- **Componentes de presentación** (`components/`): reciben props y dibujan. No usan hooks de datos. Son fáciles de probar y de reutilizar.
- **Pantallas** (`app/`): llaman a los hooks y pasan los datos a los componentes.

```tsx
// app/(tabs)/index.tsx (contenedor)
const pockets = usePocketSummaries();
return <PocketList pockets={pockets} onPress={(id) => router.push(`/pocket/${id}`)} />;
```

### 3.9 Adapter / Port (sincronización futura)

La sincronización con la nube (Milestone 5, opcional) se define como una **interfaz** en `domain/sync.ts` que la app usa sin saber quién la implementa:

```ts
// domain/sync.ts
export interface SyncPort {
  readonly name: string;
  push(changes: readonly SyncChange[]): Promise<void>;
  pull(sinceIso: string | null): Promise<readonly SyncChange[]>;
}
```

- Por defecto la app usa `NoopSyncAdapter` (100% local-first sin red).
- Se incluye la prueba de concepto `SupabaseSyncAdapter` en `lib/sync/supabaseSyncAdapter.ts` usando `fetch` sobre Supabase PostgREST (`sync_changes`) sin agregar SDKs pesados ni comprometer la privacidad local.

---

## 4. Modelo de datos

### 4.1 Tablas

```mermaid
erDiagram
    pockets ||--o{ transactions : "pocket_id"
    pockets ||--o{ transactions : "to_pocket_id"
    distribution_rules ||--o{ distribution_rule_items : tiene
    pockets ||--o{ distribution_rule_items : recibe

    pockets {
        text id PK
        text name
        text icon
        text color
        integer budget_cents
        text period "weekly | monthly"
        integer carry_over "0 | 1"
        integer sort_order
        text archived_at
        text created_at
        text updated_at
        text deleted_at
    }
    transactions {
        text id PK
        text type "expense | income | transfer"
        integer amount_cents
        text pocket_id FK
        text to_pocket_id FK "solo transfer"
        text group_id "agrupa un reparto"
        text occurred_at
        text note
        text created_at
        text updated_at
        text deleted_at
    }
    distribution_rules {
        text id PK
        text name
        text created_at
        text updated_at
        text deleted_at
    }
    distribution_rule_items {
        text rule_id FK
        text pocket_id FK
        integer percent "0-100"
    }
    settings {
        text key PK
        text value
    }
```

### 4.2 Reglas del modelo

| Decisión | Detalle | Por qué |
|---|---|---|
| **IDs con UUID v4** | Generados con `expo-crypto` (`randomUUID`), no autoincrementales. | Se pueden crear sin conexión y no chocan al sincronizar entre dispositivos. |
| **Montos en centavos** | Columnas `*_cents` de tipo `integer`, siempre positivas. | Evita errores de redondeo. El signo lo da el `type`. |
| **Transferencia = una fila** | `type = 'transfer'`, con `pocket_id` (origen) y `to_pocket_id` (destino). | No puede quedar "media transferencia". |
| **Reparto = varias filas con el mismo `group_id`** | Un ingreso repartido entre 3 bolsillos son 3 filas `income`. | Cada bolsillo ve su parte y el reparto se puede deshacer completo. |
| **Borrado lógico** | `deleted_at` en vez de `DELETE`. | Permite deshacer y es necesario para sincronizar. |
| **Archivar ≠ borrar** | Un bolsillo archivado se oculta pero conserva su historial. | Las estadísticas pasadas siguen siendo correctas. |
| **`created_at` / `updated_at` en todas las tablas** | Fechas ISO 8601 en UTC. | Auditoría y sincronización futura. |
| **`occurred_at` separado de `created_at`** | Fecha en que ocurrió el gasto vs. fecha en que se anotó. | Se pueden anotar gastos de ayer. |
| **Ajustes en tabla clave-valor** | `settings` guarda moneda, tema, recordatorios, etc. | Agregar un ajuste no requiere migración. |

### 4.3 Valores calculados (nunca se guardan)

Ningún saldo se guarda en la base de datos. Todo se calcula a partir de los movimientos con funciones del dominio:

| Valor | Fórmula |
|---|---|
| **Saldo de un bolsillo** | ingresos + transferencias recibidas − gastos − transferencias enviadas |
| **Gastado en el periodo** | suma de gastos con `occurred_at` dentro del periodo actual |
| **Disponible en el periodo** | presupuesto + sobrante del periodo anterior (si `carry_over`) − gastado en el periodo |
| **Progreso** | gastado en el periodo ÷ (presupuesto + sobrante) |
| **Excedido** | gastado en el periodo > presupuesto + sobrante |
| **Total** | suma de los saldos de todos los bolsillos no archivados |

Las sumas pesadas se hacen en SQL (`SUM` con `CASE`) dentro de los repositorios. Las reglas (qué cuenta como "periodo", cómo se arrastra el sobrante) viven en `domain/`.

### 4.4 Migraciones

- El esquema se define en `db/schema.ts` y las migraciones se generan con `drizzle-kit generate`.
- Las migraciones se aplican al abrir la app con `useMigrations` en `app/_layout.tsx`, antes de mostrar cualquier pantalla.
- **Nunca se edita una migración ya generada.** Cada cambio de esquema es una migración nueva.
- Las migraciones solo agregan: nunca borran columnas con datos sin una migración de copia previa.

---

## 5. Flujos principales

### 5.1 Registrar un gasto

```mermaid
sequenceDiagram
    actor U as Usuario
    participant P as Pantalla expense/new
    participant H as useCreateExpense
    participant S as createExpense (servicio)
    participant R as Repositorios
    participant DB as SQLite
    participant L as Inicio (useLiveQuery)

    U->>P: Escribe monto y elige bolsillo
    P->>H: run({ amount, pocketId })
    H->>S: createExpense(db, input)
    S->>S: Validar con Zod
    S->>R: findById + insert (en transacción)
    R->>DB: INSERT
    DB-->>L: Aviso de cambio en la tabla
    L->>L: Recalcula saldos y barras
    H-->>P: OK + vibración
    P->>U: Cierra el modal
```

### 5.2 Repartir un ingreso

1. El usuario escribe el monto total y elige una regla de reparto (o reparte a mano).
2. `distributeIncome` usa la estrategia de reparto para calcular cuánto va a cada bolsillo.
3. Se verifica que la suma de las partes sea exactamente el total.
4. Dentro de una transacción se crean N filas `income` con el mismo `group_id`.

---

## 6. Frontend

### 6.1 Navegación

- **Tabs:** Inicio, Estadísticas y Ajustes.
- **Modales** para crear: gasto, ingreso, transferencia y bolsillo. Se abren desde cualquier tab y al cerrarse vuelven a donde estaba el usuario.
- **Stack** para el detalle de un bolsillo.
- El botón "Registrar gasto" está siempre visible en Inicio.

### 6.2 Estilos y tema

- **NativeWind** con los tokens de la paleta definidos en `tailwind.config.js` (`ink`, `navy`, `royal`, `lime`, `white`, `coral`).
- **Prohibido escribir colores hex sueltos en los componentes.** Siempre se usan las clases de los tokens.
- Modo oscuro por defecto. El modo claro (Milestone 4) se implementa con variantes `dark:` de NativeWind.
- Los primitivos de `components/ui/` son los únicos que deciden tamaños, radios y espaciados. Las pantallas solo los combinan.

### 6.3 Estado

| Tipo de estado | Dónde vive | Ejemplo |
|---|---|---|
| Datos persistentes | SQLite (leídos con `useLiveQuery`) | Bolsillos, movimientos. |
| Ajustes del usuario | Tabla `settings` + `settingsStore` (Zustand) como caché | Moneda, tema. |
| Estado efímero de UI | `uiStore` (Zustand) | Filtros activos, borrador del gasto. |
| Estado local de un formulario | React Hook Form | Campos del formulario de bolsillo. |

### 6.4 Formularios y validación

- Todos los formularios usan **React Hook Form** con un **esquema Zod**.
- **El mismo esquema** valida en el formulario y en el servicio. Se definen una sola vez en `domain/schemas.ts`.
- Los errores se muestran junto al campo, en español y en tono directo: "Escribe un monto mayor a 0".

### 6.5 Listas

- Las listas largas (historial de movimientos) usan **FlashList** en vez de `FlatList`, por rendimiento.
- El historial se pagina por fecha para no cargar miles de filas de golpe.

### 6.6 Textos

- Todos los textos visibles viven en `i18n/es.ts`. Ningún componente tiene texto escrito directamente.
- Hoy solo hay español, pero así agregar otro idioma en el futuro no requiere tocar los componentes.

---

## 7. Manejo de errores

- El dominio y los servicios lanzan `DomainError` con un **código** (`POCKET_NOT_FOUND`, `INVALID_AMOUNT`, `DISTRIBUTION_MISMATCH`…), nunca con un mensaje para el usuario.
- La UI traduce el código a un mensaje con `i18n/es.ts` y lo muestra en un *toast* o junto al campo.
- Los errores inesperados se capturan con un *Error Boundary* en `app/_layout.tsx`, que muestra una pantalla para reintentar en lugar de cerrar la app.
- Nunca se muestra al usuario un mensaje técnico o un *stack trace*.

---

## 8. Pruebas

| Capa | Herramienta | Qué se prueba | Obligatorio |
|---|---|---|---|
| Dominio | Jest (`jest-expo`) | Dinero, periodos, saldos, repartos y redondeos. | **Sí, 100% de las funciones.** |
| Servicios | Jest + repositorios falsos (*fakes*) | Que cada caso de uso valide y escriba lo correcto. | Sí. |
| Componentes | React Native Testing Library | Que los primitivos y formularios se comporten bien. | Los formularios, sí. |
| Flujos completos | Prueba manual en teléfono físico | Registrar gasto, repartir, transferir. | Sí, antes de cerrar cada milestone. |

Los casos borde de dinero (centavos sobrantes al repartir, montos de 0, montos enormes) siempre tienen su propio test.

---

## 9. Seguridad y privacidad

- **Sin analítica ni rastreo.** La app no envía datos a ningún servidor.
- **Sin permisos innecesarios.** Solo se piden biometría (Milestone 4) y notificaciones (Milestone 4, opcional).
- **Bloqueo con biometría** usando `expo-local-authentication`. Al volver del segundo plano se vuelve a pedir.
- Los respaldos JSON los guarda el usuario donde decida. La app no los sube a ninguna parte.

---

## 10. Convenciones de código

| Tema | Convención |
|---|---|
| Lenguaje | TypeScript en modo `strict`. Prohibido `any`. |
| Idioma del código | **Inglés** para código, tablas y nombres de archivos. **Español** para la interfaz y la documentación. |
| Archivos | Componentes en `PascalCase.tsx`; lo demás en `camelCase.ts`. |
| Exports | Exports con nombre, sin `export default` (excepto las pantallas, que Expo Router lo exige). |
| Formato | Prettier + ESLint; se ejecutan antes de cada commit. |
| Commits | [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`. |
| Ramas | `main` siempre funciona. El trabajo va en ramas `feat/…`, `fix/…`, `docs/…`. |

### Glosario: español ↔ código

| Interfaz (español) | Código (inglés) |
|---|---|
| Bolsillo | `Pocket` |
| Movimiento | `Transaction` |
| Gasto | `expense` |
| Ingreso | `income` |
| Transferencia | `transfer` |
| Regla de reparto | `DistributionRule` |
| Presupuesto | `budget` |
| Periodo | `period` |
| Sobrante | `carryOver` |

---

## 11. Registro de decisiones (ADR)

Resumen de las decisiones técnicas tomadas. Si una cambia, se marca como reemplazada y se agrega la nueva al final, sin borrar la anterior.

| # | Decisión | Estado |
|---|---|---|
| ADR-001 | App móvil con Expo + React Native, en TypeScript. | Aceptada |
| ADR-002 | Local-first con SQLite + Drizzle. Sin servidor propio. | Aceptada |
| ADR-003 | Arquitectura por capas con dominio puro e independiente. | Aceptada |
| ADR-004 | Montos como enteros en centavos (`Cents`). | Aceptada |
| ADR-005 | Saldos siempre calculados, nunca guardados. | Aceptada |
| ADR-006 | La base de datos es la única fuente de verdad; lecturas reactivas con `useLiveQuery`. | Aceptada |
| ADR-007 | Zustand solo para estado de UI y caché de ajustes. | Aceptada |
| ADR-008 | IDs UUID v4 y borrado lógico, para poder sincronizar en el futuro. | Aceptada |
| ADR-009 | Transferencia como una sola fila con origen y destino. | Aceptada |
| ADR-010 | Reparto de ingreso como varias filas con un `group_id` común. | Aceptada |
| ADR-011 | Esquemas Zod compartidos entre formularios y servicios. | Aceptada |
| ADR-012 | Código en inglés, interfaz y documentación en español. | Aceptada |
| ADR-013 | Sincronización detrás de una interfaz `SyncPort` (`NoopSyncAdapter` por defecto y PoC `SupabaseSyncAdapter` en `lib/sync/`). | Aceptada (PoC) |
