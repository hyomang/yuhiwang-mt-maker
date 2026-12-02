import type { CharacterConfig } from '../../src/types/character';

const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;

const BODY_TYPES = new Set(['standard', 'slim', 'chubby', 'tall']);
const FACE_SHAPES = new Set(['square_soft', 'round_chubby', 'slim_oval', 'chibi_wide']);
const EYE_SHAPES = new Set([
  'big_sparkle',
  'chic_half',
  'sharp_cat',
  'star_sparkle',
  'wink_eye',
  'sleepy',
  'heart_eye',
  'side_glance',
  'dizzy',
  'puppy',
  'hero',
  'playful_x',
  'round',
  'happy_arc',
  'sparkle',
  'chic',
  'cat',
  'gentle',
]);
const EYEBROW_SHAPES = new Set([
  'thick_straight',
  'smirk_asym',
  'frown_v',
  'bold_arch',
  'droopy_soft',
  'surprised_high',
  'relaxed_curve',
  'sharp_angle',
  'wavy_playful',
  'mini_dot',
  'normal',
  'straight',
  'raised',
  'droopy',
  'thick',
  'arched',
]);
const MOUTH_SHAPES = new Set([
  'smirk',
  'fang_grin',
  'cat_w',
  'tongue_out',
  'cool_flat',
  'surprised_o',
  'bubblegum',
  'lollipop',
  'pout_triangle',
  'wide_d',
  'wavy_nervous',
  'cheeky_o',
  'smile',
  'open_smile',
  'cat',
  'small',
  'flat',
  'pout',
]);
const NOSE_SHAPES = new Set(['none', 'triangle', 'round', 'shadow']);
const EXPRESSIONS = new Set(['happy', 'neutral', 'angry', 'wink', 'surprised']);
const BLUSH_STYLES = new Set(['none', 'soft', 'oval', 'vivid']);
const FRECKLES_STYLES = new Set(['none', 'light', 'dense']);
const BEARD_STYLES = new Set(['none', 'stubble', 'mustache', 'goatee', 'full']);
const HAIR_STYLES = new Set([
  'none',
  'see_through_long',
  'pukka_buns',
  'layered_bob',
  'ribbon_halfup',
  'comma_wave',
  'twotone_wolf',
  'starpin_twintails',
  'spiky_hero',
  'high_ponytail',
  'hippie_perm',
  'hush_cut',
  'twoblock_short',
  'short',
  'long',
  'parted',
  'bangs',
  'curly',
  'bob',
  'ponytail',
  'twintails',
  'bun',
  'sport',
]);
const TOP_STYLES = new Set([
  'tshirt',
  'longsleeve',
  'hoodie',
  'sweatshirt',
  'shirt',
  'suit',
  'jacket',
  'knit',
  'club_uniform',
]);
const BOTTOM_STYLES = new Set(['jeans', 'slacks', 'shorts', 'trackpants', 'skirt', 'cargo']);
const SHOE_STYLES = new Set(['sneakers', 'dress_shoes', 'boots', 'slippers']);
const ACCESSORY_IDS = new Set([
  'glasses',
  'sunglasses',
  'cap',
  'beanie',
  'headset',
  'earrings',
  'necklace',
  'ribbon',
  'bag',
  'headband',
]);
const PROP_IDS = new Set([
  'none',
  'dice',
  'cards',
  'boardgame_box',
  'chess_piece',
  'controller',
  'drink',
  'coffee',
  'book',
]);
const POSE_IDS = new Set([
  'idle',
  'peace',
  'wave',
  'arms_crossed',
  'cheer',
  'hold_prop',
  'hands_on_hips',
]);

export function validateNickname(raw: unknown): { ok: true; value: string } | { ok: false; error: string } {
  if (typeof raw !== 'string') {
    return { ok: false, error: '이름 또는 닉네임을 입력해 주세요.' };
  }
  const trimmed = raw.trim().replace(/\s+/g, ' ');
  if (trimmed.length < 1 || trimmed.length > 30) {
    return { ok: false, error: '이름 또는 닉네임은 1자 이상 30자 이하로 입력해 주세요.' };
  }
  if (/[\x00-\x1F\x7F]/.test(trimmed)) {
    return { ok: false, error: '사용할 수 없는 제어 문자가 포함되어 있습니다.' };
  }
  return { ok: true, value: trimmed };
}

