# Respuestas — La web de Rastro con React

## Pregunta 1 (copia de URLSearchParams)

`searchParams` es estado de React Router, y el estado no se cambia: se crea uno nuevo. Si hiciera `searchParams.set(...)` cambiaría el mismo objeto, React no se enteraría de que hay algo nuevo y la URL no se actualizaría. Con `new URLSearchParams(searchParams)` hago una copia, la cambio y se la paso a `setSearchParams`, que sí actualiza la URL y vuelve a pintar la página.

## Pregunta 2 (OfferForm y OfferList)

Por los tags de RTK Query. `getOffers` dice que da datos de tipo `"Offer"` (`providesTags`) y `createOffer` dice que los deja viejos (`invalidatesTags: ["Offer"]`). Cuando el POST sale bien, RTK Query vuelve a pedir las ofertas solo, y `OfferList`, que usa `useGetOffersQuery`, recibe la lista nueva sin que los dos componentes se hablen.

## Pregunta 3 (cambiar de usuario en la ficha)

Si elijo al vendedor, el formulario de oferta desaparece y sale "Tu anuncio" con el precio y el botón de borrar; si elijo a otra persona, vuelve el formulario. La ficha se entera porque usa `useCurrentUser()`: cuando cambia el valor del `CurrentUserProvider`, React vuelve a pintar todos los componentes que leen ese Context. El anuncio no se vuelve a pedir (en la pestaña Red no sale ninguna petición nueva): `useGetListingQuery(id)` tiene el mismo id y RTK Query usa lo que ya tiene en caché.

## Pregunta 4 (CORS: métodos y cabeceras)

Cuando la web hace una petición que no es "simple" (un PATCH, un DELETE o un POST con `Content-Type: application/json`), el navegador primero pregunta a la API con un `OPTIONS` si la deja hacerla, y solo la manda si la respuesta incluye ese método y esa cabecera. Sin PATCH en `Access-Control-Allow-Methods` fallaría "Guardar precio"; sin DELETE, "Borrar anuncio"; y sin `Content-Type` en `Access-Control-Allow-Headers` fallarían ofertar y publicar, porque mandan JSON.

## Pregunta 5 (visitas y caché)

Al volver a la ficha, RTK Query ya tiene ese anuncio en caché (`getListing` con el mismo id) y lo enseña sin volver a llamar a la API, así que el `GET /listings/:id` que suma la visita no se hace. Al recargar la página la caché se pierde, la web vuelve a pedir el anuncio y la API suma 1. Lo comprobé con el Seat: 343 al entrar, 343 al volver desde el listado y 344 al recargar.

## Diario de errores

Al conectar la web con mi API en local (`api-rastro` con `npm run dev` y MongoDB de Docker). Los arreglos se hicieron con Claude Code: cada vez miré primero la pestaña Red y la consola y comparé con la ruta de mi API.

| Qué vi (síntoma y código) | Causa | Cómo lo arreglé (fichero) | Qué le pregunté a la IA |
|---|---|---|---|
| "No se han podido cargar los anuncios." En la consola: `blocked by CORS policy: The 'Access-Control-Allow-Origin' header has a value 'http://localhost:5173'` | Mi web corría en el puerto 5175 y la API solo dejaba entrar a `CORS_ORIGIN`, que por defecto es 5173 | Arranqué la API con `CORS_ORIGIN=http://localhost:5175` (sin tocar código: el origen sale de la variable) | Qué significa el error de CORS. Buena a la primera: el origen no coincidía |
| Las tarjetas iban a `/listings/undefined` y en la consola salía el aviso `Each child in a list should have a unique "key" prop` | Mi API (MongoDB) devuelve el id como `_id` y la web usa `id` | En `src/app/api.ts`, `transformResponse` con `withId` en `getListings`, `getListing` y `createListing`: cambia `_id` por `id` en un solo sitio | Por qué el id llega `undefined`. Buena a la primera |
| Móviles con máximo 200 € enseñaba también el iPhone (380 €). La petición salía como `?price:lte=200` | `price:lte` es de json-server; mi API filtra con `maxPrice` y lo demás lo ignora | En `getListings` (`src/app/api.ts`) el parámetro pasa a ser `maxPrice`; quité `_sort` porque mi API ya ordena por fecha | Sin IA: se veía en la pestaña Red |
| "No se han podido cargar las ofertas." En Red: `GET /api/offers?listingId=...` → 404 `No existe la ruta` | Mi API da las ofertas de un anuncio en `GET /api/listings/:id/offers`, no en `/offers?listingId=` | `getOffers` en `src/app/api.ts` usa la ruta nueva y con `transformResponse` saca `listingId` de `listing.id`, cambia `_id` por `id` y ordena de más nueva a más vieja | Cómo adaptar la respuesta al tipo `Offer`. Buena, pero comprobé el orden en el navegador porque la API no ordena las ofertas |
| Ofertar daba `buyerId no tiene un formato válido` (400) | La web mandaba la oferta entera como con json-server (`buyer`, `status`, `createdAt`) y mi `POST /offers` espera `{ listingId, buyerId, amount }` | `NewOffer` en `src/app/types.ts` y `OfferForm.tsx` manda `buyerId: user.id` | Qué campos espera mi ruta. Buena a la primera |
| Publicar daba `sellerId no tiene un formato válido` (400) | Igual que la oferta: mi `POST /listings` pone el estado, las visitas, la fecha y el vendedor; solo quiere `sellerId` | `NewListing` en `src/app/types.ts` y `NewListingPage.tsx` manda `{ ...data, sellerId: user.id }` | Sin IA: era el mismo caso que la fila anterior |
| (Corrección del profe) Si fallaba el borrado de un anuncio no salía nada: el botón "Borrar anuncio" no hacía nada y el error solo estaba en la consola | En `remove()` llamaba a `deleteListing(...).unwrap()` sin `try/catch`. `unwrap()` lanza si la API responde mal y nadie lo capturaba, así que la función se cortaba | `SellerPanel.tsx`: `try/catch` en `remove()` y `setError(getErrorMessage(e))`, igual que en `savePrice` | Que me explicara la corrección. Idea: cada vez que uso `.unwrap()`, pensar qué ve el usuario si falla |
