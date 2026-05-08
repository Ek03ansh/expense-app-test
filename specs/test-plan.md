# Test Plan

## Authentication

| Test | Purpose |
|------|---------|
| [sign-in.spec.ts](../tests/authentication/sign-in.spec.ts) | Verifies demo credentials auto-fill and successful sign-in redirects to dashboard. |
| [invalid-sign-in.spec.ts](../tests/authentication/invalid-sign-in.spec.ts) | Verifies incorrect credentials are rejected with an error message. |
| [sign-out.spec.ts](../tests/authentication/sign-out.spec.ts) | Verifies sign-out clears session and redirects to the sign-in page. |
| [auth-redirect.spec.ts](../tests/authentication/auth-redirect.spec.ts) | Verifies unauthenticated users are redirected to `/signin` for all protected routes (`/dashboard`, `/new-expense`, `/insights`, `/edit-expense/:id`). |

## Dashboard

| Test | Purpose |
|------|---------|
| [dashboard-reports.spec.ts](../tests/dashboard/dashboard-reports.spec.ts) | Verifies the dashboard renders seed-data expense reports with correct status badges (DRAFT, APPROVED). |
| [read-only-reports.spec.ts](../tests/dashboard/read-only-reports.spec.ts) | Verifies only draft reports show an Edit link; pending and approved reports are read-only. |

## Expense Report Lifecycle

| Test | Purpose |
|------|---------|
| [create-draft.spec.ts](../tests/expense-lifecycle/create-draft.spec.ts) | Creates a new expense report, saves it as a draft, and confirms it appears on the dashboard. |
| [submit-report.spec.ts](../tests/expense-lifecycle/submit-report.spec.ts) | Creates and submits a new expense report, confirming it appears on the dashboard as pending. |
| [edit-draft.spec.ts](../tests/expense-lifecycle/edit-draft.spec.ts) | Opens a seed-data draft for editing, modifies it, and saves. |
| [delete-draft.spec.ts](../tests/expense-lifecycle/delete-draft.spec.ts) | Creates a draft, then deletes it via the confirmation dialog and verifies removal from the dashboard. |
| [cancel-delete-draft.spec.ts](../tests/expense-lifecycle/cancel-delete-draft.spec.ts) | Verifies that canceling the delete confirmation dialog keeps the draft report intact on the edit page and dashboard. |
| [multi-item-draft.spec.ts](../tests/expense-lifecycle/multi-item-draft.spec.ts) | Adds two line items to a new expense report, verifies the running total updates, and confirms the dashboard reflects the combined amount and item count. |
| [remove-item-draft.spec.ts](../tests/expense-lifecycle/remove-item-draft.spec.ts) | Adds two line items, removes one via the 🗑️ delete button, verifies the total recalculates and only one item remains, then saves as draft. |
| [edit-submitted-blocked.spec.ts](../tests/expense-lifecycle/edit-submitted-blocked.spec.ts) | Submits a report, navigates directly to its edit URL, and verifies the app redirects to the dashboard (edit guard for non-draft reports). |

## Form Validation

| Test | Purpose |
|------|---------|
| [empty-title-validation.spec.ts](../tests/validation/empty-title-validation.spec.ts) | Covers three validation paths: save-as-draft with empty title shows dialog error, submit with empty title is blocked by native form validation, and submit with title but incomplete items shows dialog error. |
| [receipt-total-threshold.spec.ts](../tests/validation/receipt-total-threshold.spec.ts) | Adds 12 items at $45 each (total $540 ≥ $500), submits without receipts, and verifies a validation error mentioning the total ≥ $500 rule blocks submission. |

## Spending Insights

| Test | Purpose |
|------|---------|
| [spending-insights.spec.ts](../tests/insights/spending-insights.spec.ts) | Verifies the insights page loads with summary statistics, charts, and recent activity, and navigates back to the dashboard. |

## Custom Categories & Budgets

| # | Test | Path | Purpose | Priority |
|---|------|------|---------|----------|
| 1 | Budget vs. Actual display | `tests/budgets/budget-display.spec.ts` | Verifies the Budget vs. Actual section renders on the Insights page with all 6 default categories, current month heading, and green (🟢) status indicators when no current-month spending exists. | P1 |
| 2 | Update budget limit | `tests/budgets/update-budget-limit.spec.ts` | Opens the Manage Budgets panel, changes a category's monthly limit, and verifies the budget row reflects the updated limit value. | P1 |
| 3 | Add custom category | `tests/budgets/add-custom-category.spec.ts` | Adds a custom category via the Manage Budgets panel and verifies it appears in both the budget rows and the category dropdown on the New Expense form. | P1 |
| 4 | Remove custom category | `tests/budgets/remove-custom-category.spec.ts` | Adds a custom category, removes it via the ✕ button, and verifies removal from budget rows. Also verifies built-in categories have no remove button. | P2 |

### Budget vs. Actual display — `tests/budgets/budget-display.spec.ts`

- **Preconditions:** Signed in; seed data loaded (no submitted expenses in the current calendar month).
- **Step/Expectation Pairs:**
  1. Step: Navigate to the Insights page via the "Insights" link.
     Expectation: The "Budget vs. Actual" section heading includes the current month and year (e.g. "April 2026").
  2. Step: Observe the budget rows.
     Expectation: All 6 default categories are listed (Accommodation, Transportation, Meals & Entertainment, Office Supplies, Conference/Training, Other) with `$0.00 / $<limit>` and green 🟢 indicators.

### Update budget limit — `tests/budgets/update-budget-limit.spec.ts`

