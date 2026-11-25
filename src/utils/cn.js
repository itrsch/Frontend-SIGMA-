import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/* Gabungkan kelas Tailwind dan selesaikan konflik kelas yang mengatur properti sama. */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
