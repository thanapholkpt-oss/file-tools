const savingsForm = document.getElementById('savingsCalculator');
const savingsResult = document.getElementById('savingsResult');
const savingsError = document.getElementById('savingsError');
const loanForm = document.getElementById('loanCalculator');
const loanResult = document.getElementById('loanResult');
const loanError = document.getElementById('loanError');
const currencyLocale = document.documentElement.lang === 'th' ? 'th-TH' : 'en-US';

function readRange(id, minimum, maximum, integer = false) {
  const field = document.getElementById(id);
  const value = Number(field.value);
  if (!field.value.trim() || !Number.isFinite(value) || value < minimum || value > maximum) return null;
  if (integer && !Number.isInteger(value)) return null;
  return value;
}

function formatCurrency(value) {
  return new Intl.NumberFormat(currencyLocale, {
    style: 'currency',
    currency: 'THB',
    maximumFractionDigits: 2
  }).format(value);
}

function clearFinanceResult(form, result, error) {
  form.addEventListener('input', () => {
    result.classList.add('hidden');
    error.classList.add('hidden');
  });
}

if (savingsForm && savingsResult && savingsError) {
  clearFinanceResult(savingsForm, savingsResult, savingsError);

  savingsForm.addEventListener('submit', event => {
    event.preventDefault();
    const principal = readRange('savingsPrincipal', 0, 1000000000);
    const monthlyDeposit = readRange('monthlyDeposit', 0, 10000000);
    const annualRate = readRange('savingsRate', 0, 100);
    const years = readRange('savingsYears', 1, 80, true);
    if (principal === null || monthlyDeposit === null || annualRate === null || years === null) {
      savingsError.textContent = t('finance.savings.error');
      savingsError.classList.remove('hidden');
      savingsResult.classList.add('hidden');
      return;
    }

    const months = years * 12;
    const monthlyRate = annualRate / 100 / 12;
    const growth = Math.pow(1 + monthlyRate, months);
    const balance = principal * growth + (monthlyRate === 0
      ? monthlyDeposit * months
      : monthlyDeposit * (growth - 1) / monthlyRate);
    if (!Number.isFinite(balance)) {
      savingsError.textContent = t('finance.savings.error');
      savingsError.classList.remove('hidden');
      savingsResult.classList.add('hidden');
      return;
    }

    const contributions = principal + monthlyDeposit * months;
    document.getElementById('savingsBalance').textContent = t('finance.savings.balance', { amount: formatCurrency(balance) });
    document.getElementById('savingsContributions').textContent = t('finance.savings.contributions', { amount: formatCurrency(contributions) });
    document.getElementById('savingsInterest').textContent = t('finance.savings.interest', { amount: formatCurrency(Math.max(0, balance - contributions)) });
    savingsError.classList.add('hidden');
    savingsResult.classList.remove('hidden');
  });
}

if (loanForm && loanResult && loanError) {
  clearFinanceResult(loanForm, loanResult, loanError);

  loanForm.addEventListener('submit', event => {
    event.preventDefault();
    const principal = readRange('loanPrincipal', 0.01, 1000000000);
    const annualRate = readRange('loanRate', 0, 100);
    const years = readRange('loanYears', 1, 80, true);
    if (principal === null || annualRate === null || years === null) {
      loanError.textContent = t('finance.loan.error');
      loanError.classList.remove('hidden');
      loanResult.classList.add('hidden');
      return;
    }

    const months = years * 12;
    const monthlyRate = annualRate / 100 / 12;
    const payment = monthlyRate === 0
      ? principal / months
      : principal * monthlyRate / (1 - Math.pow(1 + monthlyRate, -months));
    const total = payment * months;
    if (!Number.isFinite(payment) || !Number.isFinite(total)) {
      loanError.textContent = t('finance.loan.error');
      loanError.classList.remove('hidden');
      loanResult.classList.add('hidden');
      return;
    }

    document.getElementById('loanPayment').textContent = t('finance.loan.payment', { amount: formatCurrency(payment) });
    document.getElementById('loanTotal').textContent = t('finance.loan.total', { amount: formatCurrency(total) });
    document.getElementById('loanInterest').textContent = t('finance.loan.interest', { amount: formatCurrency(Math.max(0, total - principal)) });
    loanError.classList.add('hidden');
    loanResult.classList.remove('hidden');
  });
}
