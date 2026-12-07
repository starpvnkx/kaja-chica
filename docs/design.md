# Diseño y Dirección Visual de Kaja Chica

Este documento define la **filosofía visual, el sistema de diseño y las reglas de componentes** de **Kaja Chica**. Sirve como referencia directa antes de construir cualquier primitivo en `components/ui/` o pantalla en `app/`.

> **Presentación visual y moodboard (Google Slides):** [Kaja Chica — Sistema de Diseño y Dirección Visual](https://docs.google.com/presentation/d/19XBCLwlXGy6FIRWDg0f2ArFrm1Arr6cFyYmuwDhl01w/edit)
> Las imágenes de referencia y wireframes viven en ese deck para mantener el repositorio liviano y centralizar las iteraciones visuales.

> Para la visión del producto ver [overview.md](overview.md). Para las capas y reglas técnicas ver [architecture.md](architecture.md).

---

## 1. Filosofía y principios de diseño

1. **Claridad por bolsillo.** La interfaz responde a *"¿cuánto me queda para esto?"* antes que a *"¿cuánto tengo en total?"*. Cada tarjeta de bolsillo debe leerse en menos de un segundo, con su barra de progreso como elemento central.
2. **Menos de 5 segundos para registrar un gasto.** El registro manual es consciente, nunca pesado. El flujo principal evita formularios largos: teclado numérico táctil → chip de bolsillo → guardar.
3. **Semifuturista, pero sereno.** Combinamos un lienzo oscuro limpio (`ink`) con superficies *glassmorphism* sutiles, bordes finos de `1 px` y gradientes profundos en la tarjeta hero. La estética eleva el producto sin competir jamás con la legibilidad de los números.
4. **Neón con propósito.** El acento `lime` no es decorativo: guía la atención hacia el saldo disponible, el progreso saludable y el ícono del bolsillo. El `coral` se reserva exclusivamente para alertas, presupuestos excedidos y acciones destructivas.

---

## 2. Dirección estética: Glassmorfismo, Gradientes y Neón

Tomando como inspiración el moodboard en Google Slides (adaptando exclusivamente la geometría, las capas y los componentes a la paleta oficial de Kaja Chica):

### Superficies

| Superficie | Uso | Receta NativeWind / Expo |
|---|---|---|
| **Lienzo base** | Fondo de todas las pantallas | `bg-ink` |
| **Tarjeta sólida** | Contenedores estándar y formularios | `bg-navy rounded-2xl border border-white/10` |
| **Tarjeta Glass** | Tarjetas de bolsillos, botones secundarios, teclas del `NumPad`, dock flotante | `bg-navy/70 rounded-2xl border border-white/10` (+ `BlurView` opcional en modales/dock con fallback limpio en Android) |
| **Tarjeta Hero (Gradiente)** | Saldo total disponible en Inicio | Gradiente diagonal semifuturista `royal → navy → ink` con orbe translúcido sutil (`lime/10` o `white/10`), `rounded-3xl`, texto siempre en `white` |
| **Banner de alerta** | Aviso cuando un bolsillo se acerca o supera su límite | `bg-coral/15 border border-coral/30 rounded-2xl`, texto e ícono en `coral` |

> **Regla de implementación:** cualquier valor de color para gradientes o `BlurView` debe salir de un único módulo de constantes de tema alineado con `tailwind.config.js` — nunca escribir códigos hex sueltos dentro de pantallas o componentes de negocio.

---

## 3. Paleta de colores y reglas de contraste

### Tokens base

| Token | Hex | Rol principal | Opacidades de apoyo recomendadas |
|---|---|---|---|
| `ink` | `#0B1020` | Fondo principal (modo oscuro) y texto en modo claro | `bg-ink/80` (overlays) |
| `navy` | `#16224A` | Tarjetas, superficies glass y contenedores elevados | `bg-navy/70` (glass), `bg-navy/90` (modales) |
| `royal` | `#2F4BFF` | Acción principal única por pantalla y gradiente hero | `bg-royal/20` (halo o estado presionado) |
| `lime` | `#C8F55A` | Barras de progreso, saldo disponible, íconos y punto del logo | `bg-lime/15` (fondo de íconos squircle), `border-lime/40` (selección activa) |
| `white` | `#F7F8FC` | Texto principal sobre fondos oscuros y fondo en modo claro | `text-white/70` (secundario), `text-white/50` (metadatos), `border-white/10` (bordes glass) |
| `coral` | `#FF6B6B` | Presupuesto excedido, alertas y acciones destructivas | `bg-coral/15` (banners y botón peligro), `border-coral/30` |

### Reglas no negociables

- **Modo oscuro por defecto.** El modo claro se incorpora en M4 con variantes `dark:`.
- **`lime` únicamente sobre `ink` o `navy`.** Nunca usar texto o íconos `lime` sobre `royal` ni sobre `white`.
- **Sobre `royal`, el texto va siempre en `white`.**
- **Una sola acción principal (`royal`) por pantalla.** Las demás acciones usan variante secundaria (glass) o ghost.
- **Contraste mínimo WCAG AA** en todo texto interactivo e informativo.

---

## 4. Tipografía y montos en Córdobas (`C$`)

Usamos la tipografía sans-serif del sistema (o `Plus Jakarta Sans` / `Inter` cuando se agreguen fuentes personalizadas en M4), con **números tabulares (`tabular-nums`) obligatorios** en todos los montos para evitar saltos horizontales al digitar o desplazarse.

| Variante (`Text`) | Tamaño / Peso | Color por defecto | Uso |
|---|---|---|---|
| `hero` | `36–40 px` · Bold · `tracking-tight` | `text-white` | Saldo total en Inicio y monto en el modal de gasto |
| `title` | `22–24 px` · Bold | `text-white` | Títulos de pantalla y encabezado de bolsillo |
| `subtitle` | `16–18 px` · SemiBold | `text-white` | Nombres de bolsillos y secciones |
| `body` | `14–15 px` · Regular | `text-white` | Notas de movimientos y descripciones |
| `caption` | `12–13 px` · Regular | `text-white/70` | Fechas, subtítulos de fila y ayudas |
| `label` | `11–12 px` · SemiBold · uppercase | `text-white/60` | Etiquetas de sección y encabezados de grupo |
| `amount` | `15–16 px` · SemiBold · `tabular-nums` | `text-white` / `lime` / `coral` | Montos en filas de bolsillos y movimientos |

### Formato de moneda (`NIO` por defecto)

- Formato estándar: `C$1,250.50` (positivo), `-C$180.00` (gasto/negativo), generado siempre por `formatMoney()` en `domain/money.ts`.
- En montos `hero`, los decimales (`.50`) pueden mostrarse ligeramente más sutiles (`text-white/65`) para dar jerarquía inmediata a los córdobas enteros.

---

## 5. Espaciado, radios y proporciones

Escala basada en múltiplos de **4 px**:

- **Margen horizontal de pantalla:** `20 px` (`px-5`).
- **Separación entre secciones:** `20–24 px` (`gap-5` / `gap-6`).
- **Separación entre tarjetas de una lista:** `12 px` (`gap-3`).
- **Padding interno de tarjetas:** `16 px` (`p-4`), y `20 px` (`p-5`) en la tarjeta Hero.
- **Radios:**
  - Tarjeta Hero: `24 px` (`rounded-3xl`).
  - Tarjetas de bolsillos y modales: `16 px` (`rounded-2xl`).
  - Botones primarios y secundarios: `14–16 px` (`rounded-2xl`) o píldora (`rounded-full`) en dock/chips.
  - Íconos de bolsillo: contenedor *squircle* `40×40 px` (`rounded-xl`, `bg-lime/15`, ícono outline en `lime`).
  - Barras de progreso: altura `8–10 px` (`h-2.5`), extremos completamente redondeados (`rounded-full`).
- **Área táctil mínima:** `44×44 px` en todo elemento interactivo.

---

## 6. Anatomía de primitivos (`components/ui/`)

Los primitivos de `components/ui/` son los **únicos** responsables de definir radios, alturas, bordes y escalas tipográficas. Las pantallas solo los componen.

1. **`Text`**
   - Props: `variant` (`hero | title | subtitle | body | caption | label | amount`), `tone` (`default | muted | accent | danger | onPrimary`), `tabular` (boolean, activo por defecto en `hero` y `amount`).
2. **`Card`**
   - Variantes: `default` (`bg-navy border-white/10`), `glass` (`bg-navy/70 border-white/10`), `hero` (gradiente `royal → navy → ink` con resplandor sutil).
   - Opcionalmente interactiva (`onPress`) con feedback de opacidad/escala suave.
3. **`Button`**
   - Variantes: `primary` (`bg-royal`, texto `white`), `secondary` (`bg-navy/70 border-white/10`, texto `white`), `danger` (`bg-coral/15 border-coral/30`, texto `coral`), `ghost` (transparente, texto `white/80`).
   - Estados: `loading` (indicador sin cambiar altura), `disabled` (`opacity-50`), ancho completo opcional (`fullWidth`).
4. **`ProgressBar`**
   - Props: `progress` (0 a 1+, admite valores > 1 para excedidos), `exceeded` (boolean).
   - Track: `bg-ink/70` (o `bg-white/10` sobre `ink`), barra llena `bg-lime` en rango normal y `bg-coral` cuando `exceeded` es `true`.
   - Expone `accessibilityRole="progressbar"` y `accessibilityValue`.
5. **`NumPad`**
   - Cuadrícula táctil `3×4`: dígitos `1–9`, punto decimal `.`, `0` y botón borrar (`⌫`).
   - Teclas amplias estilo *glass* (`min-h-[56px]`, `rounded-2xl`), soporte de pulsación larga en borrar para limpiar el monto completo.
   - Reglas de entrada integradas: máximo 2 decimales, evita múltiples puntos y ceros iniciales redundantes, entregando un string limpio compatible con `toCents()`.

---

## 7. Patrones de pantallas clave (M1)

- **Inicio (`app/(tabs)/index.tsx`):**
  - Encabezado con el logo **kaja chica.** (`white` + punto `lime`) y acceso rápido a crear bolsillo (`+`).
  - **Hero Card** con gradiente semifuturista: *"Disponible en tus bolsillos"*, monto grande en `C$` y barra de progreso global en `lime`.
  - **Banner de alerta** opcional en `coral/15` cuando algún bolsillo excede su presupuesto.
  - **Lista de bolsillos** en tarjetas *glass*: ícono squircle `lime` a la izquierda, nombre + `gastado / presupuesto` en `tabular-nums`, y `ProgressBar` de ancho completo abajo.
  - **CTA principal** en `royal` siempre accesible (*"Registrar gasto"*) + barra de navegación inferior estilo píldora oscura.
- **Modal de gasto rápido (`app/expense/new.tsx`):**
  - Monto grande centrado arriba en `C$` (se actualiza al instante).
  - Fila horizontal de chips de bolsillos (activo con fondo `lime` y texto `ink`, inactivos en *glass*).
  - Campo opcional de nota corta + selector discreto de fecha (por defecto *"Hoy"*).
  - `NumPad` 3×4 abajo y botón único `royal` (*"Guardar gasto"*).
- **Detalle de bolsillo (`app/pocket/[id].tsx`):**
  - Tarjeta resumen del bolsillo (saldo restante en `lime` o exceso en `coral`, presupuesto y barra de progreso).
  - Historial de movimientos en filas *glass* ordenadas del más reciente al más antiguo, con título/nota, fecha relativa y monto a la derecha; tocar un movimiento permite editarlo o borrarlo con confirmación.

---

## 8. Accesibilidad y movimiento

- Todos los textos soportan escalado de fuente del sistema sin romper tarjetas (usar `flex-wrap` o `shrink` donde convenga).
- Botones de solo ícono (como borrar en `NumPad` o botón cerrar) siempre definen `accessibilityLabel` en español desde `i18n/es.ts`.
- Transiciones y animaciones de barras (M4) rápidas y fluidas (`150–250 ms`), respetando la preferencia de reducir movimiento del sistema.
