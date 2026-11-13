const PALETTE = [
  '#3BE3A2',
  '#F2C14E',
  '#FF6B7A',
  '#9D7BFF',
  '#5B8DEF',
  '#FF9F45',
  '#E85FD0',
  '#4DD6D2',
  '#C9D64F',
];

const ICON_RULES = [
  { pattern: /grocer|supermarket|market/i, icon: 'cart' },
  { pattern: /food|dining|restaurant|cafe|coffee|lunch|dinner|breakfast|meal|pizza|ramen|bar/i, icon: 'coffee' },
  { pattern: /transport|taxi|uber|fuel|gas|car|parking|metro|train|bus|travel|flight/i, icon: 'car' },
  { pattern: /utilit|internet|power|water|electric|phone|mobile|heat|energy/i, icon: 'zap' },
  { pattern: /entertain|cinema|movie|game|concert|music|stream|netflix|spotify|fun/i, icon: 'film' },
  { pattern: /health|pharma|medical|doctor|gym|fitness|sport|dental/i, icon: 'heart' },
  { pattern: /shop|store|amazon|clothes|fashion|electronic|apple|gift/i, icon: 'bag' },
  { pattern: /subscription|membership|bill|insurance/i, icon: 'repeat' },
  { pattern: /housing|home|apartment|rent|mortgage|repair/i, icon: 'home' },
  { pattern: /salary|income|freelance|work|payroll|bonus|invoice/i, icon: 'briefcase' },
  { pattern: /bank|transfer|saving|invest|card|credit/i, icon: 'card' },
];

function hashString(value) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) | 0;
  }
  return Math.abs(hash);
}

export function entryTypeLabel(entry) {
  const type = String(entry?.type || '').trim();
  return type || 'Uncategorised';
}

export function entryTags(entry) {
  if (!Array.isArray(entry?.tags)) {
    return [];
  }
  return entry.tags
    .map((tag) => String(tag).trim())
    .filter((tag) => tag.length > 0);
}

export function entryVisual(entry) {
  const label = entryTypeLabel(entry);

  if (label === 'Uncategorised') {
    return { icon: 'tag', color: '#93A69D' };
  }

  const rule = ICON_RULES.find(({ pattern }) => pattern.test(label));
  return {
    icon: rule?.icon || 'tag',
    color: PALETTE[hashString(label) % PALETTE.length],
  };
}
