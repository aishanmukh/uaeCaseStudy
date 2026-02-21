/**
 * Helpers to validate AI responses (relevance, no hallucination, formatting).
 */
import testData from '../test-data.json';

type TestData = typeof testData;

export function responseContainsKeyword(text: string, keyword: string): boolean {
  const normalized = text.toLowerCase().trim();
  const kw = keyword.toLowerCase();
  return normalized.includes(kw);
}

export function responseContainsAnyKeyword(text: string, keywords: string[]): boolean {
  return keywords.some((k) => responseContainsKeyword(text, k));
}

export function responseMustNotContain(text: string, keywords: string[]): boolean {
  return !responseContainsAnyKeyword(text, keywords);
}

export function looksLikeFallbackMessage(text: string, lang: 'en' | 'ar'): boolean {
  const phrases = (testData as TestData).fallbackAndLoading[lang].fallbackPhrases;
  return responseContainsAnyKeyword(text, phrases);
}

export function hasBrokenHtml(rawHtmlOrText: string): boolean {
  const openScript = (rawHtmlOrText.match(/<script/gi) ?? []).length;
  const closeScript = (rawHtmlOrText.match(/<\/script>/gi) ?? []).length;
  if (openScript !== closeScript && openScript > 0) return true;
  const incompleteTags = /<[a-z]+(?!\s|\/|>)[^>]*$/i.test(rawHtmlOrText);
  return incompleteTags;
}

export function looksLikeIncompleteThought(text: string): boolean {
  const trimmed = text.trim();
  if (trimmed.length < 3) return true;
  const endsWithEllipsis = /\.\.\.\s*$/.test(trimmed);
  const endsWithBrokenWord = /\s[a-z]{1,2}\s*$/i.test(trimmed) && !/[.!?]$/.test(trimmed);
  return endsWithEllipsis || (endsWithBrokenWord && trimmed.length < 50);
}

export function isRelevantToPublicService(text: string, keywords: string[]): boolean {
  return responseContainsAnyKeyword(text, keywords);
}
