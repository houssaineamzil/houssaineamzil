/** The start of `text`, cut at a sentence or, failing that, at a word. */
export const snippet = (text: string, max: number): string => {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;

  // One character more than fits, so an ending right at the limit counts.
  const head = flat.slice(0, max + 1);
  const sentence = Math.max(
    ...[". ", "! ", "? "].map((end) => head.lastIndexOf(end)),
  );
  if (sentence > 0) return head.slice(0, sentence + 1);

  // Leaves room for the ellipsis.
  const words = flat.slice(0, max);
  const cut = words.lastIndexOf(" ");
  return `${words.slice(0, cut > 0 ? cut : max - 1).replace(/[,;:]$/, "")}…`;
};
