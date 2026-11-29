const bmiForm = document.getElementById('bmiCalculator');
const bmiResult = document.getElementById('bmiResult');
const bmiError = document.getElementById('bmiError');
const waterForm = document.getElementById('waterCalculator');
const waterResult = document.getElementById('waterResult');
const waterError = document.getElementById('waterError');
const periodForm = document.getElementById('periodCalculator');
const periodResult = document.getElementById('periodResult');
const periodError = document.getElementById('periodError');
const resultLocale = document.documentElement.lang === 'th' ? 'th-TH' : 'en-US';

function readPositiveNumber(id) {
  const field = document.getElementById(id);
  const value = Number(field.value);
  return field.value.trim() && Number.isFinite(value) && value > 0 ? value : null;
}

function formatHealthNumber(value, maximumFractionDigits = 2) {
  return new Intl.NumberFormat(resultLocale, { maximumFractionDigits }).format(value);
}

if (bmiForm && bmiResult) {
  bmiForm.addEventListener('input', () => {
    bmiResult.classList.add('hidden');
    bmiError.classList.add('hidden');
  });

  bmiForm.addEventListener('submit', event => {
    event.preventDefault();
    const heightCm = readPositiveNumber('heightCm');
    const weightKg = readPositiveNumber('bmiWeight');
    if (!heightCm || !weightKg) {
      bmiError.textContent = t('health.bmi.error');
      bmiError.classList.remove('hidden');
      return;
    }

    const heightMeters = heightCm / 100;
    const bmi = weightKg / (heightMeters * heightMeters);
    const categoryKey = bmi < 18.5
      ? 'health.bmi.underweight'
      : bmi < 25
        ? 'health.bmi.normal'
        : bmi < 30
          ? 'health.bmi.overweight'
          : 'health.bmi.obesity';
    document.getElementById('bmiValue').textContent = formatHealthNumber(bmi);
    document.getElementById('bmiCategory').textContent = t(categoryKey);
    bmiError.classList.add('hidden');
    bmiResult.classList.remove('hidden');
  });
}

if (waterForm && waterResult) {
  waterForm.addEventListener('input', () => {
    waterResult.classList.add('hidden');
    waterError.classList.add('hidden');
  });

  waterForm.addEventListener('submit', event => {
    event.preventDefault();
    const weightKg = readPositiveNumber('waterWeight');
    if (!weightKg) {
      waterError.textContent = t('health.water.error');
      waterError.classList.remove('hidden');
      return;
    }

    const minimumLiters = weightKg * 0.03;
    const maximumLiters = weightKg * 0.035;
    document.getElementById('waterMinimum').textContent = formatHealthNumber(minimumLiters);
    document.getElementById('waterMaximum').textContent = formatHealthNumber(maximumLiters);
    waterError.classList.add('hidden');
    waterResult.classList.remove('hidden');
  });
}

if (periodForm && periodResult) {
  const periodLastDate = document.getElementById('periodLastDate');
  if (periodLastDate) {
    const today = new Date();
    const localToday = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    periodLastDate.max = localToday;
  }

  periodForm.addEventListener('input', () => {
    periodResult.classList.add('hidden');
    periodError.classList.add('hidden');
  });

  periodForm.addEventListener('submit', event => {
    event.preventDefault();
    const lastPeriodValue = document.getElementById('periodLastDate').value;
    const cycleLength = Number(document.getElementById('periodCycleLength').value);
    if (!lastPeriodValue || !Number.isInteger(cycleLength) || cycleLength < 21 || cycleLength > 45) {
      periodError.textContent = t('health.period.error');
      periodError.classList.remove('hidden');
      return;
    }

    const [year, month, day] = lastPeriodValue.split('-').map(Number);
    const lastPeriod = new Date(year, month - 1, day);
    if (Number.isNaN(lastPeriod.getTime()) || lastPeriod > new Date()) {
      periodError.textContent = t('health.period.error');
      periodError.classList.remove('hidden');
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

    document.getElementById('periodNext').textContent = formatDate(nextPeriod);
    document.getElementById('periodOvulation').textContent = formatDate(ovulation);
    document.getElementById('periodFertile').textContent = `${formatDate(fertileStart)} – ${formatDate(fertileEnd)}`;
    periodError.classList.add('hidden');
    periodResult.classList.remove('hidden');
  });
}
