import {
  ACCESSORY_PALETTE,
  CLOTHING_PALETTE,
  EYE_PALETTE,
  HAIR_PALETTE,
  SHOE_PALETTE,
  SKIN_PALETTE,
} from '../data/palettes';
import {
  ACCESSORY_OPTIONS,
  BEARD_OPTIONS,
  BLUSH_OPTIONS,
  BODY_TYPES,
  BOTTOM_STYLES,
  EXPRESSIONS,
  EYEBROW_SHAPES,
  EYE_SHAPES,
  FACE_SHAPES,
  FRECKLES_OPTIONS,
  HAIR_STYLES,
  MOUTH_SHAPES,
  NOSE_SHAPES,
  POSE_OPTIONS,
  PROP_OPTIONS,
  SHOE_STYLES,
  TOP_STYLES,
} from '../data/partsCatalog';
import {
  DEFAULT_ACCESSORY_COLORS,
  type AccessoryId,
  type CharacterConfig,
} from '../types/character';

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateRandomCharacter(): CharacterConfig {
  const skinColor = pick(SKIN_PALETTE.slice(0, 7)).hex;
  const hairPool = HAIR_STYLES.filter((h) => h.id !== 'none');
  const topColor = pick(CLOTHING_PALETTE).hex;
  let topAccentColor = pick(CLOTHING_PALETTE).hex;
  if (topAccentColor === topColor) {
    topAccentColor = '#DDD6FE';
  }

  // Pick 0-2 non-conflicting accessories
  const chosenAcc: AccessoryId[] = [];
  if (Math.random() > 0.35) {
    const eyewear = pick(['glasses', 'sunglasses'] as AccessoryId[]);
    chosenAcc.push(eyewear);
  }
  if (Math.random() > 0.45) {
    const headwear = pick(['cap', 'beanie', 'headset', 'headband', 'ribbon'] as AccessoryId[]);
    chosenAcc.push(headwear);
  }
  if (Math.random() > 0.65) {
    chosenAcc.push('bag');
  }
  if (Math.random() > 0.75) {
    chosenAcc.push('necklace');
  }

  const accColors: Record<AccessoryId, string> = { ...DEFAULT_ACCESSORY_COLORS };
  for (const opt of ACCESSORY_OPTIONS) {
    accColors[opt.id] = pick(ACCESSORY_PALETTE).hex;
  }

  const prop = pick(PROP_OPTIONS).id;
  const pose = prop !== 'none' && Math.random() > 0.6 ? 'hold_prop' : pick(POSE_OPTIONS).id;

  return {
    version: 3,
    skinColor,
    bodyType: pick(BODY_TYPES).id,
    faceShape: pick(FACE_SHAPES).id,
    headScale: 0.96 + Math.round(Math.random() * 10) * 0.01,
    bodyWidthScale: 0.95 + Math.round(Math.random() * 10) * 0.01,
    heightScale: 0.95 + Math.round(Math.random() * 10) * 0.01,
    syncFaceHandColor: true,
    faceColor: skinColor,
    handColor: skinColor,

    eyeShape: pick(EYE_SHAPES).id,
    eyeColor: pick(EYE_PALETTE).hex,
    eyeScale: 0.95 + Math.round(Math.random() * 12) * 0.01,
    eyeSpacing: 0.94 + Math.round(Math.random() * 12) * 0.01,
    eyeHeight: 0,
    eyebrowShape: pick(EYEBROW_SHAPES).id,
    browScale: 1.0,
    mouthShape: pick(MOUTH_SHAPES).id,
    mouthScale: 0.95 + Math.round(Math.random() * 12) * 0.01,
    mouthHeight: 0,
    noseShape: pick(NOSE_SHAPES).id,
    noseScale: 1.0,
    expression: pick(EXPRESSIONS).id,
    blush: pick(BLUSH_OPTIONS).id,
    freckles: Math.random() > 0.75 ? pick(FRECKLES_OPTIONS).id : 'none',
    beard: Math.random() > 0.85 ? pick(BEARD_OPTIONS).id : 'none',

    hairStyle: pick(hairPool).id,
    hairColor: pick(HAIR_PALETTE).hex,
    hairAccentColor: pick(HAIR_PALETTE).hex,

    topStyle: pick(TOP_STYLES).id,
    topColor,
    topAccentColor,

    bottomStyle: pick(BOTTOM_STYLES).id,
    bottomColor: pick(CLOTHING_PALETTE).hex,

    shoeStyle: pick(SHOE_STYLES).id,
    shoeColor: pick(SHOE_PALETTE).hex,

    accessories: chosenAcc,
    accessoryColors: accColors,

    prop,
    pose,
  };
}
