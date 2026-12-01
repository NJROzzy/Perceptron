const deck = document.querySelector('#paper-deck');
const papers = [...deck.querySelectorAll('.paper')];
const slides = papers.map(paper => [...paper.querySelectorAll('.paper-slide')]);
const stages = [...deck.querySelectorAll('[data-slide]')];
const picker = deck.querySelector('#paper-picker');
const previous = deck.querySelector('#previous-slide');
const next = deck.querySelector('#next-slide');
const status = deck.querySelector('#slide-status');
let paperIndex = 0;
let slideIndex = 0;

function render() {
  papers.forEach((paper, index) => {
    paper.hidden = index !== paperIndex;
  });
  slides[paperIndex].forEach((slide, index) => {
    slide.hidden = index !== slideIndex;
  });
  stages.forEach((button, index) => {
    button.setAttribute('aria-pressed', String(index === slideIndex));
  });
  picker.value = papers[paperIndex].id;
  previous.disabled = paperIndex === 0 && slideIndex === 0;
  next.disabled = paperIndex === papers.length - 1 && slideIndex === stages.length - 1;
  next.textContent = slideIndex === stages.length - 1 && !next.disabled ? 'Next paper' : 'Next';
  previous.textContent = slideIndex === 0 && !previous.disabled ? 'Previous paper' : 'Previous';
  status.textContent = 'Paper ' + (paperIndex + 1) + ' of ' + papers.length
    + ' · Slide ' + (slideIndex + 1) + ' of ' + stages.length
    + ' · ' + stages[slideIndex].textContent;
}

function select(paper, slide) {
  const changedPaper = paper !== paperIndex;
  paperIndex = paper;
  slideIndex = slide;
  const anchor = '#' + papers[paper].id + '/' + slides[paper][slide].dataset.label.toLowerCase();
  if (changedPaper) {
    history.pushState(null, '', anchor);
  } else {
    history.replaceState(null, '', anchor);
  }
  render();
}

function restore() {
  const [id, label] = location.hash.slice(1).split('/');
  paperIndex = Math.max(0, papers.findIndex(paper => paper.id === id));
  slideIndex = Math.max(0, slides[paperIndex].findIndex(slide => slide.dataset.label.toLowerCase() === label));
  render();
}

function step(direction) {
  const position = paperIndex * stages.length + slideIndex + direction;
  if (position < 0 || position >= papers.length * stages.length) return;
  select(Math.floor(position / stages.length), position % stages.length);
}

picker.addEventListener('change', () => select(picker.selectedIndex, 0));
stages.forEach((button, index) => button.addEventListener('click', () => select(paperIndex, index)));
previous.addEventListener('click', () => step(-1));
next.addEventListener('click', () => step(1));
deck.addEventListener('keydown', event => {
  if (event.target.closest('select') || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  step(event.key === 'ArrowRight' ? 1 : -1);
});
window.addEventListener('hashchange', restore);

restore();
for (const controls of deck.querySelectorAll('.deck-controls, .deck-stages, .deck-footer')) {
  controls.hidden = false;
}
