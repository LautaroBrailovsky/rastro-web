# Rastro web

La web de Rastro, la app de compraventa de segunda mano, hecha con React + TypeScript (Vite), Redux Toolkit (RTK Query), React Router y React Hook Form + Zod.

## Cómo arrancarla

```bash
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:3001
npm run api            # json-server en http://localhost:3001
npm run dev            # la web en http://localhost:5173
```

`npm run api` y `npm run dev` van cada uno en su terminal. Si `db.json` se llena de pruebas, cópiale encima `db.initial.json`.

## Qué hace

| Ruta | Página |
| --- | --- |
| `/` | Anuncios, con filtros de categoría, ciudad y precio máximo (guardados en la URL) |
| `/listings/:id` | Ficha del anuncio con sus ofertas. Los demás ofertan; el vendedor cambia el precio o lo borra |
| `/listings/new` | Publicar un anuncio a nombre del usuario actual |
| cualquier otra | Página no encontrada |

El usuario actual se elige en el desplegable **Soy** de la cabecera y se guarda en `localStorage`.

## Capturas

**Listado filtrado por Móviles**

![Listado](docs/listado.jpg)

**Ficha de un anuncio de otra persona: formulario de oferta**

![Ficha](docs/ficha.jpg)

**Ficha de un anuncio propio: panel del vendedor**

![Panel del vendedor](docs/panel-vendedor.jpg)

## Scripts

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo de Vite |
| `npm run api` | json-server con `db.json` en el puerto 3001 |
| `npm run lint` | oxlint |
| `npm run build` | Comprueba los tipos y genera `dist/` |
