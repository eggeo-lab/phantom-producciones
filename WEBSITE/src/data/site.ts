/** Datos de contacto entregados por el cliente (ASSETS/Redes) y datos públicos verificados. */
export const CONTACT = {
  email: "phantomprod.ar@gmail.com",
  instagram: { handle: "@phantomprod.ar", url: "https://www.instagram.com/phantomprod.ar/" },
  // Número confirmado: +54 9 3571 69-0686. WhatsApp exige el 9 para celulares argentinos en enlaces wa.me.
  whatsapp: { label: "+54 3571 690686", url: "https://wa.me/5493571690686" },
  city: "Córdoba",
} as const;

/** Crédito de diseño y desarrollo en el pie. */
export const STUDIO = { name: "EGGEO", url: "https://www.eggeo.com.ar/" } as const;

export type PackId = "winslow" | "swan" | "phantom" | "custom";

export type TrackSlug = "si-me-das-a-elegir" | "esperandote" | "en-la-ciudad" | "entendeme";
export type Version = "a" | "b";

export interface Track {
  slug: TrackSlug;
  title: string;
  artist: string;
  album?: string;
  year: number;
  spotify: string;
  /** personas que el cliente pidió nombrar en la producción */
  guests?: string[];
  /** tinta y fondo de la lámina */
  ink: [ink: string, ground: string];
}

/** Nombres indicados por el cliente el 16 de diciembre de 2026. */
const LAVANDA = ["Ismael Salguero", "Gianna Degliantoni"];

/** Títulos, artistas, álbum y año verificados en Spotify. */
export const TRACKS: Track[] = [
  { slug: "si-me-das-a-elegir", title: "Si me das a elegir", artist: "Joaquin Mineti", year: 2026, spotify: "https://open.spotify.com/track/1jGJxxnaxvssioDIXMsNdN", ink: ["#000000", "#fe4101"] },
  { slug: "en-la-ciudad", title: "En la ciudad", artist: "Lavanda Ámbar", album: "Tiempos Lentos", year: 2025, spotify: "https://open.spotify.com/track/3VimY5K9R0rhSKm40hWEMe", guests: LAVANDA, ink: ["#f4f3ef", "#275a93"] },
  { slug: "esperandote", title: "Esperándote", artist: "Joaquin Mineti", year: 2026, spotify: "https://open.spotify.com/track/04RWC2aZS9MQoMPxlYEUdc", ink: ["#f4f3ef", "#ac281c"] },
  { slug: "entendeme", title: "Entendeme", artist: "Lavanda Ámbar", album: "Tiempos Lentos", year: 2025, spotify: "https://open.spotify.com/track/7nquERTytUy2Lnord2luH5", guests: LAVANDA, ink: ["#000000", "#3f88bb"] },
];
