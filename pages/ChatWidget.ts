import { type Page, type Locator } from '@playwright/test';

/**
 * Page object for the U-Ask chat widget.
 * Uses flexible selectors to support different DOM structures (main content, iframe, or embedded widget).
 * Primary selectors updated from live https://ask.u.ae (snapshot: textarea#conversation, Send Message button, chatContainer listbox).
 *
 * To update locators from the live site: use the Playwright MCP (browser_navigate → browser_snapshot),
 * then map snapshot refs/attributes to the selectors below. See docs/MCP_LOCATOR_GUIDE.md.
 */
export class ChatWidget {
  readonly page: Page;
  readonly basePath: string;

  constructor(page: Page, locale: 'en' | 'ar' = 'en') {
    this.page = page;
    this.basePath = locale === 'ar' ? '/ar/uask' : '/en/uask';
  }

  async goto(): Promise<void> {
    await this.page.goto(this.basePath, { waitUntil: 'domcontentloaded' });
    // Dismiss disclaimer/consent so the bot can respond
    const acceptConsent = this.page.getByRole('button', { name: /accept and continue|قبول والمتابعة/i });
    if (await acceptConsent.isVisible()) {
      await acceptConsent.click();
    }
  }

  /** Chat input: U-Ask uses textarea#conversation with placeholder "Please ask me a question" */
  get input(): Locator {
    return this.page.getByRole('textbox', { name: /message|ask|chat|رسالة|اسأل|محادثة/i });
 
  }

  /** Send button: U-Ask uses aria-label="Send Message" and .send-question */
  get sendButton(): Locator {
    return this.page.getByRole('button', { name: /send message|Send Message/i })
      .or(this.page.locator('button[aria-label*="Send Message"], button.send-question'))
      .or(this.page.getByRole('button', { name: /send|submit|ask|ارسل|إرسال|اسأل/i }))
      .or(this.page.locator('button[aria-label*="send"], button[aria-label*="submit"], button[aria-label*="ارسل"]'))
      .or(this.page.locator('button[type="submit"]'))
      .first();
  }

  /** Conversation / message list container: U-Ask uses role="listbox" aria-label="Messages" and .chatContainer */
  get conversationArea(): Locator {
    return this.page.locator('[role="listbox"][aria-label="Messages"], .chatContainer, .max-width.chatContainer')
      .or(this.page.locator('[class*="conversation"], [class*="message-list"], [class*="chat-messages"], [role="log"], [aria-label*="chat"], [aria-label*="محادثة"]'))
      .first();
  }

  /** All user + AI message bubbles: inside chatContainer or by message/bubble classes */
  get messageBubbles(): Locator {
    return this.page.locator('.chatContainer [class*="message"], .chatContainer [class*="bubble"], .chatContainer .message-title')
      .or(this.page.locator('[class*="message"], [class*="bubble"], [class*="chat-message"], [data-role="message"]'));
  }

  /** Last message in the conversation (user or AI) */
  get lastMessage(): Locator {
    return this.messageBubbles.last();
  }

  /** Loading indicator (typing, spinner, etc.) */
  get loadingIndicator(): Locator {
    return this.page.locator('[class*="loading"], [class*="typing"], [aria-busy="true"], [class*="spinner"]').first();
  }

  /** Root element that might have dir="rtl" for Arabic */
  get documentRoot(): Locator {
    return this.page.locator('html');
  }

  /** Check if chat widget or main chat UI is visible */
  async isChatVisible(): Promise<boolean> {
    const inputVisible = await this.input.isVisible().catch(() => false);
    const conversationVisible = await this.conversationArea.isVisible().catch(() => false);
    return inputVisible || conversationVisible;
  }

  /** Type a message and send; uses Send button when visible for reliability on live site */
  async sendMessage(text: string): Promise<void> {
    await this.input.waitFor({ state: 'visible', timeout: 15000 });
    await this.input.fill(text);
    const btn = this.sendButton;
    if (await btn.isVisible().catch(() => false)) {
      await btn.click();
    } else {
      await this.input.press('Enter');
    }
  }

  /** Type and send using Send button if present */
  async sendMessageViaButton(text: string): Promise<void> {
    await this.input.waitFor({ state: 'visible', timeout: 15000 });
    await this.input.fill(text);
    const btn = this.sendButton;
    if (await btn.isVisible().catch(() => false)) {
      await btn.click();
    } else {
      await this.input.press('Enter');
    }
  }

  /** Get text of the last message in the conversation */
  async getLastMessageText(): Promise<string> {
    await this.lastMessage.waitFor({ state: 'visible', timeout: 30000 });
    return this.lastMessage.innerText();
  }

  /** Wait for a new AI response; waits for at least one new message then returns last message text */
  async waitForResponse(timeoutMs = 120000): Promise<string> {
    const initialCount = await this.messageBubbles.count();
    await this.page.waitForTimeout(2000);
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      const count = await this.messageBubbles.count();
      if (count > initialCount) {
        await this.page.waitForTimeout(3000);
        return this.getLastMessageText();
      }
      await this.page.waitForTimeout(2000);
    }
    await this.lastMessage.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
    return this.getLastMessageText();
  }

  /** Check document direction (rtl / ltr) */
  async getDocumentDirection(): Promise<string> {
    const html = this.page.locator('html');
    return (await html.getAttribute('dir')) ?? 'ltr';
  }

  /** Assert input is empty after send */
  async getInputValue(): Promise<string> {
    return this.input.inputValue();
  }
}
