import bridalFullArmMandalaImg from '../assets/images/bridal_full_arm_mandala_1796325548515.jpg';
import signatureLotusVinePalmImg from '../assets/images/signature_lotus_vine_palm_1796325549574.jpg';
import engagementWristElbowImg from '../assets/images/engagement_wrist_elbow_1796325551955.jpg';
import shivaParvatiWeddingMotifImg from '../assets/images/shiva_parvati_wedding_motif_1796325551769.jpg';
import modernRoseLeafFestiveImg from '../assets/images/modern_rose_leaf_festive_1796325551663.jpg';
import minimalistBackhandAccentImg from '../assets/images/minimalist_backhand_accent_1796325557486.jpg';
import bridalFrontPalmsPairImg from '../assets/images/bridal_front_palms_pair_1796362596604.jpg';
import lotusBackHandsPairImg from '../assets/images/lotus_back_hands_pair_1796362598278.jpg';
import engagementFrontPalmsPairImg from '../assets/images/engagement_front_palms_pair_1796362600177.jpg';
import minimalistFrontPalmsPairImg from '../assets/images/minimalist_front_palms_pair_1796362599345.jpg';

export type DesignCategory =
  | 'All Designs'
  | 'Bridal Full-Arm'
  | 'Lotus & Floral'
  | 'Engagement & Festive'
  | 'Minimalist Palm';

export interface HennaDesign {
  id: string;
  title: string;
  category: Exclude<DesignCategory, 'All Designs'>;
  secondaryCategories?: Exclude<DesignCategory, 'All Designs'>[];
  image: string;
  duration: string;
  coverage: string;
  stainDepth: string;
  description: string;
  recommendedOccasion: string;
  recommendedCoverage: string;
  featured?: boolean;
}

export const BRAND = {
  name: 'Hennabydivya',
  artist: 'Divya Gautam',
  location: 'Jhapa, Nepal',
  instagramHandle: '@hennbydivya',
  instagramUrl: 'https://www.instagram.com/hennbydivya/',
  tiktokHandle: '@hennabydivya_',
  tiktokUrl: 'https://www.tiktok.com/@hennabydivya_',
  whatsappBaseUrl: 'https://wa.me/',
};

export const PORTFOLIO_DESIGNS: HennaDesign[] = [
  {
    id: 'royal-bridal-mandala',
    title: 'Royal Bridal Full-Arm Mandala & Jaali Work',
    category: 'Bridal Full-Arm',
    image: bridalFullArmMandalaImg,
    duration: '4.5 – 6 hrs',
    coverage: 'Full Arm & Palms',
    stainDepth: 'Deep Cherry Mahogany',
    description:
      'Intricate full-arm bridal craftsmanship combining a symmetrical central lotus mandala, razor-fine jaali lattice netting, scalloped royal cuffs, and richly filled bridal finger artistry.',
    recommendedOccasion: 'Bridal Full-Arm & Feet',
    recommendedCoverage: 'Full Elbow Bridal',
    featured: true,
  },
  {
    id: 'blooming-lotus-vine',
    title: 'Signature Blooming Lotus & Vine Palm Design',
    category: 'Lotus & Floral',
    secondaryCategories: ['Engagement & Festive'],
    image: signatureLotusVinePalmImg,
    duration: '1.5 – 2 hrs',
    coverage: 'Symmetrical Open Palms',
    stainDepth: 'Rich Espresso Mahogany',
    description:
      'Divya’s signature mirrored lotus petals emerging when palms meet, framed by delicate shading, curved botanical vines, and crisp negative-space outlines.',
    recommendedOccasion: 'Engagement / Mehndi Night',
    recommendedCoverage: 'Palm Only',
    featured: true,
  },
  {
    id: 'engagement-wrist-elbow',
    title: 'Engagement Ceremony Wrist-to-Elbow Intricate Motif',
    category: 'Engagement & Festive',
    secondaryCategories: ['Lotus & Floral'],
    image: engagementWristElbowImg,
    duration: '2.5 – 3 hrs',
    coverage: 'Wrist to Mid-Forearm',
    stainDepth: 'Warm Mahogany Stain',
    description:
      'Designed specifically for ring-ceremony portraits: scalloped lace borders, carved jharokha domes, and sweeping leafy trails that frame engagement rings gracefully.',
    recommendedOccasion: 'Engagement / Mehndi Night',
    recommendedCoverage: 'Mid-Forearm',
  },
  {
    id: 'shiva-parvati-portrait',
    title: 'Sacred Shiva-Parvati & Traditional Wedding Portrait Motif',
    category: 'Bridal Full-Arm',
    image: shivaParvatiWeddingMotifImg,
    duration: '5 – 6.5 hrs',
    coverage: 'Full Bridal Palms & Wrists',
    stainDepth: 'Deepest Bridal Maroon',
    description:
      'Heirloom Nepali Hindu wedding storytelling featuring hand-drawn sacred bridal portrait motifs inside ornate temple pillars, kalash vessels, and blooming lotus arches.',
    recommendedOccasion: 'Bridal Full-Arm & Feet',
    recommendedCoverage: 'Full Elbow Bridal',
  },
  {
    id: 'modern-rose-leaf-festive',
    title: 'Modern Rose & Leaf Trail Festive Design',
    category: 'Lotus & Floral',
    secondaryCategories: ['Engagement & Festive'],
    image: modernRoseLeafFestiveImg,
    duration: '45 – 60 mins',
    coverage: 'Back Hand & Wrist Flow',
    stainDepth: 'Velvet Burgundy Stain',
    description:
      'Lush hand-shaded garden roses paired with sweeping dark botanical vine trails — a favorite for Teej, Karwa Chauth, bridesmaids, and festive family celebrations.',
    recommendedOccasion: 'Festive / Teej / Karwa Chauth',
    recommendedCoverage: 'Palm Only',
  },
  {
    id: 'minimalist-backhand-accent',
    title: 'Minimalist Back-Hand & Finger Tip Bridal Accent',
    category: 'Minimalist Palm',
    secondaryCategories: ['Engagement & Festive'],
    image: minimalistBackhandAccentImg,
    duration: '30 – 45 mins',
    coverage: 'Back Hand & Finger Tips',
    stainDepth: 'Crisp Dark Mahogany',
    description:
      'Modern understated elegance featuring an airy central lotus jewel, fine beaded jewelry chains across the wrist, and deeply stained dark mahogany fingertip caps.',
    recommendedOccasion: 'Engagement / Mehndi Night',
    recommendedCoverage: 'Palm Only',
  },
];

