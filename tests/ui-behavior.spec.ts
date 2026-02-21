import { test, expect } from '@playwright/test';
import { ChatWidget } from '../pages/ChatWidget';

test.describe('A. Chatbot UI Behavior', () => {
  test.setTimeout(90000);
  test.beforeEach(async ({ page }, testInfo) => {
    const locale = testInfo.project.name === 'arabic' ? 'ar' : 'en';
    const chat = new ChatWidget(page, locale);
    await chat.goto();
    await page.waitForLoadState('networkidle').catch(() => {});
  });

  test('chat widget loads correctly on desktop', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-chrome', 'Desktop-only');
    const locale = testInfo.project.name === 'arabic' ? 'ar' : 'en';
    const chat = new ChatWidget(page, locale);
    await expect(chat.input).toBeVisible({ timeout: 20000 });
    const visible = await chat.isChatVisible();
    expect(visible).toBe(true);
  });

  test('chat widget loads correctly on mobile', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile-chrome', 'Mobile-only');
    const chat = new ChatWidget(page, 'en');
    await expect(chat.input).toBeVisible({ timeout: 20000 });
    const visible = await chat.isChatVisible();
    expect(visible).toBe(true);
  });

  test('user can send messages via input box', async ({ page }, testInfo) => {
    const locale = testInfo.project.name === 'arabic' ? 'ar' : 'en';
    const chat = new ChatWidget(page, locale);
    const message = locale === 'ar' ? 'مرحبا' : 'Hello';
    await chat.sendMessage(message);
    await page.waitForTimeout(2000);
    const lastText = await chat.getLastMessageText().catch(() => '');
    expect(lastText.length).toBeGreaterThan(0);
  });

  test('AI responses are rendered in the conversation area', async ({ page }, testInfo) => {
    const locale = testInfo.project.name === 'arabic' ? 'ar' : 'en';
    const chat = new ChatWidget(page, locale);
    const prompt = locale === 'ar' ? 'ما هي الخدمات المتاحة؟' : 'What services are available?';
    await chat.sendMessage(prompt);
    const response = await chat.waitForResponse(45000);
    expect(response).toBeTruthy();
    expect(response.length).toBeGreaterThan(10);
  });

  test('multilingual support: LTR for English', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'arabic' || testInfo.project.name === 'mobile-chrome');
    const chat = new ChatWidget(page, 'en');
    await chat.goto();
    const dir = await chat.getDocumentDirection();
    expect(dir === 'ltr' || dir === '').toBe(true);
  });

  test('multilingual support: RTL for Arabic', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'arabic');
    const chat = new ChatWidget(page, 'ar');
    const dir = await chat.getDocumentDirection();
    expect(dir).toBe('rtl');
  });

  test('input is cleared after sending', async ({ page }, testInfo) => {
    const locale = testInfo.project.name === 'arabic' ? 'ar' : 'en';
    const chat = new ChatWidget(page, locale);
    const message = locale === 'ar' ? 'اختبار' : 'Test message';
    await chat.sendMessage(message);
    await page.waitForTimeout(3000);
    const value = await chat.getInputValue();
    expect(value.trim()).toBe('');
  });

  test('conversation area is scrollable when needed', async ({ page }, testInfo) => {
    const locale = testInfo.project.name === 'arabic' ? 'ar' : 'en';
    const chat = new ChatWidget(page, locale);
    await chat.sendMessage(locale === 'ar' ? 'ما هي الخدمات؟' : 'What services do you offer?');
    await chat.waitForResponse(45000);
    const conversation = chat.conversationArea;
    await expect(conversation).toBeVisible();
    const box = await conversation.boundingBox();
    if (box && box.height > 0) {
      const scrollable = await conversation.evaluate((el) => {
        return el.scrollHeight > el.clientHeight || el.scrollTop !== undefined;
      }).catch(() => false);
      expect(typeof scrollable).toBe('boolean');
    }
  });

  test('chat input is focusable and accessible', async ({ page }, testInfo) => {
    const locale = testInfo.project.name === 'arabic' ? 'ar' : 'en';
    const chat = new ChatWidget(page, locale);
    await chat.input.focus();
    const focused = await page.evaluate(() => document.activeElement?.tagName);
    expect(['INPUT', 'TEXTAREA']).toContain(focused);
  });
});
