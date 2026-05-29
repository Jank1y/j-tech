// J-Tech — interaktivnost na strani

// leto v nogi
document.getElementById('leto').textContent = new Date().getFullYear();

// mobilni meni
const mb = document.getElementById('menuBtn');
const mnav = document.getElementById('mnav');
mb.addEventListener('click', () => {
  const open = mnav.classList.toggle('open');
  mb.setAttribute('aria-expanded', open);
});
mnav.querySelectorAll('a').forEach((a) =>
  a.addEventListener('click', () => {
    mnav.classList.remove('open');
    mb.setAttribute('aria-expanded', 'false');
  })
);

// animacije ob drsenju
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  },
  { threshold: 0.15 }
);
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// gumbi "Naroči" na karticah storitev -> izberi storitev + skoči na obrazec
const storitevSel = document.getElementById('storitev');
document.querySelectorAll('.order-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const want = btn.dataset.service;
    const opt = [...storitevSel.options].find((o) => o.value === want);
    if (opt) storitevSel.value = want;
    document.getElementById('narocilo').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => document.getElementById('ime').focus(), 500);
  });
});

// oddaja naročila -> zaledje
const form = document.getElementById('bookForm');
const success = document.getElementById('success');
const errMsg = document.getElementById('errMsg');
const submitBtn = document.getElementById('submitBtn');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  errMsg.classList.remove('show');
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }
  const d = new FormData(form);
  const payload = Object.fromEntries(d.entries());

  submitBtn.disabled = true;
  submitBtn.textContent = 'Pošiljam …';
  try {
    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error(data.napaka || 'Napaka pri pošiljanju.');
    form.reset();
    success.classList.add('show');
    success.scrollIntoView({ behavior: 'smooth', block: 'center' });
  } catch (err) {
    errMsg.textContent =
      'Naročila ni bilo mogoče poslati. Prosim, poskusite znova ali pokličite 070 123 456.';
    errMsg.classList.add('show');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Pošlji naročilo';
  }
});
