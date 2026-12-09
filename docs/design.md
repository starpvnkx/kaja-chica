# Diseño y Dirección Visual de Kaja Chica

Este documento define la **filosofía visual, el sistema de diseño y las reglas de componentes** de **Kaja Chica**. Sirve como referencia directa antes de construir cualquier primitivo en `components/ui/` o pantalla en `app/`.

> **Presentación visual, moodboard v2 y propuestas de widgets (Google Slides):** [Kaja Chica — Sistema de Diseño y Dirección Visual](https://docs.google.com/presentation/d/19XBCLwlXGy6FIRWDg0f2ArFrm1Arr6cFyYmuwDhl01w/edit)
> Las imágenes de referencia y propuestas conceptuales viven en ese deck para mantener el repositorio liviano y centralizar las iteraciones visuales.

> Para la visión del producto ver [overview.md](overview.md). Para las capas y reglas técnicas ver [architecture.md](architecture.md).

---

## 1. Filosofía y principios de diseño

1. **Central de dinero + Contenedores de presupuesto.** `Inicio` muestra tu flujo real del mes (ingresos, gastos, balance y actividad reciente en `FlatList`), mientras `Bolsillos` agrupa tus límites de gasto por categoría (`Semanal`, `Quincenal` o `Mensual`).
2. **Menos de 5 segundos para registrar un movimiento.** El registro manual es consciente, nunca pesado. El flujo principal evita formularios largos: teclado numérico táctil → chip de bolsillo → guardar.
3. **Alto contraste limpio (Light & Deep Dark).** Combinamos un negro profundo (`ink #080A0F`) con blanco limpio (`white #F7F8FC`) y superficies suaves tipo *Liquid Glass* / minimalistas, elevando los números y eliminando el ruido visual.
4. **Semáforo semántico claro.** `Blueberry` (`#4886FF`) y `Sunglow` (`#FFD231`) guían la atención primaria y el progreso saludable (<50%), `Beer` (`#FF881A`) advierte entre 50% y 90%, `Scarlet Coral` (`#FF2E4C`) alerta con fuerza al superar el 90% o exceder el tope, y `Mint` (`#22D38A`) destaca ingresos y ahorro (`carryOver`).

---

## 2. Dirección estética v2: FinTech Limpio + Alto Contraste

Evolución basada en el moodboard v2 en Google Slides (fintech luminoso en modo claro + negro profundo OLED en modo oscuro, con acentos **Blueberry**, **Sunglow**, **Beer** y **Scarlet Coral**):

### Superficies

| Superficie | Uso | Receta NativeWind / Expo |
|---|---|---|
| **Lienzo base** | Fondo de todas las pantallas | `bg-white dark:bg-ink` |
| **Tarjeta sólida** | Contenedores estándar y formularios | `bg-white border-ink/10 dark:bg-navy dark:border-white/10 rounded-[22px]` |
| **Tarjeta Glass** | Tarjetas de bolsillos, botones secundarios, teclas del `NumPad`, dock flotante | `bg-white/90 border-ink/10 dark:bg-navy/60 dark:border-white/15 rounded-[22px]` (+ `GlassBackdrop`) |
| **Tarjeta Hero (Gradiente)** | Balance del mes (`Inicio`) y disponible (`Bolsillos`) | Gradiente Blueberry (`heroLight` en claro, `hero` hacia `ink` en oscuro), `rounded-[28px]`, texto siempre en `white` |
| **Banner de alerta** | Aviso de presupuesto entre 50%–90% (`amber`) o >90% (`coral`) | `bg-amber/15 border-amber/40` o `bg-coral/15 border-coral/35 rounded-[20px]` |

> **Regla de implementación:** cualquier valor de color para gradientes o íconos debe salir de `lib/theme.ts` alineado con `tailwind.config.js` — nunca escribir códigos hex sueltos dentro de pantallas o componentes de negocio.

---

## 3. Paleta de colores v2 y reglas de contraste

### Tokens base

| Token | Nombre visual | Hex | Rol principal | Opacidades de apoyo recomendadas |
|---|---|---|---|---|
| `ink` | Deep Ink | `#080A0F` | Negro profundo: fondo principal (modo oscuro) y texto en modo claro | `bg-ink/80` (overlays) |
| `navy` | Dark Surface | `#131720` | Superficies elevadas y tarjetas en modo oscuro | `bg-navy/60` (glass), `bg-navy/90` (modales) |
| `royal` | Blueberry | `#4886FF` | Acción principal única por pantalla, gradiente hero y acento en modo claro | `bg-royal/15` (chips e íconos) |
| `lime` | Sunglow | `#FFD231` | Acento luminoso en modo oscuro: barras saludables, selección activa y punto del logo | `bg-lime/15` (squircle), `border-lime/40` |
| `amber` | Beer | `#FF881A` | Advertencia cálida cuando el presupuesto usado está entre 50% y 90% | `bg-amber/15`, `border-amber/40` |
| `emerald` | Mint | `#22D38A` | Ingresos positivos, porción visual de `carryOver` y ahorro reservado | `bg-emerald/15`, `border-emerald/40` |
| `white` | White | `#F7F8FC` | Texto principal sobre fondos oscuros y lienzo base en modo claro | `text-white/70`, `border-white/15` |
| `coral` | Scarlet Coral | `#FF2E4C` | Alerta crítica (>90% del presupuesto o excedido) y acciones destructivas | `bg-coral/15`, `border-coral/35` |

### Reglas no negociables

- **Soporte dual (Deep Dark + Clean Light)** con variantes `dark:` y persistencia en SQLite.
- **`lime` (Sunglow) únicamente sobre `ink` o `navy`.** Nunca usar texto o íconos `lime` directamente sobre `white`.
- **Sobre `royal` (Blueberry), el texto va siempre en `white`.**
- **Una sola acción principal (`royal`) por pantalla.** Las demás acciones usan variante secundaria (glass) o ghost.
- **Umbrales de progreso consistentes:** `< 50%` saludable (`royal`/`lime`), `50%–90%` advertencia (`amber` Beer), `> 90%` o excedido crítico (`coral` Escarlata), y porción verde (`emerald` Mint) para `carryOver`.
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
- **Separación entre secciones:** `16–20 px` (`gap-4` / `gap-5`).
- **Separación entre tarjetas de una lista:** `12 px` (`gap-3`).
- **Radios:** Hero `28 px`, tarjetas glass `22 px`, dock inferior y segmented controls `rounded-full`.
- **Área táctil mínima:** `44×44 px` en todo elemento interactivo.

---

## 6. Propuestas de evolución de widgets y componentes (en revisión en Slides)

> Estas propuestas están documentadas visualmente en las diapositivas finales del Google Slides para validar antes de implementar cambios estructurales en los widgets:

1. **Home "Sky & Clean"**: encabezado degradado Blueberry hacia el lienzo, píldoras gemelas compactas de *Ingresos* y *Gastos* del mes, fila horizontal de 4 acciones rápidas circulares (*Gasto · Ingreso · Transferir · Bolsillos*) y lista minimalista con íconos en cuadros pastel suaves.
2. **Bolsillos "Spending Limits + Savings Goals"**: barras de progreso con trama diagonal para la zona disponible, semáforo `Blueberry/Sunglow → Beer → Scarlet`, y separación visual entre *Límites de gasto* y *Ahorro reservado*.
3. **Estadísticas M3 "Donut & High-Contrast Bento"**: selector de mes `< Dic 2026 >`, gráfico Donut por categoría con leyenda tabular alineada a la derecha, barras semanales minimalistas en negro profundo / Blueberry y bento grid de desglose por categoría.

---

## 7. Accesibilidad y movimiento

- Todos los textos soportan escalado de fuente del sistema sin romper tarjetas (`flex-wrap`, `shrink`).
- Botones de solo ícono siempre definen `accessibilityLabel` en español desde `i18n/es.ts`.
- Interacciones táctiles con físicas *spring* (`SpringPressable`) y hápticos sutiles (`expo-haptics`).
