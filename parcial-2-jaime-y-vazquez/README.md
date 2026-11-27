# Tiendanime 漫

Tienda de mangas con tomos de **Panini**, **Ivrea** y **Ovni Press**.
Trabajo Práctico – Segundo Parcial. Hecho con **Vue 3 + Vite**, **Vue Router**, **Firebase Hosting** y **Gemini (Firebase AI Logic)**.

## Integrantes

| Integrante | Rol |
| --- | --- |
| Vazquez joaquin
| Jime emilio

## Tema y API

- **Tema:** una tienda de mangas ficticia, Tiendanime, con tres editoriales.
- **API:** [AniList](https://docs.anilist.co/) (pública, gratuita y sin API key).
- Las editoriales, los precios y el stock **son de ejemplo**: la app los genera a partir del `id` de cada manga.

## URL pública

🔗 https://tiendanime-1ea70.web.app

## Cómo correrlo

Hace falta Node.js 18 o superior.

```bash
npm install
copy .env.example .env
npm run dev
```

La app queda en <http://localhost:5173>. Antes de `npm run dev` hay que completar el archivo `.env` (ver abajo).

Para publicar:

```bash
npm run build
firebase deploy --only hosting
```

## Variables de entorno

Van en el archivo `.env` (no se sube a GitHub). Los valores salen de Firebase Console → Configuración del proyecto → tu app web.

| Variable | Qué es |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | Clave de la app web de Firebase (no es la de Gemini) |
| `VITE_FIREBASE_AUTH_DOMAIN` | Dominio de autenticación |
| `VITE_FIREBASE_PROJECT_ID` | ID del proyecto |
| `VITE_FIREBASE_STORAGE_BUCKET` | Bucket de Storage |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Sender ID |
| `VITE_FIREBASE_APP_ID` | ID de la app web |
| `VITE_GEMINI_MODEL` | _(opcional)_ Modelo de Gemini, por defecto `gemini-2.5-flash` |

La API key de Gemini **no está en el código**: la administra Firebase.

## Inteligencia artificial

Usamos **Gemini con Firebase AI Logic** (`firebase/ai`), con el proyecto en plan Spark y sin facturación.

- **Asistente Otaku** (`/asistente`): recomienda mangas a partir de un pedido en texto libre, usando como contexto los mangas que la app ya cargó.
- **Traducción de sinopsis** en la página de detalle.
- Si se alcanza el límite gratuito, la app muestra un mensaje claro.

## Capturas

| Móvil (375 px) | Escritorio |
| --- | --- |
| ![Inicio móvil](docs/capturas/inicio-movil.png) | ![Inicio escritorio](docs/capturas/inicio-escritorio.png) |
| ![Catálogo móvil](docs/capturas/catalogo-movil.png) | ![Catálogo escritorio](docs/capturas/catalogo-escritorio.png) |
| ![Detalle móvil](docs/capturas/detalle-movil.png) | ![Detalle escritorio](docs/capturas/detalle-escritorio.png) |
| ![Asistente móvil](docs/capturas/asistente-movil.png) | ![Asistente escritorio](docs/capturas/asistente-escritorio.png) |

## Rutas

| Ruta | Pantalla |
| --- | --- |
| `/` | Inicio |
| `/catalogo?q=&genero=&editorial=&orden=` | Catálogo con búsqueda y filtros en la URL |
| `/detalle/:id` | Detalle de un manga |
| `/favoritos` | Favoritos |
| `/asistente` | Asistente con IA |
| cualquier otra | Vuelve al inicio con un aviso |

## Dónde está cada requisito

| Requisito | Dónde |
| --- | --- |
| Lista en el inicio con `fetch` | `InicioView.vue`, `services/anilist.js` |
| Búsqueda por nombre | `CatalogoView.vue`, `BuscadorManga.vue` |
| Detalle `/detalle/:id` | `DetalleView.vue` |
| Filtro por género | `FiltrosCatalogo.vue` |
| Favoritos con `localStorage` | `useFavoritos.js`, `FavoritosView.vue` |
| Mobile first (375 px) | `src/styles/` (cortes en 640, 768 y 1024 px) |
| Carga y error con reintento | `SkeletonGrid`, `EstadoError` |
| Firebase Hosting | `firebase.json` (las rutas funcionan al recargar) |
| Módulo de IA | `services/ia.js`, `AsistenteView.vue` |
| Router avanzado | `router/index.js`, `App.vue` |
| Computed, watch, debounce, carga incremental | `CatalogoView.vue`, `useDebounce.js` |
| Animación de lista | `<transition-group>` en `FavoritosView.vue` |

## Estructura

Todo el CSS está en `src/styles/`; los componentes `.vue` solo tienen `<script>` y `<template>`.

```
src/
├─ views/        una pantalla por ruta
├─ components/   piezas reutilizables
├─ composables/  lógica compartida (favoritos, debounce, etc.)
├─ services/     API de mangas e IA
├─ router/       rutas
├─ config/       entorno, Firebase, editoriales
├─ utils/        formato y datos de ejemplo
└─ styles/       CSS separado por responsabilidad
```

## Créditos

Datos de [AniList](https://anilist.co). Tipografías: Dela Gothic One y DM Sans. Proyecto académico.