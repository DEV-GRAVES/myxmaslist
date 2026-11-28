import { STORAGE_KEY, validUrl, suggestions, normalizeItems, encodeList, decodeList } from './list.js';

const $ = id => document.getElementById(id);
const fields = ['url', 'name', 'store', 'cost', 'description', 'notes'];
let items = [];
let shared = false;
let invalidShared = false;
let editing = null;

function message(text) {
  $('status').textContent = text;
}

function load() {
  invalidShared = false;
  $('share-panel').hidden = true;
  resetForm();
  try {
    if (location.hash.startsWith('#list=')) {
      items = decodeList(location.hash.slice(6));
      shared = true;
    } else {
      items = normalizeItems(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'));
    }
  } catch (error) {
    items = [];
    shared = location.hash.startsWith('#list=');
    invalidShared = shared;
    message(shared ? error.message : 'Could not load the saved list in this browser.');
  }
  render();
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    return true;
  } catch {
    message('Could not save to this browser. Check your browser storage settings.');
    return false;
  }
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function render() {
  $('shared-banner').hidden = !shared;
  $('save-copy').hidden = invalidShared;
  $('share').disabled = invalidShared;
  $('editor').hidden = shared;
  $('empty').hidden = items.length > 0;
  $('item-count').textContent = items.length;
  $('items').replaceChildren();
  items.forEach((item, index) => {
    const card = element('article', 'card');
    const top = element('div', 'card-top');
    top.append(element('span', 'card-number', String(index + 1).padStart(2, '0')));
    if (item.store) top.append(element('span', 'store-tag', item.store));
    card.append(top, element('h3', '', item.name));
    if (item.description) card.append(element('p', 'description', item.description));
    const details = element('div', 'details');
    details.append(element('span', 'detail-label', 'ASSUMED COST'), element('strong', '', item.cost || 'Not added yet'));
    card.append(details);
    if (item.notes) {
      const notes = element('div', 'notes');
      notes.append(element('span', 'detail-label', 'SHOPPING NOTES'), element('p', '', item.notes));
      card.append(notes);
    }
    const actions = element('div', 'card-actions');
    const link = element('a', 'product-link', 'View original item ↗');
    const target = new URL(item.url);
    if (target.protocol === 'https:' || target.protocol === 'http:') link.href = target.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    actions.append(link);
    if (!shared) {
      const edit = element('button', 'small-button', 'Edit');
      edit.type = 'button';
      edit.addEventListener('click', () => editItem(index));
      const remove = element('button', 'small-button', 'Remove');
      remove.type = 'button';
      remove.addEventListener('click', () => {
        if (!confirm(`Remove ${item.name} from the list?`)) return;
        items.splice(index, 1);
        resetForm();
        if (save()) message('Item removed.');
        $('share-panel').hidden = true;
        render();
      });
      actions.append(edit, remove);
    }
    card.append(actions);
    $('items').append(card);
  });
}

function resetForm() {
  editing = null;
  $('item-form').reset();
  $('form-title').textContent = 'Add an item';
  $('submit-item').textContent = '+  Add to the list';
  $('cancel-edit').hidden = true;
}

function editItem(index) {
  editing = index;
  for (const field of fields) $(field).value = items[index][field];
  $('form-title').textContent = 'Edit item';
  $('submit-item').textContent = 'Save changes';
  $('cancel-edit').hidden = false;
  $('editor').scrollIntoView({ behavior: 'smooth' });
  $('name').focus();
}

$('fill-link').addEventListener('click', () => {
  try {
    const suggested = suggestions($('url').value.trim());
    for (const field of ['name', 'store', 'notes']) {
      if (!$(field).value.trim()) $(field).value = suggested[field];
    }
    message('Link details suggested. Please review and add the price and description.');
  } catch (error) {
    message(error.message);
    $('url').focus();
  }
});

$('item-form').addEventListener('submit', event => {
  event.preventDefault();
  const item = Object.fromEntries(fields.map(field => [field, $(field).value.trim()]));
  if (!validUrl(item.url)) {
    message('Please enter a valid http or https product link.');
    $('url').focus();
    return;
  }
  try {
    const [validated] = normalizeItems([item]);
    const updated = [...items];
    if (editing === null) updated.push(validated);
    else updated[editing] = validated;
    items = normalizeItems(updated);
    if (save()) message('Your list is saved in this browser.');
    resetForm();
    $('share-panel').hidden = true;
    render();
  } catch (error) {
    message(error.message);
  }
});

$('cancel-edit').addEventListener('click', resetForm);
$('save-copy').addEventListener('click', () => {
  if (!confirm('Replace the list saved in this browser with this shared list?')) return;
  if (!save()) return;
  shared = false;
  history.replaceState(null, '', location.pathname + location.search);
  message('A copy is saved in this browser.');
  render();
});

$('share').addEventListener('click', () => {
  const url = new URL(location.href);
  url.hash = `list=${encodeList(items)}`;
  if (url.href.length > 24000) {
    message('This list is too large for a reliable share link. Shorten the details or remove items.');
    return;
  }
  $('share-url').value = url.href;
  $('share-panel').hidden = false;
  $('share-url').select();
  if (url.protocol === 'file:') message('Publish this site online before sharing the link with someone else.');
});

$('copy-share').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('share-url').value);
    message('Share link copied.');
  } catch {
    $('share-url').select();
    message('Select and copy the share link above.');
  }
});

window.addEventListener('hashchange', load);
load();
