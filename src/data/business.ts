export const BUSINESS = {
  name: "Canberra Pro Cleaners",
  brandPrefix: "Canberra",
  brandMiddle: "Pro",
  brandSuffix: "Cleaners",
  subtitle: "Home, office and end of lease cleaning",
  address: "2 Zornia Street, Tralee NSW 2620",
  hoursTopBar: "Open 7 days, 8:00 AM to 8:00 PM",
  hoursFull: "Monday to Sunday, 8:00 AM to 8:00 PM",
  hoursShort: "Mon to Sun, 8:00 AM to 8:00 PM",
  phoneDisplay: "+61 435590161",
  phoneHref: "tel:+61435590161",
  whatsappNumber: "61435590161",
  whatsappDefaultUrl:
    "https://wa.me/61435590161?text=Hello%2C%20I%20want%20cleaning%20services.%20Kindly%20send%20me%20a%20quote.",
  email: "canberra.pro.cleaners@gmail.com",
} as const;

export const SERVICES_LIST = [
  "End of lease cleaning",
  "Carpet steam cleaning",
  "House cleaning",
  "Office and commercial cleaning",
  "Tile and grout cleaning",
  "Upholstery cleaning",
  "Mattress cleaning",
  "Leather cleaning",
  "Rug cleaning",
  "Curtains and blinds cleaning",
  "Flood damage restoration",
  "Car interior cleaning",
  "Carpet repair",
  "Add-on services",
  "Other",
] as const;

export interface ServiceTile {
  id: string;
  title: string;
  description: string;
  route?: string;
  icon:
    | "key"
    | "carpet"
    | "house"
    | "office"
    | "tile"
    | "sofa"
    | "bed"
    | "chair"
    | "rug"
    | "curtain"
    | "flood"
    | "car"
    | "tool";
}

export const SERVICE_TILES: ServiceTile[] = [
  {
    id: "end-of-lease",
    title: "End of lease cleaning",
    description: "Full bond clean to real estate standards, with a bond back guarantee.",
    route: "/end-of-lease-cleaning-canberra",
    icon: "key",
  },
  {
    id: "carpet",
    title: "Carpet steam cleaning",
    description: "Deep hot water extraction that lifts dirt, stains and odours.",
    route: "/carpet-cleaning-canberra",
    icon: "carpet",
  },
  {
    id: "house",
    title: "House cleaning",
    description: "One-off, weekly or fortnightly cleans for your whole home.",
    route: "/house-cleaning-canberra",
    icon: "house",
  },
  {
    id: "commercial",
    title: "Office and commercial cleaning",
    description: "Offices, strata, childcare and retail, after hours if you prefer.",
    route: "/commercial-cleaning-canberra",
    icon: "office",
  },
  {
    id: "tile",
    title: "Tile and grout cleaning",
    description: "Restores floors, showers and splashbacks by lifting grime from grout.",
    icon: "tile",
  },
  {
    id: "upholstery",
    title: "Upholstery cleaning",
    description: "Sofas, lounges and dining chairs cleaned safely by fabric type.",
    icon: "sofa",
  },
  {
    id: "mattress",
    title: "Mattress cleaning",
    description: "Removes dust mites, sweat and stains for a fresher bed.",
    icon: "bed",
  },
  {
    id: "leather",
    title: "Leather cleaning",
    description: "Gentle cleaning and conditioning for leather lounges and chairs.",
    icon: "chair",
  },
  {
    id: "rug",
    title: "Rug cleaning",
    description: "Careful cleaning for wool, synthetic and delicate rugs.",
    icon: "rug",
  },
  {
    id: "curtains",
    title: "Curtains and blinds cleaning",
    description: "Dust, smoke and allergen removal, on site where possible.",
    icon: "curtain",
  },
  {
    id: "flood",
    title: "Flood damage restoration",
    description: "Fast water extraction and drying after leaks or storms.",
    icon: "flood",
  },
  {
    id: "car",
    title: "Car interior cleaning",
    description: "Seats, carpets and mats cleaned and refreshed.",
    icon: "car",
  },
  {
    id: "repair",
    title: "Carpet repair",
    description: "Patching, re-stretching and fixing loose or damaged carpet.",
    icon: "tool",
  },
];

