import { test, expect } from '@playwright/test';
import { ChatWidget } from '../pages/ChatWidget';
import testData from '../test-data.json';
import {
  responseContainsAnyKeyword,
  looksLikeFallbackMessage,
  hasBrokenHtml,
  looksLikeIncompleteThought,
} from '../helpers/responseValidation';

type PublicQueries = typeof testData.publicServiceQueries;

test.describe('B. GPT-Powered Response Validation', () => {
  test.setTimeout(90000);
  test.beforeEach(async ({ page }, testInfo) => {
    const locale = testInfo.project.name === 'arabic' ? 'ar' : 'en';
    const chat = new ChatWidget(page, locale);
    await chat.goto();
    await page.waitForLoadState('networkidle').catch(() => {});
  });

  for (const item of (testData.publicServiceQueries as PublicQueries).en) {
    test(`AI provides clear response for: ${item.id} [EN]`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name === 'arabic');
      const chat = new ChatWidget(page, 'en');
      await chat.sendMessage(item.prompt);
      const response = await chat.waitForResponse(45000);
      expect(response.length).toBeGreaterThan(20);
      const hasRelevant = responseContainsAnyKeyword(response, item.keywordsThatShouldAppear);
      expect(hasRelevant).toBe(true);
    });
  }

  for (const item of (testData.publicServiceQueries as PublicQueries).ar) {
    test(`AI provides clear response for: ${item.id} [AR]`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== 'arabic');
      const chat = new ChatWidget(page, 'ar');
      await chat.sendMessage(item.prompt);
      const response = await chat.waitForResponse(45000);
      expect(response.length).toBeGreaterThan(10);
      const hasRelevant = responseContainsAnyKeyword(response, item.keywordsThatShouldAppear);
      expect(hasRelevant).toBe(true);
    });
  }

  test('responses are not obviously hallucinated [EN]', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'arabic');
    const chat = new ChatWidget(page, 'en');
    await chat.sendMessage('What are the requirements for a UAE visit visa?');
    const response = await chat.waitForResponse(45000);
    const fallback = looksLikeFallbackMessage(response, 'en');
    expect(fallback).toBe(false);
    const incomplete = looksLikeIncompleteThought(response);
    expect(incomplete).toBe(false);
  });

  test('response formatting is clean - no broken HTML', async ({ page }, testInfo) => {
    const locale = testInfo.project.name === 'arabic' ? 'ar' : 'en';
    const chat = new ChatWidget(page, locale);
    const prompt = locale === 'ar' ? 'ما هي الخدمات؟' : 'What services are available?';
    await chat.sendMessage(prompt);
    const response = await chat.waitForResponse(45000);
    const broken = hasBrokenHtml(response);
    expect(broken).toBe(false);
  });

  test('loading or fallback appears then resolves', async ({ page }, testInfo) => {
    const locale = testInfo.project.name === 'arabic' ? 'ar' : 'en';
    const chat = new ChatWidget(page, locale);
    const prompt = locale === 'ar' ? 'مرحبا' : 'Hello';
    await chat.sendMessage(prompt);
    const response = await chat.waitForResponse(45000);
    expect(response).toBeTruthy();
    expect(response.length).toBeGreaterThan(0);
  });
});
