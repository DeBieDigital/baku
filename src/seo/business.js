// Single source of truth for BaKu's business details: used by the footer, the
// contact section and the LocalBusiness structured data on every page.

export const SITE_URL = "https://www.bakumetaalbewerking.nl";

export const business = {
  id: `${SITE_URL}/#bedrijf`,
  naam: "BaKu metaalbewerking",
  eigenaar: "Bart van Kuijk",
  opgericht: "2022-01-01",
  telefoon: "+31629425926",
  telefoonWeergave: "+31 (0)6 29 42 59 26",
  email: "info@bakumetaal.nl",
  straat: "Cromvoirtseweg 3",
  postcode: "5268 LJ",
  plaats: "Helvoirt",
  provincie: "Noord-Brabant",
  // Cromvoirtseweg 3, Helvoirt according to OpenStreetMap.
  geo: { latitude: 51.6622, longitude: 5.2184 },
  routeUrl:
    "https://www.google.com/maps/search/?api=1&query=Cromvoirtseweg+3%2C+5268+LJ+Helvoirt",
  werkgebied: [
    "Helvoirt",
    "'s-Hertogenbosch",
    "Vught",
    "Boxtel",
    "Oisterwijk",
    "Tilburg",
  ],
  sameAs: [
    "https://www.facebook.com/bakumetaalbewerking/",
    "https://www.instagram.com/bakumetaalbewerking/",
  ],
  beschrijving:
    "Maatwerk in CNC-draaien, CNC-frezen en conventioneel draaien bij BaKu metaalbewerking in Helvoirt. Ook zagen, boren, brootsen en draad tappen in staal, rvs en aluminium.",
};

// "'s-Hertogenbosch, Vught, Boxtel, Oisterwijk, Tilburg": the service area
// around the workshop, for sentences that end in "en omgeving".
export function werkgebiedTekst() {
  return business.werkgebied
    .filter((plaats) => plaats !== business.plaats)
    .join(", ");
}

const diensten = [
  ["CNC draaien", "cnc-draaien"],
  ["CNC frezen", "frezen"],
  ["Boren", "boren"],
  ["Zagen", "zagen"],
  ["Brootsen", "brootsen"],
  ["Draad tappen en snijden", "draad-tappen-en-snijden"],
];

export function businessJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": business.id,
    name: business.naam,
    url: `${SITE_URL}/`,
    image: `${SITE_URL}/og-image.jpg`,
    logo: `${SITE_URL}/logo.svg`,
    description: business.beschrijving,
    telephone: business.telefoon,
    email: business.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: business.straat,
      postalCode: business.postcode,
      addressLocality: business.plaats,
      addressRegion: business.provincie,
      addressCountry: "NL",
    },
    geo: { "@type": "GeoCoordinates", ...business.geo },
    hasMap: business.routeUrl,
    foundingDate: business.opgericht,
    founder: { "@type": "Person", name: business.eigenaar },
    areaServed: business.werkgebied.map((name) => ({ "@type": "City", name })),
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "08:00",
        closes: "17:00",
      },
    ],
    contactPoint: {
      "@type": "ContactPoint",
      telephone: business.telefoon,
      email: business.email,
      contactType: "customer service",
      availableLanguage: ["Dutch", "English"],
    },
    sameAs: business.sameAs,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Metaalbewerking op maat",
      itemListElement: diensten.map(([name, slug]) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name,
          url: `${SITE_URL}/diensten/${slug}/`,
        },
      })),
    },
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: business.naam,
    url: `${SITE_URL}/`,
    inLanguage: "nl-NL",
    publisher: { "@id": business.id },
  };
}
