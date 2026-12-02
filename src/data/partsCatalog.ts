import type {
  AccessoryId,
  BeardStyle,
  BlushStyle,
  BodyType,
  BottomStyle,
  CategoryId,
  ExpressionType,
  EyebrowShape,
  EyeShape,
  FrecklesStyle,
  HairStyle,
  MouthShape,
  PoseId,
  PropId,
  ShoeStyle,
  TopStyle,
} from '../types/character';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  description: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { id: 'body', label: '피부·체형', description: '피부색과 기본 체형을 선택해요' },
  { id: 'face', label: '얼굴', description: '표정, 눈, 입, 볼터치를 꾸며보세요' },
  { id: 'hair', label: '헤어', description: '다양한 헤어스타일과 컬러를 골라보세요' },
  { id: 'top', label: '상의', description: '단체복부터 캐주얼까지 상의를 선택해요' },
  { id: 'bottom', label: '하의', description: '어울리는 바지나 치마를 맞춰보세요' },
  { id: 'shoes', label: '신발', description: '스타일에 맞는 신발을 신겨주세요' },
  { id: 'accessories', label: '액세서리', description: '안경, 모자, 가방 등을 조합해 보세요' },
  { id: 'prop', label: '소품', description: '보드게임 동아리 감성 소품을 들어보세요' },
  { id: 'pose', label: '포즈', description: '굿즈 카드에 담길 포즈를 정해 보세요' },
];

export interface PartOption<T extends string> {
  id: T;
  label: string;
  hint?: string;
}

export const BODY_TYPES: PartOption<BodyType>[] = [
  { id: 'standard', label: '기본형', hint: '균형 잡힌 비율' },
  { id: 'slim', label: '슬림형', hint: '날렵한 실루엣' },
  { id: 'chubby', label: '통통형', hint: '귀여운 둥글 실루엣' },
  { id: 'tall', label: '키큰형', hint: '시원한 기럭지' },
];

export const EXPRESSIONS: PartOption<ExpressionType>[] = [
  { id: 'happy', label: '웃는 표정' },
  { id: 'neutral', label: '무표정' },
  { id: 'angry', label: '화난 표정' },
  { id: 'wink', label: '윙크' },
  { id: 'surprised', label: '놀란 표정' },
];

export const EYE_SHAPES: PartOption<EyeShape>[] = [
  { id: 'round', label: '동글 눈' },
  { id: 'happy_arc', label: '눈웃음' },
  { id: 'sparkle', label: '초롱 눈' },
  { id: 'chic', label: '시크 눈' },
  { id: 'cat', label: '고양이 눈' },
  { id: 'gentle', label: '순한 눈' },
];

export const EYEBROW_SHAPES: PartOption<EyebrowShape>[] = [
  { id: 'normal', label: '기본 눈썹' },
  { id: 'straight', label: '일자 눈썹' },
  { id: 'raised', label: '올라간 눈썹' },
  { id: 'droopy', label: '처진 눈썹' },
  { id: 'thick', label: '두꺼운 눈썹' },
  { id: 'arched', label: '아치형 눈썹' },
];

export const MOUTH_SHAPES: PartOption<MouthShape>[] = [
  { id: 'smile', label: '미소' },
  { id: 'open_smile', label: '활짝 웃음' },
  { id: 'cat', label: '고양이 입' },
  { id: 'small', label: '작은 입' },
  { id: 'flat', label: '일자 입' },
  { id: 'pout', label: '뾰루퉁' },
];

export const BLUSH_OPTIONS: PartOption<BlushStyle>[] = [
  { id: 'none', label: '없음' },
  { id: 'soft', label: '은은한 볼터치' },
  { id: 'oval', label: '동그란 볼터치' },
  { id: 'vivid', label: '발그레 사선' },
];

export const FRECKLES_OPTIONS: PartOption<FrecklesStyle>[] = [
  { id: 'none', label: '없음' },
  { id: 'light', label: '살짝 주근깨' },
  { id: 'dense', label: '가득 주근깨' },
];

