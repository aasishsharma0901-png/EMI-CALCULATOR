# Loan EMI Calculator

A small EMI calculator built with React, TypeScript and Vite.

**Live demo:** _add your CodeSandbox / Netlify link here_

## Features

- Inputs for loan amount, annual interest rate and tenure
- Tenure can be entered in years or months (the value converts when you switch (fractional years are supported to preserve month values))
- Validation with clear messages, shown after a field is touched
- Outputs: monthly EMI, total interest and total payment, plus a principal vs interest bar
- Amounts formatted in Indian currency style (₹5,00,000)
- Keyboard friendly, labelled inputs, `aria-invalid` and live-region results

## Run locally

```bash
npm install
npm run dev
```

Production build: `npm run build`

## How the EMI is calculated

Reducing-balance formula:

```
EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
```

- `P` = loan amount
- `r` = monthly rate = annual rate / 12 / 100
- `n` = tenure in months

Total payment = EMI × n, and total interest = total payment − P.
At a 0% rate, the EMI is `P / n` to avoid division by zero.
Figures are shown rounded to the nearest rupee, so a lender's schedule may differ by a few rupees.

## Validation rules

| Field  | Rule |
| ------ | ---- |
| Amount | Required, ₹10,000 to ₹10,00,00,000, digits only |
| Rate   | Required, 0% to 40%, up to 2 decimals |
| Tenure | Required, 1 to 30 years (up to 2 decimals) or 1 to 360 whole months |

Results are hidden until every field is valid.

## Structure

```
src/
  utils/emi.ts                  EMI maths + currency formatter (no React)
  components/EmiCalculator.tsx  UI, state and validation
  styles.css
```

The calculation lives in its own file so it can be tested or reused without the UI.

## Decisions

- Inputs are `type="text"` with `inputMode` and a regex filter instead of `type="number"`, which avoids scroll-wheel changes, the `e` character and inconsistent mobile behaviour.
- State is kept as strings so a field can be empty while typing; it is converted to a number only after validation.
- No UI library, to keep the bundle small (~47 kB gzipped).

## Possible improvements

- Unit tests for `calculateEmi` (Vitest)
- Month-by-month amortisation table
- Prepayment option
