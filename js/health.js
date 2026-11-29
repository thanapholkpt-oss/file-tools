const bmiForm = document.getElementById('bmiCalculator');
const bmiResult = document.getElementById('bmiResult');
const waterForm = document.getElementById('waterCalculator');
const waterResult = document.getElementById('waterResult');
const periodForm = document.getElementById('periodCalculator');
const periodResult = document.getElementById('periodResult');
const resultLocale = document.documentElement.lang === 'th' ? 'th-TH' : 'en-US';

function showHealthMessage(element, message, isError = false) {
  element.textContent = message;
  element.classList.toggle('text-red-600', isError);
  element.classList.toggle('text-slate-700', !isError);
}

function readPositiveNumber(id) {
  const field = document.getElementById(id);
  const value = Number(field.value);
  return field.value.trim() && Number.isFinite(value) && value > 0 ? value : null;
}

function formatHealthNumber(value, maximumFractionDigits = 2) {
  return new Intl.NumberFormat(resultLocale, { maximumFractionDigits }).format(value);
}

if (bmiForm && bmiResult) {
  bmiForm.addEventListener('input', () => showHealthMessage(bmiResult, ''));

  bmiForm.addEventListener('submit', event => {
    event.preventDefault();
    const heightCm = readPositiveNumber('heightCm');
    const weightKg = readPositiveNumber('bmiWeight');
    if (!heightCm || !weightKg) {
      showHealthMessage(bmiResult, t('health.bmi.error'), true);
      return;
    }

    const heightMeters = heightCm / 100;
    const bmi = weightKg / (heightMeters * heightMeters);
    const category = bmi < 18.5
      ? 'health.bmi.underweight'
      : bmi < 25
        ? 'health.bmi.normal'
        : bmi < 30
          ? 'health.bmi.overweight'
          : 'health.bmi.obesity';
    showHealthMessage(bmiResult, t('health.bmi.result', {
      value: formatHealthNumber(bmi),
      category: t(category)
    }));
  });
}

if (waterForm && waterResult) {
  waterForm.addEventListener('input', () => showHealthMessage(waterResult, ''));

  waterForm.addEventListener('submit', event => {
    event.preventDefault();
    const weightKg = readPositiveNumber('waterWeight');
    if (!weightKg) {
      showHealthMessage(waterResult, t('health.water.error'), true);
      return;
    }

    const minimumLiters = weightKg * 0.03;
    const maximumLiters = weightKg * 0.035;
    showHealthMessage(waterResult, t('health.water.result', {
      min: formatHealthNumber(minimumLiters),
      max: formatHealthNumber(maximumLiters)
    }));
  });
}

if (periodForm && periodResult) {
  const periodLastDate = document.getElementById('periodLastDate');
  if (periodLastDate) {
    const today = new Date();
    const localToday = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    periodLastDate.max = localToday;
  }

  periodForm.addEventListener('input', () => showHealthMessage(periodResult, ''));

  periodForm.addEventListener('submit', event => {
    event.preventDefault();
    const lastPeriodValue = document.getElementById('periodLastDate').value;
    const cycleLength = Number(document.getElementById('periodCycleLength').value);
    if (!lastPeriodValue || !Number.isInteger(cycleLength) || cycleLength < 21 || cycleLength > 45) {
      showHealthMessage(periodResult, t('health.period.error'), true);
      return;
    }

    const [year, month, day] = lastPeriodValue.split('-').map(Number);
    const lastPeriod = new Date(year, month - 1, day);
    if (Number.isNaN(lastPeriod.getTime()) || lastPeriod > new Date()) {
      showHealthMessage(periodResult, t('health.period.error'), true);
      return;
    }

    const addDays = (date, days) => {
      const result = new Date(date);
      result.setDate(result.getDate() + days);
      return result;
    };
    const formatDate = date => new Intl.DateTimeFormat(resultLocale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }).format(date);

    const nextPeriod = addDays(lastPeriod, cycleLength);
    const ovulation = addDays(nextPeriod, -14);
    const fertileStart = addDays(ovulation, -5);
    const fertileEnd = addDays(ovulation, 1);

    showHealthMessage(periodResult, t('health.period.result', {
      next: formatDate(nextPeriod),
      ovulation: formatDate(ovulation),
      fertileStart: formatDate(fertileStart),
      fertileEnd: formatDate(fertileEnd)
    }));
  });
}
