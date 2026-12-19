/**
 * ChromaMood — Color Palette Generator
 * 100% client-side mood-to-HSL harmony engine, interactive swatches,
 * live UI preview with WCAG 2.1 contrast calculation, and code exports.
 */

(() => {
  'use strict';

  const STORAGE_KEY = 'chromamood_state_v1';

  const UI_ROLES = [
    { key: 'background', label: 'Background', token: 'bg', short: 'BG', hint: 'Canvas base' },
    { key: 'surface', label: 'Surface', token: 'surface', short: 'SRF', hint: 'Cards & panels' },
    { key: 'primary', label: 'Primary Accent', token: 'primary', short: 'PRI', hint: 'CTA & focus' },
    { key: 'secondary', label: 'Secondary Accent', token: 'secondary', short: 'SEC', hint: 'Badges & highlights' },
    { key: 'text', label: 'Text', token: 'text', short: 'TXT', hint: 'Primary copy' },
  ];

  const HARMONY_LABELS = {
    'dark-ui': 'Dark-UI',
    'analogous': 'Analogous',
    'complementary': 'Complementary',
    'triadic': 'Triadic',
  };

  /**
   * Curated mood dictionary mapping keywords to base hue, saturation character,
   * preferred light/dark polarity, and accent swatch preview dot.
   */
  const MOOD_PRESETS = [
    {
      id: 'emerald luxury',
      label: 'Emerald Luxury',
      dot: '#10B981',
      hue: 158,
      secondaryShift: -112,
      sat: 72,
      bgTintSat: 32,
      preferredMode: 'dark-ui',
      lightFriendly: false,
      keywords: ['emerald', 'luxury', 'jewel', 'wealth', 'opulent', 'rich', 'jade', 'malachite'],
    },
    {
      id: 'sunset',
      label: 'Sunset',
      dot: '#FB7185',
      hue: 18,
      secondaryShift: -34,
      sat: 88,
      bgTintSat: 34,
      preferredMode: 'analogous',
      lightFriendly: false,
      keywords: ['sunset', 'dusk', 'golden hour', 'horizon', 'amber', 'sunrise', 'twilight', 'evening'],
    },
    {
      id: 'cyberpunk',
      label: 'Cyberpunk',
      dot: '#F43F5E',
      hue: 324,
      secondaryShift: -140,
      sat: 94,
      bgTintSat: 44,
      preferredMode: 'complementary',
      lightFriendly: false,
      keywords: ['cyberpunk', 'synthwave', 'vaporwave', 'neon', 'cyber', 'futuristic', 'sci-fi', 'blade', 'matrix', 'tokyo'],
    },
    {
      id: 'calm study',
      label: 'Calm Study',
      dot: '#60A5FA',
      hue: 212,
      secondaryShift: -38,
      sat: 54,
      bgTintSat: 22,
      preferredMode: 'analogous',
      lightFriendly: true,
      keywords: ['calm study', 'calm', 'study', 'focus', 'library', 'peaceful', 'quiet', 'zen', 'serene', 'reading', 'minimal'],
    },
    {
      id: 'ocean depth',
      label: 'Ocean Depth',
      dot: '#06B6D4',
      hue: 194,
      secondaryShift: 42,
      sat: 80,
      bgTintSat: 42,
      preferredMode: 'analogous',
      lightFriendly: false,
      keywords: ['ocean', 'sea', 'marine', 'deep', 'aqua', 'lagoon', 'tide', 'water', 'coastal', 'nautical'],
    },
    {
      id: 'desert clay',
      label: 'Desert Clay',
      dot: '#D97706',
      hue: 24,
      secondaryShift: 158,
      sat: 64,
      bgTintSat: 26,
      preferredMode: 'complementary',
      lightFriendly: true,
      keywords: ['desert', 'clay', 'terracotta', 'sand', 'dune', 'canyon', 'warm', 'autumn', 'earthy', 'boho'],
    },
    {
      id: 'botanical',
      label: 'Botanical',
      dot: '#4ADE80',
      hue: 138,
      secondaryShift: -82,
      sat: 52,
      bgTintSat: 22,
      preferredMode: 'analogous',
      lightFriendly: true,
      keywords: ['botanical', 'forest', 'garden', 'moss', 'sage', 'matcha', 'leaf', 'nature', 'plant', 'spring', 'fern'],
    },
    {
      id: 'velvet rose',
      label: 'Velvet Rose',
      dot: '#E879F9',
      hue: 336,
      secondaryShift: -55,
      sat: 72,
      bgTintSat: 28,
      preferredMode: 'dark-ui',
      lightFriendly: false,
      keywords: ['velvet', 'rose', 'sakura', 'blossom', 'romantic', 'berry', 'plum', 'wine', 'magenta', 'editorial'],
    },
    {
      id: 'nordic mist',
      label: 'Nordic Mist',
      dot: '#94A3B8',
      hue: 205,
      secondaryShift: 26,
      sat: 28,
      bgTintSat: 16,
      preferredMode: 'analogous',
      lightFriendly: true,
      keywords: ['nordic', 'mist', 'fog', 'arctic', 'winter', 'ice', 'frost', 'slate', 'scandinavian', 'cloud', 'rain'],
    },
    {
      id: 'solar flare',
      label: 'Solar Flare',
      dot: '#FACC15',
      hue: 42,
      secondaryShift: -32,
      sat: 94,
      bgTintSat: 36,
      preferredMode: 'triadic',
      lightFriendly: false,
      keywords: ['solar', 'flare', 'sun', 'fire', 'energy', 'electric', 'volt', 'summer', 'citrus', 'mango', 'gold'],
    },
  ];

  // Additional keyword-only moods for broader prompt understanding
  const EXTRA_MOODS = [
    { label: 'Royal Indigo', hue: 256, sat: 76, bgTintSat: 38, lightFriendly: false, keywords: ['royal', 'indigo', 'midnight', 'galaxy', 'space', 'cosmic', 'nebula', 'purple', 'violet', 'lavender'] },
    { label: 'Espresso Lounge', hue: 28, sat: 46, bgTintSat: 28, lightFriendly: false, keywords: ['coffee', 'espresso', 'cafe', 'mocha', 'cocoa', 'chocolate', 'wood', 'cozy', 'vintage', 'retro'] },
    { label: 'Pastel Dream', hue: 292, sat: 56, bgTintSat: 20, lightFriendly: true, keywords: ['pastel', 'dream', 'candy', 'cotton', 'soft', 'sweet', 'baby', 'peach', 'lilac'] },
    { label: 'Noir Studio', hue: 222, sat: 16, bgTintSat: 14, lightFriendly: false, keywords: ['noir', 'monochrome', 'black', 'charcoal', 'dark', 'shadow', 'obsidian', 'ink', 'graphite'] },
    { label: 'Coral Reef', hue: 8, sat: 82, bgTintSat: 28, lightFriendly: true, keywords: ['coral', 'reef', 'tropical', 'beach', 'flamingo', 'island', 'summer', 'bright'] },
    { label: 'Corporate Trust', hue: 218, sat: 74, bgTintSat: 26, lightFriendly: true, keywords: ['corporate', 'fintech', 'saas', 'enterprise', 'trust', 'clean', 'professional', 'modern', 'tech'] },
  ];

  /* -------------------------------------------------------------------------- */
  /*  Math & Color Conversion Utilities                                         */
  /* -------------------------------------------------------------------------- */

  const clamp = (val, min, max) => Math.min(max, Math.max(min, val));
  const wrapHue = (h) => ((h % 360) + 360) % 360;
  const randRange = (min, max) => min + Math.random() * (max - min);

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function hslToRgb(h, s, l) {
    const hue = wrapHue(h) / 360;
    const sat = clamp(s, 0, 100) / 100;
    const light = clamp(l, 0, 100) / 100;

    if (sat === 0) {
      const v = Math.round(light * 255);
      return { r: v, g: v, b: v };
    }

    const q = light < 0.5 ? light * (1 + sat) : light + sat - light * sat;
    const p = 2 * light - q;
    const hue2rgb = (t) => {
      let tt = t;
      if (tt < 0) tt += 1;
      if (tt > 1) tt -= 1;
      if (tt < 1 / 6) return p + (q - p) * 6 * tt;
      if (tt < 1 / 2) return q;
      if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
      return p;
    };

    return {
      r: Math.round(hue2rgb(hue + 1 / 3) * 255),
      g: Math.round(hue2rgb(hue) * 255),
      b: Math.round(hue2rgb(hue - 1 / 3) * 255),
    };
  }

  function rgbToHex({ r, g, b }) {
    const toHex = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0').toUpperCase();
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  function hslToHex(h, s, l) {
    return rgbToHex(hslToRgb(h, s, l));
  }

  function hexToRgb(hex) {
    const cleaned = String(hex).replace('#', '').trim();
    if (!/^[0-9A-Fa-f]{6}$/.test(cleaned)) {
      return { r: 0, g: 0, b: 0 };
    }
    return {
      r: parseInt(cleaned.slice(0, 2), 16),
      g: parseInt(cleaned.slice(2, 4), 16),
      b: parseInt(cleaned.slice(4, 6), 16),
    };
  }

  function rgbToHsl({ r, g, b }) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case rn: h = (gn - bn) / d + (gn < bn ? 6 : 0); break;
        case gn: h = (bn - rn) / d + 2; break;
        case bn: h = (rn - gn) / d + 4; break;
      }
      h /= 6;
    }

    return {
      h: Math.round(h * 360),
      s: Math.round(s * 100),
      l: Math.round(l * 100),
    };
  }

  function formatRgb(hex) {
    const { r, g, b } = hexToRgb(hex);
    return `rgb(${r}, ${g}, ${b})`;
  }

  function rgbaFromHex(hex, alpha) {
    const { r, g, b } = hexToRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function relativeLuminance(hex) {
    const { r, g, b } = hexToRgb(hex);
    const toLinear = (c) => {
      const v = c / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  }

  function contrastRatio(hexA, hexB) {
    const l1 = relativeLuminance(hexA);
    const l2 = relativeLuminance(hexB);
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  }

  function getWcagStatus(ratio) {
    if (ratio >= 7) {
      return { level: 'AAA', tone: 'emerald', desc: 'Enhanced contrast (≥ 7:1)' };
    }
    if (ratio >= 4.5) {
      return { level: 'AA', tone: 'sky', desc: 'Standard body contrast (≥ 4.5:1)' };
    }
    if (ratio >= 3) {
      return { level: 'AA Large', tone: 'amber', desc: 'Large text only (≥ 3:1)' };
    }
    return { level: 'Fail', tone: 'rose', desc: 'Below WCAG AA (< 3:1)' };
  }

  function pickReadableInk(bgHex) {
    const darkInk = '#0B0F19';
    const lightInk = '#F8FAFC';
    return contrastRatio(bgHex, lightInk) >= contrastRatio(bgHex, darkInk) ? lightInk : darkInk;
  }

  /* -------------------------------------------------------------------------- */
  /*  Creative Color Naming Engine                                              */
  /* -------------------------------------------------------------------------- */

  const HUE_NOUNS = [
    { max: 14, names: ['Crimson', 'Ember', 'Vermilion', 'Garnet', 'Ruby'] },
    { max: 32, names: ['Terracotta', 'Coral', 'Apricot', 'Rust', 'Copper'] },
    { max: 48, names: ['Amber', 'Honey', 'Ochre', 'Marigold', 'Saffron'] },
    { max: 66, names: ['Citrine', 'Sunbeam', 'Flax', 'Canary', 'Gold'] },
    { max: 92, names: ['Chartreuse', 'Moss', 'Olive', 'Lime', 'Pistachio'] },
    { max: 142, names: ['Sage', 'Fern', 'Matcha', 'Clover', 'Forest'] },
    { max: 168, names: ['Emerald', 'Jade', 'Malachite', 'Mint', 'Pine'] },
    { max: 192, names: ['Teal', 'Lagoon', 'Seafoam', 'Cypress', 'Fjord'] },
    { max: 214, names: ['Cyan', 'Glacier', 'Cerulean', 'Tide', 'Sky'] },
    { max: 238, names: ['Cobalt', 'Azure', 'Sapphire', 'Denim', 'Steel'] },
    { max: 268, names: ['Indigo', 'Iris', 'Periwinkle', 'Dusk', 'Royal'] },
    { max: 298, names: ['Violet', 'Amethyst', 'Orchid', 'Plum', 'Lilac'] },
    { max: 332, names: ['Magenta', 'Fuchsia', 'Peony', 'Berry', 'Mulberry'] },
    { max: 360, names: ['Rose', 'Blossom', 'Carmine', 'Velvet', 'Flamingo'] },
  ];

  const NEUTRAL_NAMES = {
    veryDark: ['Obsidian', 'Void Ink', 'Pitch Slate', 'Midnight Coal', 'Carbon'],
    dark: ['Graphite', 'Basalt', 'Smoked Slate', 'Charcoal', 'Ironwood'],
    mid: ['Pewter', 'Driftstone', 'Storm Mist', 'Flint', 'Granite'],
    light: ['Cloud Veil', 'Alabaster', 'Silver Fog', 'Pebble', 'Quartz'],
    veryLight: ['Pearl White', 'Frost Paper', 'Porcelain', 'Chalk', 'Ivory Mist'],
  };

  function getCreativeColorName(hex, usedNames = new Set()) {
    const { h, s, l } = rgbToHsl(hexToRgb(hex));
    const seed = hashString(hex);

    // Low-saturation neutrals
    if (s <= 13) {
      let bucket = NEUTRAL_NAMES.mid;
      if (l <= 12) bucket = NEUTRAL_NAMES.veryDark;
      else if (l <= 28) bucket = NEUTRAL_NAMES.dark;
      else if (l >= 90) bucket = NEUTRAL_NAMES.veryLight;
      else if (l >= 74) bucket = NEUTRAL_NAMES.light;

      for (let i = 0; i < bucket.length; i++) {
        const candidate = bucket[(seed + i) % bucket.length];
        if (!usedNames.has(candidate)) {
          usedNames.add(candidate);
          return candidate;
        }
      }
      return bucket[seed % bucket.length];
    }

    const family = HUE_NOUNS.find((entry) => h <= entry.max) || HUE_NOUNS[HUE_NOUNS.length - 1];
    const baseNoun = family.names[seed % family.names.length];

    let modifiers;
    if (l <= 12) modifiers = ['Obsidian', 'Midnight', 'Abyssal', 'Shadow'];
    else if (l <= 24) modifiers = ['Deep', 'Velvet', 'Nocturne', 'Dark'];
    else if (l <= 38) modifiers = ['Muted', 'Smoked', 'Dusk', 'Rich'];
    else if (l <= 62) modifiers = s >= 70 ? ['Vivid', 'Radiant', 'Electric', 'Vibrant'] : ['Soft', 'Calm', 'Dusty', 'Warm'];
    else if (l <= 80) modifiers = s >= 65 ? ['Luminous', 'Bright', 'Glow', 'Neon'] : ['Pastel', 'Mist', 'Airy', 'Pale'];
    else modifiers = ['Frost', 'Whisper', 'Petal', 'Alabaster'];

    for (let i = 0; i < modifiers.length; i++) {
      const mod = modifiers[(seed + i) % modifiers.length];
      const noun = family.names[(seed + Math.floor(i / 2)) % family.names.length];
      const candidate = `${mod} ${noun}`;
      if (!usedNames.has(candidate)) {
        usedNames.add(candidate);
        return candidate;
      }
    }

    const fallback = `${modifiers[0]} ${baseNoun}`;
    usedNames.add(fallback);
    return fallback;
  }

  /* -------------------------------------------------------------------------- */
  /*  Mood Resolution & HSL Harmony Generator                                   */
  /* -------------------------------------------------------------------------- */

  function titleCase(str) {
    return str
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ');
  }

  function resolveMood(rawInput) {
    const query = String(rawInput || '').trim().toLowerCase();
    if (!query) {
      return {
        label: 'Emerald Luxury',
        hue: 158,
        sat: 72,
        bgTintSat: 32,
        secondaryShift: -112,
        lightFriendly: false,
        source: 'default',
      };
    }

    // 1. Exact preset ID match
    const exact = MOOD_PRESETS.find((p) => p.id === query || p.label.toLowerCase() === query);
    if (exact) {
      return { ...exact, source: 'preset' };
    }

    // 2. Keyword match across curated presets + extra moods
    const allMoods = [...MOOD_PRESETS, ...EXTRA_MOODS];
    let bestMatch = null;
    let bestScore = 0;

    for (const mood of allMoods) {
      for (const kw of mood.keywords) {
        if (query === kw) {
          return {
            label: titleCase(query),
            hue: mood.hue,
            sat: mood.sat,
            bgTintSat: mood.bgTintSat,
            secondaryShift: mood.secondaryShift ?? null,
            lightFriendly: mood.lightFriendly,
            source: 'keyword',
          };
        }
        if (query.includes(kw) || kw.includes(query)) {
          const score = kw.length + (query.includes(kw) ? 5 : 0);
          if (score > bestScore) {
            bestScore = score;
            bestMatch = mood;
          }
        }
      }
    }

    if (bestMatch) {
      return {
        label: titleCase(query),
        hue: bestMatch.hue,
        sat: bestMatch.sat,
        bgTintSat: bestMatch.bgTintSat,
        secondaryShift: bestMatch.secondaryShift ?? null,
        lightFriendly: bestMatch.lightFriendly,
        source: 'keyword',
      };
    }

    // 3. Deterministic poetic hash fallback so any custom mood feels intentional
    const hVal = hashString(query);
    return {
      label: titleCase(query),
      hue: hVal % 360,
      sat: 58 + (hVal % 32),
      bgTintSat: 20 + (hVal % 24),
      secondaryShift: null,
      lightFriendly: (hVal % 3) === 0,
      source: 'custom',
    };
  }

  /**
   * Ensure unlocked text color maintains crisp readability (>= 7:1 ideal, min 5:1)
   * against the background color without disturbing locked colors.
   */
  function ensureAccessibleText(bgHex, textHue, textSat, isDarkBg) {
    let l = isDarkBg ? randRange(92, 96) : randRange(9, 14);
    let candidate = hslToHex(textHue, textSat, l);

    let guard = 0;
    while (contrastRatio(bgHex, candidate) < 7.2 && guard < 12) {
      l = isDarkBg ? Math.min(99, l + 1.2) : Math.max(2, l - 1.2);
      candidate = hslToHex(textHue, clamp(textSat - 2, 4, 24), l);
      guard++;
    }
    return candidate;
  }

  function generateHarmonyPalette({ mood, mode, currentPalette, locks, jitter = true }) {
    const hJitter = jitter ? randRange(-14, 14) : 0;
    const baseHue = wrapHue(mood.hue + hJitter);
    const baseSat = clamp(mood.sat + (jitter ? randRange(-8, 8) : 0), 22, 96);
    const bgSat = clamp(mood.bgTintSat + (jitter ? randRange(-5, 6) : 0), 8, 46);

    let primaryHue = baseHue;
    let secondaryHue;
    let isDarkTheme = true;

    switch (mode) {
      case 'dark-ui':
        isDarkTheme = true;
        primaryHue = baseHue;
        secondaryHue = mood.secondaryShift != null && !jitter
          ? wrapHue(baseHue + mood.secondaryShift)
          : wrapHue(baseHue + (mood.secondaryShift != null ? mood.secondaryShift + randRange(-16, 16) : (Math.random() > 0.5 ? 145 : -145) + randRange(-20, 20)));
        break;

      case 'analogous': {
        isDarkTheme = jitter ? (mood.lightFriendly ? Math.random() > 0.45 : Math.random() > 0.78) : !mood.lightFriendly;
        const dir = Math.random() > 0.5 ? 1 : -1;
        const offset = mood.secondaryShift != null && Math.abs(mood.secondaryShift) <= 55 && !jitter
          ? mood.secondaryShift
          : dir * randRange(26, 44);
        primaryHue = baseHue;
        secondaryHue = wrapHue(baseHue + offset);
        break;
      }

      case 'complementary':
        isDarkTheme = jitter ? (mood.lightFriendly ? Math.random() > 0.5 : Math.random() > 0.8) : !mood.lightFriendly;
        primaryHue = baseHue;
        secondaryHue = wrapHue(baseHue + 180 + (jitter ? randRange(-14, 14) : 0));
        break;

      case 'triadic': {
        isDarkTheme = jitter ? (mood.lightFriendly ? Math.random() > 0.52 : Math.random() > 0.78) : !mood.lightFriendly;
        const branch = Math.random() > 0.5 ? 120 : 240;
        primaryHue = baseHue;
        secondaryHue = wrapHue(baseHue + branch + (jitter ? randRange(-12, 12) : 0));
        break;
      }

      default:
        isDarkTheme = true;
        secondaryHue = wrapHue(baseHue + 150);
    }

    // If Background is locked, align polarity for unlocked roles with locked BG
    if (locks[0] && currentPalette[0]) {
      isDarkTheme = relativeLuminance(currentPalette[0].hex) < 0.35;
    }

    const bgHue = wrapHue(baseHue + (jitter ? randRange(-8, 8) : 0));
    const surfaceHue = wrapHue(bgHue + (mode === 'triadic' ? 12 : 4));
    const textHue = wrapHue(bgHue + (mode === 'complementary' ? 6 : 0));

    let bgHex;
    let surfaceHex;
    let primaryHex;
    let secondaryHex;
    let textHex;

    if (isDarkTheme) {
      const bgL = mode === 'dark-ui' ? randRange(5.5, 9) : randRange(7, 11);
      const srfL = bgL + randRange(5.5, 8.5);
      bgHex = hslToHex(bgHue, bgSat, bgL);
      surfaceHex = hslToHex(surfaceHue, clamp(bgSat + 4, 10, 48), srfL);
      primaryHex = hslToHex(primaryHue, clamp(baseSat, 42, 95), randRange(54, 67));
      secondaryHex = hslToHex(secondaryHue, clamp(baseSat - 4, 38, 92), randRange(56, 70));
      textHex = ensureAccessibleText(
        locks[0] && currentPalette[0] ? currentPalette[0].hex : bgHex,
        textHue,
        clamp(bgSat * 0.45, 8, 22),
        true
      );
    } else {
      const bgL = randRange(94.5, 97.5);
      const srfL = 100;
      bgHex = hslToHex(bgHue, clamp(bgSat * 0.75, 10, 32), bgL);
      surfaceHex = hslToHex(surfaceHue, clamp(bgSat * 0.4, 6, 22), srfL - randRange(0, 1.5));
      primaryHex = hslToHex(primaryHue, clamp(baseSat + 4, 46, 92), randRange(36, 48));
      secondaryHex = hslToHex(secondaryHue, clamp(baseSat - 2, 42, 88), randRange(38, 50));
      textHex = ensureAccessibleText(
        locks[0] && currentPalette[0] ? currentPalette[0].hex : bgHex,
        textHue,
        clamp(bgSat * 0.85, 12, 34),
        false
      );
    }

    const candidateHexes = [bgHex, surfaceHex, primaryHex, secondaryHex, textHex];
    const usedNames = new Set();

    // Reserve locked names first to avoid duplicate naming
    locks.forEach((isLocked, idx) => {
      if (isLocked && currentPalette[idx]) {
        usedNames.add(currentPalette[idx].name);
      }
    });

    return UI_ROLES.map((role, idx) => {
      if (locks[idx] && currentPalette[idx]) {
        return { ...currentPalette[idx] };
      }
      const hex = candidateHexes[idx];
      return {
        role: role.key,
        roleLabel: role.label,
        token: role.token,
        hex,
        name: getCreativeColorName(hex, usedNames),
      };
    });
  }

  /* -------------------------------------------------------------------------- */
  /*  Application State                                                         */
  /* -------------------------------------------------------------------------- */

  const state = {
    moodQuery: 'emerald luxury',
    moodLabel: 'Emerald Luxury',
    mode: 'dark-ui',
    locks: [false, false, false, false, false],
    palette: [],
    history: [],
    exportTab: 'css',
    lastFocusedElement: null,
  };

  function getCuratedInitialPalette() {
    const hexes = ['#081310', '#0F241E', '#10B981', '#E2B74B', '#ECFDF5'];
    const names = ['Obsidian Pine', 'Deep Malachite', 'Vivid Emerald', 'Gilded Amber', 'Frost Mint'];
    return UI_ROLES.map((role, idx) => ({
      role: role.key,
      roleLabel: role.label,
      token: role.token,
      hex: hexes[idx],
      name: names[idx],
    }));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed.palette) || parsed.palette.length !== 5) return false;
      const validHex = (v) => typeof v === 'string' && /^#[0-9A-Fa-f]{6}$/.test(v);
      if (!parsed.palette.every((c) => c && validHex(c.hex))) return false;

      state.moodQuery = typeof parsed.moodQuery === 'string' ? parsed.moodQuery : 'emerald luxury';
      state.moodLabel = typeof parsed.moodLabel === 'string' ? parsed.moodLabel : 'Emerald Luxury';
      state.mode = HARMONY_LABELS[parsed.mode] ? parsed.mode : 'dark-ui';
      state.locks = Array.isArray(parsed.locks) && parsed.locks.length === 5 ? parsed.locks.map(Boolean) : [false, false, false, false, false];
      state.palette = parsed.palette.map((c, idx) => ({
        role: UI_ROLES[idx].key,
        roleLabel: UI_ROLES[idx].label,
        token: UI_ROLES[idx].token,
        hex: c.hex.toUpperCase(),
        name: typeof c.name === 'string' && c.name.trim() ? c.name : getCreativeColorName(c.hex),
      }));
      return true;
    } catch {
      return false;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        moodQuery: state.moodQuery,
        moodLabel: state.moodLabel,
        mode: state.mode,
        locks: state.locks,
        palette: state.palette,
      }));
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }

  /* -------------------------------------------------------------------------- */
  /*  DOM References                                                            */
  /* -------------------------------------------------------------------------- */

  const els = {
    moodForm: document.getElementById('moodForm'),
    moodInput: document.getElementById('moodInput'),
    inputFeedback: document.getElementById('inputFeedback'),
    moodPills: document.getElementById('moodPills'),
    modeButtons: Array.from(document.querySelectorAll('.mode-btn')),
    generateBtn: document.getElementById('generateBtn'),
    undoBtn: document.getElementById('undoBtn'),
    exportBtn: document.getElementById('exportBtn'),
    paletteTitle: document.getElementById('paletteTitle'),
    paletteMeta: document.getElementById('paletteMeta'),
    lockedCountBadge: document.getElementById('lockedCountBadge'),
    swatchGrid: document.getElementById('swatchGrid'),
    wcagRatioValue: document.getElementById('wcagRatioValue'),
    wcagLevelBadge: document.getElementById('wcagLevelBadge'),
    wcagSurfaceRatio: document.getElementById('wcagSurfaceRatio'),
    previewContrastNote: document.getElementById('previewContrastNote'),
    roleLegend: document.getElementById('roleLegend'),
    exportModal: document.getElementById('exportModal'),
    exportModalSubtitle: document.getElementById('exportModalSubtitle'),
    closeModalBtn: document.getElementById('closeModalBtn'),
    exportTabs: Array.from(document.querySelectorAll('.export-tab')),
    exportMiniBar: document.getElementById('exportMiniBar'),
    exportCodeContent: document.getElementById('exportCodeContent'),
    copyExportBtn: document.getElementById('copyExportBtn'),
    toastContainer: document.getElementById('toastContainer'),
  };

  /* -------------------------------------------------------------------------- */
  /*  Clipboard & Toast Helpers                                                 */
  /* -------------------------------------------------------------------------- */

  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fallback below
      }
    }

    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }

  function showToast(message, swatchHex = null) {
    const toast = document.createElement('div');
    toast.className = 'toast-item pointer-events-auto';

    if (swatchHex) {
      const dot = document.createElement('span');
      dot.className = 'w-3.5 h-3.5 rounded-md border border-white/25 shrink-0';
      dot.style.backgroundColor = swatchHex;
      toast.appendChild(dot);
    } else {
      const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      icon.setAttribute('class', 'w-4 h-4 text-emerald-400 shrink-0');
      icon.setAttribute('viewBox', '0 0 24 24');
      icon.setAttribute('fill', 'none');
      icon.setAttribute('stroke', 'currentColor');
      icon.setAttribute('stroke-width', '2.5');
      icon.setAttribute('stroke-linecap', 'round');
      icon.setAttribute('stroke-linejoin', 'round');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
      path.setAttribute('points', '20 6 9 17 4 12');
      icon.appendChild(path);
      toast.appendChild(icon);
    }

    const span = document.createElement('span');
    span.textContent = message;
    toast.appendChild(span);

    // Keep stack tidy (max 3)
    while (els.toastContainer.children.length >= 3) {
      els.toastContainer.removeChild(els.toastContainer.firstChild);
    }
    els.toastContainer.appendChild(toast);

    window.setTimeout(() => {
      toast.classList.add('is-leaving');
      window.setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 220);
    }, 2400);
  }

  function showInputFeedback(msg) {
    if (!msg) {
      els.inputFeedback.classList.add('hidden');
      els.inputFeedback.textContent = '';
      return;
    }
    els.inputFeedback.textContent = msg;
    els.inputFeedback.classList.remove('hidden');
  }

  /* -------------------------------------------------------------------------- */
  /*  Rendering Functions                                                       */
  /* -------------------------------------------------------------------------- */

  function renderMoodPills() {
    els.moodPills.innerHTML = '';
    const activeLower = state.moodQuery.trim().toLowerCase();

    MOOD_PRESETS.forEach((preset) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `mood-pill ${activeLower === preset.id ? 'is-active' : ''}`;
      btn.dataset.moodId = preset.id;

      const dot = document.createElement('span');
      dot.className = 'mood-pill-dot';
      dot.style.backgroundColor = preset.dot;

      const label = document.createElement('span');
      label.textContent = preset.label;

      btn.appendChild(dot);
      btn.appendChild(label);
      btn.addEventListener('click', () => {
        applyMood(preset.id, { usePreferredMode: true });
      });

      els.moodPills.appendChild(btn);
    });
  }

  function renderModeButtons() {
    els.modeButtons.forEach((btn) => {
      const isSelected = btn.dataset.mode === state.mode;
      btn.setAttribute('aria-checked', String(isSelected));
    });
  }

  function renderMeta() {
    els.paletteTitle.textContent = state.moodLabel;
    els.paletteMeta.textContent = `${HARMONY_LABELS[state.mode]} harmony · 5 UI roles`;

    const lockedCount = state.locks.filter(Boolean).length;
    if (lockedCount > 0) {
      els.lockedCountBadge.textContent = `${lockedCount} locked`;
      els.lockedCountBadge.classList.remove('hidden');
    } else {
      els.lockedCountBadge.classList.add('hidden');
    }

    els.undoBtn.disabled = state.history.length === 0;

    // Update mini brand swatch logo tiles
    const tileIndices = [0, 2, 3, 4];
    tileIndices.forEach((paletteIdx, tileIdx) => {
      const tile = document.getElementById(`logoTile${tileIdx}`);
      if (tile && state.palette[paletteIdx]) {
        tile.style.backgroundColor = state.palette[paletteIdx].hex;
      }
    });
  }

  function createLockSvg(isLocked) {
    return isLocked
      ? `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`
      : `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>`;
  }

  function renderSwatches() {
    els.swatchGrid.innerHTML = '';

    state.palette.forEach((swatch, idx) => {
      const roleMeta = UI_ROLES[idx];
      const isLocked = state.locks[idx];
      const ink = pickReadableInk(swatch.hex);
      const isLightInk = ink === '#F8FAFC';

      const pillBg = isLightInk ? 'rgba(255, 255, 255, 0.14)' : 'rgba(11, 15, 25, 0.08)';
      const pillBgHover = isLightInk ? 'rgba(255, 255, 255, 0.24)' : 'rgba(11, 15, 25, 0.14)';
      const pillBorder = isLightInk ? 'rgba(255, 255, 255, 0.22)' : 'rgba(11, 15, 25, 0.15)';
      const mutedInk = isLightInk ? 'rgba(248, 250, 252, 0.72)' : 'rgba(11, 15, 25, 0.65)';
      const rgbString = formatRgb(swatch.hex);
      const hsl = rgbToHsl(hexToRgb(swatch.hex));

      const card = document.createElement('article');
      card.className = `swatch-card ${isLocked ? 'is-locked' : ''}`;
      card.style.backgroundColor = swatch.hex;
      card.style.color = ink;
      card.dataset.index = String(idx);

      // Top bar: role badge & lock toggle
      const topRow = document.createElement('div');
      topRow.className = 'flex items-start justify-between gap-2';

      const roleWrap = document.createElement('div');
      roleWrap.className = 'min-w-0';

      const roleBadge = document.createElement('span');
      roleBadge.className = 'inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide uppercase whitespace-nowrap';
      roleBadge.style.backgroundColor = pillBg;
      roleBadge.style.border = `1px solid ${pillBorder}`;
      roleBadge.textContent = roleMeta.label;

      const roleHint = document.createElement('p');
      roleHint.className = 'text-[11px] mt-1.5 font-medium truncate';
      roleHint.style.color = mutedInk;
      roleHint.textContent = roleMeta.hint;

      roleWrap.appendChild(roleBadge);
      roleWrap.appendChild(roleHint);

      const lockBtn = document.createElement('button');
      lockBtn.type = 'button';
      lockBtn.className = 'lock-btn w-9 h-9 rounded-xl inline-flex items-center justify-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400';
      lockBtn.setAttribute('aria-pressed', String(isLocked));
      lockBtn.setAttribute('aria-label', `${isLocked ? 'Unlock' : 'Lock'} ${roleMeta.label} swatch (${swatch.hex})`);
      lockBtn.title = isLocked ? 'Locked — click to unlock' : 'Click to lock this color';
      lockBtn.style.backgroundColor = isLocked ? '#FBBF24' : pillBg;
      lockBtn.style.color = isLocked ? '#0B0F19' : ink;
      lockBtn.style.border = `1px solid ${isLocked ? '#F59E0B' : pillBorder}`;
      lockBtn.innerHTML = createLockSvg(isLocked);

      lockBtn.addEventListener('click', () => {
        toggleLock(idx);
      });

      topRow.appendChild(roleWrap);
      topRow.appendChild(lockBtn);

      // Bottom details: creative color name, clickable Hex & RGB pills, HSL subtle meta
      const bottom = document.createElement('div');
      bottom.className = 'space-y-3 mt-6';

      const nameBlock = document.createElement('div');
      const colorName = document.createElement('h3');
      colorName.className = 'text-base sm:text-lg font-bold tracking-tight leading-snug';
      colorName.textContent = swatch.name;

      const hslMeta = document.createElement('span');
      hslMeta.className = 'text-[11px] font-mono block mt-0.5';
      hslMeta.style.color = mutedInk;
      hslMeta.textContent = `HSL(${hsl.h}°, ${hsl.s}%, ${hsl.l}%)`;

      nameBlock.appendChild(colorName);
      nameBlock.appendChild(hslMeta);

      const valuesWrap = document.createElement('div');
      valuesWrap.className = 'space-y-1.5';

      // Clickable HEX button
      const hexBtn = document.createElement('button');
      hexBtn.type = 'button';
      hexBtn.className = 'swatch-chip w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl font-mono text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80';
      hexBtn.style.backgroundColor = pillBg;
      hexBtn.style.border = `1px solid ${pillBorder}`;
      hexBtn.setAttribute('aria-label', `Copy hex code ${swatch.hex}`);
      hexBtn.innerHTML = `
        <span class="truncate">${swatch.hex}</span>
        <span class="text-[10px] font-sans font-semibold uppercase tracking-wider opacity-75 shrink-0">HEX</span>
      `;
      hexBtn.addEventListener('mouseenter', () => { hexBtn.style.backgroundColor = pillBgHover; });
      hexBtn.addEventListener('mouseleave', () => { hexBtn.style.backgroundColor = pillBg; });
      hexBtn.addEventListener('click', async () => {
        const ok = await copyToClipboard(swatch.hex);
        showToast(ok ? `Copied ${swatch.hex} to clipboard` : `Copy failed — ${swatch.hex}`, swatch.hex);
      });

      // Clickable RGB button
      const rgbBtn = document.createElement('button');
      rgbBtn.type = 'button';
      rgbBtn.className = 'swatch-chip w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl font-mono text-[11px] sm:text-xs font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80';
      rgbBtn.style.backgroundColor = 'transparent';
      rgbBtn.style.border = `1px solid ${pillBorder}`;
      rgbBtn.style.color = mutedInk;
      rgbBtn.setAttribute('aria-label', `Copy RGB value ${rgbString}`);
      rgbBtn.innerHTML = `
        <span class="truncate">${rgbString}</span>
        <span class="text-[10px] font-sans font-semibold uppercase tracking-wider opacity-75 shrink-0">RGB</span>
      `;
      rgbBtn.addEventListener('mouseenter', () => {
        rgbBtn.style.backgroundColor = pillBg;
        rgbBtn.style.color = ink;
      });
      rgbBtn.addEventListener('mouseleave', () => {
        rgbBtn.style.backgroundColor = 'transparent';
        rgbBtn.style.color = mutedInk;
      });
      rgbBtn.addEventListener('click', async () => {
        const ok = await copyToClipboard(rgbString);
        showToast(ok ? `Copied ${rgbString}` : `Copy failed — ${rgbString}`, swatch.hex);
      });

      valuesWrap.appendChild(hexBtn);
      valuesWrap.appendChild(rgbBtn);

      bottom.appendChild(nameBlock);
      bottom.appendChild(valuesWrap);

      card.appendChild(topRow);
      card.appendChild(bottom);
      els.swatchGrid.appendChild(card);
    });
  }

  function renderPreviewAndWcag() {
    const [bg, surface, primary, secondary, text] = state.palette;
    const root = document.documentElement;

    root.style.setProperty('--p-bg', bg.hex);
    root.style.setProperty('--p-surface', surface.hex);
    root.style.setProperty('--p-primary', primary.hex);
    root.style.setProperty('--p-secondary', secondary.hex);
    root.style.setProperty('--p-text', text.hex);
    root.style.setProperty('--p-on-primary', pickReadableInk(primary.hex));
    root.style.setProperty('--p-on-secondary', pickReadableInk(secondary.hex));
    root.style.setProperty('--p-muted', rgbaFromHex(text.hex, 0.68));
    root.style.setProperty('--p-border', rgbaFromHex(text.hex, 0.14));
    root.style.setProperty('--p-inset', rgbaFromHex(text.hex, 0.06));
    root.style.setProperty('--p-primary-soft', rgbaFromHex(primary.hex, 0.18));
    root.style.setProperty('--p-secondary-soft', rgbaFromHex(secondary.hex, 0.18));

    // WCAG 2.1 contrast calculation
    const bgTextRatio = contrastRatio(bg.hex, text.hex);
    const surfaceTextRatio = contrastRatio(surface.hex, text.hex);
    const status = getWcagStatus(bgTextRatio);

    els.wcagRatioValue.textContent = `${bgTextRatio.toFixed(1)}:1`;
    els.wcagSurfaceRatio.textContent = `${surfaceTextRatio.toFixed(1)}:1`;
    els.wcagLevelBadge.textContent = status.level;
    els.wcagLevelBadge.title = status.desc;
    els.previewContrastNote.textContent = `BG/TXT ${bgTextRatio.toFixed(1)}:1 (${status.level})`;

    const badgeThemes = {
      emerald: 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30',
      sky: 'bg-sky-500/15 text-sky-300 border border-sky-400/30',
      amber: 'bg-amber-500/15 text-amber-300 border border-amber-400/30',
      rose: 'bg-rose-500/15 text-rose-300 border border-rose-400/30',
    };
    els.wcagLevelBadge.className = `px-2 py-0.5 rounded-md text-[11px] font-semibold tracking-wide whitespace-nowrap ${badgeThemes[status.tone]}`;

    // Role Legend Strip inside Preview
    els.roleLegend.innerHTML = '';
    state.palette.forEach((swatch, idx) => {
      const roleMeta = UI_ROLES[idx];
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'group flex flex-col items-center gap-1.5 focus:outline-none';
      item.title = `Copy ${roleMeta.label}: ${swatch.hex}`;

      const tile = document.createElement('span');
      tile.className = 'w-full h-7 rounded-lg transition group-hover:scale-105';
      tile.style.backgroundColor = swatch.hex;
      tile.style.border = `1px solid ${rgbaFromHex(text.hex, 0.18)}`;

      const label = document.createElement('span');
      label.className = 'text-[10px] font-mono preview-muted';
      label.textContent = roleMeta.short;

      item.appendChild(tile);
      item.appendChild(label);
      item.addEventListener('click', async () => {
        const ok = await copyToClipboard(swatch.hex);
        showToast(ok ? `Copied ${roleMeta.label} (${swatch.hex})` : swatch.hex, swatch.hex);
      });
      els.roleLegend.appendChild(item);
    });
  }

  function renderAll() {
    renderMoodPills();
    renderModeButtons();
    renderMeta();
    renderSwatches();
    renderPreviewAndWcag();
    if (!els.exportModal.classList.contains('hidden')) {
      renderExportModalContent();
    }
  }

  /* -------------------------------------------------------------------------- */
  /*  Export Snippets Generator                                                 */
  /* -------------------------------------------------------------------------- */

  function slugify(str) {
    return String(str || 'palette')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'custom';
  }

  function buildExportSnippet(tab) {
    const slug = slugify(state.moodLabel);
    const [bg, surface, primary, secondary, text] = state.palette;
    const onPrimary = pickReadableInk(primary.hex);
    const onSecondary = pickReadableInk(secondary.hex);

    if (tab === 'css') {
      return `/* ChromaMood Palette — ${state.moodLabel} (${HARMONY_LABELS[state.mode]}) */
:root {
  --color-background: ${bg.hex}; /* ${bg.name} */
  --color-surface: ${surface.hex};    /* ${surface.name} */
  --color-primary: ${primary.hex};    /* ${primary.name} */
  --color-secondary: ${secondary.hex};  /* ${secondary.name} */
  --color-text: ${text.hex};       /* ${text.name} */

  /* Accessible ink helpers */
  --color-on-primary: ${onPrimary};
  --color-on-secondary: ${onSecondary};
  --color-muted: ${rgbaFromHex(text.hex, 0.68)};
  --color-border: ${rgbaFromHex(text.hex, 0.14)};
}`;
    }

    if (tab === 'tailwind') {
      return `// tailwind.config.js — ${state.moodLabel} (${HARMONY_LABELS[state.mode]})
module.exports = {
  theme: {
    extend: {
      colors: {
        '${slug}': {
          background: '${bg.hex}', // ${bg.name}
          surface: '${surface.hex}',    // ${surface.name}
          primary: '${primary.hex}',    // ${primary.name}
          secondary: '${secondary.hex}',  // ${secondary.name}
          text: '${text.hex}',       // ${text.name}
        },
      },
    },
  },
};`;
    }

    return JSON.stringify({
      name: state.moodLabel,
      harmony: state.mode,
      wcagBackgroundTextRatio: Number(contrastRatio(bg.hex, text.hex).toFixed(2)),
      colors: state.palette.map((c) => ({
        role: c.roleLabel,
        token: c.token,
        name: c.name,
        hex: c.hex,
        rgb: formatRgb(c.hex),
      })),
    }, null, 2);
  }

  function renderExportModalContent() {
    els.exportModalSubtitle.textContent = `${state.moodLabel} · ${HARMONY_LABELS[state.mode]} harmony`;
    els.exportTabs.forEach((tab) => {
      tab.setAttribute('aria-selected', String(tab.dataset.exportTab === state.exportTab));
    });
    els.exportMiniBar.innerHTML = '';
    state.palette.forEach((swatch) => {
      const seg = document.createElement('span');
      seg.className = 'flex-1 h-full';
      seg.style.backgroundColor = swatch.hex;
      els.exportMiniBar.appendChild(seg);
    });
    els.exportCodeContent.textContent = buildExportSnippet(state.exportTab);
  }

  function openExportModal() {
    state.lastFocusedElement = document.activeElement;
    renderExportModalContent();
    els.exportModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    els.closeModalBtn.focus();
  }

  function closeExportModal() {
    els.exportModal.classList.add('hidden');
    document.body.style.overflow = '';
    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
    }
  }

  /* -------------------------------------------------------------------------- */
  /*  Actions & Event Handlers                                                  */
  /* -------------------------------------------------------------------------- */

  function pushHistory() {
    if (state.palette.length === 5) {
      state.history.push({
        moodQuery: state.moodQuery,
        moodLabel: state.moodLabel,
        mode: state.mode,
        palette: state.palette.map((c) => ({ ...c })),
      });
      if (state.history.length > 20) state.history.shift();
    }
  }

  function pulseGenerateButton() {
    els.generateBtn.classList.remove('is-spinning');
    // Force reflow so rapid clicks retrigger spin cleanly
    void els.generateBtn.offsetWidth;
    els.generateBtn.classList.add('is-spinning');
  }

  function regenerate({ notifyAllLocked = false, jitter = true } = {}) {
    if (state.locks.every(Boolean)) {
      if (notifyAllLocked) {
        showToast('All 5 swatches are locked — unlock one to regenerate');
      }
      return;
    }

    pushHistory();
    const mood = resolveMood(state.moodQuery);
    state.palette = generateHarmonyPalette({
      mood,
      mode: state.mode,
      currentPalette: state.palette,
      locks: state.locks,
      jitter,
    });
    pulseGenerateButton();
    saveState();
    renderAll();
  }

  function applyMood(rawMood, { usePreferredMode = false } = {}) {
    const cleaned = String(rawMood || '').trim();
    if (!cleaned) {
      showInputFeedback('Enter a mood keyword such as "sunset", "cyberpunk", or "calm study".');
      els.moodInput.focus();
      return;
    }
    showInputFeedback('');

    const mood = resolveMood(cleaned);
    state.moodQuery = cleaned;
    state.moodLabel = mood.label;
    els.moodInput.value = mood.label;

    if (usePreferredMode && mood.preferredMode && HARMONY_LABELS[mood.preferredMode]) {
      state.mode = mood.preferredMode;
    }

    if (state.locks.every(Boolean)) {
      showToast('Mood updated — unlock swatches to generate new colors');
      renderMeta();
      renderMoodPills();
      renderModeButtons();
      saveState();
      return;
    }

    pushHistory();
    state.palette = generateHarmonyPalette({
      mood,
      mode: state.mode,
      currentPalette: state.palette,
      locks: state.locks,
      jitter: false,
    });
    pulseGenerateButton();
    saveState();
    renderAll();
  }

  function toggleLock(idx) {
    state.locks[idx] = !state.locks[idx];
    const swatch = state.palette[idx];
    showToast(
      state.locks[idx] ? `Locked ${swatch.roleLabel} (${swatch.hex})` : `Unlocked ${swatch.roleLabel}`,
      swatch.hex
    );
    saveState();
    renderMeta();
    renderSwatches();
  }

  function undoLastPalette() {
    const prev = state.history.pop();
    if (!prev) return;
    state.moodQuery = prev.moodQuery;
    state.moodLabel = prev.moodLabel;
    state.mode = prev.mode;
    state.palette = prev.palette.map((c, idx) =>
      state.locks[idx] && state.palette[idx] ? { ...state.palette[idx] } : c
    );
    els.moodInput.value = state.moodLabel;
    saveState();
    renderAll();
    showToast('Restored previous palette');
  }

  function bindEvents() {
    els.moodForm.addEventListener('submit', (e) => {
      e.preventDefault();
      applyMood(els.moodInput.value, { usePreferredMode: false });
    });

    els.moodInput.addEventListener('input', () => {
      if (els.moodInput.value.trim()) showInputFeedback('');
    });

    els.modeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextMode = btn.dataset.mode;
        if (!HARMONY_LABELS[nextMode] || nextMode === state.mode) return;
        state.mode = nextMode;
        if (state.locks.every(Boolean)) {
          showToast(`Switched to ${HARMONY_LABELS[nextMode]} — unlock a swatch to apply`);
          renderModeButtons();
          renderMeta();
          saveState();
          return;
        }
        regenerate({ jitter: false });
      });
    });

    els.generateBtn.addEventListener('click', () => {
      regenerate({ notifyAllLocked: true, jitter: true });
    });

    els.undoBtn.addEventListener('click', undoLastPalette);
    els.exportBtn.addEventListener('click', openExportModal);
    els.closeModalBtn.addEventListener('click', closeExportModal);

    els.exportModal.addEventListener('click', (e) => {
      if (e.target === els.exportModal) closeExportModal();
    });

    els.exportTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        state.exportTab = tab.dataset.exportTab;
        renderExportModalContent();
      });
    });

    els.copyExportBtn.addEventListener('click', async () => {
      const snippet = buildExportSnippet(state.exportTab);
      const ok = await copyToClipboard(snippet);
      const labelMap = { css: 'CSS variables', tailwind: 'Tailwind config', json: 'JSON tokens' };
      showToast(ok ? `Copied ${labelMap[state.exportTab]} snippet` : 'Unable to copy automatically');

      const span = els.copyExportBtn.querySelector('span');
      if (span && ok) {
        const prev = span.textContent;
        span.textContent = 'Copied!';
        window.setTimeout(() => { span.textContent = prev; }, 1400);
      }
    });

    // Interactive feedback for preview buttons
    document.querySelectorAll('[data-preview-toast]').forEach((btn) => {
      btn.addEventListener('click', () => {
        showToast(btn.getAttribute('data-preview-toast'));
      });
    });

    // Global keyboard shortcuts (Spacebar generate, Escape close modal)
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !els.exportModal.classList.contains('hidden')) {
        closeExportModal();
        return;
      }

      if (e.code === 'Space') {
        const tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
        const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select' || (document.activeElement && document.activeElement.isContentEditable);
        const isInteractiveBtn = tag === 'button' || tag === 'a';
        const modalOpen = !els.exportModal.classList.contains('hidden');

        if (!isTyping && !isInteractiveBtn && !modalOpen) {
          e.preventDefault();
          regenerate({ notifyAllLocked: true, jitter: true });
        }
      }
    });
  }

  /* -------------------------------------------------------------------------- */
  /*  Bootstrap                                                                 */
  /* -------------------------------------------------------------------------- */

  function init() {
    const loaded = loadState();
    if (!loaded) {
      state.palette = getCuratedInitialPalette();
      state.moodQuery = 'emerald luxury';
      state.moodLabel = 'Emerald Luxury';
      state.mode = 'dark-ui';
    }
    els.moodInput.value = state.moodLabel;
    bindEvents();
    renderAll();
  }

  init();
})();
