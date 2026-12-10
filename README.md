# Rastro web

La web de Rastro, la app de compraventa de segunda mano, hecha con React + TypeScript (Vite), Redux Toolkit (RTK Query), React Router y React Hook Form + Zod.

- Web (Netlify): https://rastro-lautarobrailovsky.netlify.app
- API (Render): https://api-rastro-lautarobrailovsky.onrender.com/api

La API está en el plan gratis de Render: si lleva un rato sin usarse, la primera petición tarda un poco.

## Cómo arrancarla

```bash
npm install
cp .env.example .env   # y cambia VITE_API_URL a http://localhost:3001 para usar json-server
npm run api            # json-server en http://localhost:3001
npm run dev            # la web en http://localhost:5173
```

`npm run api` y `npm run dev` van cada uno en su terminal. Si `db.json` se llena de pruebas, cópiale encima `db.initial.json`.

### Con la API de verdad (`api-rastro`)

Desde la versión 2 la web usa mi API de Express + MongoDB (la versión con json-server está en la etiqueta `v1-json-server`).

```bash
# en api-rastro, con MongoDB arrancado
npm run dev            # API en http://localhost:3000
```

En `.env` de esta web: `VITE_API_URL=http://localhost:3000/api`. La API solo deja entrar al origen de `CORS_ORIGIN` (por defecto `http://localhost:5173`).

En producción, `VITE_API_URL` se configura en Netlify con la dirección de la API en Render, y `CORS_ORIGIN` en Render con la dirección de Netlify.

## Qué hace

| Ruta | Página |
| --- | --- |
| `/` | Anuncios, con filtros de categoría, ciudad y precio máximo (guardados en la URL) |
| `/listings/:id` | Ficha del anuncio con sus ofertas. Los demás ofertan; el vendedor cambia el precio o lo borra |
| `/listings/new` | Publicar un anuncio a nombre del usuario actual |
| cualquier otra | Página no encontrada |

El usuario actual se elige en el desplegable **Soy** de la cabecera y se guarda en `localStorage`.

## Capturas

Hechas en la web publicada en Netlify.

**Listado filtrado por Móviles hasta 200 €**

![Listado](docs/listado.jpg)

**Ficha como comprador (Sara López): formulario de oferta**

![Ficha como comprador](docs/ficha-comprador.jpg)

**Ficha como vendedor (Luis Martín): cambiar precio y borrar**

![Ficha como vendedor](docs/ficha-vendedor.jpg)

**Publicar un anuncio (Hugo Sanz)**

![Publicar](docs/publicar.jpg)

**El anuncio publicado sale el primero del listado**

![Anuncio publicado](docs/anuncio-publicado.jpg)

## Scripts

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo de Vite |
| `npm run api` | json-server con `db.json` en el puerto 3001 |
| `npm run lint` | oxlint |
| `npm run build` | Comprueba los tipos y genera `dist/` |
