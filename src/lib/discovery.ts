export function extractMentions(text: string): string[] {
  const matches = text.matchAll(/(?:^|\s)@([a-zA-Z0-9_]{3,20})/g);
  return Array.from(new Set(Array.from(matches, (m) => m[1].toLowerCase())));
}

export function extractHashtags(text: string): string[] {
  const matches = text.matchAll(/(?:^|\s)#([a-zA-Z0-9_]{1,60})/g);
  return Array.from(new Set(Array.from(matches, (m) => m[1].toLowerCase())));
}
