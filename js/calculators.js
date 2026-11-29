const basicForm = document.getElementById('basicCalculator');
const basicResult = document.getElementById('basicResult');
const basicError = document.getElementById('basicError');
const unitForm = document.getElementById('unitConverter');
const unitResult = document.getElementById('unitResult');
const unitError = document.getElementById('unitError');
const unitCategory = document.getElementById('unitCategory');
const unitAmount = document.getElementById('unitAmount');
const unitFrom = document.getElementById('unitFrom');
const unitTo = document.getElementById('unitTo');

function formatNumber(value) {
  const locale = document.documentElement.lang === 'th' ? 'th-TH' : 'en-US';
  return new Intl.NumberFormat(locale, { maximumSignificantDigits: 10 }).format(value);
}

if (basicForm && basicResult) {
  const clearBasicOutput = () => {
    basicResult.classList.add('hidden');
    basicError.classList.add('hidden');
  };
  basicForm.addEventListener('input', clearBasicOutput);
  basicForm.addEventListener('change', clearBasicOutput);

  basicForm.addEventListener('submit', event => {
    event.preventDefault();
    const firstText = document.getElementById('basicFirst').value;
    const secondText = document.getElementById('basicSecond').value;
    const first = Number(firstText);
    const second = Number(secondText);
    if (!firstText || !secondText || !Number.isFinite(first) || !Number.isFinite(second)) {
      basicError.textContent = t('calc.error.number');
      basicError.classList.remove('hidden');
      return;
    }

    const operator = document.getElementById('basicOperator').value;
    let result;
    if (operator === 'add') result = first + second;
    else if (operator === 'subtract') result = first - second;
    else if (operator === 'multiply') result = first * second;
    else if (operator === 'divide') {
      if (second === 0) {
        basicError.textContent = t('calc.error.divideZero');
        basicError.classList.remove('hidden');
        return;
      }
      result = first / second;
    }

    if (!Number.isFinite(result)) {
      basicError.textContent = t('calc.error.number');
      basicError.classList.remove('hidden');
      return;
    }
    const operatorSymbol = { add: '+', subtract: '−', multiply: '×', divide: '÷' }[operator];
    document.getElementById('basicFirstResult').textContent = formatNumber(first);
    document.getElementById('basicOperatorResult').textContent = operatorSymbol;
    document.getElementById('basicSecondResult').textContent = formatNumber(second);
    document.getElementById('basicValue').textContent = formatNumber(result);
    basicError.classList.add('hidden');
    basicResult.classList.remove('hidden');
  });
}

const unitDefinitions = {
  length: {
    from: 'm',
    to: 'km',
    units: [
      { value: 'm', key: 'unit.m', symbol: 'm', factor: 1 },
      { value: 'km', key: 'unit.km', symbol: 'km', factor: 1000 },
      { value: 'cm', key: 'unit.cm', symbol: 'cm', factor: 0.01 },
      { value: 'mm', key: 'unit.mm', symbol: 'mm', factor: 0.001 },
      { value: 'mi', key: 'unit.mi', symbol: 'mi', factor: 1609.344 },
      { value: 'ft', key: 'unit.ft', symbol: 'ft', factor: 0.3048 },
      { value: 'in', key: 'unit.in', symbol: 'in', factor: 0.0254 }
    ]
  },
  mass: {
    from: 'kg',
    to: 'g',
    units: [
      { value: 'kg', key: 'unit.kg', symbol: 'kg', factor: 1 },
      { value: 'g', key: 'unit.g', symbol: 'g', factor: 0.001 },
      { value: 'lb', key: 'unit.lb', symbol: 'lb', factor: 0.45359237 },
      { value: 'oz', key: 'unit.oz', symbol: 'oz', factor: 0.028349523125 }
    ]
  },
  temperature: {
    from: 'c',
    to: 'f',
    units: [
      { value: 'c', key: 'unit.c', symbol: '°C' },
      { value: 'f', key: 'unit.f', symbol: '°F' },
      { value: 'k', key: 'unit.k', symbol: 'K' }
    ]
  }
};

function populateUnits() {
  const definition = unitDefinitions[unitCategory.value];
  for (const select of [unitFrom, unitTo]) {
    select.textContent = '';
    definition.units.forEach(unit => {
      select.add(new Option(t(unit.key), unit.value));
    });
  }
  unitFrom.value = definition.from;
  unitTo.value = definition.to;
}

function toCelsius(value, unit) {
  if (unit === 'f') return (value - 32) * 5 / 9;
  if (unit === 'k') return value - 273.15;
  return value;
}

function fromCelsius(value, unit) {
  if (unit === 'f') return value * 9 / 5 + 32;
  if (unit === 'k') return value + 273.15;
  return value;
}

if (unitForm && unitResult && unitCategory && unitAmount && unitFrom && unitTo) {
  const clearUnitOutput = () => {
    unitResult.classList.add('hidden');
    unitError.classList.add('hidden');
  };
  unitForm.addEventListener('input', clearUnitOutput);
  unitForm.addEventListener('change', clearUnitOutput);
  unitCategory.addEventListener('change', populateUnits);
  populateUnits();

  unitForm.addEventListener('submit', event => {
    event.preventDefault();
    const amountText = unitAmount.value;
    const amount = Number(amountText);
    if (!amountText || !Number.isFinite(amount)) {
      unitError.textContent = t('unit.error.number');
      unitError.classList.remove('hidden');
      return;
    }

    const definition = unitDefinitions[unitCategory.value];
    const from = definition.units.find(unit => unit.value === unitFrom.value);
    const to = definition.units.find(unit => unit.value === unitTo.value);
    let result;
    if (unitCategory.value === 'temperature') {
      const celsius = toCelsius(amount, from.value);
      if (celsius < -273.15) {
        unitError.textContent = t('unit.error.absoluteZero');
        unitError.classList.remove('hidden');
        return;
      }
      result = fromCelsius(celsius, to.value);
    } else {
      result = amount * from.factor / to.factor;
    }

    if (!Number.isFinite(result)) {
      unitError.textContent = t('unit.error.number');
      unitError.classList.remove('hidden');
      return;
    }
    document.getElementById('unitConversion').textContent = `${t(from.key)} → ${t(to.key)}`;
    document.getElementById('unitInputValue').textContent = formatNumber(amount);
    document.getElementById('unitInputSymbol').textContent = from.symbol;
    document.getElementById('unitOutputValue').textContent = formatNumber(result);
    document.getElementById('unitOutputSymbol').textContent = to.symbol;
    unitError.classList.add('hidden');
    unitResult.classList.remove('hidden');
  });
}
