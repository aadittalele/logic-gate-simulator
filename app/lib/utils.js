export function generateId() {
  return Math.random().toString(36).substr(2, 9);
}

export function distance(p1, p2) {
  return Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2);
}
