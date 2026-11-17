import { en, type MessageKey } from "./en";
import { hi } from "./hi";
import { te } from "./te";
import type { Lang } from "../types";

export type { MessageKey };

const DICTS: Record<Lang, Record<string, string>> = { en, hi, te };

export const LANGS: { id: Lang; label: string; short: string }[] = [
  { id: "en", label: "English", short: "EN" },
  { id: "hi", label: "हिंदी", short: "हि" },
  { id: "te", label: "తెలుగు", short: "తె" },
];

export const LOCALE: Record<Lang, string> = { en: "en-IN", hi: "hi-IN", te: "te-IN" };

export type Vars = Record<string, string | number>;
export type T = (key: MessageKey, vars?: Vars) => string;

const numberFmt = new Intl.NumberFormat("en-IN");

export function makeT(lang: Lang): T {
  const dict = DICTS[lang];
  return (key, vars) => {
    let s: string | undefined;
    if (vars && vars.n === 1) s = dict[`${key}_one`] ?? (en as Record<string, string>)[`${key}_one`];
    s = s ?? dict[key] ?? (en as Record<string, string>)[key] ?? key;
    if (vars) {
      s = s.replace(/\{(\w+)\}/g, (_, name: string) => {
        const v = vars[name];
        if (v === undefined) return `{${name}}`;
        return typeof v === "number" ? numberFmt.format(v) : v;
      });
    }
    return s;
  };
}
