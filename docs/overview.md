# Kaja Chica

> Tu dinero, dividido en bolsillos.

## ¿Qué es?

**Kaja Chica** es una app móvil para llevar el control del dinero personal **dividido en secciones** ("bolsillos"), en lugar de verlo todo unificado como en una app de banco.

El nombre juega con *caja chica*, el fondo pequeño de efectivo que se separa para gastos específicos. Esa es justo la idea de la app: cada categoría es su propia caja chica.

### La idea

- **El registro es manual, a propósito.** La app no se conecta al banco ni detecta transacciones. Tú anotas cada gasto, y eso te hace consciente de en qué se va tu dinero.
- **Tú eliges las categorías.** Comida, transporte, ocio, ahorro… cada bolsillo tiene su propio presupuesto y su propio saldo.
- **Separado, no unificado.** La pregunta que responde la app no es "¿cuánto tengo en total?", sino "¿cuánto me queda para *esto*?".
- **Es tuya y es privada.** Los datos viven en tu teléfono y la app funciona sin internet.

Está inspirada en el **método de los sobres** (*envelope budgeting*): cuando llega dinero, se reparte entre sobres, y cada gasto sale del sobre que le corresponde.

### Conceptos clave

| Concepto | Descripción |
|---|---|
| **Bolsillo** | Una categoría con nombre, ícono, color, presupuesto y periodo (semanal o mensual). |
| **Gasto** | Dinero que sale de un bolsillo. |
| **Ingreso** | Dinero que entra y se reparte entre uno o varios bolsillos. |
| **Transferencia** | Mover dinero de un bolsillo a otro, por ejemplo de Ocio a Comida. |
| **Regla de reparto** | Porcentajes guardados para repartir un ingreso automáticamente, por ejemplo 50% Comida y 20% Ahorro. |

---

## Tech stack

Kaja Chica es una **app móvil** para iOS y Android, porque los gastos se anotan en el momento, con el teléfono en la mano.

| Capa | Herramienta | Por qué |
|---|---|---|
| Framework | **Expo + React Native** (TypeScript) | Un solo código para iOS y Android. Con Expo Go se prueba en el teléfono sin compilar nada. |
| Navegación | **Expo Router** | Rutas basadas en archivos, fácil de organizar. |
| Estilos | **NativeWind** (Tailwind para React Native) | La paleta se define una vez en la configuración y se usa en todos lados (`bg-ink`, `text-lime`). |
| Base de datos | **SQLite** (`expo-sqlite`) + **Drizzle ORM** | Local-first: funciona sin internet y los datos no salen del dispositivo. Drizzle aporta tipos y migraciones. |
| Estado | **Zustand** | Simple y ligero. |
| Formularios | **React Hook Form + Zod** | Validación de montos, fechas y categorías. |
| Gráficas | **Victory Native** | Gasto por bolsillo y evolución mensual. |
| Calidad | **ESLint + Prettier** | Estilo de código consistente. |
| Build | **EAS Build** | Builds de desarrollo e instalables para probar en el teléfono. |
| Sincronización (futuro) | **Supabase** | Opcional, para respaldo en la nube y uso en varios dispositivos. |

### Decisiones técnicas principales

- **Arquitectura por capas, local-first:** UI → Hooks → Servicios → Dominio → Repositorios → SQLite. No hay servidor propio.
- **El dinero se guarda en centavos, como números enteros.** `$12.50` se guarda como `1250`. Así se evitan los errores de redondeo de los decimales en JavaScript (`0.1 + 0.2 !== 0.3`).
- **El saldo no se guarda: se calcula** a partir de los movimientos. Así nunca se desincroniza.
- **La base de datos es la única fuente de verdad** y la UI se actualiza sola al guardar.
- **IDs UUID y borrado lógico**, para poder sincronizar en el futuro.
- **Una sola moneda al principio**, configurable en los ajustes.
- **Código en inglés; interfaz y documentación en español.**

El detalle de todas las decisiones técnicas, los patrones de diseño, el modelo de datos y la estructura de carpetas está en [architecture.md](architecture.md).

---

## Identidad visual

### Paleta de colores

Tres colores dominantes (**Deep Ink**, **Blueberry** y **Sunglow**), más **White** para el modo claro, **Beer** para advertencias y **Scarlet** / **Mint** al mínimo para alertas críticas y ahorro:

| Token | Nombre | Hex | Uso |
|---|---|---|---|
| `ink` | Deep Ink | `#07080B` | Negro profundo de alto contraste: fondo principal en modo oscuro y texto en modo claro. |
| `surface` | Dark Surface | `#12141A` | Superficies elevadas y tarjetas neutras en modo oscuro (sin tinte azulado). |
| `white` | White | `#F7F8FC` | Texto sobre fondos oscuros y lienzo base del modo claro. |
| `blueberry` | Blueberry | `#4886FF` | Acento dominante #1: acción principal, enlaces, degradado Hero y selección en modo claro. |
| `sunglow` | Sunglow | `#FFD231` | Acento dominante #2: progreso saludable en modo oscuro, detalles del logo y selección activa dark. |
| `beer` | Beer | `#FF881A` | Advertencia cálida (50%–90% del presupuesto) y acento secundario. |
| `scarlet` | Scarlet | `#FF2E4C` | Uso mínimo: alerta crítica (>90% del presupuesto o excedido) y acciones destructivas. |
| `mint` | Mint | `#22D38A` | Uso mínimo: porción de `carryOver`, ahorro reservado y signo positivo en ingresos. |

Configuración para `tailwind.config.js`:

