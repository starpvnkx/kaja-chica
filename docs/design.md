# Diseño y Dirección Visual de Kaja Chica

Este documento define la **filosofía visual, el sistema de diseño y las reglas de componentes** de **Kaja Chica**. Sirve como referencia directa antes de construir cualquier primitivo en `components/ui/` o pantalla en `app/`.

> **Presentación visual, moodboard y paleta oficial (Google Slides):** [Kaja Chica — Sistema de Diseño y Dirección Visual](https://docs.google.com/presentation/d/19XBCLwlXGy6FIRWDg0f2ArFrm1Arr6cFyYmuwDhl01w/edit)
> Las imágenes de referencia y propuestas conceptuales viven en ese deck para mantener el repositorio liviano y centralizar las iteraciones visuales.

> Para la visión del producto ver [overview.md](overview.md). Para las capas y reglas técnicas ver [architecture.md](architecture.md).

---

## 1. Filosofía y principios de diseño

1. **Central de dinero + Contenedores de presupuesto.** `Inicio` muestra tu flujo real del mes (ingresos, gastos, balance y actividad reciente en `FlatList`), mientras `Bolsillos` agrupa tus límites de gasto por categoría (`Semanal`, `Quincenal` o `Mensual`).
2. **Menos de 5 segundos para registrar un movimiento.** Teclado numérico táctil → chip de bolsillo → guardar, más 3 accesos rápidos directos en `Inicio`.
3. **Editorial Negro + Blanco con acentos Neon Luxe dosificados.** El 85% de la interfaz vive en negro profundo (`#0D0303`) y blanco glacial (`#EFF8FF`) para máxima limpieza y contraste. **Rose (`#FF0055`)** actúa como acento puntual de identidad y **Volt (`#BBEF1F`)** como acento esporádico reservado para **transacciones positivas y progreso saludable**.
4. **Alertas claramente separadas del rosado.** `amber` (`#F59E0B`) señala presupuestos entre `50%–90%` y `flame` (`#FF4D1A`, rojo-naranja fuego) señala presupuestos `> 90%` / excedidos y acciones destructivas, evitando cualquier confusión visual con el acento `rose` (`#FF0055`).

---

## 2. Paleta oficial y roles

| Token | Nombre | Hex | Nivel | Rol principal |
|---|---|---|---|---|
| `ink` | Deep Obsidian | `#0D0303` | **Base dominante** | Fondo dark, Hero Card, CTA primario light, texto light |
| `surface` | Dark Surface | `#171112` | Base dark | Tarjetas y superficies elevadas en modo oscuro |
| `white` | Ice White | `#EFF8FF` | **Base dominante** | Lienzo light, CTA primario dark, tabs activos dark y texto dark |
| `rose` | Neon Rose | `#FF0055` | **Acento puntual** | Punto del logo `kaja chica.`, botón `+` flotante y destello sutil del Hero |
| `volt` | Acid Volt | `#BBEF1F` | **Esporádico (progreso/tx)** | Barras saludables `< 50%` (dark y Hero), ingresos positivos y `carryOver` |
| `amber` | Amber | `#F59E0B` | Advertencia | Presupuestos entre `50%` y `90%` |
| `flame` | Flame | `#FF4D1A` | Alerta crítica | Presupuestos `> 90%` / excedidos y acciones destructivas (distinto de `rose`) |

### Reglas no negociables

- **No saturar con `rose` ni `volt`.** Botones primarios y tabs activos usan alto contraste blanco/negro (`bg-ink`/`bg-white`), dejando que `rose` y `volt` brillen en puntos estratégicos.
- **`volt` únicamente sobre `ink` o `surface` (nunca texto `volt` directamente sobre `white`).** En modo claro, los montos positivos e íconos `volt` viven dentro de contenedores `bg-ink` o texto `ink`.
- **Cero códigos hex sueltos en pantallas o componentes:** todo sale de `tailwind.config.js` y `lib/theme.ts`.
- **Contraste mínimo WCAG AA** en ambos modos (Dark y Light).

---

## 3. Tipografía y accesibilidad

- Números tabulares (`tabular-nums`) obligatorios en todos los montos (`C$1,250.50`) vía `formatMoney()` en `domain/money.ts`.
- En `HeroAmount`, los decimales se muestran ligeramente atenuados para jerarquía instantánea.
- Área táctil mínima `44×44 px`, `accessibilityLabel` en español desde `i18n/es.ts` y físicas *spring* con hápticos sutiles (`expo-haptics`).
