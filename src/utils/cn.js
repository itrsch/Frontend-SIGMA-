import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility helper function for combining Tailwind CSS classes cleanly (Shadcn standard).
 * 
 * @param {...(string|Object|Array)} inputs - CSS classes or conditional objects
 * @returns {string} Merged Tailwind CSS class string
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
