import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { Listing, ListingFilters, ListingSummary, NewListing, NewOffer, Offer } from "./types";

// Mi API (MongoDB) llama al id "_id". El resto de la web usa "id": lo cambiamos aquí, en un solo sitio
type FromApi<T extends { id: string }> = Omit<T, "id"> & { _id: string };

function withId<T extends { id: string }>({ _id, ...rest }: FromApi<T>): T {
  return { ...rest, id: _id } as unknown as T;
}

// Así devuelve mi API una oferta
type ApiOffer = Omit<Offer, "id" | "listingId"> & {
  _id: string;
  listing: { id: string; title: string; price: number };
};

export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({ baseUrl: import.meta.env.VITE_API_URL }),
  tagTypes: ["Listing", "Offer"],
  endpoints: (builder) => ({
    // GET /listings?category=Cars&city=Valencia&maxPrice=500
    getListings: builder.query<ListingSummary[], ListingFilters>({
      query: ({ category, city, maxPrice }) => ({
        url: "/listings",
        // params: RTK Query monta el ?category=...&city=... (y se salta los que son undefined)
        // Mi API filtra el precio con maxPrice y ya los devuelve del más nuevo al más viejo
        params: { category, city, maxPrice },
      }),
      transformResponse: (listings: FromApi<ListingSummary>[]) => listings.map(withId),
      providesTags: ["Listing"],
    }),

    // GET /listings/670000000000000000000001
    getListing: builder.query<Listing, string>({
      query: (id) => `/listings/${id}`,
      transformResponse: (listing: FromApi<Listing>) => withId(listing),
      providesTags: ["Listing"],
    }),

    // GET /listings/670000000000000000000001/offers
    getOffers: builder.query<Offer[], string>({
      query: (listingId) => `/listings/${listingId}/offers`,
      // Cada oferta trae una copia del anuncio en listing: { id, title, price }
      transformResponse: (offers: ApiOffer[]) =>
        offers
          .map(({ _id, listing, ...rest }) => ({ ...rest, id: _id, listingId: listing.id }))
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt)), // las más nuevas primero
      providesTags: ["Offer"],
    }),

    // POST /offers con { listingId, buyerId, amount }
    createOffer: builder.mutation<Offer, NewOffer>({
      query: (newOffer) => ({ url: "/offers", method: "POST", body: newOffer }),
      invalidatesTags: ["Offer"], // las listas de ofertas están viejas: se vuelven a pedir
    }),

    // POST /listings con { title, description, price, category, city, sellerId }
    createListing: builder.mutation<Listing, NewListing>({
      query: (newListing) => ({ url: "/listings", method: "POST", body: newListing }),
      transformResponse: (listing: FromApi<Listing>) => withId(listing), // para navegar a su ficha
      invalidatesTags: ["Listing"],
    }),

    // PATCH /listings/:id (solo el precio)
    updatePrice: builder.mutation<Listing, { id: string; price: number }>({
      query: ({ id, price }) => ({ url: `/listings/${id}`, method: "PATCH", body: { price } }),
      invalidatesTags: ["Listing"],
    }),

    // DELETE /listings/:id. No usamos lo que devuelve: void
    deleteListing: builder.mutation<void, string>({
      query: (id) => ({ url: `/listings/${id}`, method: "DELETE" }),
      invalidatesTags: ["Listing"],
    }),
  }),
});

export const {
  useGetListingsQuery,
  useGetListingQuery,
  useGetOffersQuery,
  useCreateOfferMutation,
  useCreateListingMutation,
  useUpdatePriceMutation,
  useDeleteListingMutation,
} = api;
