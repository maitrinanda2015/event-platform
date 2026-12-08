// Small helpers for editing lists in React state without mutating them.

export const updateAt = (list, index, changes) =>
  list.map((item, i) => (i === index ? { ...item, ...changes } : item));

export const removeAt = (list, index) => list.filter((_, i) => i !== index);

export function move(list, from, to) {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}
