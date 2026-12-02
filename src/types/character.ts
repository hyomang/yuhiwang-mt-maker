export type CategoryId =
  | 'body'
  | 'face'
  | 'hair'
  | 'top'
  | 'bottom'
  | 'shoes'
  | 'accessories'
  | 'prop'
  | 'pose';

export type BodyType = 'standard' | 'slim' | 'chubby' | 'tall';
export type FaceShape = 'square_soft' | 'round_chubby' | 'slim_oval' | 'chibi_wide';

export type EyeShape =
  | 'big_sparkle'
  | 'chic_half'
  | 'sharp_cat'
  | 'star_sparkle'
  | 'wink_eye'
  | 'sleepy'
  | 'heart_eye'
  | 'side_glance'
  | 'dizzy'
  | 'puppy'
  | 'hero'
  | 'playful_x'
  // Legacy aliases kept for backward compatibility
  | 'round'
  | 'happy_arc'
  | 'sparkle'
  | 'chic'
  | 'cat'
  | 'gentle';

export type EyebrowShape =
  | 'thick_straight'
  | 'smirk_asym'
  | 'frown_v'
  | 'bold_arch'
  | 'droopy_soft'
  | 'surprised_high'
  | 'relaxed_curve'
  | 'sharp_angle'
  | 'wavy_playful'
  | 'mini_dot'
  // Legacy aliases
  | 'normal'
  | 'straight'
  | 'raised'
  | 'droopy'
  | 'thick'
  | 'arched';

export type MouthShape =
  | 'smirk'
  | 'fang_grin'
  | 'cat_w'
  | 'tongue_out'
  | 'cool_flat'
  | 'surprised_o'
  | 'bubblegum'
  | 'lollipop'
  | 'pout_triangle'
  | 'wide_d'
  | 'wavy_nervous'
  | 'cheeky_o'
  // Legacy aliases
  | 'smile'
  | 'open_smile'
  | 'cat'
  | 'small'
  | 'flat'
  | 'pout';

export type NoseShape = 'none' | 'triangle' | 'round' | 'shadow';

export type ExpressionType = 'happy' | 'neutral' | 'angry' | 'wink' | 'surprised';
export type BlushStyle = 'none' | 'soft' | 'oval' | 'vivid';
export type FrecklesStyle = 'none' | 'light' | 'dense';
export type BeardStyle = 'none' | 'stubble' | 'mustache' | 'goatee' | 'full';

export type HairStyle =
  | 'none'
  | 'see_through_long'
  | 'pukka_buns'
  | 'layered_bob'
  | 'ribbon_halfup'
  | 'comma_wave'
  | 'twotone_wolf'
  | 'starpin_twintails'
  | 'spiky_hero'
  | 'high_ponytail'
  | 'hippie_perm'
  | 'hush_cut'
  | 'twoblock_short'
  // Legacy aliases
  | 'short'
  | 'long'
  | 'parted'
  | 'bangs'
  | 'curly'
  | 'bob'
  | 'ponytail'
  | 'twintails'
  | 'bun'
  | 'sport';

export type TopStyle =
  | 'tshirt'
  | 'longsleeve'
  | 'hoodie'
  | 'sweatshirt'
  | 'shirt'
  | 'suit'
  | 'jacket'
  | 'knit'
  | 'club_uniform';

export type BottomStyle =
  | 'jeans'
  | 'slacks'
  | 'shorts'
  | 'trackpants'
  | 'skirt'
  | 'cargo';

export type ShoeStyle = 'sneakers' | 'dress_shoes' | 'boots' | 'slippers';

export type AccessoryId =
  | 'glasses'
  | 'sunglasses'
  | 'cap'
  | 'beanie'
  | 'headset'
  | 'earrings'
  | 'necklace'
  | 'ribbon'
  | 'bag'
  | 'headband';

