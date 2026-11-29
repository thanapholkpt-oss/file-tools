const passwordForm = document.getElementById('passwordForm');
const passwordOutput = document.getElementById('passwordOutput');
const passwordError = document.getElementById('passwordError');
const passwordStatus = document.getElementById('passwordStatus');
const passwordGroups = {
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.?'
};

function secureRandomIndex(max) {
  const range = 0x100000000;
  const limit = Math.floor(range / max) * max;
  const random = new Uint32Array(1);
  do {
    crypto.getRandomValues(random);
  } while (random[0] >= limit);
  return random[0] % max;
}

function createPassword(length, selectedGroups) {
  if (!selectedGroups.length) throw new Error('NO_CHARACTER_GROUP');
  const characters = selectedGroups.join('');
  const result = selectedGroups.map(group => group[secureRandomIndex(group.length)]);
  while (result.length < length) result.push(characters[secureRandomIndex(characters.length)]);
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = secureRandomIndex(index + 1);
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result.join('');
}

function setPasswordError(key) {
  passwordError.textContent = t(key);
  passwordError.classList.remove('hidden');
  passwordStatus.classList.add('hidden');
}

passwordForm.addEventListener('submit', event => {
  event.preventDefault();
  passwordError.classList.add('hidden');
  passwordStatus.classList.add('hidden');
  passwordOutput.value = '';

  const length = Number(document.getElementById('passwordLength').value);
  if (!Number.isInteger(length) || length < 8 || length > 64) {
    setPasswordError('password.error.length');
    return;
  }
  const selectedGroups = Array.from(document.querySelectorAll('[data-password-group]:checked'))
    .map(input => passwordGroups[input.dataset.passwordGroup]);
  if (!selectedGroups.length) {
    setPasswordError('password.error.characters');
    return;
  }
  if (!globalThis.crypto || typeof crypto.getRandomValues !== 'function') {
    setPasswordError('password.error.secure');
    return;
  }

  try {
    passwordOutput.value = createPassword(length, selectedGroups);
  } catch (error) {
    console.error('Password generation failed:', error);
    setPasswordError('password.error.secure');
  }
});

document.getElementById('passwordCopy').addEventListener('click', async () => {
  passwordError.classList.add('hidden');
  passwordStatus.classList.add('hidden');
  if (!passwordOutput.value) {
    setPasswordError('password.error.generateFirst');
    return;
  }
  if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
    setPasswordError('password.error.copy');
    return;
  }
  try {
    await navigator.clipboard.writeText(passwordOutput.value);
    passwordStatus.textContent = t('password.status.copied');
    passwordStatus.classList.remove('hidden');
  } catch (error) {
    console.error('Password copy failed:', error);
    setPasswordError('password.error.copy');
  }
});

document.getElementById('passwordLength').addEventListener('input', () => {
  passwordOutput.value = '';
  passwordError.classList.add('hidden');
  passwordStatus.classList.add('hidden');
});
document.querySelectorAll('[data-password-group]').forEach(input => {
  input.addEventListener('change', () => {
    passwordOutput.value = '';
    passwordError.classList.add('hidden');
    passwordStatus.classList.add('hidden');
  });
});
