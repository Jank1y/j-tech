// Preprost, zanesljiv podatkovni sloj za naročila.
// Shranjuje v data/bookings.json. Brez native odvisnosti.
// Kasneje ga zlahka zamenjaš za SQLite/PostgreSQL — vmesnik ostane enak.

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const FILE = path.join(DATA_DIR, 'bookings.json');

function ensure() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, '[]', 'utf8');
}

function readAll() {
  ensure();
  try {
    return JSON.parse(fs.readFileSync(FILE, 'utf8') || '[]');
  } catch {
    return [];
  }
}

function writeAll(list) {
  ensure();
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(list, null, 2), 'utf8');
  fs.renameSync(tmp, FILE); // atomarni zapis
}

const STATUSES = ['novo', 'v_obravnavi', 'koncano'];

function list() {
  // najnovejša najprej
  return readAll().sort((a, b) => b.createdAt - a.createdAt);
}

function create(data) {
  const all = readAll();
  const booking = {
    id: 'b_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    ime: String(data.ime || '').trim(),
    tel: String(data.tel || '').trim(),
    email: String(data.email || '').trim(),
    storitev: String(data.storitev || '').trim(),
    termin: String(data.termin || '').trim(),
    opis: String(data.opis || '').trim(),
    status: 'novo',
    createdAt: Date.now(),
  };
  all.push(booking);
  writeAll(all);
  return booking;
}

function updateStatus(id, status) {
  if (!STATUSES.includes(status)) return null;
  const all = readAll();
  const b = all.find((x) => x.id === id);
  if (!b) return null;
  b.status = status;
  writeAll(all);
  return b;
}

function remove(id) {
  const all = readAll();
  const next = all.filter((x) => x.id !== id);
  if (next.length === all.length) return false;
  writeAll(next);
  return true;
}

function stats() {
  const all = readAll();
  return {
    skupaj: all.length,
    novo: all.filter((x) => x.status === 'novo').length,
    v_obravnavi: all.filter((x) => x.status === 'v_obravnavi').length,
    koncano: all.filter((x) => x.status === 'koncano').length,
  };
}

module.exports = { list, create, updateStatus, remove, stats, STATUSES };
