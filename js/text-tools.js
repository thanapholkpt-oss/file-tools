const textInput = document.getElementById('textInput');
const textWordCount = document.getElementById('textWordCount');
const textCharacterCount = document.getElementById('textCharacterCount');
const textNoSpaceCount = document.getElementById('textNoSpaceCount');
const textLineCount = document.getElementById('textLineCount');
const wordSegmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter(document.documentElement.lang, { granularity: 'word' })
  : null;
const characterSegmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  : null;

function countCharacters(value) {
  return characterSegmenter ? Array.from(characterSegmenter.segment(value)).length : Array.from(value).length;
}

function updateTextCounts() {
  const value = textInput.value;
  const words = wordSegmenter
    ? Array.from(wordSegmenter.segment(value)).filter(segment => segment.isWordLike).length
    : (value.trim() ? value.trim().split(/\s+/u).length : 0);
  textWordCount.textContent = String(words);
  textCharacterCount.textContent = String(countCharacters(value));
  textNoSpaceCount.textContent = String(countCharacters(value.replace(/\s/gu, '')));
  textLineCount.textContent = value ? String(value.split(/\r\n|\r|\n/).length) : '0';
}

textInput.addEventListener('input', updateTextCounts);
document.getElementById('textUppercase').addEventListener('click', () => {
  textInput.value = textInput.value.toLocaleUpperCase(document.documentElement.lang === 'th' ? 'th-TH' : 'en-US');
  updateTextCounts();
});
document.getElementById('textLowercase').addEventListener('click', () => {
  textInput.value = textInput.value.toLocaleLowerCase(document.documentElement.lang === 'th' ? 'th-TH' : 'en-US');
  updateTextCounts();
});
document.getElementById('textClear').addEventListener('click', () => {
  textInput.value = '';
  updateTextCounts();
  textInput.focus();
});
updateTextCounts();
