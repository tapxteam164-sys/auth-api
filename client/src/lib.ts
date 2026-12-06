import type { CSSProperties } from "react";

// Sets the order of the entrance animation: delay(0), delay(1), delay(2)...
export const delay = (i: number) => ({ "--i": i }) as CSSProperties;

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatMonth(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

export function ageFrom(iso: string) {
  const born = new Date(iso);
  const now = new Date();
  let age = now.getFullYear() - born.getUTCFullYear();
  const month = now.getMonth() - born.getUTCMonth();
  if (month < 0 || (month === 0 && now.getDate() < born.getUTCDate())) age--;
  return age;
}

export const formatNaira = (value: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);

export function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}
