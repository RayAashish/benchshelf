import { calculateEmi } from "./calculatorEngine";

export function calculateCagr(startVal: number, endVal: number, years: number) {
  if (startVal <= 0 || endVal < 0 || years <= 0) {
    throw new Error("Start value and years must be greater than zero.");
  }
  const cagrPercent = (Math.pow(endVal / startVal, 1 / years) - 1) * 100;
  return {
    cagrPercent: Number(cagrPercent.toFixed(2)),
    totalGrowthPercent: Number((((endVal - startVal) / startVal) * 100).toFixed(2)),
  };
}

export function calculateCompoundInterest(
  principal: number,
  annualRatePct: number,
  years: number,
  compoundsPerYear = 12
) {
  if (principal < 0 || annualRatePct < 0 || years < 0 || compoundsPerYear < 1) {
    throw new Error("Enter non-negative values and compounding >= 1.");
  }
  const r = annualRatePct / 100;
  const finalAmount = principal * Math.pow(1 + r / compoundsPerYear, compoundsPerYear * years);
  const interestEarned = finalAmount - principal;
  return {
    finalAmount: Number(finalAmount.toFixed(2)),
    interestEarned: Number(interestEarned.toFixed(2)),
  };
}

export function calculateSimpleInterest(principal: number, annualRatePct: number, years: number) {
  if (principal < 0 || annualRatePct < 0 || years < 0) {
    throw new Error("Principal, rate, and years cannot be negative.");
  }
  const interest = (principal * annualRatePct * years) / 100;
  return {
    interest: Number(interest.toFixed(2)),
    totalAmount: Number((principal + interest).toFixed(2)),
  };
}

export function calculateSip(monthlyDeposit: number, annualReturnPct: number, years: number) {
  if (monthlyDeposit <= 0 || annualReturnPct < 0 || years <= 0) {
    throw new Error("Monthly investment and duration must be positive.");
  }
  const months = Math.round(years * 12);
  const invested = monthlyDeposit * months;
  if (annualReturnPct === 0) {
    return { futureValue: invested, invested, gains: 0 };
  }
  const r = annualReturnPct / 12 / 100;
  const fv = monthlyDeposit * ((Math.pow(1 + r, months) - 1) / r) * (1 + r);
  return {
    futureValue: Number(fv.toFixed(2)),
    invested: Number(invested.toFixed(2)),
    gains: Number((fv - invested).toFixed(2)),
  };
}

export function calculateLoanBreakdown(principal: number, annualRatePct: number, years: number) {
  const res = calculateEmi(principal, annualRatePct, Math.round(years * 12));
  return {
    monthlyPayment: Number(res.monthlyEmi.toFixed(2)),
    totalInterest: Number(res.totalInterest.toFixed(2)),
    totalPayment: Number(res.totalPayment.toFixed(2)),
  };
}

export function calculateMortgageBreakdown(
  homePrice: number,
  downPayment: number,
  annualRatePct: number,
  years: number,
  annualTax = 0,
  annualInsurance = 0
) {
  if (homePrice <= 0 || downPayment < 0 || downPayment >= homePrice || years < 1) {
    throw new Error("Home price must exceed down payment and term must be >= 1 year.");
  }
  const loanAmount = homePrice - downPayment;
  const loan = calculateLoanBreakdown(loanAmount, annualRatePct, years);
  const monthlyTax = annualTax / 12;
  const monthlyIns = annualInsurance / 12;
  return {
    loanAmount: Number(loanAmount.toFixed(2)),
    principalAndInterest: loan.monthlyPayment,
    totalMonthlyPayment: Number((loan.monthlyPayment + monthlyTax + monthlyIns).toFixed(2)),
    totalInterest: loan.totalInterest,
  };
}

export function calculateRoi(cost: number, returnedAmount: number) {
  if (cost <= 0) throw new Error("Amount invested must be greater than zero.");
  const netProfit = returnedAmount - cost;
  return {
    netProfit: Number(netProfit.toFixed(2)),
    roiPercent: Number(((netProfit / cost) * 100).toFixed(2)),
  };
}