export function validateCharacterConfig(
  raw: unknown,
): { ok: true; value: CharacterConfig } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: '캐릭터 설정 형식이 올바르지 않습니다.' };
  }
  const jsonStr = JSON.stringify(raw);
  if (jsonStr.length > 16384) {
    return { ok: false, error: '캐릭터 설정 데이터 크기가 허용치를 초과했습니다.' };
  }

  const c = raw as Record<string, unknown>;
  const colorFields = [
    'skinColor',
    'faceColor',
    'handColor',
    'eyeColor',
    'hairColor',
    'topColor',
    'topAccentColor',
    'bottomColor',
    'shoeColor',
  ];
  for (const field of colorFields) {
    if (typeof c[field] !== 'string' || !HEX_COLOR_RE.test(c[field] as string)) {
      return { ok: false, error: `색상 값이 올바르지 않습니다: ${field}` };
    }
  }

  if (typeof c.syncFaceHandColor !== 'boolean') {
    return { ok: false, error: '신체 색상 동기화 값이 올바르지 않습니다.' };
  }

  const enumChecks: Array<[string, Set<string>]> = [
    ['bodyType', BODY_TYPES],
    ['eyeShape', EYE_SHAPES],
    ['eyebrowShape', EYEBROW_SHAPES],
    ['mouthShape', MOUTH_SHAPES],
    ['expression', EXPRESSIONS],
    ['blush', BLUSH_STYLES],
    ['freckles', FRECKLES_STYLES],
    ['beard', BEARD_STYLES],
    ['hairStyle', HAIR_STYLES],
    ['topStyle', TOP_STYLES],
    ['bottomStyle', BOTTOM_STYLES],
    ['shoeStyle', SHOE_STYLES],
    ['prop', PROP_IDS],
    ['pose', POSE_IDS],
  ];

  if (c.noseShape !== undefined && (typeof c.noseShape !== 'string' || !NOSE_SHAPES.has(c.noseShape))) {
    return { ok: false, error: '유효하지 않은 파츠 값입니다: noseShape' };
  }
  if (c.hairAccentColor !== undefined && (typeof c.hairAccentColor !== 'string' || !HEX_COLOR_RE.test(c.hairAccentColor))) {
    return { ok: false, error: '색상 값이 올바르지 않습니다: hairAccentColor' };
  }
  if (c.faceShape !== undefined && (typeof c.faceShape !== 'string' || !FACE_SHAPES.has(c.faceShape))) {
    return { ok: false, error: '유효하지 않은 파츠 값입니다: faceShape' };
  }

  const numericRanges: Array<[string, number, number]> = [
    ['headScale', 0.75, 1.3],
    ['bodyWidthScale', 0.8, 1.25],
    ['heightScale', 0.8, 1.25],
    ['eyeScale', 0.65, 1.45],
    ['eyeSpacing', 0.7, 1.3],
    ['eyeHeight', -0.18, 0.18],
    ['browScale', 0.65, 1.45],
    ['mouthScale', 0.65, 1.45],
    ['mouthHeight', -0.18, 0.18],
    ['noseScale', 0.65, 1.45],
  ];
  for (const [key, min, max] of numericRanges) {
    if (c[key] !== undefined) {
      const val = c[key];
      if (typeof val !== 'number' || !Number.isFinite(val) || val < min || val > max) {
        return { ok: false, error: `비율 수치 범위가 올바르지 않습니다: ${key}` };
      }
    }
  }

  for (const [key, allowed] of enumChecks) {
    if (typeof c[key] !== 'string' || !allowed.has(c[key] as string)) {
      return { ok: false, error: `유효하지 않은 파츠 값입니다: ${key}` };
    }
  }

  if (!Array.isArray(c.accessories) || c.accessories.length > 10) {
    return { ok: false, error: '액세서리 목록이 올바르지 않습니다.' };
  }
  for (const acc of c.accessories) {
    if (typeof acc !== 'string' || !ACCESSORY_IDS.has(acc)) {
      return { ok: false, error: '유효하지 않은 액세서리 항목이 포함되어 있습니다.' };
    }
  }

  if (!c.accessoryColors || typeof c.accessoryColors !== 'object' || Array.isArray(c.accessoryColors)) {
    return { ok: false, error: '액세서리 색상 정보가 올바르지 않습니다.' };
  }
  for (const [k, v] of Object.entries(c.accessoryColors as Record<string, unknown>)) {
    if (!ACCESSORY_IDS.has(k) || typeof v !== 'string' || !HEX_COLOR_RE.test(v)) {
      return { ok: false, error: '유효하지 않은 액세서리 색상입니다.' };
    }
  }

  return { ok: true, value: c as unknown as CharacterConfig };
}

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
export const MAX_PNG_BYTES = 10 * 1024 * 1024; // 10 MB

export function validatePngDataUrlOrBase64(
  input: unknown,
): { ok: true; buffer: Buffer } | { ok: false; error: string } {
  if (typeof input !== 'string' || input.length === 0) {
    return { ok: false, error: '캐릭터 PNG 이미지가 누락되었습니다.' };
  }

  const base64 = input.startsWith('data:image/png;base64,')
    ? input.slice('data:image/png;base64,'.length)
    : input;

  if (base64.length > Math.ceil((MAX_PNG_BYTES * 4) / 3) + 64) {
    return { ok: false, error: '이미지 파일 용량이 최대 허용 크기(10MB)를 초과했습니다.' };
  }

  const buffer = Buffer.from(base64, 'base64');
  if (buffer.length < 33 || buffer.length > MAX_PNG_BYTES) {
    return { ok: false, error: 'PNG 이미지 파일 크기가 올바르지 않습니다.' };
  }

  if (!buffer.subarray(0, 8).equals(PNG_MAGIC)) {
    return { ok: false, error: '유효한 PNG 파일 형식이 아닙니다.' };
  }

  // Verify IHDR chunk (bytes 12..15 = 'IHDR', 16..19 = width, 20..23 = height, 25 = colorType)
  const chunkType = buffer.subarray(12, 16).toString('ascii');
  if (chunkType !== 'IHDR') {
    return { ok: false, error: '손상된 PNG 헤더입니다.' };
  }

  const width = buffer.readUInt32BE(16);
  const height = buffer.readUInt32BE(20);
  const colorType = buffer.readUInt8(25);

  if (width !== 2048 || height !== 2048) {
    return { ok: false, error: `PNG 해상도는 2048x2048이어야 합니다. (수신: ${width}x${height})` };
  }

  // Color type 6 = RGBA (truecolor with alpha)
  if (colorType !== 6) {
    return { ok: false, error: 'PNG 이미지는 알파 채널(RGBA)을 포함해야 합니다.' };
  }

  return { ok: true, buffer };
}