export interface HeroHandStyle {
  id: string;
  label: string;
  frontImage: string;
  backImage: string;
  frontCaption: string;
  backCaption: string;
}

export const HERO_HAND_STYLES: HeroHandStyle[] = [
  {
    id: 'bridal-full-arm',
    label: 'Bridal Full-Arm',
    frontImage: bridalFrontPalmsPairImg,
    backImage: bridalFullArmMandalaImg,
    frontCaption: 'Front Palms · Royal Mandala & Fine Jaali',
    backCaption: 'Back Hands · Full-Arm Bridal Mandala',
  },
  {
    id: 'lotus-floral',
    label: 'Lotus & Floral',
    frontImage: signatureLotusVinePalmImg,
    backImage: lotusBackHandsPairImg,
    frontCaption: 'Front Palms · Symmetrical Blooming Lotus',
    backCaption: 'Back Hands · Botanical Lotus & Vine Trail',
  },
  {
    id: 'engagement',
    label: 'Engagement',
    frontImage: engagementFrontPalmsPairImg,
    backImage: engagementWristElbowImg,
    frontCaption: 'Front Palms · Scalloped Cuffs & Floral Medallions',
    backCaption: 'Back Hands · Wrist-to-Elbow Dome Arches',
  },
  {
    id: 'minimalist',
    label: 'Minimalist',
    frontImage: minimalistFrontPalmsPairImg,
    backImage: minimalistBackhandAccentImg,
    frontCaption: 'Front Palms · Dainty Lotus & Beaded Chains',
    backCaption: 'Back Hands · Airy Mandala & Dark Finger Caps',
  },
];

export const STAIN_PRESETS = [
  {
    id: 'lotus-palm',
    label: 'Blooming Lotus Palm',
    image: signatureLotusVinePalmImg,
    caption: 'Symmetrical palm lotus — thickest skin yields the deepest 48-hour mahogany tone.',
  },
  {
    id: 'bridal-arm',
    label: 'Royal Full-Arm Mandala',
    image: bridalFullArmMandalaImg,
    caption: 'Full-arm mandala & jaali — fine paste lines cure into rich cherry-maroon clarity.',
  },
];

export const CARE_GUIDE_ITEMS = [
  {
    id: 'before-application',
    step: '01',
    title: 'Before Application',
    subtitle: 'Prepping your skin 24–48 hours before your henna session',
    summary:
      'Clean, barrier-free skin absorbs lawsone dye molecules deeply and evenly, creating razor-sharp lines and longer-lasting color.',
    tips: [
      'Complete waxing, threading, manicure, and pedicure appointments at least 24 to 48 hours prior to henna application.',
      'Gently exfoliate hands and forearms the evening before so fresh skin receives the stain cleanly.',
      'Arrive with completely clean skin — avoid body lotions, sunscreen, cuticle oils, or heavy creams on the day of your session.',
      'Wear loose, sleeveless, or easy-to-roll sleeves and eat beforehand so you can relax comfortably while your bridal design dries.',
    ],
  },
  {
    id: 'aftercare-clove-steam',
    step: '02',
    title: 'Aftercare & Clove Steam',
    subtitle: 'Sealing the organic paste & unlocking deep natural warmth',
    summary:
      'Organic henna continues releasing pigment into the skin for hours after it dries. Keeping the paste warm and intact is essential.',
    tips: [
      'Once touch-dry (about 30 minutes), lightly dab our fresh lemon-sugar sealant with cotton to prevent premature cracking.',
      'Leave the dried paste on for at least 6 to 8 hours (overnight with breathable cotton wraps is ideal for brides).',
      'Warm 6–8 whole cloves (lwang) on a dry tawa and hold your pasted hands safely above the gentle aromatic steam for 2–3 minutes to deepen pigment release.',
      'Never wash dried paste off with water — gently scrape it away using a butter knife edge or rub softly with pure coconut or mustard oil.',
    ],
  },
  {
    id: 'darkening-secrets',
    step: '03',
    title: '48-Hour Darkening Secrets',
    subtitle: 'From warm tangerine at scrape-off to rich bridal mahogany',
    summary:
      'Real 100% organic henna never starts black. It begins as bright pumpkin-orange and naturally oxidizes into deep cherry-mahogany over 48 hours.',
    tips: [
      'Book your bridal mehndi 2 full days before the wedding ceremony so your stain reaches peak mahogany depth for wedding portraits.',
      'Avoid soap, handwash, sanitizer, and chlorinated water for the first 24 hours after removing the paste.',
      'Coat your stain with pure coconut oil, shea butter, or natural balm before showering to shield the developing color from water.',
      'Keep your hands warm — natural body heat accelerates oxidation from warm terracotta at 12 hours to royal mahogany by 48 hours.',
    ],
  },
];
