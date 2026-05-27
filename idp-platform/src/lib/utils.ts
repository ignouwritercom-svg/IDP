import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateIDPNumber(): string {
  const year = new Date().getFullYear().toString().slice(2)
  const seq = Math.floor(1000 + Math.random() * 9000).toString()
  return `IDP/${year}/DL/P${seq}`
}

