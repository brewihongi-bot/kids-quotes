const STORAGE_KEY = 'kidsQuotesJournal';

const feed = document.getElementById('feed');
const emptyState = document.getElementById('empty-state');
const quoteInput = document.getElementById('quote-input');
const saveBtn = document.getElementById('save-btn');
const kidButtons = document.querySelectorAll('.segmented-control__option');

let selectedKid = 'Rowan';

function loadEntries() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveEntries(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function formatTimestamp(isoString) {
  const date = new Date(isoString);
  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const time = date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });

  if (isToday) {
    return `Today, ${time}`;
  }

  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  }) + ` · ${time}`;
}

function getKidLabel(kid) {
  if (kid === 'Kid 1') return 'Rowan';
  if (kid === 'Kid 2') return 'Kash';
  return kid;
}

function getKidBadgeClass(kid) {
  return kid === 'Rowan' || kid === 'Kid 1' ? 'entry__badge--kid1' : 'entry__badge--kid2';
}

function createEntryElement(entry) {
  const card = document.createElement('article');
  card.className = 'entry';
  card.dataset.id = entry.id;

  const quote = document.createElement('p');
  quote.className = 'entry__quote';
  quote.textContent = entry.text;

  const meta = document.createElement('div');
  meta.className = 'entry__meta';

  const badge = document.createElement('span');
  badge.className = `entry__badge ${getKidBadgeClass(entry.kid)}`;
  badge.textContent = getKidLabel(entry.kid);

  const timestamp = document.createElement('time');
  timestamp.className = 'entry__timestamp';
  timestamp.dateTime = entry.timestamp;
  timestamp.textContent = formatTimestamp(entry.timestamp);

  meta.appendChild(badge);
  meta.appendChild(timestamp);
  card.appendChild(quote);
  card.appendChild(meta);

  return card;
}

function renderEntries() {
  const entries = loadEntries();
  const existingCards = feed.querySelectorAll('.entry');
  existingCards.forEach((card) => card.remove());

  if (entries.length === 0) {
    emptyState.classList.remove('feed__empty--hidden');
    return;
  }

  emptyState.classList.add('feed__empty--hidden');

  const sorted = [...entries].sort(
    (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
  );

  sorted.forEach((entry) => {
    feed.appendChild(createEntryElement(entry));
  });
}

function addEntry() {
  const text = quoteInput.value.trim();
  if (!text) return;

  const entries = loadEntries();
  const entry = {
    id: crypto.randomUUID(),
    kid: selectedKid,
    text,
    timestamp: new Date().toISOString(),
  };

  entries.push(entry);
  saveEntries(entries);

  quoteInput.value = '';
  quoteInput.style.height = 'auto';
  updateSaveButton();

  if (!emptyState.classList.contains('feed__empty--hidden')) {
    emptyState.classList.add('feed__empty--hidden');
  }

  const card = createEntryElement(entry);
  const firstEntry = feed.querySelector('.entry');
  if (firstEntry) {
    feed.insertBefore(card, firstEntry);
  } else {
    feed.appendChild(card);
  }

  feed.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateSaveButton() {
  saveBtn.disabled = !quoteInput.value.trim();
}

function selectKid(kid) {
  selectedKid = kid;
  kidButtons.forEach((btn) => {
    const isActive = btn.dataset.kid === kid;
    btn.classList.toggle('segmented-control__option--active', isActive);
    btn.setAttribute('aria-selected', isActive);
  });
}

function autoResizeTextarea() {
  quoteInput.style.height = 'auto';
  quoteInput.style.height = `${Math.min(quoteInput.scrollHeight, 120)}px`;
}

kidButtons.forEach((btn) => {
  btn.addEventListener('click', () => selectKid(btn.dataset.kid));
});

saveBtn.addEventListener('click', addEntry);

quoteInput.addEventListener('input', () => {
  autoResizeTextarea();
  updateSaveButton();
});

quoteInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    if (!saveBtn.disabled) addEntry();
  }
});

updateSaveButton();
renderEntries();
