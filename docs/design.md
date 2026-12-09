# Diseño y Dirección Visual de Kaja Chica

Este documento define la **filosofía visual, el sistema de diseño y las reglas de componentes** de **Kaja Chica**. Sirve como referencia directa antes de construir cualquier primitivo en `components/ui/` o pantalla en `app/`.

> **Presentación visual, moodboard v2 y propuestas de widgets (Google Slides):** [Kaja Chica — Sistema de Diseño y Dirección Visual](https://docs.google.com/presentation/d/19XBCLwlXGy6FIRWDg0f2ArFrm1Arr6cFyYmuwDhl01w/edit)
> Las imágenes de referencia y propuestas conceptuales viven en ese deck para mantener el repositorio liviano y centralizar las iteraciones visuales.

> Para la visión del producto ver [overview.md](overview.md). Para las capas y reglas técnicas ver [architecture.md](architecture.md).

---

## 1. Filosofía y principios de diseño

1. **Central de dinero + Contenedores de presupuesto.** `Inicio` muestra tu flujo real del mes (ingresos, gastos, balance y actividad reciente en `FlatList`), mientras `Bolsillos` agrupa tus límites de gasto por categoría (`Semanal`, `Quincenal` o `Mensual`).
2. **Menos de 5 segundos para registrar un movimiento.** El registro manual es consciente, nunca pesado. El flujo principal evita formularios largos: teclado numérico táctil → chip de bolsillo → guardar.
3. **Tres colores dominantes de alto contraste.** Negro profundo (`ink #07080B`) con blanco limpio (`white #F7F8FC`) como base, y **Blueberry** (`#4886FF`) + **Sunglow** (`#FFD231`) como acentos principales. Sin tonos azulados apagados (*navy*) ni neones innecesarios (*lime*).
4. **Semáforo sobrio y dosificado.** `Blueberry` / `Sunglow` indican progreso saludable (<50%), `Beer` (`#FF881A`) advierte entre 50% y 90%, y tanto `Scarlet` (`#FF2E4C`) como `Mint` (`#22D38A`) se utilizan **al mínimo**: `scarlet` únicamente para presupuestos >90% / excedidos o acciones destructivas, y `mint` únicamente para `carryOver`, ahorro reservado y signo positivo en ingresos.

---

## 2. Superficies (Deep Dark & Clean Light)

| Superficie | Uso | Receta NativeWind / Expo |
|---|---|---|
| **Lienzo base** | Fondo de todas las pantallas | `bg-white dark:bg-ink` |
| **Tarjeta sólida** | Contenedores estándar y formularios | `bg-white border-ink/10 dark:bg-surface dark:border-white/10 rounded-[22px]` |
| **Tarjeta Glass** | Tarjetas de bolsillos, botones secundarios, teclas del `NumPad`, dock flotante | `bg-white/90 border-ink/10 dark:bg-surface/85 dark:border-white/10 rounded-[22px]` (+ `GlassBackdrop`) |
| **Tarjeta Hero (Gradiente)** | Balance del mes (`Inicio`) y disponible (`Bolsillos`) | Gradiente Blueberry (`heroLight` en claro, `hero` hacia `ink` en oscuro), `rounded-[28px]`, texto siempre en `white` |
| **Banner de alerta** | Aviso de presupuesto entre 50%–90% (`beer`) o >90% (`scarlet`) | `bg-beer/15 border-beer/40` o `bg-scarlet/15 border-scarlet/35 rounded-[20px]` |

> **Regla de implementación:** cualquier valor de color para gradientes o íconos debe salir de `lib/theme.ts` alineado con `tailwind.config.js` — nunca escribir códigos hex sueltos dentro de pantallas o componentes de negocio.

---

## 3. Paleta de colores oficial y reglas de contraste

### Tokens oficiales

| Token | Nombre | Hex | Nivel | Rol principal |
|---|---|---|---|---|
| `ink` | Deep Ink | `#07080B` | Dominante | Negro profundo OLED: fondo principal en modo oscuro y texto en modo claro |
| `surface` | Dark Surface | `#12141A` | Soporte dark | Tarjetas y superficies elevadas neutras en modo oscuro |
| `white` | White | `#F7F8FC` | Soporte light | Lienzo base en modo claro y texto principal en modo oscuro |
| `blueberry` | Blueberry | `#4886FF` | Dominante | Acción principal única por pantalla, gradiente Hero y acento en modo claro |
| `sunglow` | Sunglow | `#FFD231` | Dominante | Acento luminoso sobre negro profundo, barras `<50%` en oscuro y punto del logo |
| `beer` | Beer | `#FF881A` | Advertencia | Presupuestos entre `50%` y `90%` y acento cálido puntual |
| `scarlet` | Scarlet | `#FF2E4C` | Uso mínimo | Alerta crítica (`>90%` del presupuesto o excedido) y acciones destructivas |
| `mint` | Mint | `#22D38A` | Uso mínimo | Porción de `carryOver`, ahorro reservado del periodo anterior y signo `+` de ingresos |

### Reglas no negociables

- **Sin `navy` ni `lime`.** La paleta vive exclusivamente en los tokens oficiales de arriba.
- **`sunglow` únicamente sobre `ink` o `surface`.** Nunca usar texto o íconos `sunglow` directamente sobre `white`.
- **Sobre `blueberry`, el texto va siempre en `white`.**
- **`mint` y `scarlet` al mínimo.** Nunca usarlos como colores decorativos o fondos dominantes.
- **Umbrales de progreso consistentes:** `< 50%` saludable (`blueberry` en claro / `sunglow` en oscuro), `50%–90%` advertencia (`beer`), `> 90%` o excedido crítico (`scarlet`), y porción verde (`mint`) para `carryOver`.
- **Contraste mínimo WCAG AA** en todo texto interactivo e informativo.

---

## 4. Tipografía y montos en Córdobas (`C$`)

Usamos la tipografía sans-serif del sistema con **números tabulares (`tabular-nums`) obligatorios** en todos los montos para evitar saltos horizontales al digitar o desplazarse.

| Variante (`Text`) | Tamaño / Peso | Uso |
|---|---|---|
| `hero` | `36–40 px` · Bold · `tracking-tight` | Balance del mes, disponible en Bolsillos y monto en modales |
| `title` | `22–24 px` · Bold | Títulos de pantalla y encabezado de bolsillo |
| `subtitle` | `16–18 px` · SemiBold | Nombres de bolsillos y encabezados de tarjeta |
| `body` | `14–15 px` · Regular | Notas de movimientos y descripciones |
| `caption` | `12–13 px` · Regular | Fechas, subtítulos de fila y ayudas |
| `label` | `11–12 px` · SemiBold · uppercase | Etiquetas de sección y encabezados de grupo |
| `amount` | `15–16 px` · SemiBold · `tabular-nums` | Montos en filas de bolsillos y movimientos |

### Formato de moneda (`NIO` por defecto)

- Formato estándar: `C$1,250.50` (positivo), `-C$180.00` (gasto/negativo), generado siempre por `formatMoney()` en `domain/money.ts`.
- En montos `hero` (`HeroAmount`), los decimales (`.50`) se muestran ligeramente atenuados para dar jerarquía inmediata a los córdobas enteros.

---

## 5. Espaciado, radios y proporciones

Escala basada en múltiplos de **4 px**:

- **Margen horizontal de pantalla:** `20 px` (`px-5`).
- **Separación entre secciones:** `14–20 px` (`gap-3.5` / `gap-5`).
- **Separación entre tarjetas de una lista:** `12 px` (`gap-3`).
- **Radios:** Hero `28 px`, tarjetas glass `22 px`, dock inferior y accesos rápidos `rounded-full`.
- **Área táctil mínima:** `44×44 px` en todo elemento interactivo.

---

## 6. Mejoras de widgets adoptadas y propuestas futuras (Slides)

- **Adoptado (mínimo, sin alterar la identidad visual):** píldoras gemelas translúcidas de *Ingresos* y *Gastos* dentro del Hero Card de `Inicio`, y fila compacta de 3 accesos rápidos (`Gasto · Ingreso · Transferir`).
- **En revisión en Google Slides para M3:** selector de mes `< Dic 2026 >`, gráfico Donut por categoría con leyenda tabular y barras semanales L–D con tarjetas Bento de ahorro reservado.

---

## 7. Accesibilidad y movimiento

- Todos los textos soportan escalado de fuente del sistema sin romper tarjetas (`flex-wrap`, `shrink`).
- Botones de solo ícono siempre definen `accessibilityLabel` en español desde `i18n/es.ts`.
- Interacciones táctiles con físicas *spring* (`SpringPressable`) y hápticos sutiles (`expo-haptics`).
