/** Native browsers or Play may be unavailable. Handle a rejected or synchronous link failure once. */
export async function openProLink(
  url: string,
  open: (target: string) => Promise<unknown>,
  onUnavailable: () => void,
): Promise<void> {
  try {
    await open(url);
  } catch {
    onUnavailable();
  }
}
