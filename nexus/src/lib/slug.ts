// A short URL-safe piece made from a title: "Dark mode colors" -> "Dark-mode-colors".
export const slug = (s: string) => s.trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 60) || "thread";