- **Preconditions:** Signed in; on Insights page.
- **Step/Expectation Pairs:**
  1. Step: Click "⚙️ Manage Budgets" button.
     Expectation: Settings panel opens; button label changes to "Hide Settings"; editable limit inputs appear for each category.
  2. Step: Clear the "Transportation" limit input and type a new value (e.g. `750`).
     Expectation: The Transportation budget row updates to show the new limit (`$0.00 / $750.00`).
  3. Step: Click "Hide Settings" to collapse the panel.
     Expectation: Settings panel is hidden; toggle button reverts to "⚙️ Manage Budgets".

### Add custom category — `tests/budgets/add-custom-category.spec.ts`

- **Preconditions:** Signed in; on Insights page with Manage Budgets panel open.
- **Step/Expectation Pairs:**
  1. Step: In the "Add Custom Category" form, enter a category name (e.g. "Team Events") and a monthly limit (e.g. `400`), then click "Add".
     Expectation: A new "Team Events" row appears in the budget rows with `$0.00 / $400.00 🟢` and a ✕ remove button in the settings panel.
  2. Step: Navigate to "New Expense Report" and expand an expense item.
     Expectation: The category dropdown includes "Team Events" alongside the 6 default categories.

### Remove custom category — `tests/budgets/remove-custom-category.spec.ts`

- **Preconditions:** Signed in; on Insights page with Manage Budgets panel open; a custom category has been added.
- **Step/Expectation Pairs:**
  1. Step: Observe the settings panel rows for built-in categories.
     Expectation: Built-in categories (e.g. Accommodation) do not have a ✕ remove button.
  2. Step: Click the ✕ remove button on the custom category.
     Expectation: The custom category disappears from both the settings panel and the budget rows.

## Receipt Validation

| # | Test | Path | Purpose | Priority |
|---|------|------|---------|----------|
| 5 | Receipt required on submit | `tests/validation/receipt-required-submit.spec.ts` | Creates an expense item with amount ≥ $50, attempts to submit without a receipt, and verifies a validation error blocks submission. | P1 |
| 6 | Receipt upload and indicator | `tests/validation/receipt-upload.spec.ts` | Uploads a small image receipt to an expense item and verifies the attached indicator appears, then saves as draft. | P2 |

### Receipt required on submit — `tests/validation/receipt-required-submit.spec.ts`

- **Preconditions:** Signed in; on "New Expense Report" page.
- **Step/Expectation Pairs:**
  1. Step: Fill in report title, select a category, set amount to `75` (≥ $50 threshold), fill date.
     Expectation: Receipt requirement label changes to indicate receipt is required.
  2. Step: Click "Submit Expense Report" without uploading a receipt.
     Expectation: A validation error dialog appears indicating missing required receipt(s). User remains on the form.

### Receipt upload and indicator — `tests/validation/receipt-upload.spec.ts`

- **Preconditions:** Signed in; on "New Expense Report" page.
- **Step/Expectation Pairs:**
  1. Step: Fill in report title, category, amount (`75`), and date for an expense item.
     Expectation: Receipt upload area is visible with requirement indicator.
  2. Step: Upload a small test image file (JPG/PNG) via the file input.
     Expectation: The receipt shows as attached with filename displayed; "✅ Attached" indicator visible.
  3. Step: Click "Save as Draft".
     Expectation: Redirected to dashboard; the new draft appears in the report list.

## Admin

| Test | Purpose |
|------|---------|
| [admin-page.spec.ts](../tests/admin/admin-page.spec.ts) | Verifies the admin page shows data statistics, warning banner, and non-zero expense report count, and navigates back to the dashboard via "Back to App". |
| [admin-no-auth.spec.ts](../tests/admin/admin-no-auth.spec.ts) | Verifies the admin page is accessible without signing in (no auth guard). |
| [clear-data.spec.ts](../tests/admin/clear-data.spec.ts) | Clicks "Clear All Data", confirms via the dialog, and verifies report count drops to 0 with a success toast. |
| [generate-sample-data.spec.ts](../tests/admin/generate-sample-data.spec.ts) | Clears data first, then clicks "Generate Sample Data" and verifies a non-zero report count with a success toast. |

## Budget Status Indicators (Planned)

| # | Test | Path | Purpose | Priority |
|---|------|------|---------|----------|
| 1 | Budget warning and over-budget indicators | `tests/budgets/budget-status-thresholds.spec.ts` | Submits expenses with current-month items to push a category past the 80% and 100% thresholds, verifying the budget row transitions from green to yellow (warning) and red (over). | P1 |

### Budget warning and over-budget indicators

- **Preconditions:** Signed in; seed data loaded.
- **Step/Expectation Pairs:**
  1. Step: Navigate to Insights page and lower the "Other" category budget limit to `$20` via Manage Budgets.
     Expectation: The Other budget row shows `$0.00 / $20.00` with green indicator.
  2. Step: Navigate to New Expense Report, fill title, select category "Other", set amount to `17` (85% of $20), set date to today, and submit.
     Expectation: Report submitted; redirected to dashboard as pending.
  3. Step: Navigate to Insights page.
     Expectation: The Other budget row shows `$17.00 / $20.00` with yellow warning indicator (spending >= 80% of limit).
  4. Step: Navigate to New Expense Report, fill title, select category "Other", set amount to `5`, set date to today, and submit.
     Expectation: Report submitted; redirected to dashboard.
  5. Step: Navigate to Insights page.
     Expectation: The Other budget row shows `$22.00 / $20.00` with red over-budget indicator (spending >= 100% of limit).