/** Clinic-wide contact details and links. Single source of truth for the site. */
export const site = {
  name: "Lumos",
  legalName: "Lumos Dental & Aesthetic Clinic",
  tagline: "DENTAL · AESTHETIC · DERMATOLOGY",
  summary:
    "Dental, aesthetic and dermatology care on the 35th floor of Aspin Commercial Tower, Sheikh Zayed Road, Dubai.",
  address: "35th floor, Aspin Commercial Tower, Unit 3501, Sheikh Zayed Road, Dubai, UAE",
  openingHours: "Open daily, Monday to Sunday, 10:00 am to 9:00 pm",
  phone: {
    display: "+971 4 352 4140",
    href: "tel:+97143524140",
  },
  email: {
    display: "info@lumosclinics.com",
    href: "mailto:info@lumosclinics.com",
  },
  consultationHref:
    "mailto:info@lumosclinics.com?subject=Free%20consultation%20at%20Lumos",
  whatsappHref: "https://wa.me/97143524140",
  googleReviewsHref:
    "https://www.google.com/maps/search/?api=1&query=Lumos+Dental+Aesthetic+Clinic+Dubai&query_place_id=ChIJ27cWBjZDXz4RPpvNYxukhIw",
  googlePlaceId: "ChIJ27cWBjZDXz4RPpvNYxukhIw",
  googleReviewCount: 170,
} as const;

/** WhatsApp link with a pre-filled message. */
export function whatsappMessageHref(message: string) {
  return `${site.whatsappHref}?text=${encodeURIComponent(message)}`;
}
