import { milestones } from './milestones.js';
import { drawSurface, setupLab } from './plots.js';

const milestoneList = document.querySelector('#milestones');
const search = document.querySelector('#search');
const order = document.querySelector('#order');
const showMore = document.querySelector('#more');
const chips = [...document.querySelectorAll('[data-field]')];
const pageSize = 8;
let field = 'All';
let visible = pageSize;

function element(tag, content, className) {
  const node = document.createElement(tag);
  node.textContent = content;
  if (className) node.className = className;
  return node;
}

function createEntry([year, title, fields, summary, url]) {
  const article = element('article', '', 'entry');
  const date = element('time', year, 'year');
  date.dateTime = String(year);
  const body = element('div', '');
  body.append(element('h3', title), element('p', summary));
  const tools = element('div', '', 'entry-tools');
  const tags = element('div', '', 'tags');
  tags.append(...fields.map(value => element('span', value, 'tag ' + value.toLowerCase())));
  const link = element('a', 'Read source');
  link.href = url;
  link.setAttribute('aria-label', 'Read source for ' + title);
  tools.append(tags, link);
  article.append(date, body, tools);
  return article;
}

function render() {
  const words = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = milestones.filter(([year, title, fields, summary]) => {
    const text = [year, title, ...fields, summary].join(' ').toLowerCase();
    return (field === 'All' || fields.includes(field)) && words.every(word => text.includes(word));
  });
  if (order.value === 'desc') matches.reverse();
  const entries = matches.slice(0, visible).map(createEntry);
  milestoneList.replaceChildren(...entries);
  if (!entries.length) milestoneList.append(element('p', 'No milestones match this search. Try a different term or field.', 'muted'));
  document.querySelector('#result-count').textContent = 'Showing ' + entries.length + ' of ' + matches.length + ' milestones';
  showMore.hidden = matches.length <= visible;
}

function reset() {
  visible = pageSize;
  render();
}

function selectField(value) {
  field = value;
  chips.forEach(chip => chip.setAttribute('aria-pressed', String(chip.dataset.field === value)));
  reset();
}

chips.forEach(chip => chip.addEventListener('click', () => selectField(chip.dataset.field)));
document.querySelectorAll('[data-jump]').forEach(button => button.addEventListener('click', () => {
  search.value = '';
  selectField(button.dataset.jump);
  chips.find(chip => chip.dataset.field === field).focus({ preventScroll: true });
  location.hash = 'timeline';
}));
search.addEventListener('input', reset);
order.addEventListener('change', reset);
showMore.addEventListener('click', () => {
  const previous = visible;
  visible += pageSize;
  render();
  milestoneList.children[previous]?.querySelector('a')?.focus();
});

document.querySelector('#milestone-total').textContent = milestones.length;
render();
drawSurface(document.querySelector('#surface'));
setupLab();
