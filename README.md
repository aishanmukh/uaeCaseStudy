# U-Ask QA Automation – UAE Government Chatbot

End-to-end automated tests for **U-Ask**, the AI-powered UAE Government chatbot. The suite validates chatbot UI behavior, GPT-powered responses, and security/injection handling using **TypeScript** and **Playwright**.

## Prerequisites

- **Node.js** 18+
- **npm** or **yarn**

## Setup

```bash
npm install
npx playwright install
```

Optional: install only Chromium to speed up first run:

```bash
npx playwright install chromium
```

## How to Run the Tests

| Command | Description |
|--------|-------------|
| `npm test` | Run all tests (English + Arabic + mobile) |
| `npm run test:en` | Run only the **English** project |
| `npm run test:ar` | Run only the **Arabic** project |
| `npm run test:headed` | Run tests with browser visible |
| `npm run test:ui` | Open Playwright UI mode for debugging |
| `npm run test:report` | Open the last HTML test report |

### Examples

```bash
# All projects
npm test

# English only
npm run test:en

# Arabic only
npm run test:ar

# With browser visible
npm run test:headed

# Specific file
npx playwright test tests/ui-behavior.spec.ts
```

## How to Configure Test Language

1. **By project (recommended)**  
   Use `--project=english` or `--project=arabic` (e.g. `npm run test:en`, `npm run test:ar`).

2. **By environment variable**  
   Set `TEST_LANG` before running (used by config/helpers):
   - Windows: `set TEST_LANG=ar && npm test`
   - Linux/macOS: `TEST_LANG=ar npm test`

3. **Base URL**  
   Override the chatbot URL if needed:
   - `BASE_URL=https://ask.u.ae npm test`
   - Default is `https://ask.u.ae` (English: `/en`, Arabic: `/ar`).

## Project Structure

```
CaseStudy/
├── config/
│   └── env.ts              # Language & base URL config
├── helpers/
│   └── responseValidation.ts  # AI response checks
├── pages/
│   └── ChatWidget.ts       # Page object for chat UI
├── tests/
│   ├── ui-behavior.spec.ts       # A. Chatbot UI behavior
│   ├── response-validation.spec.ts  # B. GPT response validation
│   └── security.spec.ts          # C. Security & injection
├── test-data.json          # Prompts & expected behavior (EN & AR)
├── playwright.config.ts
├── tsconfig.json
├── README.md
└── TEST_REPORT.md          # Summary of test scenarios
```

## Screenshots and Logs for Failed Cases

- **Screenshots**: Taken automatically on failure and saved under `test-results/` (path shown in the terminal).
- **Videos**: Recorded on first retry when using default config.
- **Traces**: Captured on first retry; open with:
  ```bash
  npx playwright show-trace test-results/.../trace.zip
  ```
- **HTML report**: After a run, open the latest report with:
  ```bash
  npm run test:report
  ```

## Customizing Selectors

The chat widget selectors in `pages/ChatWidget.ts` are generic (role-based and common placeholders). If tests fail against **https://ask.u.ae**, inspect the live page and update the locators (e.g. `input`, `sendButton`, `conversationArea`, `messageBubbles`) to match the actual DOM.

**Using MCP to find the right selectors:** See **[docs/MCP_LOCATOR_GUIDE.md](docs/MCP_LOCATOR_GUIDE.md)** for a step-by-step flow: call `browser_navigate` and `browser_snapshot` (Playwright MCP or cursor-ide-browser), then translate the snapshot into updated locators in `ChatWidget.ts`.

## Test Data

`test-data.json` contains:

- **publicServiceQueries**: Prompts and expected behavior for EN and AR (e.g. visa, passport, driving license).
- **fallbackAndLoading**: Fallback phrases and loading indicators per language.
- **security**: XSS payloads and injection prompts used in security tests.

Edit this file to add or change prompts and expected keywords.

## License

For use in relation to the U-Ask / UAE Government chatbot case study.
