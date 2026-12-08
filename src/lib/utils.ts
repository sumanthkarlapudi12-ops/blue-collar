import clsx, { type ClassValue } from "clsx";

/** Class-name joiner used by the animated icons in components/icons. */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}
