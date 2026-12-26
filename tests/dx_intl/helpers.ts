/** Replace the first match, and fail if the fixture no longer contains it. */
export function replaceOnce(
  content: string,
  search: string,
  replacement: string,
): string {
  if (!content.includes(search)) {
    throw new Error(`Fixture does not contain: ${search}`)
  }
  return content.replace(search, () => replacement)
}
