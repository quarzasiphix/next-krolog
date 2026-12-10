// Google rating shown as visible text (not JSON-LD: self-serving review markup is ignored by Google).
//
// The rating/count come from lib/data/google-rating.json, refreshed at build
// time by scripts/fetch-google-rating.mjs (Google Places API). Until the API
// key is configured the last fetched value is kept. Build with `npm run build`
// (scripts/next-build.mjs) so the refresh actually runs.

import googleRating from '@/lib/data/google-rating.json'

export interface RatingData {
  ratingValue: number
  reviewCount: number
  source: string
  fetchedAt: string
}

export const RATING: RatingData = {
  ratingValue: googleRating.ratingValue,
  reviewCount: googleRating.reviewCount,
  source: googleRating.source,
  fetchedAt: googleRating.fetchedAt,
}
