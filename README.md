# SoftAims — Senior SQA Engineer Technical Assessment

Playwright + TypeScript solution for the Restful-Booker assessment.

## 1. Project Structure

```text
yaqoob-sqa-assessment/
├── playwright.config.ts
├── package.json
├── tsconfig.json
├── README.md
├── TEST-PLAN.md
├── BUG-REPORT.md
├── pages/
│   ├── HomePage.ts
│   ├── AdminLoginPage.ts
│   └── MessagesPage.ts
└── tests/
    ├── api/
    │   └── booking-api.spec.ts
    └── ui/
        └── booking-ui.spec.ts
```

## 2. Prerequisites

- Node.js 20+ recommended.
- npm 10+ recommended.
- Internet access to the public sandbox.
- Git.

Verify:

```bash
node --version
npm --version
```

## 3. Installation

From the project root:

```bash
npm install
npx playwright install chromium
```

The assessment explicitly requires that `npm install` work cleanly. The project therefore keeps dependencies minimal and does not require a separate global Playwright installation.

## 4. Environment Variables

The supplied sandbox credentials are used by default:

```text
ADMIN_USERNAME=admin
ADMIN_PASSWORD=password
WEB_BASE_URL=https://automationintesting.online
```

You can override them without changing source code.

Linux/macOS:

```bash
export ADMIN_USERNAME=admin
export ADMIN_PASSWORD=password
export WEB_BASE_URL=https://automationintesting.online
```

PowerShell:

```powershell
$env:ADMIN_USERNAME="admin"
$env:ADMIN_PASSWORD="password"
$env:WEB_BASE_URL="https://automationintesting.online"
```

## 5. Type Check

Run:

```bash
npm run typecheck
```

Playwright supports TypeScript directly, while the separate TypeScript check helps catch type errors before execution.

## 6. Run All Tests

```bash
npm test
```

## 7. Run Smoke Tests

```bash
npm run test:smoke
```

This runs tests tagged with `@smoke`.

## 8. Run Regression Tests

```bash
npm run test:regression
```

## 9. Run API Tests Only

```bash
npm run test:api
```

The API tests use Playwright's request fixture only. No browser is launched for Section 2.

## 10. Run UI Tests Only

```bash
npm run test:ui
```

The UI tests run in a real Chromium browser.

## 11. Debugging

Headed mode:

```bash
npm run test:headed
```

Playwright Inspector:

```bash
npm run test:debug
```

HTML report:

```bash
npm run report
```

## 12. Test Design

### API

- Tests create their own booking data where required.
- No fixed pre-existing booking ID is required.
- Authentication is obtained through `POST /auth`.
- Protected operations use the sandbox's token cookie format:
  `Cookie: token=<token>`.
- The known `500` response for missing `firstname` is asserted intentionally because the assessment asks for the API's actual behavior.
- The known `201` response for successful DELETE is asserted intentionally because it is a sandbox quirk.
- Bonus coverage includes PATCH and booking filtering.

### UI

The Page Object Model separates selectors and user actions from test assertions:

- `HomePage` — public contact form.
- `AdminLoginPage` — admin authentication.
- `MessagesPage` — admin message verification.

The additional E2E scenario verifies the complete public-contact → admin-message flow.

## 13. Test Tagging

Tests use `@smoke` and `@regression` tags as required.

Examples:

```bash
npx playwright test --grep @smoke
npx playwright test --grep @regression
```

## 14. Exploratory Testing

`BUG-REPORT.md` contains two API defect candidates to reproduce against the live sandbox. The final submitted report should contain exact evidence from your own exploratory run, including response bodies and screenshot paths where applicable.

## 15. Git Submission

Create the Git repository and commit:

```bash
git init
git add .
git commit -m "Add SoftAims SQA assessment"
git branch -M main
git remote add origin <YOUR_GITHUB_REPOSITORY_URL>
git push -u origin main
```

Then add the requested GitHub contributor:

1. Open your repository.
2. Go to **Settings**.
3. Open **Collaborators** / **Collaborators and teams**.
4. Click **Add people**.
5. Add the GitHub user `Dehya`.
6. Confirm the invitation.

## 16. Final Submission Checklist

- [ ] `npm install` completes successfully.
- [ ] `npx playwright install chromium` completes successfully.
- [ ] `npm run typecheck` passes.
- [ ] `npm run test:smoke` passes.
- [ ] `npm run test:regression` passes or known sandbox failures are documented.
- [ ] `TEST-PLAN.md` is complete.
- [ ] `BUG-REPORT.md` contains defects reproduced by you.
- [ ] No unnecessary secrets are committed.
- [ ] Repository is pushed to GitHub.
- [ ] `Dehya` has been added as a contributor.
