/* Public-site config for Zatoor Fast Food (landing + public menu).
   The WhatsApp number is the restaurant's own number from the POS
   settings seed, in international format for wa.me links. */

export const SITE = {
  name: "Zatoor Fast Food",
  tagline: "Fresh, hot & full of flavour",
  phoneDisplay: "0320 1019611",
  phoneTel: "03201019611",
  whatsappNumber: "923201019611",
  address: "Nand St, Sham Nagar Rajgarh, Lahore, 54300",
  area: "Sham Nagar, Rajgarh · Lahore",
};

/* Delivery centre — the restaurant's location.
   EXACT pin: the owner shared the shop's own Google Maps link
   ("ZATOOR FASTFOOD" place) and confirmed it is exact; these are
   the place coordinates from that link (31.5558175, 74.2989088).
   Distances are straight-line (haversine). */
export const RESTAURANT_LOCATION = {
  latitude: 31.5558175,
  longitude: 74.2989088,
};
