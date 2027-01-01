'use strict';

const root = document.documentElement;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const isCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── Jour et nuit ─────────────────────────────────────────────────────── */

const themeToggle = document.getElementById('themeToggle');

function showTheme() {
  const isNight = root.dataset.theme === 'nuit';
  themeToggle.setAttribute('aria-pressed', String(isNight));
  document.querySelector('meta[name="theme-color"]').content = isNight ? '#0a1330' : '#d9e8ff';
}

themeToggle.addEventListener('click', () => {
  if (root.dataset.theme === 'nuit') {
    delete root.dataset.theme;
  } else {
    root.dataset.theme = 'nuit';
  }
  try {
    localStorage.setItem('cer-theme', root.dataset.theme || 'jour');
  } catch { /* Navigation privée : le choix n'est pas retenu. */ }
  showTheme();
});
showTheme();

/* ── Nuage ────────────────────────────────────────────────────────────── */

function react(mascot, mood) {
  mascot.classList.remove('happy', 'sorry');
  void mascot.getBoundingClientRect(); // Relance l'animation si l'humeur est la même.
  mascot.classList.add(mood);
}

// Le visage se tourne vers la souris.
if (!isCalm && window.matchMedia('(hover: hover)').matches) {
  const mascots = [...document.querySelectorAll('.mascot')];
  let isPlanned = false;

  window.addEventListener('pointermove', ({ clientX, clientY }) => {
    if (isPlanned) {
      return;
    }
    isPlanned = true;
    requestAnimationFrame(() => {
      isPlanned = false;
      mascots.filter((mascot) => !mascot.classList.contains('sorry')).forEach((mascot) => {
        const box = mascot.getBoundingClientRect();
        const x = clientX - box.left - box.width / 2;
        const y = clientY - box.top - box.height / 2;
        const distance = Math.hypot(x, y) || 1;
        const reach = Math.min(1, distance / 260);
        mascot.querySelector('.cloud-face').style.transform = `translate(${(x / distance) * reach * 30}px, ${(y / distance) * reach * 20}px)`;
      });
    });
  }, { passive: true });
}

/* ── Essai du métier ──────────────────────────────────────────────────── */

const REPLIES = [
  { answer: 'Une chèvre ?! Il me faut absolument son prénom.', isGood: true },
  { answer: 'Haha ! Ils ont un bon avocat, au moins ?', isGood: true },
  { answer: 'Ah. D’accord…', isGood: false }
];

const tryBox = document.getElementById('try');
const chatLog = tryBox.querySelector('.chat-log');
const choices = tryBox.querySelector('.chat-choices');
const firstChoices = [...choices.children];

function addBubble(side, text) {
  const bubble = document.createElement('p');
  bubble.className = `bubble ${side}`;
  bubble.textContent = text;
  chatLog.append(bubble);
  return bubble;
}

function resetChat() {
  [...chatLog.children].slice(1).forEach((bubble) => bubble.remove());
  choices.replaceChildren(...firstChoices);
  choices.querySelector('button').focus({ preventScroll: true });
}

async function reply(button) {
  const { answer, isGood } = REPLIES[button.dataset.reply];
  const mascot = tryBox.querySelector('.mascot');

  choices.replaceChildren();
  addBubble('me', button.textContent);
  await wait(450);
  const typing = addBubble('them typing', '');
  typing.setAttribute('aria-hidden', 'true');
  typing.append(...[0, 1, 2].map(() => document.createElement('i')));
  await wait(1100);
  typing.remove();
  addBubble('them', answer);
  mascot.querySelector('.cloud-face').style.transform = '';
  react(mascot, isGood ? 'happy' : 'sorry');

  const result = document.createElement('p');
  result.textContent = isGood
    ? 'Bien joué : la conversation est relancée. C’est exactement ça, le travail.'
    : 'Trop court : la conversation va s’arrêter là. Une autre idée ?';
  const again = document.createElement('button');
  again.type = 'button';
  again.className = 'link';
  again.textContent = 'Essayer une autre réponse';
  again.addEventListener('click', () => {
    mascot.classList.remove('happy', 'sorry');
    resetChat();
  });
  choices.append(result, again);
  again.focus({ preventScroll: true });
}

choices.addEventListener('click', ({ target }) => {
  const button = target.closest('[data-reply]');
  if (button) {
    reply(button);
  }
});

/* ── Formulaires ──────────────────────────────────────────────────────── */

function getMessage(field) {
  const { validity } = field;
  if (validity.customError) {
    return field.validationMessage;
  }
  if (validity.typeMismatch) {
    return 'Vérifiez cette adresse : elle semble incomplète.';
  }
  if (field.type === 'checkbox') {
    return 'Cochez cette case pour envoyer votre candidature.';
  }
  return field.type === 'radio' || field.tagName === 'SELECT' ? 'Choisissez une réponse.' : 'Ce champ est à remplir.';
}

