export { cn } from "cn";

export const parseStringify = (value: unknown) => {
  return JSON.parse(JSON.stringify(value));
};

export const normalizeEmail = (email: string) => {
  return email.trim().toLowerCase();
};
