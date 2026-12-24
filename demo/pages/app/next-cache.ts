// GitHub Pages copy only: next/cache does nothing in a browser.
export function revalidatePath() {}
export function revalidateTag() {}
export function unstable_noStore() {}
export function unstable_cache<T>(fn: T): T {
  return fn;
}
