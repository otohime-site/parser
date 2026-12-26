export function toDocument(content: string | Document): Document {
  return typeof content === "string"
    ? new DOMParser().parseFromString(content, "text/html")
    : content
}
