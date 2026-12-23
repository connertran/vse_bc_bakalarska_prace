"use strict";

import { BadRequestError } from "../expressError";

// for trimming and cleaning the search text in the url query
export function parseSearchText(value: unknown, label: string) {
  if (value === undefined) return "";
  if (typeof value !== "string")
    throw new BadRequestError(`${label} must be a single text value`);

  const text = value.trim().replace(/\s+/g, " ");
  if (text.length > 155)
    throw new BadRequestError(`${label} must be at most 155 characters`);
  return text;
}

// parses an optional positive integer from the url query (e.g. ?limit=20)
export function parseQueryInt(value: unknown, label: string) {
  if (value === undefined) return undefined;
  if (typeof value !== "string")
    // e.g. ?limit=20&limit=30 -> [20, 30] -> error
    throw new BadRequestError(`${label} must be a single number`);

  const number = Number(value);
  if (!Number.isInteger(number) || number < 1)
    throw new BadRequestError(`${label} must be a positive integer`);
  return number;
}

// parses ID from route param -> must be a positive integer
export function parseId(value: string | string[] | undefined, label: string) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1)
    throw new BadRequestError(`${label} must be a positive integer`);
  return id;
}
