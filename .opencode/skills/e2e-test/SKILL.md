---
name: e2e-test
description: Playwright end-to-end tests. Use when writing or running tests and before declaring a feature done.
---

# E2E Test
Tests live in `e2e/` and use a separate test database, never the demo one. Use role/label selectors and no `waitForTimeout`.

Scenarios: login (both roles, wrong password), logout and route guard, 401/403, CRUD for three resources, duplicate NIS and NIP, class delete rule, moving a student, three reports with each class once, GURU scope.

Never weaken a test to make it pass. Run `npx playwright test` and report pass/fail counts.