import { describe, expect, it } from "vitest";
import { languageCode } from "../src/providers/language.js";

describe("languageCode", () => {
  it.each([
    ["english", "en"],
    ["chinese", "zh"],
    ["Spanish", "es"],
    ["haitian creole", "ht"],
    ["mandarin", "zh"],
    ["burmese", "my"],
  ])("maps the Whisper name %j to %j", (name, code) => {
    expect(languageCode(name)).toBe(code);
  });

  it.each([
    ["eng", "en"],
    ["zho", "zh"],
    ["deu", "de"],
    ["ger", "de"],
    ["fra", "fr"],
    ["fre", "fr"],
    ["msa", "ms"],
    ["nor", "no"],
  ])("maps the ISO 639-2/3 code %j to %j", (given, code) => {
    expect(languageCode(given)).toBe(code);
  });

  it.each([
    ["en", "en"],
    ["EN", "en"],
    [" de ", "de"],
    ["en_us", "en"],
    ["en_uk", "en"],
    ["en-US", "en"],
    ["pt-BR", "pt"],
    ["zh-Hant", "zh"],
  ])("keeps the ISO 639-1 part of %j", (given, code) => {
    expect(languageCode(given)).toBe(code);
  });

  it.each([
    ["iw", "he"],
    ["jw", "jv"],
    ["in", "id"],
  ])("replaces the retired code %j with %j", (given, code) => {
    expect(languageCode(given)).toBe(code);
  });

  it.each(["yue", "haw", "fil", "ceb"])("keeps %j, which has no ISO 639-1 code", (code) => {
    expect(languageCode(code)).toBe(code);
  });

  it.each([undefined, null, "", "   ", "klingon", "xx", "abc", "_en", "-", "english language"])("gives undefined for %j", (given) => {
    expect(languageCode(given)).toBeUndefined();
  });
});
