/**
 * Verified project portfolio for Pradeep Verma Interiors.
 * Project names, locations, and scopes are drawn from the contractor's verified work across Uttarakhand.
 * Replace `image` paths in `/public/images/` with actual on-site project photography whenever ready.
 */
export const projectCategories = [
  'All Projects',
  'False Ceiling',
  'Living Room',
  'Bedroom',
  'Commercial Interiors',
];

export const projects = [
  {
    id: 'choudhary-farm-house-living',
    name: 'Choudhary Farm House',
    location: 'Dehradun, Uttarakhand',
    primaryCategory: 'Living Room',
    categories: ['Living Room', 'False Ceiling'],
    scope: 'Wooden PVC & Gypsum Cove Ceilings',
    description:
      'Multi-layered gypsum and wooden PVC ceilings with warm concealed cove lighting running through the main living, dining, and lounge wings.',
    image: '/images/hero-ceiling.jpg',
    alt: 'Choudhary Farm House living room featuring layered gypsum ceiling and warm cove lighting',
    featured: true,
  },
  {
    id: 'malsi-wedding-point-hotel',
    name: 'Malsi Wedding Point & Hotel',
    location: 'Malsi, Dehradun',
    primaryCategory: 'Living Room',
    categories: ['Living Room', 'False Ceiling', 'Commercial Interiors'],
    scope: 'Grand Banquet Ceiling & Lighting Integration',
    description:
      'Expansive banquet and reception false ceiling featuring decorative mouldings, reinforced chandelier framing, and full perimeter lighting integration.',
    image: '/images/project-hospitality.jpg',
    alt: 'Malsi Wedding Point and Hotel grand coffered ceiling with chandelier recess and cove lighting',
    featured: true,
  },
  {
    id: 'hotel-madhuganga',
    name: 'Hotel Madhuganga',
    location: 'Ukhimath, Rudraprayag',
    primaryCategory: 'Bedroom',
    categories: ['Bedroom', 'False Ceiling'],
    scope: 'Guest Room & Lobby False Ceilings',
    description:
      'Calm, insulated guest-suite and lobby false ceilings with soft indirect cove lighting tailored for a hill-station hospitality property.',
    image: '/images/project-bedroom.jpg',
    alt: 'Hotel Madhuganga guest bedroom suite with floating gypsum ceiling and warm ambient glow',
    featured: false,
  },
  {
    id: 'graphic-era-hill-university',
    name: 'Graphic Era Hill University',
    location: 'Bhimtal, Uttarakhand',
    primaryCategory: 'False Ceiling',
    categories: ['False Ceiling', 'Commercial Interiors'],
    scope: 'Acoustic Wooden Slat Ceilings & Fluted Walls',
    description:
      'Acoustic timber slat ceiling systems and fluted wall panelling engineered for clear speech acoustics in lecture halls and the campus auditorium.',
    image: '/images/service-wooden-fluted.jpg',
    alt: 'Graphic Era Hill University acoustic wooden slat ceiling and fluted wall panelling',
    featured: true,
  },
  {
    id: 'mighty-mahindra-dehradun',
    name: 'Mighty Mahindra Series',
    location: 'Dehradun, Uttarakhand',
    primaryCategory: 'Commercial Interiors',
    categories: ['Commercial Interiors', 'False Ceiling'],
    scope: 'Showroom Grid Ceiling & Front Facade',
    description:
      'Brand-compliant metal grid showroom ceiling and precision front facade cladding built for high-visibility automotive display floors.',
    image: '/images/project-facade.jpg',
    alt: 'Mighty Mahindra Dehradun commercial front facade with ACP cladding and fluted louvers',
    featured: true,
  },
  {
    id: 'graphic-era-hospital',
    name: 'Graphic Era Hospital',
    location: 'Dhoolkot, Dehradun',
    primaryCategory: 'False Ceiling',
    categories: ['False Ceiling', 'Commercial Interiors'],
    scope: 'Hygienic Grid & Gypsum Ceiling Systems',
    description:
      'Clean, service-coordinated modular grid and gypsum ceilings across patient wards, corridors, and main reception with integrated linear lighting.',
    image: '/images/service-grid-commercial.jpg',
    alt: 'Graphic Era Hospital clean modular grid ceiling with integrated linear lighting',
    featured: false,
  },
  {
    id: 'ak-associate-office-residence',
    name: 'A.K. Associate Office & Residence',
    location: 'Dehradun, Uttarakhand',
    primaryCategory: 'Commercial Interiors',
    categories: ['Commercial Interiors', 'Living Room'],
    scope: 'Fluted Wall Panels & Minimalist Ceilings',
    description:
      'Dual-purpose office and residence combining signature fluted wall panelling, clean gypsum ceiling planes, and concealed architectural lighting.',
    image: '/images/about-craft.jpg',
    alt: 'A.K. Associate Office and Residence fluted wood feature wall and recessed ceiling lighting',
    featured: false,
  },
  {
    id: 'hotel-sun-inn',
    name: 'Hotel Sun Inn',
    location: 'Phata, Guptkashi',
    primaryCategory: 'Bedroom',
    categories: ['Bedroom', 'False Ceiling'],
    scope: 'POP & Gypsum Ceilings for High Altitude',
    description:
      'Durable POP and gypsum false ceiling installations engineered to withstand high-altitude conditions and heavy seasonal hospitality occupancy.',
    image: '/images/service-gypsum-pop.jpg',
    alt: 'Hotel Sun Inn sculpted POP and gypsum false ceiling with warm recessed lighting',
    featured: false,
  },
  {
    id: 'mighty-mahindra-haridwar',
    name: 'Mighty Mahindra Series',
    location: 'Haridwar, Uttarakhand',
    primaryCategory: 'Commercial Interiors',
    categories: ['Commercial Interiors'],
    scope: 'Dealership Ceiling Systems & Exterior Panels',
    description:
      'Second regional dealership rollout delivering unified ceiling grids, exterior wall panels, and durable service-bay interior finishes.',
    image: '/images/service-grid-commercial.jpg',
    alt: 'Mighty Mahindra Haridwar showroom commercial interior ceiling and glass partitions',
    featured: false,
  },
  {
    id: 'hotel-leosh',
    name: 'Hotel Leosh',
    location: 'Lansdowne, Uttarakhand',
    primaryCategory: 'Bedroom',
    categories: ['Bedroom', 'Living Room'],
    scope: 'Boutique Ceilings & Warm Cove Lighting',
    description:
      'Boutique ceiling profiles with warm indirect cove illumination designed to complement the hill property’s natural timber character.',
    image: '/images/project-bedroom.jpg',
    alt: 'Hotel Leosh boutique bedroom ceiling with warm cove lighting and timber tones',
    featured: false,
  },
  {
    id: 'shivalik-engineering-college',
    name: 'Shivalik Engineering College',
    location: 'Selaqui, Dehradun',
    primaryCategory: 'Commercial Interiors',
    categories: ['Commercial Interiors', 'False Ceiling'],
    scope: 'Campus Grid Ceilings, Labs & Corridors',
    description:
      'Phased institutional ceiling delivery across laboratories, classrooms, and circulation corridors aligned with the academic calendar.',
    image: '/images/about-craft.jpg',
    alt: 'Shivalik Engineering College precision interior ceiling and panelling finish',
    featured: false,
  },
  {
    id: 'hotel-tej',
    name: 'Hotel Tej',
    location: 'Davirson, Mussoorie',
    primaryCategory: 'False Ceiling',
    categories: ['False Ceiling', 'Living Room'],
    scope: 'Layered Decorative & Wooden PVC Ceilings',
    description:
      'Layered decorative ceilings and warm wooden PVC detailing crafted across the hotel reception, lounge, and dining spaces.',
    image: '/images/project-hospitality.jpg',
    alt: 'Hotel Tej layered decorative ceiling and warm wooden detailing in dining and lobby area',
    featured: false,
  },
];
