// Notes: pinned first, then your own order. Notes in the bin are left out.
export const sortedNotes = (d) => d.stickers.filter((n) => !n.deletedAt)
  .sort((a, b) => Boolean(b.pinned) - Boolean(a.pinned) || a.order - b.order);

export const findNotes = (d, projectId, words) => sortedNotes(d).filter((n) => (projectId === 'all' || (n.categoryId || '') === projectId)
  && `${n.title}\n${n.text}`.toLowerCase().includes(words.trim().toLowerCase()));
