// Film palette and car catalog of the Virtual Car Wrap Studio.
// Film names are generic: replace them with the real films the studio buys.
export const FILMS = {
  gloss: [
    ['Milk White', '#efece6'], ['Piano Black', '#0d0e10'], ['Racing Green', '#14452f'], ['Signal Red', '#b5121b'],
    ['Ocean Blue', '#12478f'], ['Sunset Orange', '#e0601f'], ['Lagoon', '#00a99d'], ['Butter Yellow', '#e9c33b'],
  ],
  matte: [
    ['Matte Black', '#1a1b1d'], ['Matte Graphite', '#3d484e'], ['Matte Sand', '#cbb89f'], ['Matte Olive', '#565b3c'],
    ['Matte Navy', '#1d2c4a'], ['Matte Terracotta', '#a4553a'], ['Matte Ice', '#dfe6e8'],
  ],
  satin: [
    ['Satin Pearl Grey', '#a9bbc3'], ['Satin Charcoal', '#33383c'], ['Satin Bronze', '#7d5d3f'], ['Satin Emerald', '#0e5b4c'],
    ['Satin Burgundy', '#5d1626'], ['Satin Cream', '#e9e4dc'], ['Satin Cobalt', '#24509a'],
  ],
  metallic: [
    ['Liquid Silver', '#b9bec2'], ['Gunmetal', '#4d555b'], ['Copper', '#a8623b'], ['Champagne Gold', '#c2a878'],
    ['Steel Blue', '#4b6f8f'], ['Deep Violet', '#4a2f72'], ['Forest Metal', '#2e5b45'],
  ],
  pearl: [
    ['Pearl White', '#f0eeea'], ['Pearl Rose', '#d3a29b'], ['Pearl Sky', '#8fb6cc'], ['Pearl Mint', '#9fcdbd'],
    ['Pearl Lilac', '#a996c4'], ['Pearl Black', '#23242b'],
  ],
  special: [
    ['Shift Teal–Violet', '#1b7f8c'], ['Shift Green–Gold', '#4f7a2c'], ['Shift Blue–Purple', '#3b3fa8'],
    ['Shift Copper–Plum', '#8a3d4c'], ['Shift Night Aurora', '#1f3038'],
  ],
};
export const FINISHES = Object.keys(FILMS);

// The body type decides which 3D shape is shown.
export const CAR_CATALOG = {
  BMW: [['3 Series', 'sedan'], ['5 Series', 'sedan'], ['4 Series Coupe', 'coupe'], ['M4 Coupe', 'coupe'], ['X5', 'suv'], ['X6', 'suv']],
  'Mercedes-Benz': [['C-Class', 'sedan'], ['E-Class', 'sedan'], ['S-Class', 'sedan'], ['CLE Coupe', 'coupe'], ['GLE', 'suv'], ['G-Class', 'suv']],
  Porsche: [['911', 'coupe'], ['718 Cayman', 'coupe'], ['Panamera', 'sedan'], ['Taycan', 'sedan'], ['Macan', 'suv'], ['Cayenne', 'suv']],
  Audi: [['A4', 'sedan'], ['A6', 'sedan'], ['A5 Coupe', 'coupe'], ['TT Coupe', 'coupe'], ['Q5', 'suv'], ['Q8', 'suv']],
  Toyota: [['Camry', 'sedan'], ['Corolla', 'sedan'], ['Supra', 'coupe'], ['GR86', 'coupe'], ['RAV4', 'suv'], ['Land Cruiser', 'suv']],
  Lexus: [['ES', 'sedan'], ['IS', 'sedan'], ['RC', 'coupe'], ['LC', 'coupe'], ['RX', 'suv'], ['LX', 'suv']],
  Volkswagen: [['Passat', 'sedan'], ['Jetta', 'sedan'], ['Tiguan', 'suv'], ['Touareg', 'suv']],
};
