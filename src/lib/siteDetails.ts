export const WEDDING_AVAILABILITY = { min: 8, max: 10 } as const;
export const WEDDING_RANGE = `${WEDDING_AVAILABILITY.min}-${WEDDING_AVAILABILITY.max}`;

export function copyrightYear(date = new Date()): number {
  return date.getFullYear();
}