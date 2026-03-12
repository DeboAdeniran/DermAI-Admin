/**
 * utils/constants.js
 * ─────────────────────────────────────────────────────────────────
 * All enum values here are copied EXACTLY from the Mongoose models.
 * Do not change without also updating the backend model.
 * ─────────────────────────────────────────────────────────────────
 */

// Product.js → category enum
export const PRODUCT_CATEGORIES = [
  'Cleanser', 'Treatment', 'Moisturizer', 'Sunscreen',
  'Toner', 'Serum', 'Eye Cream', 'Mask',
  'Exfoliant', 'Oil', 'Mist', 'Other',
]

// Product.js → skinTypes enum
export const SKIN_TYPES = [
  'Dry', 'Oily', 'Combination', 'Sensitive', 'Normal', 'All Types',
]

// Product.js → concerns enum
export const PRODUCT_CONCERNS = [
  'Acne', 'Dark Spots', 'Hyperpigmentation', 'Dryness', 'Oiliness',
  'Wrinkles', 'Sensitivity', 'Dullness', 'Large Pores', 'Dehydration',
  'Uneven Texture', 'Sun Protection', 'Brightening', 'Anti-Aging',
]

// LearnArticle.js → category enum
export const ARTICLE_CATEGORIES = [
  'Skin Basics', 'Ingredients', 'Routines', 'Conditions',
  'Nigerian Skin', 'Product Reviews', 'Tips & Tricks', 'Lifestyle',
]

// Analysis.js → status values
export const ANALYSIS_STATUSES = ['processing', 'completed', 'failed']

// User.js → gender enum
export const GENDERS = ['Male', 'Female', 'Non-binary', 'Prefer not to say']

// User.js → skinType enum (for skin profile)
export const USER_SKIN_TYPES = ['Oily', 'Dry', 'Combination', 'Normal', 'Sensitive']

// Scraper: max pages range
export const SCRAPER_MAX_PAGES_MIN = 1
export const SCRAPER_MAX_PAGES_MAX = 10
