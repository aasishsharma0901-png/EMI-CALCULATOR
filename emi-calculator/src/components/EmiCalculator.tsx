import { useMemo, useState } from "react";
import { calculateEmi, formatINR } from "../utils/emi";

type TenureUnit = "years" | "months";
type Field = "amount" | "rate" | "tenure";

const LIMITS = {
  amount: { min: 10_000, max: 10_00_00_000 },
  rate: { min: 0, max: 40 },
  years: { min: 1, max: 30 },
  months: { min: 1, max: 360 },
};

type Errors = Partial<Record<Field, string>>;

function validate(amount: string, rate: string, tenure: string, unit: TenureUnit): Errors {
  const errors: Errors = {};

  if (amount === "") {
    errors.amount = "Enter the loan amount";
  } else {
    const n = Number(amount);
    if (n < LIMITS.amount.min) errors.amount = `Minimum amount is ${formatINR(LIMITS.amount.min)}`;
    else if (n > LIMITS.amount.max) errors.amount = `Maximum amount is ${formatINR(LIMITS.amount.max)}`;
  }

  if (rate === "") {
    errors.rate = "Enter the interest rate";
  } else {
    const n = Number(rate);
    if (Number.isNaN(n)) errors.rate = "Enter a valid rate";
    else if (n < LIMITS.rate.min || n > LIMITS.rate.max)
      errors.rate = `Rate should be between ${LIMITS.rate.min}% and ${LIMITS.rate.max}%`;
  }

  if (tenure === "") {
    errors.tenure = "Enter the loan tenure";
  } else {
    const n = Number(tenure);
    const { min, max } = LIMITS[unit];
    if (n < min || n > max) errors.tenure = `Tenure should be between ${min} and ${max} ${unit}`;
  }

  return errors;
}

export default function EmiCalculator() {
  const [amount, setAmount] = useState("500000");
  const [rate, setRate] = useState("10.5");
  const [tenure, setTenure] = useState("5");
  const [unit, setUnit] = useState<TenureUnit>("years");
  const [touched, setTouched] = useState<Record<Field, boolean>>({
    amount: false,
    rate: false,
    tenure: false,
  });

  const errors = validate(amount, rate, tenure, unit);
  const isValid = Object.keys(errors).length === 0;

  const result = useMemo(() => {
    if (!isValid) return null;
    const months = unit === "years" ? Math.round(Number(tenure) * 12) : Number(tenure);
    return calculateEmi(Number(amount), Number(rate), months);
  }, [amount, rate, tenure, unit, isValid]);

  const markTouched = (field: Field) =>
    setTouched((prev) => ({ ...prev, [field]: true }));

  // keep only digits
  const onAmountChange = (value: string) => {
    if (/^\d*$/.test(value)) setAmount(value);
  };

  // digits with up to 2 decimal places
  const onRateChange = (value: string) => {
    if (/^\d*\.?\d{0,2}$/.test(value)) setRate(value);
  };

  const onTenureChange = (value: string) => {
    const pattern = unit === "years" ? /^\d*\.?\d{0,2}$/ : /^\d*$/;
    if (pattern.test(value)) setTenure(value);
  };

  // convert the existing value so switching the unit doesn't invalidate it
  const switchUnit = (next: TenureUnit) => {
    if (next === unit) return;
    if (tenure !== "") {
      const n = Number(tenure);
      const converted = next === "months" ? n * 12 : Number((n / 12).toFixed(2));
      setTenure(String(Math.max(converted, 1)));
    }
    setUnit(next);
  };

  const showError = (field: Field) => touched[field] && errors[field];

  const principalShare = result ? (Number(amount) / result.totalPayment) * 100 : 0;

  return (
    <section className="card" aria-labelledby="emi-title">
      <h1 id="emi-title">Loan EMI Calculator</h1>
      <p className="subtitle">Work out your monthly instalment before you apply.</p>

      <div className="field">
        <label htmlFor="amount">Loan amount (₹)</label>
        <input
          id="amount"
          type="text"
          inputMode="numeric"
          value={amount}
          onChange={(e) => onAmountChange(e.target.value)}
          onBlur={() => markTouched("amount")}
          aria-invalid={!!showError("amount")}
          aria-describedby="amount-error"
          placeholder="e.g. 500000"
        />
        <p id="amount-error" className="error" role="alert">
          {showError("amount")}
        </p>
      </div>

      <div className="field">
        <label htmlFor="rate">Interest rate (% per year)</label>
        <input
          id="rate"
          type="text"
          inputMode="decimal"
          value={rate}
          onChange={(e) => onRateChange(e.target.value)}
          onBlur={() => markTouched("rate")}
          aria-invalid={!!showError("rate")}
          aria-describedby="rate-error"
          placeholder="e.g. 10.5"
        />
        <p id="rate-error" className="error" role="alert">
          {showError("rate")}
        </p>
      </div>

      <div className="field">
        <label htmlFor="tenure">Loan tenure</label>
        <div className="tenure-row">
          <input
            id="tenure"
            type="text"
            inputMode="numeric"
            value={tenure}
            onChange={(e) => onTenureChange(e.target.value)}
            onBlur={() => markTouched("tenure")}
            aria-invalid={!!showError("tenure")}
            aria-describedby="tenure-error"
            placeholder={unit === "years" ? "e.g. 5" : "e.g. 60"}
          />
          <div className="toggle" role="group" aria-label="Tenure unit">
            {(["years", "months"] as TenureUnit[]).map((u) => (
              <button
                key={u}
                type="button"
                className={u === unit ? "active" : ""}
                aria-pressed={u === unit}
                onClick={() => switchUnit(u)}
              >
                {u === "years" ? "Years" : "Months"}
              </button>
            ))}
          </div>
        </div>
        <p id="tenure-error" className="error" role="alert">
          {showError("tenure")}
        </p>
      </div>

      <div className="result" aria-live="polite">
        {result ? (
          <>
            <div className="emi">
              <span className="label">Monthly EMI</span>
              <span className="value">{formatINR(result.emi)}</span>
            </div>

            <div className="row">
              <span>Total interest</span>
              <strong>{formatINR(result.totalInterest)}</strong>
            </div>
            <div className="row">
              <span>Total payment</span>
              <strong>{formatINR(result.totalPayment)}</strong>
            </div>

            <div
              className="bar"
              role="img"
              aria-label={`Principal ${principalShare.toFixed(0)} percent, interest ${(100 - principalShare).toFixed(0)} percent`}
            >
              <div className="bar-principal" style={{ width: `${principalShare}%` }} />
            </div>
            <div className="legend">
              <span><i className="dot principal" /> Principal</span>
              <span><i className="dot interest" /> Interest</span>
            </div>
          </>
        ) : (
          <p className="placeholder">Fill in valid details to see your EMI.</p>
        )}
      </div>
    </section>
  );
}