export type PropId =
  | 'none'
  | 'dice'
  | 'cards'
  | 'boardgame_box'
  | 'chess_piece'
  | 'controller'
  | 'drink'
  | 'coffee'
  | 'book';

export type PoseId =
  | 'idle'
  | 'peace'
  | 'wave'
  | 'arms_crossed'
  | 'cheer'
  | 'hold_prop'
  | 'hands_on_hips';

export interface CharacterConfig {
  version: number;
  // 피부 및 신체
  skinColor: string;
  bodyType: BodyType;
  faceShape: FaceShape;
  headScale: number;
  bodyWidthScale: number;
  heightScale: number;
  syncFaceHandColor: boolean;
  faceColor: string;
  handColor: string;

  // 얼굴
  eyeShape: EyeShape;
  eyeColor: string;
  eyeScale: number;
  eyeSpacing: number;
  eyeHeight: number;
  eyebrowShape: EyebrowShape;
  browScale: number;
  mouthShape: MouthShape;
  mouthScale: number;
  mouthHeight: number;
  noseShape: NoseShape;
  noseScale: number;
  expression: ExpressionType;
  blush: BlushStyle;
  freckles: FrecklesStyle;
  beard: BeardStyle;

  // 헤어
  hairStyle: HairStyle;
  hairColor: string;
  hairAccentColor: string;

  // 상의
  topStyle: TopStyle;
  topColor: string;
  topAccentColor: string;

  // 하의
  bottomStyle: BottomStyle;
  bottomColor: string;

  // 신발
  shoeStyle: ShoeStyle;
  shoeColor: string;

  // 액세서리 (다중 착용 가능, 상호 배타 파츠 자동 정리)
  accessories: AccessoryId[];
  accessoryColors: Record<AccessoryId, string>;

  // 소품
  prop: PropId;

  // 포즈
  pose: PoseId;
}

export const DEFAULT_ACCESSORY_COLORS: Record<AccessoryId, string> = {
  glasses: '#27272a',
  sunglasses: '#18181b',
  cap: '#7c3aed',
  beanie: '#6d28d9',
  headset: '#8b5cf6',
  earrings: '#facc15',
  necklace: '#fbbf24',
  ribbon: '#ec4899',
  bag: '#7c3aed',
  headband: '#a855f7',
};

export const DEFAULT_CHARACTER_CONFIG: CharacterConfig = {
  version: 3,
  skinColor: '#FDE0C8',
  bodyType: 'standard',
  faceShape: 'square_soft',
  headScale: 1.0,
  bodyWidthScale: 1.0,
  heightScale: 1.0,
  syncFaceHandColor: true,
  faceColor: '#FDE0C8',
  handColor: '#FDE0C8',

  eyeShape: 'big_sparkle',
  eyeColor: '#7C3AED',
  eyeScale: 1.0,
  eyeSpacing: 1.0,
  eyeHeight: 0,
  eyebrowShape: 'relaxed_curve',
  browScale: 1.0,
  mouthShape: 'wide_d',
  mouthScale: 1.0,
  mouthHeight: 0,
  noseShape: 'shadow',
  noseScale: 1.0,
  expression: 'happy',
  blush: 'soft',
  freckles: 'none',
  beard: 'none',

  hairStyle: 'comma_wave',
  hairColor: '#2D2238',
  hairAccentColor: '#9333EA',

  topStyle: 'club_uniform',
  topColor: '#6D28D9',
  topAccentColor: '#DDD6FE',

  bottomStyle: 'jeans',
  bottomColor: '#3B5998',

  shoeStyle: 'sneakers',
  shoeColor: '#FFFFFF',

  accessories: [],
  accessoryColors: { ...DEFAULT_ACCESSORY_COLORS },

  prop: 'dice',
  pose: 'idle',
};

export interface SubmissionRecord {
  id: string;
  nickname: string;
  config: CharacterConfig;
  image_path: string;
  image_url?: string;
  created_at: string;
}
