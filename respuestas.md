# Respuestas — La web de Rastro con React

## Pregunta 1 (copia de URLSearchParams)

`searchParams` es estado de React Router, y el estado no se cambia: se crea uno nuevo. Si hiciera `searchParams.set(...)` cambiaría el mismo objeto, React no se enteraría de que hay algo nuevo y la URL no se actualizaría. Con `new URLSearchParams(searchParams)` hago una copia, la cambio y se la paso a `setSearchParams`, que sí actualiza la URL y vuelve a pintar la página.

## Pregunta 2 (OfferForm y OfferList)

Por los tags de RTK Query. `getOffers` dice que da datos de tipo `"Offer"` (`providesTags`) y `createOffer` dice que los deja viejos (`invalidatesTags: ["Offer"]`). Cuando el POST sale bien, RTK Query vuelve a pedir las ofertas solo, y `OfferList`, que usa `useGetOffersQuery`, recibe la lista nueva sin que los dos componentes se hablen.

## Pregunta 3 (cambiar de usuario en la ficha)

Si elijo al vendedor, el formulario de oferta desaparece y sale "Tu anuncio" con el precio y el botón de borrar; si elijo a otra persona, vuelve el formulario. La ficha se entera porque usa `useCurrentUser()`: cuando cambia el valor del `CurrentUserProvider`, React vuelve a pintar todos los componentes que leen ese Context. El anuncio no se vuelve a pedir (en la pestaña Red no sale ninguna petición nueva): `useGetListingQuery(id)` tiene el mismo id y RTK Query usa lo que ya tiene en caché.
