const STORE_KEY = 'kvizlit-cards-v1';
const languageConfig = {
  en: { title: 'Английский', label: 'ENGLISH', code: 'EN', hint: 'на английском', subtitle: 'Самые нужные слова на каждый день.', seed: [
    ['время','time'],['человек','person'],['год','year'],['день','day'],['вещь','thing'],['мир','world'],['жизнь','life'],['рука','hand'],['работа','work'],['место','place'],['дом','home'],['слово','word'],['вопрос','question'],['друг','friend'],['семья','family'],['вода','water'],['еда','food'],['город','city'],['страна','country'],['дорога','road'],['деньги','money'],['книга','book'],['утро','morning'],['вечер','evening'],['сегодня','today'],['завтра','tomorrow'],['говорить','speak'],['понимать','understand'],['думать','think'],['хотеть','want'],['нуждаться','need'],['любить','love'],['помогать','help'],['находить','find'],['приходить','come'],['уходить','leave'],['покупать','buy'],['платить','pay'],['начинать','begin'],['заканчивать','finish'],['важный','important'],['хороший','good'],['большой','large'],['маленький','small'],['новый','new'],['старый','old'],['счастливый','happy'],['быстрый','fast'],['медленный','slow'],['красивый','beautiful']
  ]},
  fr: { title: 'Французский', label: 'FRANÇAIS', code: 'FR', hint: 'на французском', subtitle: 'Les mots essentiels pour chaque jour.', seed: [
    ['время','temps'],['человек','personne'],['год','année'],['день','jour'],['вещь','chose'],['мир','monde'],['жизнь','vie'],['рука','main'],['работа','travail'],['место','endroit'],['дом','maison'],['слово','mot'],['вопрос','question'],['друг','ami'],['семья','famille'],['вода','eau'],['еда','nourriture'],['город','ville'],['страна','pays'],['дорога','route'],['деньги','argent'],['книга','livre'],['утро','matin'],['вечер','soir'],['сегодня','aujourd’hui'],['завтра','demain'],['говорить','parler'],['понимать','comprendre'],['думать','penser'],['хотеть','vouloir'],['нуждаться','avoir besoin'],['любить','aimer'],['помогать','aider'],['находить','trouver'],['приходить','venir'],['уходить','partir'],['покупать','acheter'],['платить','payer'],['начинать','commencer'],['заканчивать','finir'],['важный','important'],['хороший','bon'],['большой','grand'],['маленький','petit'],['новый','nouveau'],['старый','vieux'],['счастливый','heureux'],['быстрый','rapide'],['медленный','lent'],['красивый','beau']
  ]},
  any: { title: 'Любые', label: 'МОИ КАРТОЧКИ', code: '✳', hint: 'на другом языке', subtitle: 'Твои слова и переводы — в одном месте.', seed: [] }
};

const $ = (selector) => document.querySelector(selector);
const state = { language: 'en', cards: loadCards(), cursor: {}, toastTimer: null };

function loadCards() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    if (saved && typeof saved === 'object') return saved;
  } catch (error) { console.warn('Не удалось прочитать сохранённые карточки', error); }
  return {};
}
function persist() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state.cards)); } catch (error) { toast('Не удалось сохранить карточки'); } }
function cardsFor(language) {
  if (!state.cards[language]) state.cards[language] = languageConfig[language].seed.map(([front, back], index) => ({ id: `${language}-base-${index}`, front, back, status: 'new', custom: false }));
  return state.cards[language];
}
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, (ch) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function statusName(status) { return status === 'known' ? 'Выучено' : status === 'review' ? 'Повторить' : 'Новое'; }
function setView(name) {
  document.querySelectorAll('.view').forEach((view) => view.classList.toggle('active', view.id === `${name}-view`));
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (name === 'home') renderHome();
}
function renderHome() {
  const all = Object.keys(state.cards).flatMap((key) => state.cards[key] || []);
  const known = all.filter((card) => card.status === 'known').length;
  const total = all.length;
  $('#home-known').textContent = String(known);
  $('#home-total').textContent = `${total} ${plural(total, 'карточка', 'карточки', 'карточек')}`;
  $('#home-progress-label').textContent = total ? `${Math.round(known / total * 100)}% уже выучено` : 'Добавь первую карточку';
  $('#home-progress-bar').style.width = `${total ? known / total * 100 : 0}%`;
  $('#home-ring').style.background = `conic-gradient(var(--lime) ${total ? known / total * 360 : 0}deg,#33343a 0deg 360deg)`;
}
function plural(number, one, few, many) { const n = Math.abs(number) % 100; const last = n % 10; return n > 10 && n < 20 ? many : last > 1 && last < 5 ? few : last === 1 ? one : many; }
function renderDeck() {
  const config = languageConfig[state.language];
  const cards = cardsFor(state.language);
  const queue = cards.filter((card) => card.status !== 'known');
  if (state.cursor[state.language] == null) state.cursor[state.language] = 0;
  if (state.cursor[state.language] >= queue.length) state.cursor[state.language] = 0;
  const cursor = state.cursor[state.language];
  const current = queue[cursor];
  $('#deck-language-label').textContent = config.label;
  $('#deck-title').textContent = config.title;
  $('#deck-subtitle').textContent = config.subtitle;
  $('#deck-sticker').innerHTML = `${config.code}<span>✳</span>`;
  $('#translation-hint').textContent = config.hint;
  $('#deck-total').textContent = String(cards.length);
  $('#deck-review').textContent = String(cards.filter((card) => card.status === 'review').length);
  $('#deck-known').textContent = String(cards.filter((card) => card.status === 'known').length);
  $('#study-count').textContent = `ИЗ ${queue.length}`;
  $('#study-position').textContent = queue.length ? `КАРТОЧКА ${String(cursor + 1).padStart(2, '0')}` : 'КОЛОДА ПРОЙДЕНА';
  $('#study-card-number').textContent = queue.length ? `${String(cursor + 1).padStart(2, '0')} / ${queue.length}` : '✓ ГОТОВО';
  $('#study-track-fill').style.width = `${queue.length ? (cursor / queue.length) * 100 : 100}%`;
  const studyCard = $('#study-card');
  studyCard.classList.remove('is-flipped');
  $('#empty-state').classList.toggle('hidden', queue.length > 0);
  studyCard.classList.toggle('hidden', queue.length === 0);
  $('#study-face-toggle').classList.toggle('hidden', queue.length === 0);
  $('.study-actions').classList.toggle('hidden', queue.length === 0);
  if (current) {
    const frontWord = current.face === 'back' ? current.back : current.front;
    const backWord = current.face === 'back' ? current.front : current.back;
    $('#study-word').textContent = frontWord;
    $('#study-language').textContent = `${config.code} · ${current.face === 'back' ? 'ПЕРЕВОД' : 'СЛОВО'}`;
    $('#study-card-hint').textContent = 'Нажми, чтобы перевернуть';
    $('#study-face-toggle').innerHTML = `Лицевая сторона: <strong>${current.face === 'back' ? 'перевод' : 'русский'}</strong><span>↔</span>`;
    studyCard.dataset.back = backWord;
  }
  renderHome();
}
function toast(message) {
  const element = $('#toast');
  element.textContent = message;
  element.classList.add('show');
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => element.classList.remove('show'), 2200);
}
function openModal() {
  $('#add-modal').classList.remove('hidden');
  $('#front-input').focus();
}
function closeModal() { $('#add-modal').classList.add('hidden'); $('#card-form').reset(); }

