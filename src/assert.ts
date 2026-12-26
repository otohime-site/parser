export function assertNonEmpty(
  value: string,
  fieldName: string,
): asserts value {
  if (value.length === 0) {
    throw new Error(`Cannot get the value of ${fieldName}`)
  }
}

export function assertBetween(
  value: number,
  from: number,
  to: number,
  fieldName: string,
): asserts value {
  if (Number.isNaN(value) || value < from || value > to) {
    throw new Error(
      `Assert failed for ${fieldName}, expected: ${from} ~ ${to}, received: ${value}`,
    )
  }
}
