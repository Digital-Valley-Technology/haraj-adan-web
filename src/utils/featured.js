/**
 * Featured-ad helpers.
 *
 * A featured record is only active while `status` is true AND its `end_date`
 * is still in the future. The API never flips `status` to false when a
 * featured period expires, so checking `status` alone keeps showing the
 * "featured" badge forever — always use these helpers instead.
 */

/** True if a single `ad_featured_history` record is currently active. */
export function isFeaturedRecordActive(record, now = new Date()) {
  if (record?.status !== true) return false;
  // Records without an end date (shouldn't happen) fall back to `status`.
  if (!record.end_date) return true;
  return new Date(record.end_date) > now;
}

/** The currently active featured record of an ad, or undefined. */
export function getActiveFeaturedRecord(ad, now = new Date()) {
  return ad?.ad_featured_history?.find((h) => isFeaturedRecordActive(h, now));
}

/**
 * True if the ad is featured right now. Uses the featured history when the
 * API included it, otherwise the API's own `isFeatured` flag.
 */
export function isAdFeatured(ad, now = new Date()) {
  const history = ad?.ad_featured_history;
  if (Array.isArray(history) && history.length > 0) {
    return history.some((h) => isFeaturedRecordActive(h, now));
  }
  return ad?.isFeatured === true;
}