export const BEARD_OPTIONS: PartOption<BeardStyle>[] = [
  { id: 'none', label: '없음' },
  { id: 'stubble', label: '짧은 수염' },
  { id: 'mustache', label: '콧수염' },
  { id: 'goatee', label: '염소수염' },
  { id: 'full', label: '풍성한 수염' },
];

export const HAIR_STYLES: PartOption<HairStyle>[] = [
  { id: 'none', label: '없음(민머리)' },
  { id: 'short', label: '짧은 머리' },
  { id: 'long', label: '긴 머리' },
  { id: 'parted', label: '가르마 머리' },
  { id: 'bangs', label: '앞머리' },
  { id: 'curly', label: '곱슬머리' },
  { id: 'bob', label: '단발머리' },
  { id: 'ponytail', label: '포니테일' },
  { id: 'twintails', label: '양갈래' },
  { id: 'bun', label: '묶음머리' },
  { id: 'sport', label: '스포츠머리' },
];

export const TOP_STYLES: PartOption<TopStyle>[] = [
  { id: 'club_uniform', label: '동아리 단체복', hint: '유희왕 MT 시그니처' },
  { id: 'tshirt', label: '반팔 티셔츠' },
  { id: 'longsleeve', label: '긴팔 티셔츠' },
  { id: 'hoodie', label: '후드티' },
  { id: 'sweatshirt', label: '맨투맨' },
  { id: 'shirt', label: '셔츠' },
  { id: 'suit', label: '정장' },
  { id: 'jacket', label: '재킷' },
  { id: 'knit', label: '니트' },
];

export const BOTTOM_STYLES: PartOption<BottomStyle>[] = [
  { id: 'jeans', label: '청바지' },
  { id: 'slacks', label: '슬랙스' },
  { id: 'shorts', label: '반바지' },
  { id: 'trackpants', label: '트레이닝복' },
  { id: 'skirt', label: '치마' },
  { id: 'cargo', label: '카고바지' },
];

export const SHOE_STYLES: PartOption<ShoeStyle>[] = [
  { id: 'sneakers', label: '운동화' },
  { id: 'dress_shoes', label: '구두' },
  { id: 'boots', label: '부츠' },
  { id: 'slippers', label: '슬리퍼' },
];

export type AccessorySlot = 'eyewear' | 'headwear' | 'ears' | 'neck' | 'back';

export interface AccessoryOption extends PartOption<AccessoryId> {
  slot: AccessorySlot;
}

export const ACCESSORY_OPTIONS: AccessoryOption[] = [
  { id: 'glasses', label: '안경', slot: 'eyewear' },
  { id: 'sunglasses', label: '선글라스', slot: 'eyewear' },
  { id: 'cap', label: '모자', slot: 'headwear' },
  { id: 'beanie', label: '비니', slot: 'headwear' },
  { id: 'headset', label: '헤드셋', slot: 'headwear' },
  { id: 'headband', label: '머리띠', slot: 'headwear' },
  { id: 'ribbon', label: '리본', slot: 'headwear' },
  { id: 'earrings', label: '귀걸이', slot: 'ears' },
  { id: 'necklace', label: '목걸이', slot: 'neck' },
  { id: 'bag', label: '가방', slot: 'back' },
];

export const PROP_OPTIONS: PartOption<PropId>[] = [
  { id: 'none', label: '아무것도 들지 않기' },
  { id: 'dice', label: '주사위' },
  { id: 'cards', label: '트럼프 카드' },
  { id: 'boardgame_box', label: '보드게임 상자' },
  { id: 'chess_piece', label: '체스 말' },
  { id: 'controller', label: '게임 컨트롤러' },
  { id: 'drink', label: '음료수' },
  { id: 'coffee', label: '커피' },
  { id: 'book', label: '책' },
];

export const POSE_OPTIONS: PartOption<PoseId>[] = [
  { id: 'idle', label: '기본 자세' },
  { id: 'peace', label: '브이' },
  { id: 'wave', label: '손 흔들기' },
  { id: 'arms_crossed', label: '팔짱 끼기' },
  { id: 'cheer', label: '만세' },
  { id: 'hold_prop', label: '한 손에 소품 들기' },
  { id: 'hands_on_hips', label: '양손을 허리에 올리기' },
];