/** Un seul message par groupe (date, oui ou non). */
function clearErrors(field) {
  const holder = field.closest('.group') || field.closest('label');
  holder.querySelectorAll('.error').forEach((error) => error.remove());
  holder.querySelectorAll('[aria-invalid]').forEach((item) => {
    item.removeAttribute('aria-invalid');
    item.removeAttribute('aria-describedby');
  });
  return holder;
}

/** Affiche les erreurs et place le curseur sur la première. */
function check(container) {
  const fields = [...container.querySelectorAll('input, select, textarea')].filter((field) => field.name !== 'website');
  fields.forEach(clearErrors);
  const invalid = fields.filter((field) => !field.validity.valid);

  invalid.forEach((field) => {
    const holder = field.closest('.group') || field.closest('label');
    let error = holder.querySelector('.error');
    if (!error) {
      error = document.createElement('span');
      error.className = 'error';
      error.id = `erreur-${field.form.id}-${field.name}`;
      error.textContent = getMessage(field);
      holder.append(error);
    }
    field.setAttribute('aria-invalid', 'true');
    field.setAttribute('aria-describedby', error.id);
  });

  invalid[0]?.focus();
  return invalid.length === 0;
}

function showAlert(form, message) {
  const alert = form.querySelector('.alert');
  alert.textContent = message;
  alert.hidden = !message;
}

async function send(form, done) {
  const button = form.querySelector('[type=submit]');
  const label = button.textContent;
  button.disabled = true;
  button.textContent = 'Envoi…';
  showAlert(form, '');

  try {
    const response = await fetch(form.action, { method: 'POST', body: new FormData(form) });
    const result = await response.json();
    if (!result.success) {
      showAlert(form, result.message);
      return false;
    }
    form.reset();
    form.hidden = true;
    done.hidden = false;
    done.focus();
    return true;
  } catch {
    showAlert(form, 'L’envoi a échoué. Vérifiez votre connexion, puis réessayez.');
    return false;
  } finally {
    button.disabled = false;
    button.textContent = label;
  }
}

document.querySelectorAll('form[action]').forEach((form) => {
  form.addEventListener('input', ({ target }) => clearErrors(target));
});

const contactForm = document.getElementById('contactForm');
contactForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (check(contactForm)) {
    send(contactForm, document.getElementById('contactDone'));
  }
});

/* ── Candidature en trois étapes ──────────────────────────────────────── */

const MIN_AGE = 18;
const application = document.getElementById('applicationForm');
const steps = [...application.querySelectorAll('fieldset')];
const progress = [...application.querySelectorAll('.progress li')];
const backButton = application.querySelector('[data-back]');
const nextButton = application.querySelector('[data-next]');
const submitButton = application.querySelector('[type=submit]');
const applyMascot = document.querySelector('.form-card .mascot');
const { birth_day: day, birth_month: month, birth_year: year } = application.elements;
let current = 0;

const latestYear = new Date().getFullYear() - MIN_AGE;
for (let value = latestYear; value > latestYear - 83; value -= 1) {
  year.append(new Option(value, value));
}

function checkBirthDate() {
  let message = '';
  if (day.value && month.value && year.value) {
    const index = month.selectedIndex - 1;
    const date = new Date(Number(year.value), index, Number(day.value));
    const adult = new Date(Number(year.value) + MIN_AGE, index, Number(day.value));
    if (date.getMonth() !== index) {
      message = 'Cette date n’existe pas.';
    } else if (adult > new Date()) {
      message = `Il faut avoir au moins ${MIN_AGE} ans pour postuler.`;
    }
  }
  day.setCustomValidity(message);
}

[day, month, year].forEach((select) => select.addEventListener('change', checkBirthDate));

function showStep(index, moveFocus = true) {
  current = index;
  steps.forEach((step, i) => { step.hidden = i !== index; });
  progress.forEach((item, i) => item.classList.toggle('reached', i <= index));
  backButton.hidden = index === 0;
  nextButton.hidden = index === steps.length - 1;
  submitButton.hidden = index !== steps.length - 1;
  showAlert(application, '');
  if (moveFocus) {
    steps[index].querySelector('input, select').focus();
  }
}

function goNext() {
  if (check(steps[current])) {
    showStep(current + 1);
    react(applyMascot, 'happy');
  }
}

nextButton.addEventListener('click', goNext);
backButton.addEventListener('click', () => showStep(current - 1));
application.addEventListener('submit', async (event) => {
  event.preventDefault();
  // La touche Entrée envoie le formulaire : avant la fin, elle passe à la suite.
  if (current < steps.length - 1) {
    goNext();
  } else if (check(steps[current]) && await send(application, document.getElementById('applicationDone'))) {
    react(applyMascot, 'happy');
  }
});
showStep(0, false);

const termsModal = document.getElementById('termsModal');
document.getElementById('openTerms').addEventListener('click', () => termsModal.showModal());
