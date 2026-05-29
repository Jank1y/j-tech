// J-Tech — strežnik (Node.js + Express)
// Zažene spletno stran, sprejema naročila in ponuja zaščiteno skrbniško vstopno točko.

const express = require('express');
const path = require('path');
const store = require('./src/store');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_KEY = process.env.ADMIN_KEY || 'spremeni-me';

if (ADMIN_KEY === 'spremeni-me') {
  console.warn('\x1b[33m%s\x1b[0m', '⚠  Uporabljaš privzeto skrbniško geslo. Nastavi ADMIN_KEY v .env datoteki!');
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- pomožno: preprosta zaščita skrbniških poti ---
function requireAdmin(req, res, next) {
  const key = req.get('x-admin-key');
  if (!key || key !== ADMIN_KEY) {
    return res.status(401).json({ ok: false, napaka: 'Napačno skrbniško geslo.' });
  }
  next();
}

// --- JAVNI API: oddaja naročila ---
app.post('/api/bookings', (req, res) => {
  const { ime, tel, storitev, opis } = req.body || {};
  if (!ime || !tel || !storitev || !opis) {
    return res.status(400).json({ ok: false, napaka: 'Izpolnite ime, telefon, storitev in opis.' });
  }
  const booking = store.create(req.body);
  // (Tu lahko kasneje dodaš pošiljanje e-pošte/SMS obvestila.)
  res.status(201).json({ ok: true, id: booking.id, sporocilo: 'Naročilo prejeto.' });
});

// --- SKRBNIŠKI API (zaščiteno) ---
app.post('/api/admin/login', (req, res) => {
  const { kljuc } = req.body || {};
  if (kljuc === ADMIN_KEY) return res.json({ ok: true });
  res.status(401).json({ ok: false, napaka: 'Napačno geslo.' });
});

app.get('/api/admin/bookings', requireAdmin, (req, res) => {
  res.json({ ok: true, narocila: store.list(), statistika: store.stats() });
});

app.patch('/api/admin/bookings/:id', requireAdmin, (req, res) => {
  const b = store.updateStatus(req.params.id, (req.body || {}).status);
  if (!b) return res.status(400).json({ ok: false, napaka: 'Naročila ni mogoče posodobiti.' });
  res.json({ ok: true, narocilo: b });
});

app.delete('/api/admin/bookings/:id', requireAdmin, (req, res) => {
  const done = store.remove(req.params.id);
  if (!done) return res.status(404).json({ ok: false, napaka: 'Naročilo ne obstaja.' });
  res.json({ ok: true });
});

// skrbniška stran
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.listen(PORT, () => {
  console.log('\x1b[36m%s\x1b[0m', `J-Tech teče na  http://localhost:${PORT}`);
  console.log(`Skrbniška plošča: http://localhost:${PORT}/admin`);
});
