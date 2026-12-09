# Diseño y Dirección Visual de Kaja Chica

Este documento define la **filosofía visual, el sistema de diseño y las reglas de componentes** de **Kaja Chica**. Sirve como referencia directa antes de construir cualquier primitivo en `components/ui/` o pantalla en `app/`.

> **Presentación visual, moodboard y propuestas de widgets (Google Slides):** [Kaja Chica — Sistema de Diseño y Dirección Visual](https://docs.google.com/presentation/d/19XBCLwlXGy6FIRWDg0f2ArFrm1Arr6cFyYmuwDhl01w/edit)
> Las imágenes de referencia y propuestas conceptuales viven en ese deck para mantener el repositorio liviano y centralizar las iteraciones visuales.

> Para la visión del producto ver [overview.md](overview.md). Para las capas y reglas técnicas ver [architecture.md](architecture.md).

---

## 1. Filosofía y principios de diseño

1. **Central de dinero + Contenedores de presupuesto.** `Inicio` muestra tu flujo real del mes (ingresos, gastos, balance y actividad reciente en `FlatList`), mientras `Bolsillos` agrupa tus límites de gasto por categoría (`Semanal`, `Quincenal` o `Mensual`).
2. **Menos de 5 segundos para registrar un movimiento.** Teclado numérico táctil → chip de bolsillo → guardar, más 3 accesos rápidos directos en `Inicio`.
3. **Estética Golden + Black + Crisp White (sin azul).** Negro OLED profundo (`ink #07080B`), blanco editorial nítido (`white #F8F9FB`) y **Sunglow Gold** (`#FFD231`) como color primario protagonista — inspiración metalizada *Obsidian & Gold*.
4. **Semáforo sobrio y dosificado.** `< 50%` saludable (`ink` en claro / `sunglow` en oscuro y en Hero), `50%–90%` advertencia (`beer #FF881A`), y tanto `scarlet` (`#FF2E4C`) como `mint` (`#22D38A`) al mínimo: `scarlet` solo para `> 90%` / excedido y acciones destructivas, `mint` solo para `carryOver`, ahorro reservado y signo `+` en ingresos.

---

## 2. Superficies (Obsidian Dark & Crisp Light)

| Superficie | Uso | Receta NativeWind / Expo |
|---|---|---|
| **Lienzo base** | Fondo de todas las pantallas | `bg-white dark:bg-ink` |
| **Tarjeta sólida** | Contenedores estándar y formularios | `bg-white border-ink/10 dark:bg-surface dark:border-white/10 rounded-[22px]` |
| **Tarjeta Glass** | Tarjetas de bolsillos, botones secundarios, teclas del `NumPad`, dock flotante | `bg-white/95 border-ink/10 dark:bg-surface/85 dark:border-white/10 rounded-[22px]` (+ `GlassBackdrop`) |
| **Tarjeta Hero (Obsidian Gold)** | Balance del mes (`Inicio`) y disponible (`Bolsillos`) | Gradiente negro obsidian con destello sutil dorado (`#242015 → #121318 → #07080B`), línea superior especular `sunglow/55`, texto en `white` + acentos `sunglow` |
| **CTA Primario** | Acción principal única por pantalla | `bg-ink` texto `white` en claro · `bg-sunglow` texto `ink` en oscuro; botón `+` flotante en `bg-sunglow` con `+` en `ink` |

> **Regla de implementación:** cualquier valor de color para gradientes o íconos debe salir de `lib/theme.ts` alineado con `tailwind.config.js` — nunca escribir códigos hex sueltos dentro de pantallas o componentes de negocio.

---

## 3. Paleta de colores oficial y reglas de contraste

### Tokens oficiales

| Token | Nombre | Hex | Nivel | Rol principal |
|---|---|---|---|---|
| `ink` | Deep Ink | `#07080B` | **Dominante** | Negro profundo OLED: fondo dark, Hero Obsidian, CTA primario light y texto light |
| `surface` | Dark Surface | `#121318` | Soporte dark | Tarjetas y superficies elevadas neutras en modo oscuro |
| `white` | Crisp White | `#F8F9FB` | **Dominante** | Lienzo limpio en modo claro, tabs activos dark, texto dark y acentos editoriales |
| `sunglow` | Sunglow Gold | `#FFD231` | **Primario** | Color protagonista: CTA dark, botón `+` flotante, acento Hero, barras `< 50%` dark y punto del logo |
| `beer` | Beer | `#FF881A` | Advertencia | Presupuestos `50%–90%` y acento cálido secundario |
| `scarlet` | Scarlet | `#FF2E4C` | Uso mínimo | Alerta crítica (`> 90%` del presupuesto o excedido) y acciones destructivas |
| `mint` | Mint | `#22D38A` | Uso mínimo | Porción de `carryOver`, ahorro reservado del periodo anterior y signo `+` de ingresos |

### Reglas no negociables

- **Sin azul (`blueberry`/`royal`), sin `navy` y sin `lime`.** La identidad es 100% **Golden + Black + Crisp White**.
- **`sunglow` como texto/ícono únicamente sobre `ink` o `surface`; sobre `white` se usa siempre como fondo/píldora con texto `ink` o dentro de contenedores `bg-ink`.**
- **`mint` y `scarlet` al mínimo.** Nunca usarlos como colores decorativos o fondos dominantes.
- **Umbrales de progreso consistentes:** `< 50%` saludable (`ink` en claro / `sunglow` en oscuro y en Hero), `50%–90%` advertencia (`beer`), `> 90%` o excedido crítico (`scarlet`), y porción verde (`mint`) para `carryOver`.
- **Contraste mínimo WCAG AA** en todo texto interactivo e informativo.

---

## 4. Tipografía y montos en Córdobas (`C$`)

Usamos la tipografía sans-serif del sistema con **números tabulares (`tabular-nums`) obligatorios** en todos los montos para evitar saltos horizontales al digitar o desplazarse.

- Formato estándar: `C$1,250.50` (positivo), `-C$180.00` (gasto/negativo), generado siempre por `formatMoney()` en `domain/money.ts`.
- En montos `hero` (`HeroAmount`), los decimales (`.50`) se muestran ligeramente atenuados para dar jerarquía inmediata a los córdobas enteros.

---

## 5. Accesibilidad y movimiento

- Todos los textos soportan escalado de fuente del sistema sin romper tarjetas (`flex-wrap`, `shrink`).
- Botones de solo ícono siempre definen `accessibilityLabel` en español desde `i18n/es.ts`.
- Interacciones táctiles con físicas *spring* (`SpringPressable`) y hápticos sutiles (`expo-haptics`).
