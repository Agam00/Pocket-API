// A short random id, unique enough for list keys and local records.
// Example: "lz4k8f2a-9x1c3"
export function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
