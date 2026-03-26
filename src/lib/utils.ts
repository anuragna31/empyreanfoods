import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Checks if a price is valid (not null, undefined, 0, 0.00, or "-")
 * @param price - The price value to check (can be number, string, null, or undefined)
 * @returns true if the price is valid and greater than 0
 */
export function isValidPrice(price: number | string | null | undefined): boolean {
  if (price === null || price === undefined) {
    return false;
  }

  if (typeof price === 'string') {
    // Check if it's a dash or empty string
    if (price === '-' || price.trim() === '') {
      return false;
    }
    // Try to parse as number
    const numPrice = Number(price);
    return !isNaN(numPrice) && numPrice > 0;
  }

  // For numbers, check if greater than 0
  return typeof price === 'number' && price > 0;
}

export function getApiErrorMessage(error: any, defaultMsg = 'An unexpected error occurred') {
  if (!error) return defaultMsg;
  if (typeof error === 'string') return error;

  // fetch wrapper attaches response data to error.data
  if (error?.data?.errors) return String(error.data.errors);
  if (error?.errors) return String(error.errors);

  // validation errors shape: { errors: { field: ["msg"] } } or array
  const errs = error?.data?.errors ?? error?.errors;
  if (errs) {
    if (typeof errs === 'string') return errs;
    if (Array.isArray(errs)) return errs.join(', ');
    if (typeof errs === 'object') {
      try {
        return Object.values(errs).flat().join(', ');
      } catch (e) {
        // fallback
      }
    }
  }

  return defaultMsg;
}