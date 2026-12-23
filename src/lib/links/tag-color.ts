// Tags without a chosen colour get a steady one from their name.
export const TAG_COLORS = ["#F2542D", "#2D7FF9", "#16A34A", "#A855F7", "#E11D74", "#0EA5A4", "#D97706", "#64748B"] as const;

export function tagColor(name: string, chosen?: string | null) {
  if (chosen && /^#[0-9a-f]{6}$/i.test(chosen)) return chosen;
  let h = 0;
  for (const c of name.toLowerCase()) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return TAG_COLORS[h % TAG_COLORS.length];
}
