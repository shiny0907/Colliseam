// Does an open role fit what someone says they do? `about` is their title, subtitle and skills in one string.
// Used for the "Fits you" mark on project pages, Explore and Home.
const FITS: [RegExp, RegExp][] = [
  [/(?<!sound |audio |game )design|\bui\b|\bux\b(?! ?(research|writ))/i, /design|figma|\bux\b|\bui\b|prototyp/i],
  [/artist|illustrat|pixel/i, /illustrat|pixel|procreate|\bart\b/i],
  [/front.?end|web/i, /react|front.?end|typescript|javascript|next|css/i],
  [/back.?end|rust|server/i, /node|back.?end|python|rust|\bgo\b|sql|api/i],
  [/ios|android|mobile/i, /swift|ios|mobile|react native|kotlin|flutter/i],
  [/\bml\b|machine|data/i, /python|\bml\b|machine|data|pytorch|tensorflow/i],
  [/sound|audio|music/i, /audio|sound|music/i],
  [/research/i, /research|interview|usability/i],
  [/writ|content/i, /writ|content|copy/i],
  [/\bqa\b|test/i, /test|\bqa\b|cypress|playwright/i],
];

export const fits = (role: string, about: string) => !!about && FITS.some(([r, s]) => r.test(role) && s.test(about));

export const aboutOf = (p?: { aboutme?: any; skills?: string[] | null } | null) =>
  [p?.aboutme && typeof p.aboutme === "object" ? p.aboutme.title : "", p?.aboutme?.subtitle, ...(p?.skills || [])].filter(Boolean).join(" ");