document.querySelectorAll('.language-card').forEach((button) => button.addEventListener('click', () => {
  state.language = button.dataset.language;
  cardsFor(state.language);
  renderDeck();
  setView('deck');
}));
$('#theory-open').addEventListener('click', () => setView('theory'));
document.querySelectorAll('[data-back]').forEach((button) => button.addEventListener('click', () => setView('home')));
$('#add-card-open').addEventListener('click', openModal);
$('#empty-add').addEventListener('click', openModal);
$('#modal-close').addEventListener('click', closeModal);
$('#add-modal').addEventListener('click', (event) => { if (event.target === $('#add-modal')) closeModal(); });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeModal(); });
function currentQueue() { return cardsFor(state.language).filter((card) => card.status !== 'known'); }
function goNext() {
  const queue = currentQueue();
  if (queue.length) state.cursor[state.language] = (state.cursor[state.language] + 1) % queue.length;
  renderDeck();
}
$('#study-card').addEventListener('click', () => {
  const card = $('#study-card');
  const flipped = card.classList.toggle('is-flipped');
  $('#study-word').textContent = flipped ? card.dataset.back : (() => { const current = currentQueue()[state.cursor[state.language]]; return current?.face === 'back' ? current.back : current?.front || ''; })();
  $('#study-language').textContent = `${languageConfig[state.language].code} · ${flipped ? 'ПЕРЕВОД' : 'СЛОВО'}`;
  $('#study-card-hint').textContent = flipped ? 'Вот и перевод' : 'Нажми, чтобы перевернуть';
});
$('#study-face-toggle').addEventListener('click', () => {
  const current = currentQueue()[state.cursor[state.language]];
  if (!current) return;
  current.face = current.face === 'back' ? 'front' : 'back';
  persist(); renderDeck();
});
$('#study-skip').addEventListener('click', () => { goNext(); });
$('#study-again').addEventListener('click', () => {
  const current = currentQueue()[state.cursor[state.language]];
  if (!current) return;
  current.status = 'review'; persist(); goNext(); toast('Карточка вернётся на повторение');
});
$('#study-learned').addEventListener('click', () => {
  const current = currentQueue()[state.cursor[state.language]];
  if (!current) return;
  current.status = 'known'; persist(); renderDeck(); toast('Отлично, слово выучено ✳');
});
$('#card-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const front = String(form.get('front') || '').trim();
  const back = String(form.get('back') || '').trim();
  if (!front || !back) return;
  const cards = cardsFor(state.language);
  cards.unshift({ id: `custom-${Date.now()}-${Math.random().toString(36).slice(2,7)}`, front, back, status: 'new', custom: true });
  state.cursor[state.language] = 0;
  persist(); closeModal(); renderDeck(); toast('Карточка добавлена в коллекцию');
});

// Telegram Mini App API is optional so the same build also works in a browser preview.
if (window.Telegram?.WebApp) {
  const tg = window.Telegram.WebApp;
  tg.ready();
  tg.expand();
  document.documentElement.style.setProperty('--tg-safe-top', `${tg.safeAreaInset?.top || 0}px`);
  document.documentElement.style.setProperty('--tg-safe-bottom', `${tg.safeAreaInset?.bottom || 0}px`);
}
renderHome();
