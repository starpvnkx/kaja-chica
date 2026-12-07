# kaja chica.

> Tu dinero, dividido en bolsillos.

Aplicación móvil local-first construida con **Expo**, **React Native (TypeScript)**, **Expo Router**, **NativeWind** y **SQLite + Drizzle ORM**.

## Requisitos previos

- **Node.js LTS** (v22 recomendado) y **npm**
- App **Expo Go** instalada en tu teléfono físico (Android o iOS)

## Instalación

```bash
npm install
```

## Ejecutar en desarrollo

```bash
npx expo start
```

Escanea el código QR con **Expo Go** (Android) o la cámara (iOS) asegurándote de estar en la misma red Wi-Fi.

## Scripts disponibles

| Comando                | Descripción                                                              |
| ---------------------- | ------------------------------------------------------------------------ |
| `npm start`            | Inicia el servidor de desarrollo de Expo (`expo start`).                 |
| `npm run android`      | Abre la app en un emulador o dispositivo Android.                        |
| `npm run ios`          | Abre la app en simulador iOS (requiere macOS).                           |
| `npm run lint`         | Ejecuta ESLint sobre el proyecto.                                        |
| `npm run format`       | Formatea el código con Prettier.                                         |
| `npm run format:check` | Verifica el formato sin modificar archivos.                              |
| `npm run typecheck`    | Verifica tipos con TypeScript (`tsc --noEmit`).                          |
| `npm test`             | Ejecuta la suite de pruebas con Jest (`jest-expo`).                      |
| `npm run db:generate`  | Genera migraciones de SQLite a partir de `db/schema.ts` con Drizzle Kit. |

## Documentación

- [Visión general del producto](docs/overview.md)
- [Diseño y dirección visual](docs/design.md)
- [Arquitectura y convenciones](docs/architecture.md)
- [Roadmap y milestones](docs/roadmap.md)
