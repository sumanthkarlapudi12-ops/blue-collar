"use client";

import { createAvatar } from "@dicebear/core";
import * as personas from "@dicebear/personas";

// Generated illustrated portraits for mock people. Real users upload a photo.

const cache = new Map<string, string>();

const SKIN = ["8d5524", "a46a4e", "7a4a33", "b5795a", "9a5e3e", "c08a64"];
const HAIR_COLOR = ["362c47", "6c4545", "000000", "2b2b2b"];
const FEMALE_HAIR = ["long", "bobCut", "curlyBun", "straightBun", "extraLong", "pigtails", "bunUndercut"] as const;
const MALE_HAIR = ["shortCombover", "buzzcut", "fade", "balding", "curly", "shortComboverChops", "cap", "bald"] as const;
const CLOTHES = ["456dff", "54d7c7", "e24553", "f3b63a", "7555ca", "6dbb58", "f55d81"];

export function avatarUri(seed: string, gender: "f" | "m") {
  const key = `${seed}|${gender}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const svg = createAvatar(personas, {
    seed,
    skinColor: SKIN,
    hairColor: HAIR_COLOR,
    clothingColor: CLOTHES,
    hair: gender === "f" ? [...FEMALE_HAIR] : [...MALE_HAIR],
    facialHairProbability: gender === "f" ? 0 : 45,
    backgroundColor: ["transparent"],
  });
  const uri = svg.toDataUri();
  cache.set(key, uri);
  return uri;
}
