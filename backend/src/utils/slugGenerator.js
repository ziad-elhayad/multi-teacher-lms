import User from '../models/User.model.js';

/**
 * Generate a unique slug from a name
 * @param {string} name - The name to generate slug from
 * @param {string} subject - Optional subject to append for uniqueness
 * @returns {Promise<string>} - A unique slug
 */
export async function generateUniqueSlug(name, subject = '') {
  // Remove Arabic characters and special characters, keep only English letters, numbers, and spaces
  const cleanName = name
    .toLowerCase()
    .replace(/[^\w\s\u0600-\u06FF]/g, '') // Keep Arabic letters temporarily
    .replace(/[\u0600-\u06FF]/g, '') // Remove Arabic letters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
    .trim();

  let baseSlug = cleanName;
  
  // If subject is provided and name is short, append subject
  if (subject && cleanName.length < 8) {
    const cleanSubject = subject
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
    baseSlug = `${cleanName}-${cleanSubject}`;
  }

  // Ensure slug is not empty
  if (!baseSlug) {
    baseSlug = 'teacher';
  }

  // Check if slug exists, if so append a number
  let slug = baseSlug;
  let counter = 1;
  
  while (await User.findOne({ slug })) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
}

/**
 * Validate a slug format
 * @param {string} slug - The slug to validate
 * @returns {boolean} - True if valid
 */
export function isValidSlug(slug) {
  const slugRegex = /^[a-z0-9-]+$/;
  return slugRegex.test(slug) && slug.length >= 3 && slug.length <= 50;
}

/**
 * Normalize a slug (lowercase, trim, remove extra hyphens)
 * @param {string} slug - The slug to normalize
 * @returns {string} - Normalized slug
 */
export function normalizeSlug(slug) {
  return slug
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}
