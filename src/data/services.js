/**
 * Services offered by Pradeep Verma Interiors.
 * Grounded in the reference website offerings and core ceiling/interior contracting scope.
 * Edit titles, descriptions, or image paths here to update the Services section and enquiry form dropdown.
 */
export const services = [
  {
    id: 'pop-false-ceiling',
    title: 'POP False Ceiling',
    tag: 'Traditional & Sculpted',
    description:
      'Hand-finished Plaster of Paris ceilings crafted for crisp mouldings, smooth curved profiles, and durable high-altitude and residential performance.',
    details: 'Custom cornices · Smooth plaster finish · Chandelier framing',
    image: '/images/service-gypsum-pop.jpg',
    alt: 'Sculpted POP false ceiling with clean architectural lines and soft perimeter glow',
  },
  {
    id: 'gypsum-false-ceiling',
    title: 'Gypsum False Ceiling',
    tag: 'Seamless Framing',
    description:
      'Crack-resistant gypsum board ceiling systems using branded GI channels, laser-checked levels, and seamless tape-and-compound jointing.',
    details: 'Branded boards & channels · Sound & thermal insulation',
    image: '/images/hero-ceiling.jpg',
    alt: 'Layered gypsum false ceiling with recessed linear lighting in a modern residence',
  },
  {
    id: 'modern-ceiling-designs',
    title: 'Modern Ceiling Designs',
    tag: 'PVC, Wooden & Grid',
    description:
      'Contemporary timber-slat, moisture-resistant wooden PVC, and modular T-grid ceilings tailored to residential, institutional, and retail spans.',
    details: 'Wooden slats · Moisture-resistant PVC · Acoustic T-grid',
    image: '/images/service-wooden-fluted.jpg',
    alt: 'Contemporary warm oak wooden slat ceiling transitioning into fluted wall panelling',
  },
  {
    id: 'residential-interior-design',
    title: 'Residential Interior Design',
    tag: 'Homes & Farmhouses',
    description:
      'Thoughtful ceiling, wall panelling, and spatial finishing for living rooms, bedrooms, private villas, and farmhouses designed around everyday comfort.',
    details: 'Living & dining wings · Bedrooms · Villas & farmhouses',
    image: '/images/project-bedroom.jpg',
    alt: 'Serene luxury master bedroom with minimal floating false ceiling and warm indirect lighting',
  },
  {
    id: 'commercial-interior-solutions',
    title: 'Commercial Interior Solutions',
    tag: 'Showrooms, Campuses & Hotels',
    description:
      'Service-coordinated ceiling and interior systems built for dealerships, offices, hospitality properties, hospitals, and educational campuses.',
    details: 'HVAC & MEP coordination · Phased handover discipline',
    image: '/images/service-grid-commercial.jpg',
    alt: 'Modern corporate office and showroom interior with modular acoustic grid ceiling',
  },
  {
    id: 'lighting-ceiling-integration',
    title: 'Lighting & Ceiling Integration',
    tag: 'Architectural Illumination',
    description:
      'Concealed perimeter coves, recessed profile channels, magnetic tracks, and accent downlight layouts engineered cleanly into the ceiling plane.',
    details: 'Concealed cove channels · Linear profiles · Accent spots',
    image: '/images/project-hospitality.jpg',
    alt: 'Hotel lobby coffered false ceiling with warm concealed cove and chandelier lighting',
  },
  {
    id: 'wall-design-decoration',
    title: 'Wall Design & Decoration',
    tag: 'Fluted Panels & Facades',
    description:
      'Signature fluted feature walls in WPC, MDF, and laminate finishes alongside weather-grade exterior ACP cladding and front facade elevations.',
    details: 'WPC & MDF fluted walls · Interior cladding · ACP facades',
    image: '/images/project-facade.jpg',
    alt: 'Contemporary commercial building facade with fluted louvers and ACP cladding panels',
  },
  {
    id: 'complete-interior-work',
    title: 'Complete Interior Work',
    tag: 'End-to-End Execution',
    description:
      'One accountable contracting crew handling site measurement, material specification, framing, panelling, and final level inspection before handover.',
    details: 'Site survey · Branded materials · Clean handover',
    image: '/images/about-craft.jpg',
    alt: 'Precision interior ceiling joint and fluted wood wall corner under warm grazing light',
  },
];

export const serviceOptions = services.map((service) => service.title);
