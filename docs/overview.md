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
| Build y publicación | **EAS Build** | Compilación y publicación en Play Store y App Store. |
| Sincronización (futuro) | **Supabase** | Opcional, para respaldo en la nube y uso en varios dispositivos. |

### Decisiones técnicas

- **El dinero se guarda en centavos, como números enteros.** `$12.50` se guarda como `1250`. Así se evitan los errores de redondeo de los decimales en JavaScript (`0.1 + 0.2 !== 0.3`). El formato con decimales solo se aplica al mostrarlo.
- **El saldo no se guarda: se calcula** a partir de los movimientos. Así nunca se desincroniza.
- **Las transferencias son un solo movimiento** con bolsillo de origen y de destino, no dos movimientos sueltos.
- **Una sola moneda al principio**, configurable en los ajustes. Varias monedas queda para más adelante.
- **Las fechas se guardan en formato ISO 8601.**
- **Las migraciones de la base de datos se versionan** con Drizzle, para que las actualizaciones de la app nunca borren datos.

### Modelo de datos inicial

```
Bolsillo
  id, nombre, icono, color, presupuesto (centavos),
  periodo (semanal | mensual), arrastrarSobrante (bool),
  orden, archivado, creadoEn

Movimiento
  id, tipo (gasto | ingreso | transferencia),
  monto (centavos), bolsilloId, bolsilloDestinoId (solo transferencias),
  fecha, nota, creadoEn

ReglaReparto
  id, nombre

ReglaRepartoItem
  reglaId, bolsilloId, porcentaje
```

### Estructura del proyecto

```
kaja-chica/
├── app/                  # pantallas (Expo Router)
│   ├── (tabs)/           # inicio, estadísticas, ajustes
│   ├── bolsillo/[id].tsx # detalle de un bolsillo
│   └── nuevo-gasto.tsx   # registro rápido
├── components/           # tarjetas, barras de progreso, teclado numérico
├── db/                   # esquema Drizzle, migraciones, consultas
├── stores/               # estado global (Zustand)
├── lib/                  # formato de dinero, fechas, utilidades
├── docs/                 # documentación del proyecto
└── tailwind.config.js    # paleta Kaja Chica
```

---

## Identidad visual

### Paleta de colores

| Token | Nombre | Hex | Uso |
|---|---|---|---|
| `ink` | Ink | `#0B1020` | Fondo principal (modo oscuro) y color del texto en modo claro. |
| `navy` | Navy | `#16224A` | Tarjetas de bolsillos y superficies elevadas. |
| `royal` | Royal | `#2F4BFF` | Acción principal ("Registrar gasto"), enlaces y selección. |
| `lime` | Lime | `#C8F55A` | Acento: barras de progreso, saldos disponibles, detalles del logo. |
| `white` | White | `#F7F8FC` | Texto sobre fondos oscuros y fondo del modo claro. |
| `coral` | Coral | `#FF6B6B` | Alertas: un bolsillo que se pasó de su presupuesto. |

Configuración para `tailwind.config.js`:

```js
colors: {
  ink:   '#0B1020',
  navy:  '#16224A',
  royal: '#2F4BFF',
  lime:  '#C8F55A',
  white: '#F7F8FC',
  coral: '#FF6B6B',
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

### Milestone 0: Base del proyecto

- [ ] Crear el proyecto con `create-expo-app` (TypeScript y Expo Router).
- [ ] Configurar NativeWind con la paleta Kaja Chica.
- [ ] Instalar `expo-sqlite` y Drizzle, y configurar las migraciones.
- [ ] Configurar ESLint y Prettier.
- [ ] Crear la estructura de carpetas.
- [ ] Probar en un teléfono físico con Expo Go.

**Listo cuando:** la app abre en el teléfono con una pantalla vacía que ya usa los colores de Kaja Chica.

### Milestone 1: MVP

- [ ] Crear, editar, archivar y borrar bolsillos (nombre, ícono, color y presupuesto).
- [ ] Registro rápido de gastos (monto, luego bolsillo, luego guardar).
- [ ] Pantalla principal con el total y la lista de bolsillos con barra de progreso.
- [ ] Detalle de cada bolsillo con su historial de movimientos.
- [ ] Editar y borrar movimientos.
- [ ] Utilidades de dinero: conversión a centavos y formato de moneda.

**Listo cuando:** se puede usar en el día a día para registrar gastos por bolsillo.

### Milestone 2: Bolsillos inteligentes

- [ ] Registrar ingresos y repartirlos entre bolsillos a mano.
- [ ] Reglas de reparto guardadas (porcentajes por bolsillo).
- [ ] Transferencias entre bolsillos.
- [ ] Periodos semanales o mensuales con reinicio automático del presupuesto.
- [ ] Opción de pasar el sobrante al siguiente periodo.
- [ ] Alerta visual en `coral` cuando un bolsillo excede su presupuesto.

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
- [ ] Logo e ícono de la app.

**Listo cuando:** la app se siente terminada y agradable de usar.

### Milestone 5: Respaldo y publicación

- [ ] Exportar e importar un respaldo completo en JSON.
- [ ] Opcional: sincronización en la nube con Supabase.
- [ ] Configurar EAS Build.
- [ ] Publicar en Google Play Store.
- [ ] Publicar en Apple App Store.

**Listo cuando:** Kaja Chica está disponible en las tiendas y tus datos tienen respaldo.
