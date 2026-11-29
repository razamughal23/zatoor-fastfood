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
   NOTE: geocoding the shop address returned only a city-level match
   for Lahore (31.53945, 74.30348), which sits in the Rajgarh /
   Samanabad side of the city. Treat this as APPROXIMATE: the owner
   should replace it with the exact shop pin so delivery distances
   are precise. Distances are straight-line (haversine). */
export const RESTAURANT_LOCATION = {
  latitude: 31.53945,
  longitude: 74.30348,
};