export function calculateRuleOf72(annualRatePct: number) {
  if (annualRatePct <= 0) throw new Error("Annual interest/return rate must be greater than zero.");
  return {
    rule72Years: Number((72 / annualRatePct).toFixed(2)),
    exactDoublingYears: Number((Math.log(2) / Math.log(1 + annualRatePct / 100)).toFixed(2)),
  };
}

export function calculateSavingsGoal(
  targetAmount: number,
  initialSaved: number,
  annualRatePct: number,
  years: number
) {
  if (targetAmount <= 0 || initialSaved < 0 || annualRatePct < 0 || years <= 0) {
    throw new Error("Target and timeline must be greater than zero.");
  }
  const months = Math.max(1, Math.round(years * 12));
  const r = annualRatePct / 12 / 100;
  if (r === 0) {
    const needed = Math.max(0, targetAmount - initialSaved);
    return { monthlyContribution: Number((needed / months).toFixed(2)) };
  }
  const grownInitial = initialSaved * Math.pow(1 + r, months);
  const gap = Math.max(0, targetAmount - grownInitial);
  const factor = (Math.pow(1 + r, months) - 1) / r;
  return {
    monthlyContribution: Number((gap / factor).toFixed(2)),
  };
}

export function calculateInflationImpact(
  currentAmount: number,
  annualInflationPct: number,
  years: number
) {
  if (currentAmount < 0 || years < 0 || annualInflationPct < -50) {
    throw new Error("Enter valid amount, inflation percentage, and years.");
  }
  const factor = Math.pow(1 + annualInflationPct / 100, years);
  return {
    equivalentFutureCost: Number((currentAmount * factor).toFixed(2)),
    futurePurchasingPower: Number((currentAmount / factor).toFixed(2)),
  };
}

export function calculateSalaryConversion(
  amount: number,
  period: "hourly" | "daily" | "weekly" | "monthly" | "annual",
  hoursPerWeek = 40,
  weeksPerYear = 52
) {
  if (amount < 0 || hoursPerWeek <= 0 || weeksPerYear <= 0) {
    throw new Error("Enter positive schedule hours/weeks and non-negative pay.");
  }
  const annualHours = hoursPerWeek * weeksPerYear;
  let annual = amount;
  if (period === "hourly") annual = amount * annualHours;
  else if (period === "daily") annual = (amount * annualHours) / (hoursPerWeek / 5);
  else if (period === "weekly") annual = amount * weeksPerYear;
  else if (period === "monthly") annual = amount * 12;

  return {
    annual: Number(annual.toFixed(2)),
    monthly: Number((annual / 12).toFixed(2)),
    weekly: Number((annual / weeksPerYear).toFixed(2)),
    daily: Number((annual / (weeksPerYear * 5)).toFixed(2)),
    hourly: Number((annual / annualHours).toFixed(2)),
  };
}

export function calculateFreelanceRate(
  targetAnnualNet: number,
  annualExpenses: number,
  taxRatePct: number,
  billableHoursPerWeek: number,
  billableWeeksPerYear: number
) {
  if (
    targetAnnualNet <= 0 ||
    taxRatePct < 0 ||
    taxRatePct >= 90 ||
    billableHoursPerWeek <= 0 ||
    billableWeeksPerYear <= 0
  ) {
    throw new Error("Enter positive income/hours and tax reserve below 90%.");
  }
  const neededGross = (targetAnnualNet + Math.max(0, annualExpenses)) / (1 - taxRatePct / 100);
  const totalBillableHours = billableHoursPerWeek * billableWeeksPerYear;
  const hourlyRate = neededGross / totalBillableHours;
  return {
    neededGrossRevenue: Number(neededGross.toFixed(2)),
    hourlyRate: Number(hourlyRate.toFixed(2)),
    dayRate8Hr: Number((hourlyRate * 8).toFixed(2)),
  };
}

