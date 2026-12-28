import { LOCATIONS_PART_1 } from './locations-part1.mjs';
import { LOCATIONS_PART_2 } from './locations-part2.mjs';

export const PUBLISHED_LOCATION_PROFILES = {};

for (const [key, val] of Object.entries({ ...LOCATIONS_PART_1, ...LOCATIONS_PART_2 })) {
  const actualSlug = val.slugOverride || key;
  PUBLISHED_LOCATION_PROFILES[actualSlug] = { ...val, slug: actualSlug };
}
