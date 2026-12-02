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
  FaceShape,
  FrecklesStyle,
  HairStyle,
  MouthShape,
  NoseShape,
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
  { id: 'face', label: '얼굴', description: '표정, 눈, 코, 입, 볼터치를 꾸며보세요' },
  { id: 'hair', label: '헤어', description: '12가지 힙한 레이어드 헤어를 골라보세요' },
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

export const FACE_SHAPES: PartOption<FaceShape>[] = [
  { id: 'square_soft', label: '둥근 네모형', hint: '기본 블록 실루엣' },
  { id: 'round_chubby', label: '동글 통통형', hint: '부드러운 볼 라인' },
  { id: 'slim_oval', label: '갸름 계란형', hint: '날렵한 턱선' },
  { id: 'chibi_wide', label: '찹쌀떡형', hint: '귀여운 볼빵빵' },
];

export const EXPRESSIONS: PartOption<ExpressionType>[] = [
  { id: 'happy', label: '웃는 표정' },
  { id: 'neutral', label: '무표정' },
  { id: 'angry', label: '화난 표정' },
  { id: 'wink', label: '윙크' },
  { id: 'surprised', label: '놀란 표정' },
];

export const EYE_SHAPES: PartOption<EyeShape>[] = [
  { id: 'big_sparkle', label: '초롱 빅아이' },
  { id: 'chic_half', label: '시크 반눈' },
  { id: 'sharp_cat', label: '고양이눈' },
  { id: 'star_sparkle', label: '별 반짝 눈' },
  { id: 'wink_eye', label: '윙크' },
  { id: 'sleepy', label: '나른/졸린 눈' },
  { id: 'heart_eye', label: '하트 눈' },
  { id: 'side_glance', label: '곁눈질 시크' },
  { id: 'dizzy', label: '뱅글뱅글 눈' },
  { id: 'puppy', label: '강아지 순한 눈' },
  { id: 'hero', label: '주인공 눈' },
  { id: 'playful_x', label: 'X자 장난 눈' },
];

export const EYEBROW_SHAPES: PartOption<EyebrowShape>[] = [
  { id: 'thick_straight', label: '두꺼운 일자' },
  { id: 'smirk_asym', label: '짝짝이 썩소' },
  { id: 'frown_v', label: '찡그린 V' },
  { id: 'bold_arch', label: '볼드 아치형' },
  { id: 'droopy_soft', label: '처진 순한 눈썹' },
  { id: 'surprised_high', label: '놀란 높은 눈썹' },
  { id: 'relaxed_curve', label: '둥근 눈썹' },
  { id: 'sharp_angle', label: '날카로운 눈썹' },
  { id: 'wavy_playful', label: '장난 물결' },
  { id: 'mini_dot', label: '미니 포인트' },
];

export const MOUTH_SHAPES: PartOption<MouthShape>[] = [
  { id: 'smirk', label: '씨익 썩소' },
  { id: 'fang_grin', label: '송곳니 스마일' },
  { id: 'cat_w', label: '고양이 ω 입' },
  { id: 'tongue_out', label: '혀 내민 메롱' },
  { id: 'cool_flat', label: '쿨 일자 썩소' },
  { id: 'surprised_o', label: '놀란 O 입' },
  { id: 'bubblegum', label: '풍선껌 부는 입' },
  { id: 'lollipop', label: '사탕 문 입' },
  { id: 'pout_triangle', label: '뾰루퉁 삼각' },
  { id: 'wide_d', label: '활짝 D자 웃음' },
  { id: 'wavy_nervous', label: '울먹 물결 입' },
  { id: 'cheeky_o', label: '앙증 장난 입' },
];

export const NOSE_SHAPES: PartOption<NoseShape>[] = [
  { id: 'none', label: '없음' },
  { id: 'shadow', label: '그림자 코' },
  { id: 'triangle', label: '미니 삼각 코' },
  { id: 'round', label: '둥근 코' },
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
  { id: 'see_through_long', label: '시스루뱅 긴생머리' },
  { id: 'pukka_buns', label: '뿌까 만두머리' },
  { id: 'layered_bob', label: '레이어드 단발' },
  { id: 'ribbon_halfup', label: '리본 반묶음' },
  { id: 'comma_wave', label: '쉼표 웨이브' },
  { id: 'twotone_wolf', label: '투톤 울프컷' },
  { id: 'starpin_twintails', label: '별핀 양갈래' },
  { id: 'spiky_hero', label: '스파이키 주인공' },
  { id: 'high_ponytail', label: '하이 포니테일' },
  { id: 'hippie_perm', label: '히피펌' },
  { id: 'hush_cut', label: '허쉬컷' },
  { id: 'twoblock_short', label: '투블럭 숏컷' },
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