```js
colors: {
  ink:       '#07080B',
  surface:   '#12141A',
  white:     '#F7F8FC',
  blueberry: '#4886FF',
  sunglow:   '#FFD231',
  beer:      '#FF881A',
  scarlet:   '#FF2E4C',
  mint:      '#22D38A',
}
```

### Reglas de uso del color

- **El modo oscuro es el principal.** Fondo `ink`, tarjetas `navy`, texto `white`.
- **El lima va sobre fondos oscuros** (`ink` o `navy`), nunca sobre `royal` ni sobre `white`, porque sobre fondos claros pierde contraste.
- **Sobre `royal`, el texto siempre en `white`.**
- **El lima se usa con moderación.** Es el acento: si todo es lima, nada destaca.
- **El coral es solo para alertas**, como un presupuesto excedido o una acción destructiva.
- **Una sola acción principal (`royal`) por pantalla.**

### Decisiones visuales

- **Las barras de progreso son el elemento central.** Cada bolsillo muestra cuánto se ha gastado de su presupuesto. Son `lime` cuando todo va bien y `coral` cuando el bolsillo se pasa.
- **Tarjetas con esquinas redondeadas** (alrededor de 14 px) sobre el fondo `ink`.
- **El saldo total va arriba y grande**, pero lo protagonista son los bolsillos.
- **Registrar un gasto debe tomar menos de 5 segundos:** primero el monto con teclado numérico, después el bolsillo, y listo.
- **Íconos lineales** (outline) para los bolsillos, en `lime`.
- **El logo va en minúsculas** con un punto en `lime`: **kaja chica.**
- **Interfaz en español**, con un tono cercano y directo.

---

## Milestones

El proceso detallado de cada milestone, con sus Acceptance Criteria, su Definition of Done y el calendario, está en [roadmap.md](roadmap.md).

| Milestone | Nombre | Fechas estimadas |
|---|---|---|
| M0 | Base del proyecto | 7 dic → 13 dic 2026 |
| M1 | MVP | 14 dic 2026 → 10 ene 2027 |
| M2 | Bolsillos inteligentes | 11 ene → 7 feb 2027 |
| M3 | Estadísticas | 8 feb → 28 feb 2027 |
| M4 | Pulido | 1 mar → 28 mar 2027 |
| M5 | Respaldo y sincronización | 29 mar → 11 abr 2027 |

### Milestone 0: Base del proyecto

- [x] Crear el proyecto con `create-expo-app` (TypeScript y Expo Router).
- [x] Configurar NativeWind con la paleta Kaja Chica.
- [x] Instalar `expo-sqlite` y Drizzle, y configurar las migraciones.
- [x] Configurar ESLint, Prettier y Jest.
- [x] Crear la estructura de carpetas de [architecture.md](architecture.md).
- [x] Probar en un teléfono físico con Expo Go.

**Listo cuando:** la app abre en el teléfono con una pantalla vacía que ya usa los colores de Kaja Chica.

### Milestone 1: MVP

- [x] Crear, editar, archivar y borrar bolsillos (nombre, ícono, color y presupuesto).
- [x] Registro rápido de gastos (monto, luego bolsillo, luego guardar).
- [x] Pantalla principal con el total y la lista de bolsillos con barra de progreso.
- [x] Detalle de cada bolsillo con su historial de movimientos.
- [x] Editar y borrar movimientos.
- [x] Utilidades de dinero: conversión a centavos y formato de moneda.

**Listo cuando:** se puede usar en el día a día para registrar gastos por bolsillo.

### Milestone 2: Bolsillos inteligentes

- [ ] Registrar ingresos y repartirlos entre bolsillos a mano.
- [ ] Reglas de reparto guardadas (porcentajes por bolsillo).
- [ ] Transferencias entre bolsillos.
- [ ] Periodos semanales o mensuales con reinicio automático del presupuesto.
- [ ] Opción de pasar el sobrante al siguiente periodo.
- [ ] Alerta visual en `coral` cuando un bolsillo excede su presupuesto.
- [ ] Deshacer un reparto completo.

**Listo cuando:** el flujo completo de "llega dinero, se reparte, se gasta" funciona sin hacer cuentas a mano.

### Milestone 3: Estadísticas

- [ ] Gráfica de gasto por bolsillo en el periodo actual.
- [ ] Gráfica de evolución mes a mes.
- [ ] Búsqueda y filtros por fecha, bolsillo y monto.
- [ ] Exportar movimientos a CSV.

**Listo cuando:** se puede responder "¿en qué gasté más este mes?" de un vistazo.

### Milestone 4: Pulido

- [ ] Onboarding la primera vez que se abre la app, con bolsillos sugeridos.
- [ ] Modo claro.
- [ ] Vibración (haptics) al registrar movimientos.
- [ ] Animaciones en barras y transiciones.
- [ ] Bloqueo con huella o Face ID (`expo-local-authentication`).
- [ ] Recordatorio diario opcional para anotar gastos.
- [ ] Logo, ícono de la app y pantalla de carga (splash).
- [ ] Revisión de accesibilidad: tamaños de texto, contraste y lectores de pantalla.

**Listo cuando:** la app se siente terminada y agradable de usar.

### Milestone 5: Respaldo y sincronización

- [ ] Exportar e importar un respaldo completo en JSON.
- [ ] Recordatorio para hacer respaldo si pasaron más de 30 días.
- [ ] Opcional: prueba de concepto de sincronización en la nube con Supabase.

**Listo cuando:** tus datos tienen respaldo y se pueden restaurar en otro teléfono.
