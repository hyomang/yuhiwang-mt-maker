import React from 'react';
import type { CategoryId } from '../../types/character';

interface PartThumbnailProps {
  category:
    | CategoryId
    | 'faceShape'
    | 'expression'
    | 'eye'
    | 'eyebrow'
    | 'nose'
    | 'mouth'
    | 'blush'
    | 'freckles'
    | 'beard';
  partId: string;
  accentColor?: string;
  secondaryColor?: string;
}

export const PartThumbnail: React.FC<PartThumbnailProps> = ({
  category,
  partId,
  accentColor = '#7c3aed',
  secondaryColor = '#9333ea',
}) => {
  const stroke = '#3b0764';

  if (category === 'faceShape') {
    return (
      <svg viewBox="0 0 64 64" className="w-10 h-10">
        {partId === 'round_chubby' && (
          <ellipse cx="32" cy="32" rx="20" ry="19" fill={accentColor} stroke={stroke} strokeWidth="2.4" />
        )}
        {partId === 'slim_oval' && (
          <path d="M16 20 Q16 12 32 12 Q48 12 48 20 L45 42 Q39 52 32 52 Q25 52 19 42 Z" fill={accentColor} stroke={stroke} strokeWidth="2.4" />
        )}
        {partId === 'chibi_wide' && (
          <path d="M18 16 Q32 13 46 16 L51 36 Q51 49 32 49 Q13 49 13 36 Z" fill={accentColor} stroke={stroke} strokeWidth="2.4" />
        )}
        {partId === 'square_soft' && (
          <rect x="13" y="13" width="38" height="38" rx="10" fill={accentColor} stroke={stroke} strokeWidth="2.4" />
        )}
      </svg>
    );
  }

  if (category === 'body') {
    const widths: Record<string, number> = { standard: 22, slim: 17, chubby: 28, tall: 20 };
    const heights: Record<string, number> = { standard: 24, slim: 25, chubby: 23, tall: 29 };
    const w = widths[partId] || 22;
    const h = heights[partId] || 24;
    return (
      <svg viewBox="0 0 64 64" className="w-11 h-11">
        <rect x="22" y="8" width="20" height="17" rx="5" fill={accentColor} stroke={stroke} strokeWidth="2.2" />
        <rect
          x={32 - w / 2}
          y={27}
          width={w}
          height={h}
          rx="5"
          fill="#c4b5fd"
          stroke={stroke}
          strokeWidth="2.2"
        />
        <rect x={32 - w / 2 - 7} y="28" width="6" height="18" rx="3" fill={accentColor} stroke={stroke} strokeWidth="1.8" />
        <rect x={32 + w / 2 + 1} y="28" width="6" height="18" rx="3" fill={accentColor} stroke={stroke} strokeWidth="1.8" />
      </svg>
    );
  }

  if (category === 'expression') {
    return (
      <svg viewBox="0 0 64 64" className="w-11 h-11">
        <rect x="12" y="12" width="40" height="40" rx="12" fill="#fde0c8" stroke={stroke} strokeWidth="2.4" />
        {partId === 'happy' && (
          <>
            <path d="M21 29 Q25 24 29 29" fill="none" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M35 29 Q39 24 43 29" fill="none" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M24 38 Q32 46 40 38" fill="none" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
          </>
        )}
        {partId === 'neutral' && (
          <>
            <circle cx="24" cy="29" r="3" fill={stroke} />
            <circle cx="40" cy="29" r="3" fill={stroke} />
            <line x1="25" y1="40" x2="39" y2="40" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
          </>
        )}
        {partId === 'angry' && (
          <>
            <line x1="20" y1="23" x2="29" y2="27" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
            <line x1="44" y1="23" x2="35" y2="27" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="24" cy="30" r="3" fill={stroke} />
            <circle cx="40" cy="30" r="3" fill={stroke} />
            <path d="M25 43 Q32 37 39 43" fill="none" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
          </>
        )}
        {partId === 'wink' && (
          <>
            <circle cx="24" cy="29" r="3.2" fill={stroke} />
            <path d="M44 26 L36 29 L44 32" fill="none" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M24 39 Q32 45 40 39" fill="none" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
          </>
        )}
        {partId === 'surprised' && (
          <>
            <circle cx="24" cy="28" r="4" fill="#fff" stroke={stroke} strokeWidth="2.2" />
            <circle cx="24" cy="28" r="1.8" fill={stroke} />
            <circle cx="40" cy="28" r="4" fill="#fff" stroke={stroke} strokeWidth="2.2" />
            <circle cx="40" cy="28" r="1.8" fill={stroke} />
            <ellipse cx="32" cy="41" rx="4.5" ry="5.5" fill="#f43f5e" stroke={stroke} strokeWidth="2.2" />
          </>
        )}
      </svg>
    );
  }

  if (category === 'eye') {
    const bold = '#111111';
    return (
      <svg viewBox="0 0 64 64" className="w-11 h-11">
        <rect x="6" y="16" width="52" height="32" rx="10" fill="#fff7ed" stroke="#e9d5ff" strokeWidth="2" />
        {partId === 'playful_x' ? (
          <>
            <path d="M16 25 L26 37 M26 25 L16 37" stroke={bold} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M38 25 L48 37 M48 25 L38 37" stroke={bold} strokeWidth="3.5" strokeLinecap="round" />
          </>
        ) : partId === 'dizzy' ? (
          <>
            <circle cx="21" cy="32" r="7.5" fill="none" stroke={bold} strokeWidth="2.4" />
            <circle cx="21" cy="32" r="3.2" fill="none" stroke={bold} strokeWidth="2.2" />
            <circle cx="43" cy="32" r="7.5" fill="none" stroke={bold} strokeWidth="2.4" />
            <circle cx="43" cy="32" r="3.2" fill="none" stroke={bold} strokeWidth="2.2" />
          </>
        ) : partId === 'wink_eye' ? (
          <>
            <ellipse cx="21" cy="32" rx="7" ry="8" fill="#fff" stroke={bold} strokeWidth="2.4" />
            <circle cx="21" cy="32" r="4.5" fill={accentColor} />
            <circle cx="19.5" cy="30" r="1.6" fill="#fff" />
            <path d="M47 27 L37 32 L47 37" fill="none" stroke={bold} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </>
        ) : partId === 'chic_half' || partId === 'sleepy' ? (
          <>
            <path d="M13 30 Q21 31 29 30 L28 38 Q21 40 14 38 Z" fill="#fff" stroke={bold} strokeWidth="2.2" />
            <circle cx="21" cy="34" r="3.5" fill={accentColor} />
            <line x1="12" y1="29" x2="30" y2="30" stroke={bold} strokeWidth="3.4" strokeLinecap="round" />
            <path d="M35 30 Q43 31 51 30 L50 38 Q43 40 36 38 Z" fill="#fff" stroke={bold} strokeWidth="2.2" />
            <circle cx="43" cy="34" r="3.5" fill={accentColor} />
            <line x1="34" y1="30" x2="52" y2="29" stroke={bold} strokeWidth="3.4" strokeLinecap="round" />
          </>
        ) : partId === 'sharp_cat' || partId === 'hero' ? (
          <>
            <path d="M13 30 L29 24 L27 38 Q20 40 14 36 Z" fill="#fff" stroke={bold} strokeWidth="2.4" strokeLinejoin="round" />
            <circle cx="21" cy="32" r="4" fill={accentColor} />
            <path d="M51 30 L35 24 L37 38 Q44 40 50 36 Z" fill="#fff" stroke={bold} strokeWidth="2.4" strokeLinejoin="round" />
            <circle cx="43" cy="32" r="4" fill={accentColor} />
          </>
        ) : (
          <>
            <ellipse cx="21" cy="32" rx="7.5" ry="8.5" fill="#fff" stroke={bold} strokeWidth="2.4" />
            <circle cx={partId === 'side_glance' ? 18.5 : 21} cy="32" r="5" fill={accentColor} />
            <ellipse cx="43" cy="32" rx="7.5" ry="8.5" fill="#fff" stroke={bold} strokeWidth="2.4" />
            <circle cx={partId === 'side_glance' ? 40.5 : 43} cy="32" r="5" fill={accentColor} />
            {partId === 'heart_eye' ? (
              <>
                <circle cx="21" cy="32" r="2.2" fill="#f472b6" />
                <circle cx="43" cy="32" r="2.2" fill="#f472b6" />
              </>
            ) : partId === 'star_sparkle' ? (
              <>
                <circle cx="21" cy="32" r="2" fill="#fff" />
                <circle cx="43" cy="32" r="2" fill="#fff" />
              </>
            ) : (
              <>
                <circle cx="19" cy="29.5" r="2" fill="#fff" />
                <circle cx="41" cy="29.5" r="2" fill="#fff" />
              </>
            )}
          </>
        )}
      </svg>
    );
  }

  if (category === 'eyebrow') {
    const bold = '#111111';
    const paths: Record<string, string> = {
      thick_straight: 'M12 32 L28 31 M36 31 L52 32',
      smirk_asym: 'M12 34 Q20 26 28 32 M36 34 Q44 32 52 30',
      frown_v: 'M12 28 L28 35 M52 28 L36 35',
      bold_arch: 'M12 35 Q20 24 28 35 M36 35 Q44 24 52 35',
      droopy_soft: 'M12 35 Q20 32 28 28 M36 28 Q44 32 52 35',
      surprised_high: 'M13 33 Q20 21 27 33 M37 33 Q44 21 51 33',
      relaxed_curve: 'M13 34 Q20 28 28 34 M36 34 Q44 28 51 34',
      sharp_angle: 'M12 34 L22 27 L28 33 M52 34 L42 27 L36 33',
      wavy_playful: 'M12 33 Q17 26 21 32 Q25 38 29 30 M35 30 Q39 38 43 32 Q47 26 52 33',
      mini_dot: 'M16 32 L25 32 M39 32 L48 32',
    };
    return (
      <svg viewBox="0 0 64 64" className="w-11 h-11">
        <rect x="6" y="16" width="52" height="32" rx="10" fill="#fff7ed" stroke="#e9d5ff" strokeWidth="2" />
        <path
          d={paths[partId] || paths.relaxed_curve}
          fill="none"
          stroke={bold}
          strokeWidth={partId === 'thick_straight' ? 4.8 : 3.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (category === 'nose') {
    return (
      <svg viewBox="0 0 64 64" className="w-10 h-10">
        <rect x="14" y="14" width="36" height="36" rx="10" fill="#fde0c8" stroke={stroke} strokeWidth="2" />
        {partId === 'none' && (
          <line x1="20" y1="44" x2="44" y2="20" stroke="#a855f7" strokeWidth="3" strokeLinecap="round" />
        )}
        {partId === 'shadow' && <ellipse cx="32" cy="34" rx="5" ry="3" fill="#d9a07b" />}
        {partId === 'triangle' && (
          <polygon points="32,23 39,38 32,41 25,38" fill="#eab38f" stroke="#111" strokeWidth="2.2" strokeLinejoin="round" />
        )}
        {partId === 'round' && (
          <ellipse cx="32" cy="34" rx="8" ry="5.5" fill="#eab38f" stroke="#111" strokeWidth="2.2" />
        )}
      </svg>
    );
  }

  if (category === 'mouth') {
    const bold = '#111111';
    return (
      <svg viewBox="0 0 64 64" className="w-11 h-11">
        <rect x="6" y="16" width="52" height="32" rx="10" fill="#fff7ed" stroke="#e9d5ff" strokeWidth="2" />
        {partId === 'smirk' && (
          <path d="M18 35 Q36 40 46 27" fill="none" stroke={bold} strokeWidth="3.2" strokeLinecap="round" />
        )}
        {partId === 'fang_grin' && (
          <>
            <path d="M15 27 Q32 32 49 27 Q45 43 32 43 Q19 43 15 27 Z" fill="#fff" stroke={bold} strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="39,28 44,27 42,35" fill="#fff" stroke={bold} strokeWidth="1.6" />
          </>
        )}
        {partId === 'cat_w' && (
          <path d="M17 31 Q24 40 32 31 Q40 40 47 31" fill="none" stroke={bold} strokeWidth="3.2" strokeLinecap="round" />
        )}
        {partId === 'tongue_out' && (
          <>
            <path d="M18 26 Q32 30 46 26 Q42 39 32 39 Q22 39 18 26 Z" fill="#3b0764" stroke={bold} strokeWidth="2.2" />
            <path d="M26 33 Q32 47 38 33 Z" fill="#ff6b9d" stroke={bold} strokeWidth="2" />
          </>
        )}
        {partId === 'cool_flat' && (
          <path d="M19 33 Q34 34 45 30" fill="none" stroke={bold} strokeWidth="3.2" strokeLinecap="round" />
        )}
        {partId === 'surprised_o' && (
          <ellipse cx="32" cy="33" rx="7" ry="9" fill="#4c0519" stroke={bold} strokeWidth="2.4" />
        )}
        {partId === 'bubblegum' && (
          <>
            <path d="M21 33 Q28 37 35 33" fill="none" stroke={bold} strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="40" cy="33" r="10" fill="#f472b6" stroke={bold} strokeWidth="2.2" />
            <circle cx="37" cy="29" r="2.5" fill="#fff" opacity="0.7" />
          </>
        )}
        {partId === 'lollipop' && (
          <>
            <path d="M19 30 Q32 38 45 30" fill="none" stroke={bold} strokeWidth="2.6" strokeLinecap="round" />
            <line x1="27" y1="33" x2="14" y2="45" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="27" y1="33" x2="14" y2="45" stroke={bold} strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="27" cy="32" r="6" fill="#ec4899" stroke={bold} strokeWidth="2" />
          </>
        )}
        {partId === 'pout_triangle' && (
          <polygon points="32,27 38,39 26,39" fill="#be123c" stroke={bold} strokeWidth="2.2" strokeLinejoin="round" />
        )}
        {partId === 'wide_d' && (
          <>
            <path d="M17 26 Q32 29 47 26 Q44 43 32 43 Q20 43 17 26 Z" fill="#4c0519" stroke={bold} strokeWidth="2.4" />
            <path d="M20 27 L44 27 L42 32 L22 32 Z" fill="#fff" />
          </>
        )}
        {partId === 'wavy_nervous' && (
          <path d="M18 33 Q25 27 32 32 Q39 27 46 33 Q39 40 32 39 Q25 40 18 33 Z" fill="#7f1d1d" stroke={bold} strokeWidth="2.2" />
        )}
        {partId === 'cheeky_o' && (
          <path d="M26 30 Q32 42 38 30 Z" fill="#fb7185" stroke={bold} strokeWidth="2.2" strokeLinejoin="round" />
        )}
      </svg>
    );
  }

  if (category === 'blush' || category === 'freckles' || category === 'beard') {
    return (
      <svg viewBox="0 0 64 64" className="w-10 h-10">
        <rect x="14" y="12" width="36" height="40" rx="11" fill="#fde0c8" stroke={stroke} strokeWidth="2" />
        {partId === 'none' && (
          <line x1="20" y1="44" x2="44" y2="20" stroke="#a855f7" strokeWidth="3" strokeLinecap="round" />
        )}
        {category === 'blush' && partId !== 'none' && (
          <>
            <ellipse cx="23" cy="35" rx="5.5" ry="3.2" fill="#fb7185" opacity="0.75" />
            <ellipse cx="41" cy="35" rx="5.5" ry="3.2" fill="#fb7185" opacity="0.75" />
          </>
        )}
        {category === 'freckles' && partId !== 'none' && (
          <>
            <circle cx="22" cy="34" r="1.4" fill="#9a633c" />
            <circle cx="25" cy="36" r="1.4" fill="#9a633c" />
            <circle cx="39" cy="34" r="1.4" fill="#9a633c" />
            <circle cx="42" cy="36" r="1.4" fill="#9a633c" />
            {partId === 'dense' && (
              <>
                <circle cx="32" cy="33" r="1.3" fill="#9a633c" />
                <circle cx="21" cy="38" r="1.3" fill="#9a633c" />
                <circle cx="43" cy="38" r="1.3" fill="#9a633c" />
              </>
            )}
          </>
        )}
        {category === 'beard' && partId !== 'none' && (
          <>
            {partId === 'mustache' && <path d="M22 36 Q32 32 42 36 Q32 39 22 36" fill={accentColor} />}
            {partId === 'stubble' && <rect x="20" y="38" width="24" height="10" rx="4" fill={accentColor} opacity="0.45" />}
            {partId === 'goatee' && <path d="M25 38 L39 38 L35 50 L29 50 Z" fill={accentColor} />}
            {partId === 'full' && <path d="M16 33 Q16 52 32 52 Q48 52 48 33 L42 38 Q32 42 22 38 Z" fill={accentColor} />}
          </>
        )}
      </svg>
    );
  }

  if (category === 'hair') {
    return (
      <svg viewBox="0 0 64 64" className="w-11 h-11">
        <rect x="16" y="18" width="32" height="30" rx="9" fill="#fde0c8" stroke={stroke} strokeWidth="2" />
        {partId === 'none' && (
          <line x1="18" y1="46" x2="46" y2="18" stroke="#a855f7" strokeWidth="3" strokeLinecap="round" />
        )}
        {partId === 'see_through_long' && (
          <path d="M12 20 Q12 9 32 9 Q52 9 52 20 L54 55 L44 55 L44 25 Q32 21 20 25 L20 55 L10 55 Z" fill={accentColor} stroke={stroke} strokeWidth="2" />
        )}
        {partId === 'pukka_buns' && (
          <>
            <circle cx="17" cy="14" r="8" fill={accentColor} stroke={stroke} strokeWidth="2" />
            <circle cx="47" cy="14" r="8" fill={accentColor} stroke={stroke} strokeWidth="2" />
            <path d="M14 27 Q14 11 32 11 Q50 11 50 27 L44 24 L32 17 L20 24 Z" fill={accentColor} stroke={stroke} strokeWidth="2" />
          </>
        )}
        {partId === 'layered_bob' && (
          <path d="M12 20 Q12 9 32 9 Q52 9 52 20 L54 44 L45 45 L44 24 L32 18 L20 24 L19 45 L10 44 Z" fill={accentColor} stroke={stroke} strokeWidth="2" />
        )}
        {partId === 'ribbon_halfup' && (
          <>
            <path d="M12 22 Q12 10 32 10 Q52 10 52 22 L53 53 L43 53 L43 26 L21 26 L21 53 L11 53 Z" fill={accentColor} stroke={stroke} strokeWidth="2" />
            <path d="M24 10 L32 14 L40 10 L32 16 Z" fill="#fef3c7" stroke={stroke} strokeWidth="1.6" />
          </>
        )}
        {partId === 'comma_wave' && (
          <path d="M13 30 Q13 10 32 10 Q51 10 51 30 L45 26 Q38 19 32 17 Q26 19 19 26 Z" fill={accentColor} stroke={stroke} strokeWidth="2" />
        )}
        {partId === 'twotone_wolf' && (
          <>
            <path d="M14 44 L11 54 L20 50 L20 34 L44 34 L44 50 L53 54 L50 44 Z" fill={secondaryColor} stroke={stroke} strokeWidth="1.6" />
            <path d="M12 26 L18 11 L26 14 L32 8 L38 14 L46 11 L52 26 L44 24 L32 18 L20 24 Z" fill={accentColor} stroke={stroke} strokeWidth="2" />
          </>
        )}
        {partId === 'starpin_twintails' && (
          <>
            <path d="M6 25 L16 25 L14 52 L6 48 Z M48 25 L58 25 L58 48 L50 52 Z" fill={accentColor} stroke={stroke} strokeWidth="2" />
            <path d="M14 26 Q14 10 32 10 Q50 10 50 26 Z" fill={accentColor} stroke={stroke} strokeWidth="2" />
            <circle cx="20" cy="21" r="2.6" fill="#fbcfe8" />
            <circle cx="44" cy="21" r="2.6" fill="#fde68a" />
          </>
        )}
        {partId === 'spiky_hero' && (
          <path d="M10 27 L16 14 L22 17 L28 7 L34 15 L44 8 L48 18 L54 25 L45 26 L32 21 L19 26 Z" fill={accentColor} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
        )}
        {partId === 'high_ponytail' && (
          <>
            <path d="M44 12 Q58 14 56 46 Q49 44 46 24 Z" fill={accentColor} stroke={stroke} strokeWidth="2" />
            <path d="M14 26 Q14 10 32 10 Q50 10 50 26 L43 23 L32 17 L21 23 Z" fill={accentColor} stroke={stroke} strokeWidth="2" />
          </>
        )}
        {partId === 'hippie_perm' && (
          <>
            <circle cx="15" cy="24" r="8" fill={accentColor} stroke={stroke} strokeWidth="1.8" />
            <circle cx="49" cy="24" r="8" fill={accentColor} stroke={stroke} strokeWidth="1.8" />
            <circle cx="21" cy="15" r="8" fill={accentColor} stroke={stroke} strokeWidth="1.8" />
            <circle cx="32" cy="13" r="9" fill={accentColor} stroke={stroke} strokeWidth="1.8" />
            <circle cx="43" cy="15" r="8" fill={accentColor} stroke={stroke} strokeWidth="1.8" />
          </>
        )}
        {partId === 'hush_cut' && (
          <path d="M13 24 Q13 10 32 10 Q51 10 51 24 L53 49 L45 52 L44 26 L20 26 L19 52 L11 49 Z" fill={accentColor} stroke={stroke} strokeWidth="2" />
        )}
        {partId === 'twoblock_short' && (
          <>
            <path d="M14 27 Q15 10 34 10 Q50 11 49 26 L42 22 L28 24 Z" fill={accentColor} stroke={stroke} strokeWidth="2" />
          </>
        )}
      </svg>
    );
  }

  if (category === 'top') {
    const isShort = partId === 'tshirt';
    return (
      <svg viewBox="0 0 64 64" className="w-11 h-11">
        <path
          d={
            isShort
              ? 'M18 14 L8 22 L14 31 L20 26 L20 52 L44 52 L44 26 L50 31 L56 22 L46 14 L38 14 Q32 20 26 14 Z'
              : 'M18 14 L8 24 L11 46 L18 46 L20 28 L20 52 L44 52 L44 28 L46 46 L53 46 L56 24 L46 14 L38 14 Q32 20 26 14 Z'
          }
          fill={accentColor}
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {partId === 'club_uniform' && (
          <>
            <circle cx="32" cy="34" r="8" fill="#2e1065" stroke="#ddd6fe" strokeWidth="1.5" />
            <rect x="27" y="31" width="10" height="6" rx="1" fill="#c084fc" />
            <rect x="29" y="33" width="2" height="2" fill="#fde047" />
            <rect x="33" y="33" width="2" height="2" fill="#fde047" />
          </>
        )}
        {partId === 'hoodie' && (
          <rect x="24" y="38" width="16" height="9" rx="3" fill="#fff" opacity="0.35" />
        )}
        {partId === 'suit' && (
          <path d="M27 15 L32 34 L37 15 Z" fill="#f8fafc" stroke={stroke} strokeWidth="1.4" />
        )}
        {partId === 'shirt' && (
          <line x1="32" y1="18" x2="32" y2="51" stroke="#fff" strokeWidth="2" />
        )}
        {partId === 'jacket' && (
          <line x1="32" y1="16" x2="32" y2="52" stroke="#18181b" strokeWidth="2.4" />
        )}
      </svg>
    );
  }

  if (category === 'bottom') {
    return (
      <svg viewBox="0 0 64 64" className="w-11 h-11">
        {partId === 'skirt' ? (
          <path d="M18 14 L46 14 L52 46 L12 46 Z" fill={accentColor} stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
        ) : partId === 'shorts' ? (
          <path d="M18 14 L46 14 L49 36 L35 36 L32 26 L29 36 L15 36 Z" fill={accentColor} stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
        ) : (
          <path d="M18 12 L46 12 L48 54 L35 54 L32 28 L29 54 L16 54 Z" fill={accentColor} stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
        )}
        {partId === 'trackpants' && (
          <>
            <line x1="19" y1="16" x2="18" y2="51" stroke="#fff" strokeWidth="2.5" />
            <line x1="45" y1="16" x2="46" y2="51" stroke="#fff" strokeWidth="2.5" />
          </>
        )}
        {partId === 'cargo' && (
          <>
            <rect x="14" y="28" width="6" height="10" rx="1.5" fill={accentColor} stroke={stroke} strokeWidth="1.6" />
            <rect x="44" y="28" width="6" height="10" rx="1.5" fill={accentColor} stroke={stroke} strokeWidth="1.6" />
          </>
        )}
      </svg>
    );
  }

  if (category === 'shoes') {
    return (
      <svg viewBox="0 0 64 64" className="w-11 h-11">
        {partId === 'boots' ? (
          <path d="M16 14 L32 14 L34 36 L50 38 L50 48 L16 48 Z" fill={accentColor} stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
        ) : partId === 'slippers' ? (
          <>
            <rect x="14" y="38" width="36" height="9" rx="4" fill={accentColor} stroke={stroke} strokeWidth="2.2" />
            <rect x="22" y="30" width="16" height="10" rx="4" fill="#f8fafc" stroke={stroke} strokeWidth="2" />
          </>
        ) : (
          <>
            <path d="M14 26 L28 24 L34 33 L50 35 L50 45 L14 45 Z" fill={accentColor} stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
            <rect x="13" y="43" width="38" height="5" rx="2" fill="#f8fafc" stroke={stroke} strokeWidth="1.8" />
          </>
        )}
      </svg>
    );
  }

  if (category === 'accessories') {
    return (
      <svg viewBox="0 0 64 64" className="w-11 h-11">
        {(partId === 'glasses' || partId === 'sunglasses') && (
          <>
            <rect x="9" y="24" width="19" height="14" rx="4" fill={partId === 'sunglasses' ? '#18181b' : '#e0f2fe'} stroke={stroke} strokeWidth="2.5" />
            <rect x="36" y="24" width="19" height="14" rx="4" fill={partId === 'sunglasses' ? '#18181b' : '#e0f2fe'} stroke={stroke} strokeWidth="2.5" />
            <line x1="28" y1="30" x2="36" y2="30" stroke={stroke} strokeWidth="2.5" />
          </>
        )}
        {partId === 'cap' && (
          <>
            <path d="M14 36 Q14 16 32 16 Q48 16 48 36 Z" fill={accentColor} stroke={stroke} strokeWidth="2.2" />
            <path d="M14 36 L56 38 Q56 44 44 43 L14 38 Z" fill={accentColor} stroke={stroke} strokeWidth="2.2" />
          </>
        )}
        {partId === 'beanie' && (
          <>
            <circle cx="32" cy="14" r="5" fill="#f8fafc" stroke={stroke} strokeWidth="2" />
            <path d="M14 38 Q14 17 32 17 Q50 17 50 38 Z" fill={accentColor} stroke={stroke} strokeWidth="2.2" />
            <rect x="12" y="34" width="40" height="10" rx="4" fill={accentColor} stroke={stroke} strokeWidth="2.2" />
          </>
        )}
        {partId === 'headset' && (
          <>
            <path d="M15 36 Q15 14 32 14 Q49 14 49 36" fill="none" stroke={accentColor} strokeWidth="4.5" strokeLinecap="round" />
            <rect x="10" y="30" width="9" height="17" rx="4" fill={accentColor} stroke={stroke} strokeWidth="2" />
            <rect x="45" y="30" width="9" height="17" rx="4" fill={accentColor} stroke={stroke} strokeWidth="2" />
          </>
        )}
        {partId === 'earrings' && (
          <>
            <circle cx="21" cy="34" r="7" fill="none" stroke={accentColor} strokeWidth="3.5" />
            <circle cx="43" cy="34" r="7" fill="none" stroke={accentColor} strokeWidth="3.5" />
          </>
        )}
        {partId === 'necklace' && (
          <>
            <path d="M16 18 Q32 40 48 18" fill="none" stroke={accentColor} strokeWidth="3" />
            <polygon points="32,33 38,42 32,51 26,42" fill={accentColor} stroke={stroke} strokeWidth="2" />
          </>
        )}
        {partId === 'ribbon' && (
          <>
            <path d="M12 22 L30 32 L12 42 Z" fill={accentColor} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
            <path d="M52 22 L34 32 L52 42 Z" fill={accentColor} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
            <circle cx="32" cy="32" r="5" fill={accentColor} stroke={stroke} strokeWidth="2" />
          </>
        )}
        {partId === 'bag' && (
          <>
            <path d="M20 14 L46 38" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
            <rect x="18" y="26" width="28" height="24" rx="5" fill={accentColor} stroke={stroke} strokeWidth="2.2" />
            <path d="M18 33 L46 33" stroke={stroke} strokeWidth="2" />
          </>
        )}
        {partId === 'headband' && (
          <path d="M14 40 Q16 16 32 16 Q48 16 50 40" fill="none" stroke={accentColor} strokeWidth="6" strokeLinecap="round" />
        )}
      </svg>
    );
  }

  if (category === 'prop') {
    return (
      <svg viewBox="0 0 64 64" className="w-11 h-11">
        {partId === 'none' && (
          <>
            <circle cx="32" cy="32" r="18" fill="none" stroke="#c4b5fd" strokeWidth="3" />
            <line x1="20" y1="44" x2="44" y2="20" stroke="#a855f7" strokeWidth="3.5" strokeLinecap="round" />
          </>
        )}
        {partId === 'dice' && (
          <>
            <rect x="15" y="15" width="34" height="34" rx="7" fill="#fff" stroke={stroke} strokeWidth="2.4" />
            <circle cx="24" cy="24" r="2.8" fill="#7c3aed" />
            <circle cx="40" cy="24" r="2.8" fill="#7c3aed" />
            <circle cx="32" cy="32" r="2.8" fill="#7c3aed" />
            <circle cx="24" cy="40" r="2.8" fill="#7c3aed" />
            <circle cx="40" cy="40" r="2.8" fill="#7c3aed" />
          </>
        )}
        {partId === 'cards' && (
          <>
            <rect x="16" y="16" width="20" height="30" rx="3" fill="#fff" stroke={stroke} strokeWidth="2" transform="rotate(-10 26 31)" />
            <rect x="28" y="16" width="20" height="30" rx="3" fill="#fff" stroke={stroke} strokeWidth="2" transform="rotate(10 38 31)" />
            <text x="38" y="36" textAnchor="middle" fontSize="14" fill="#e11d48">♥</text>
          </>
        )}
        {partId === 'boardgame_box' && (
          <>
            <rect x="14" y="14" width="36" height="36" rx="5" fill="#7c3aed" stroke={stroke} strokeWidth="2.2" />
            <rect x="20" y="20" width="24" height="24" rx="3" fill="#fde047" />
            <text x="32" y="37" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#4c1d95">★</text>
          </>
        )}
        {partId === 'chess_piece' && (
          <path d="M32 11 L32 19 M28 15 L36 15 M24 22 L40 22 L36 39 L43 49 L21 49 L28 39 Z" fill="#f5f3ff" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
        )}
        {partId === 'controller' && (
          <>
            <rect x="12" y="22" width="40" height="20" rx="8" fill="#1e1b4b" stroke={stroke} strokeWidth="2" />
            <circle cx="22" cy="32" r="3.5" fill="#a855f7" />
            <circle cx="41" cy="29" r="2.2" fill="#22c55e" />
            <circle cx="45" cy="33" r="2.2" fill="#ef4444" />
          </>
        )}
        {partId === 'drink' && (
          <>
            <line x1="36" y1="10" x2="33" y2="22" stroke="#f43f5e" strokeWidth="3" strokeLinecap="round" />
            <path d="M21 22 L43 22 L39 50 L25 50 Z" fill="#c084fc" stroke={stroke} strokeWidth="2.2" />
          </>
        )}
        {partId === 'coffee' && (
          <>
            <rect x="20" y="18" width="24" height="6" rx="2" fill="#27272a" />
            <path d="M22 24 L42 24 L39 50 L25 50 Z" fill="#f8fafc" stroke={stroke} strokeWidth="2" />
            <rect x="23.5" y="32" width="17" height="9" fill="#b45309" />
          </>
        )}
        {partId === 'book' && (
          <>
            <rect x="17" y="13" width="30" height="38" rx="4" fill="#7c3aed" stroke={stroke} strokeWidth="2.2" />
            <rect x="24" y="20" width="16" height="12" rx="2" fill="#fbbf24" />
          </>
        )}
      </svg>
    );
  }

  // pose
  return (
    <svg viewBox="0 0 64 64" className="w-11 h-11">
      <circle cx="32" cy="15" r="6" fill="#fde0c8" stroke={stroke} strokeWidth="2" />
      <rect x="26" y="23" width="12" height="16" rx="3" fill={accentColor} stroke={stroke} strokeWidth="2" />
      <line x1="29" y1="39" x2="27" y2="53" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
      <line x1="35" y1="39" x2="37" y2="53" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
      {partId === 'idle' && (
        <>
          <line x1="25" y1="25" x2="21" y2="39" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          <line x1="39" y1="25" x2="43" y2="39" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
        </>
      )}
      {partId === 'peace' && (
        <>
          <line x1="25" y1="25" x2="20" y2="38" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          <path d="M39 25 L47 20 L45 13" fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {partId === 'wave' && (
        <>
          <line x1="25" y1="25" x2="20" y2="38" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          <path d="M39 25 L48 18 L45 10" fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {partId === 'arms_crossed' && (
        <>
          <path d="M25 26 L38 33" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M39 26 L26 33" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" />
        </>
      )}
      {partId === 'cheer' && (
        <>
          <path d="M25 25 L16 17 L19 9" fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M39 25 L48 17 L45 9" fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {partId === 'hold_prop' && (
        <>
          <path d="M25 25 L16 29 L16 20" fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          <circle cx="16" cy="17" r="3.5" fill="#fbbf24" stroke={stroke} strokeWidth="1.5" />
          <line x1="39" y1="25" x2="43" y2="38" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
        </>
      )}
      {partId === 'hands_on_hips' && (
        <>
          <path d="M25 25 L18 32 L25 38" fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M39 25 L46 32 L39 38" fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
};