export const ADDON_SERVICES = [
  "Oven cleaning",
  "Fridge cleaning",
  "Inside window cleaning",
  "Balcony and patio clean",
  "Wall and ceiling spot wash",
  "Garage cleaning",
  "Pet odour and flea treatment",
  "Carpet deodorising and sanitising",
  "Fabric stain protector",
  "BBQ cleaning",
  "Light fittings and ceiling fans",
  "Rangehood and exhaust fan clean",
] as const;

export const SUBURBS = [
  "Belconnen",
  "Gungahlin",
  "Tuggeranong",
  "Woden",
  "Weston Creek",
  "Kingston",
  "Braddon",
  "Dickson",
  "Fyshwick",
  "Phillip",
  "Barton",
  "Franklin",
  "Tralee",
  "Queanbeyan",
] as const;

export const FAQS = [
  {
    question: "How much does end of lease cleaning cost in Canberra?",
    answer:
      "The price depends on the size of the property, the number of bedrooms and bathrooms and extras like carpet steam cleaning. Send us your details for a free quote.",
  },
  {
    question: "Do you offer same day cleaning in Canberra?",
    answer:
      "Same day cleaning is often available. Call or message us on WhatsApp early in the day (between 8:00 AM and 8:00 PM) to check.",
  },
  {
    question: "Do you guarantee the bond back?",
    answer:
      "We stand behind our end of lease cleans. If your property manager finds something we missed, tell us within the agreed time and we will return to fix it.",
  },
  {
    question: "Are your cleaning products safe for kids and pets?",
    answer:
      "We use eco-friendly, non-toxic products that are safe for children, pets and adults.",
  },
  {
    question: "Which suburbs do you service?",
    answer:
      "Based at 2 Zornia Street, Tralee NSW 2620, we service all of Canberra, including Belconnen, Gungahlin, Tuggeranong, Woden and Weston Creek, plus Tralee and Queanbeyan.",
  },
] as const;

export interface BlogArticle {
  slug: string;
  title: string;
  summary: string;
  paragraphs: string[];
}

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    slug: "/end-of-lease-cleaning-checklist",
    title: "How to get your bond back: end of lease cleaning checklist",
    summary:
      "A simple end of lease cleaning checklist for Canberra tenants, covering the areas property managers check first.",
    paragraphs: [
      "Start with the areas agents inspect first: the oven, rangehood, bathroom grout, windows and tracks, skirting boards and carpets. Wipe inside cupboards and drawers, clean light fittings and remove marks from walls.",
      "Most agents also expect professional carpet steam cleaning, so keep your receipt. Book your cleaner a few days before the final inspection so there is time to fix anything that was missed.",
    ],
  },
  {
    slug: "/how-often-steam-clean-carpets",
    title: "How often should you steam clean your carpets?",
    summary:
      "How often to steam clean carpets in Canberra homes, and why regular cleaning helps carpet last longer.",
    paragraphs: [
      "For most homes, a steam clean every 6 to 12 months is a good guide. Homes with children, pets or allergy sufferers benefit from every 6 months.",
      "Regular steam cleaning removes dust mites, trapped dirt and odours, and helps your carpet last longer. Between cleans, vacuum often and treat spills straight away.",
    ],
  },
  {
    slug: "/tile-and-grout-cleaning",
    title: "Why tile and grout cleaning is worth it",
    summary:
      "Why professional tile and grout cleaning makes floors and bathrooms look new and improves hygiene.",
    paragraphs: [
      "Grout is porous, so it traps soap scum, mould and grime that normal mopping cannot remove. Over time, even light-coloured tiles start to look dull and dirty.",
      "Professional tile and grout cleaning brightens floors and bathrooms, improves hygiene and can make older tiles look new again.",
    ],
  },
];