export function calculateTipSplit(bill: number, tipPct: number, people: number) {
  if (bill < 0 || tipPct < 0 || people < 1)
    throw new Error("Bill/tip must be >= 0 and people >= 1.");
  const tip = (bill * tipPct) / 100;
  const total = bill + tip;
  return {
    tipAmount: Number(tip.toFixed(2)),
    totalWithTip: Number(total.toFixed(2)),
    perPerson: Number((total / people).toFixed(2)),
  };
}

export function calculateSplitBill(bill: number, taxPct: number, tipPct: number, people: number) {
  if (bill < 0 || taxPct < 0 || tipPct < 0 || people < 1)
    throw new Error("Enter valid positive bill and guest count.");
  const tax = (bill * taxPct) / 100;
  const tip = (bill * tipPct) / 100;
  const grandTotal = bill + tax + tip;
  return {
    grandTotal: Number(grandTotal.toFixed(2)),
    perPerson: Number((grandTotal / people).toFixed(2)),
  };
}

export function compareUnitPrices(priceA: number, qtyA: number, priceB: number, qtyB: number) {
  if (priceA < 0 || priceB < 0 || qtyA <= 0 || qtyB <= 0) {
    throw new Error("Quantities must be greater than zero.");
  }
  const perA = priceA / qtyA;
  const perB = priceB / qtyB;
  return {
    unitPriceA: Number(perA.toFixed(4)),
    unitPriceB: Number(perB.toFixed(4)),
    winner:
      Math.abs(perA - perB) < 1e-9
        ? "Tie"
        : perA < perB
          ? "Option A is cheaper"
          : "Option B is cheaper",
    savingsPercent: Number(((Math.abs(perA - perB) / Math.max(perA, perB, 1e-9)) * 100).toFixed(1)),
  };
}

export function calculateVatTax(amount: number, vatPct: number, mode: "add" | "remove") {
  if (amount < 0 || vatPct < 0) throw new Error("Amount and tax rate cannot be negative.");
  if (mode === "add") {
    const tax = (amount * vatPct) / 100;
    return {
      net: Number(amount.toFixed(2)),
      tax: Number(tax.toFixed(2)),
      gross: Number((amount + tax).toFixed(2)),
    };
  }
  const net = amount / (1 + vatPct / 100);
  return {
    net: Number(net.toFixed(2)),
    tax: Number((amount - net).toFixed(2)),
    gross: Number(amount.toFixed(2)),
  };
}

export function calculateElectricityUsageCost(
  watts: number,
  hoursPerDay: number,
  costPerKwh: number
) {
  if (watts < 0 || hoursPerDay < 0 || hoursPerDay > 24 || costPerKwh < 0) {
    throw new Error("Hours per day must be 0–24 and inputs cannot be negative.");
  }
  const kwhPerDay = (watts * hoursPerDay) / 1000;
  return {
    kwhPerDay: Number(kwhPerDay.toFixed(3)),
    dailyCost: Number((kwhPerDay * costPerKwh).toFixed(2)),
    monthlyCost: Number((kwhPerDay * 30 * costPerKwh).toFixed(2)),
    yearlyCost: Number((kwhPerDay * 365 * costPerKwh).toFixed(2)),
  };
}

export function calculateFuelTripCost(
  distanceKm: number,
  litersPer100Km: number,
  pricePerLiter: number
) {
  if (distanceKm < 0 || litersPer100Km <= 0 || pricePerLiter < 0) {
    throw new Error("Consumption must be > 0 and distance/price non-negative.");
  }
  const fuelNeeded = (distanceKm * litersPer100Km) / 100;
  return {
    fuelUnits: Number(fuelNeeded.toFixed(2)),
    tripCost: Number((fuelNeeded * pricePerLiter).toFixed(2)),
  };
}
