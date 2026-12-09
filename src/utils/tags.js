export function normalizeTags(value) {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .map((tag) => String(tag).trim())
    .filter((tag) => tag.length > 0);
}

export function parseTagsInput(value) {
  return normalizeTags(String(value ?? '').split(','));
}
