export interface EmiResult {
  emi: number;
  totalPayment: number;
  totalInterest: number;
}

/**
 * Standard reducing-balance EMI:
 *   EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
 * where r is the monthly rate (annual / 12 / 100) and n is the tenure in months.
 * A 0% rate would divide by zero, so that case is just P / n.
 */
export function calculateEmi(
  principal: number,
  annualRate: number,
  months: number
): EmiResult {
  const r = annualRate / 12 / 100;

  let emi: number;
  if (r === 0) {
    emi = principal / months;
  } else {
    const growth = Math.pow(1 + r, months);
    emi = (principal * r * growth) / (growth - 1);
  }

  const totalPayment = emi * months;
  return {
    emi,
    totalPayment,
    totalInterest: totalPayment - principal,
  };
}

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export const formatINR = (value: number) => inr.format(value);
