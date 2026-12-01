/**
 * Built-in sample images (SVG data URLs with explicit pixel dimensions so HTML5
 * Canvas pixel analysis works 100% offline without CORS or external dependencies),
 * plus the Useless Metrics Directory and FAQ Accordion datasets.
 */

function svgToDataUrl(svgString) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString.trim())}`;
}

export const SAMPLE_IMAGES = [
  {
    id: 'duck',
    name: 'Rubber Duck on Pond',
    shortLabel: 'Rubber Duck',
    alt: 'Illustration of a bright yellow rubber duck floating on a teal pond beneath a light blue sky with a small sun',
    caption: 'Sample 1: Landscape 4:3 (640 × 480 px) — High yellow density expected.',
    src: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480">
        <rect width="640" height="290" fill="#DBEAFE"/>
        <circle cx="545" cy="82" r="46" fill="#FDE047"/>
        <rect y="290" width="640" height="190" fill="#0F766E"/>
        <ellipse cx="320" cy="360" rx="180" ry="34" fill="#14B8A6"/>
        <ellipse cx="315" cy="285" rx="125" ry="78" fill="#FACC15" stroke="#0F172A" stroke-width="6"/>
        <circle cx="400" cy="185" r="64" fill="#FACC15" stroke="#0F172A" stroke-width="6"/>
        <path d="M185 260 Q145 215 190 235 Q215 245 225 270 Z" fill="#FACC15" stroke="#0F172A" stroke-width="6"/>
        <ellipse cx="295" cy="290" rx="64" ry="34" fill="#FEF08A" stroke="#0F172A" stroke-width="5"/>
        <polygon points="458,175 516,192 458,210" fill="#EA580C" stroke="#0F172A" stroke-width="5"/>
        <circle cx="422" cy="170" r="10" fill="#0F172A"/>
        <circle cx="425" cy="167" r="3" fill="#FFFFFF"/>
      </svg>
    `)
  },
  {
    id: 'lemon',
    name: 'Suspiciously Square Lemon',
    shortLabel: 'Square Lemon',
    alt: 'Illustration of a single bright yellow lemon with two green leaves centered on a warm cream square canvas',
    caption: 'Sample 2: Exact Square 1:1 (500 × 500 px) — Maximum geometric symmetry.',
    src: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="500" height="500" viewBox="0 0 500 500">
        <rect width="500" height="500" fill="#F5F0E1"/>
        <rect x="24" y="24" width="452" height="452" fill="none" stroke="#D6CBB3" stroke-width="8"/>
        <ellipse cx="250" cy="272" rx="145" ry="105" fill="#FACC15" stroke="#0F172A" stroke-width="7"/>
        <circle cx="104" cy="272" r="18" fill="#FACC15" stroke="#0F172A" stroke-width="6"/>
        <circle cx="396" cy="272" r="18" fill="#FACC15" stroke="#0F172A" stroke-width="6"/>
        <ellipse cx="220" cy="235" rx="52" ry="18" fill="#FEF08A"/>
        <path d="M250 166 Q295 95 352 130 Q312 182 250 166 Z" fill="#166534" stroke="#0F172A" stroke-width="6"/>
        <path d="M250 166 Q205 102 155 138 Q195 184 250 166 Z" fill="#15803D" stroke="#0F172A" stroke-width="6"/>
      </svg>
    `)
  },
  {
    id: 'cone',
    name: 'Tall Traffic Cone at Dusk',
    shortLabel: 'Traffic Cone',
    alt: 'Illustration of a tall orange and white striped traffic cone standing on gray pavement under a deep navy twilight sky',
    caption: 'Sample 3: Vertical Portrait (360 × 560 px) — Almost zero yellow, aggressively vertical.',
    src: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="360" height="560" viewBox="0 0 360 560">
        <rect width="360" height="410" fill="#1E293B"/>
        <circle cx="80" cy="84" r="24" fill="#E2E8F0"/>
        <rect y="410" width="360" height="150" fill="#475569"/>
        <rect x="44" y="425" width="272" height="36" rx="8" fill="#EA580C" stroke="#0F172A" stroke-width="6"/>
        <polygon points="154,118 206,118 278,425 82,425" fill="#EA580C" stroke="#0F172A" stroke-width="6"/>
        <polygon points="138,186 222,186 235,242 125,242" fill="#F8FAFC" stroke="#0F172A" stroke-width="4"/>
        <polygon points="113,294 247,294 260,348 100,348" fill="#F8FAFC" stroke="#0F172A" stroke-width="4"/>
      </svg>
    `)
  },
  {
    id: 'panorama',
    name: 'Panoramic Pine Sunset',
    shortLabel: 'Pine Sunset',
    alt: 'Wide panoramic illustration of three dark pine tree silhouettes standing in front of purple mountains and a small yellow sun',
    caption: 'Sample 4: Wide Panorama (720 × 320 px) — Heavy bottom shadow, wide aspect ratio.',
    src: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="720" height="320" viewBox="0 0 720 320">
        <rect width="720" height="170" fill="#C084FC"/>
        <rect y="110" width="720" height="80" fill="#FDBA74"/>
        <circle cx="520" cy="112" r="34" fill="#FDE047"/>
        <polygon points="0,245 140,120 290,245" fill="#4C1D95"/>
        <polygon points="180,255 370,105 560,255" fill="#5B21B6"/>
        <polygon points="440,255 615,130 720,235 720,255" fill="#4C1D95"/>
        <rect y="235" width="720" height="85" fill="#0F172A"/>
        <polygon points="110,128 75,248 145,248" fill="#0F172A"/>
        <polygon points="210,152 180,248 240,248" fill="#0F172A"/>
        <polygon points="625,135 588,248 662,248" fill="#0F172A"/>
      </svg>
    `)
  }
];

export const USELESS_METRICS = [
  {
    id: 'yellow-index',
    name: 'Certified Yellow Density (%)',
    category: 'Color Pedantry',
    summary: 'Counts every pixel whose HSL hue falls strictly between 40° and 68° with sufficient saturation to be called yellow in a court of law.',
    formula: 'Yellow% = (Pixels with 40° <= H <= 68°, S >= 30%, 22% <= L <= 88%) / TotalPixels × 100',
    sampleOutput: '34.8% Yellow (Verdict: Lemon-Adjacent)',
    usefulnessScore: '0.2 / 10'
  },
  {
    id: 'shape-verdict',
    name: 'Official Shape Classification',
    category: 'Geometry & Corners',
    summary: 'Uses high-precision division to inform you whether your rectangular image file is wide, tall, or suspiciously square.',
    formula: 'Ratio = Width / Height; classify into Panorama (>= 1.85), Landscape, Square (0.95–1.05), or Portrait.',
    sampleOutput: 'Aggressively Wide Panorama (2.25:1)',
    usefulnessScore: '0.4 / 10'
  },
  {
    id: 'corner-count',
    name: 'Digital Corner Verification',
    category: 'Geometry & Corners',
    summary: 'Exhaustively inspects the bounding box of your raster image to confirm whether it still has exactly 4 corners.',
    formula: 'Corners = (Width > 0 && Height > 0) ? 4 : 0',
    sampleOutput: '4 Corners Confirmed (100% Confidence)',
    usefulnessScore: '0.0 / 10'
  },
  {
    id: 'beige-proximity',
    name: 'Beige Proximity Score',
    category: 'Color Pedantry',
    summary: 'Measures how dangerously close the image average color is to Corporate Waiting-Room Beige (#F5F5DC).',
    formula: 'Beige% = max(0, 100 - EuclideanRGBDistance(AvgRGB, [245, 245, 220]) / 4.41)',
    sampleOutput: '61.3% Beige-Curious',
    usefulnessScore: '0.3 / 10'
  },
  {
    id: 'sort-of-blue',
    name: 'Sort-of-Blue Pixel Census',
    category: 'Color Pedantry',
    summary: 'Identifies pixels that are not necessarily blue, but could start an argument about whether they are teal or slate.',
    formula: 'SortOfBlue% = Pixels where 170° <= H <= 255° and S >= 18%',
    sampleOutput: '22.6% Arguably Blue',
    usefulnessScore: '0.5 / 10'
  },
  {
    id: 'banana-ratio',
    name: 'Aspect Ratio in Standard Bananas',
    category: 'Geometry & Corners',
    summary: 'Translates your image width relative to height using the international unit of one horizontal Cavendish banana (approx. 1.75:1).',
    formula: 'BananasWide = (Width / Height) / 1.75',
    sampleOutput: '0.76 Standard Bananas Wide',
    usefulnessScore: '0.1 / 10'
  },
  {
    id: 'gravity-heaviness',
    name: 'Top vs. Bottom Visual Heaviness',
    category: 'Brightness Physics',
    summary: 'Compares average darkness of the upper half and lower half to predict whether your image would tip over on a shelf.',
    formula: 'BottomBias = AvgDarkness(BottomHalf) - AvgDarkness(TopHalf)',
    sampleOutput: 'Bottom-heavy by 18.4% (Structurally Stable)',
    usefulnessScore: '0.6 / 10'
  },
  {
    id: 'left-lean',
    name: 'Horizontal Pixel Lean',
    category: 'Brightness Physics',
    summary: 'Determines whether the darker ink mass sits on the left or right side of the canvas.',
    formula: 'Lean = AvgDarkness(RightHalf) - AvgDarkness(LeftHalf)',
    sampleOutput: 'Centered within 2.1% tolerance',
    usefulnessScore: '0.4 / 10'
  },
  {
    id: 'ink-regret',
    name: 'Printer Ink Regret Index',
    category: 'Brightness Physics',
    summary: 'Estimates how angry your home inkjet printer would become if you printed this image at full page coverage.',
    formula: 'InkRegret = Average(1 - Luminance) × 100',
    sampleOutput: '58.9% Ink Regret (Cartridge Warning)',
    usefulnessScore: '1.1 / 10'
  },
  {
    id: 'border-loyalty',
    name: 'Perimeter Pixel Ratio',
    category: 'Geometry & Corners',
    summary: 'Calculates what tiny fraction of your pixels live exclusively along the 1-pixel outer edge.',
    formula: 'Perimeter% = (2×W + 2×H - 4) / (W × H) × 100',
    sampleOutput: '0.73% Edge-Dwelling Pixels',
    usefulnessScore: '0.2 / 10'
  },
  {
    id: 'vibe-certification',
    name: 'Deterministic Vibe Certification',
    category: 'Pure Nonsense',
    summary: 'Assigns an official laboratory mood classification derived entirely from average saturation, brightness, and yellowness.',
    formula: 'Map (AvgLuminance, AvgSaturation, Yellow%) to certified bureau taxonomy.',
    sampleOutput: 'Aggressively Cheerful Rubberware',
    usefulnessScore: '0.1 / 10'
  },
  {
    id: 'pixel-headcount',
    name: 'Total Pixel Roll Call',
    category: 'Pure Nonsense',
    summary: 'Confirms every single pixel showed up for work by multiplying width by height and congratulating them.',
    formula: 'Attendance = Width × Height (All Present)',
    sampleOutput: '307,200 Pixels Present and Accounted For',
    usefulnessScore: '0.3 / 10'
  }
];

export const FAQ_ITEMS = [
  {
    id: 'faq-yellow',
    question: 'Why does PointlessPixel measure yellowness to one decimal place?',
    answer:
      'Because rounding to the nearest whole number would suggest a lack of commitment. Our HTML5 Canvas analyzer converts every sampled pixel from RGB into HSL color space and checks whether its hue sits squarely in the yellow band (40° to 68°) with real color saturation.'
  },
  {
    id: 'faq-corners',
    question: 'Can an uploaded image ever have anything other than 4 corners?',
    answer:
      'Every standard raster image file (PNG, JPEG, WebP, GIF) is stored as a rectangular pixel grid, which means even a photograph of a circle technically arrives inside a 4-corner rectangle. PointlessPixel proudly confirms this mathematical certainty every time.'
  },
  {
    id: 'faq-privacy',
    question: 'Do my uploaded images get sent to a server?',
    answer:
      'Never. All pixel math runs 100% locally inside your browser using an offscreen HTML5 Canvas element. When you close or refresh the tab, your uploaded image disappears completely.'
  },
  {
    id: 'faq-ink',
    question: 'How is the Printer Ink Regret Index calculated?',
    answer:
      'We calculate the average perceived darkness (1 minus relative luminance) across all pixels. Pure white pages produce 0% Ink Regret, while dark midnight scenes trigger an immediate Cartridge Bankruptcy Warning.'
  },
  {
    id: 'faq-accessibility',
    question: 'Why is a gag website engineered with strict WCAG accessibility?',
    answer:
      'Because humor should be accessible to everyone! Even though the metrics are intentionally absurd, the Single Page Application implements semantic landmarks, keyboard-navigable tabs, focus-trapped dialogs, live screen reader announcements, and high-contrast visuals.'
  }
];
