// ======= Config =======
const YOUR_EMAIL = "saikarthikeya72@gmail.com"; // Your email
const SEND_MODE = "mailto"; // "mailto" or "none" (just save draft)

// ======= Helpers =======
const $$ = (s, root=document) => root.querySelector(s);
const $$$ = (s, root=document) => [...root.querySelectorAll(s)];
const toast = (msg) => {
  const t = $$('#toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2000);
};

// ======= Theme toggle (persist to localStorage) =======
const applyTheme = (t) => { document.documentElement.classList.toggle('dark', t === 'dark'); }
const storedTheme = localStorage.getItem('theme') || 'dark';
applyTheme(storedTheme);
$$('#themeBtn').addEventListener('click', () => {
  const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
  localStorage.setItem('theme', next); applyTheme(next);
});

// ======= Mobile menu =======
const menuBtn = $$('.menu-btn');
const navList = $$('#navlist');
menuBtn.addEventListener('click', () => {
  const open = navList.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', String(open));
});
$$$('#navlist a').forEach(a => a.addEventListener('click', () => navList.classList.remove('open')));

// ======= Scrollspy (active nav link) =======
const sections = $$$('main section[id]');
const navLinks = new Map($$$('#navlist a').map(a => [a.getAttribute('href').slice(1), a]));
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      navLinks.forEach(a => a.classList.remove('active'));
      const id = e.target.id; navLinks.get(id)?.classList.add('active');
    }
  });
}, { rootMargin: '-40% 0px -55% 0px', threshold: 0.01 });
sections.forEach(sec => io.observe(sec));

// ======= Contact form =======
const form = $$('#contact-form');
const nameEl = $$('#name');
const emailEl = $$('#email');
const msgEl = $$('#message');
const charCount = $$('#charCount');

msgEl.addEventListener('input', () => {
  const len = msgEl.value.length; charCount.textContent = `${len}/500`;
  if (len > 500) { msgEl.value = msgEl.value.slice(0, 500); }
});

const saveDraft = () => {
  const payload = { name: nameEl.value.trim(), email: emailEl.value.trim(), message: msgEl.value.trim(), ts: Date.now() };
  localStorage.setItem('contactDraft', JSON.stringify(payload));
  toast('Draft saved locally');
};

$$('#saveDraftBtn').addEventListener('click', saveDraft);

// Load draft if exists
try {
  const d = JSON.parse(localStorage.getItem('contactDraft') || 'null');
  if (d) {
    nameEl.value = d.name || '';
    emailEl.value = d.email || '';
    msgEl.value = d.message || '';
    charCount.textContent = `${msgEl.value.length}/500`;
  }
} catch {}

// Handle form submit
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!nameEl.value.trim() || !emailEl.value.trim() || !msgEl.value.trim()) {
    toast('Please fill in all fields');
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value.trim())) {
    toast('Please enter a valid email address');
    return;
  }

  saveDraft();

  if (SEND_MODE === 'mailto') {
    const subject = encodeURIComponent(`Portfolio message from ${nameEl.value.trim()}`);
    const body = encodeURIComponent(`Name: ${nameEl.value.trim()}\nEmail: ${emailEl.value.trim()}\n\n${msgEl.value.trim()}`);
    window.location.href = `mailto:${YOUR_EMAIL}?subject=${subject}&body=${body}`;
    toast('Opening your email app…');
  } else {
    toast('Draft saved. Connect a backend to actually send.');
  }
});

// ======= Footer year =======
$$('#year').textContent = new Date().getFullYear();
