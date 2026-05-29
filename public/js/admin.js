// J-Tech — skrbniška plošča

const $ = (id) => document.getElementById(id);
let KEY = sessionStorage.getItem('jt_admin_key') || '';
let FILTER = 'vse';
let CACHE = [];

const STATUS_LABEL = { novo: 'Novo', v_obravnavi: 'V obravnavi', koncano: 'Končano' };

function headers() {
  return { 'Content-Type': 'application/json', 'x-admin-key': KEY };
}

async function login(key) {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kljuc: key }),
  });
  return res.ok;
}

function showDash() {
  $('login').style.display = 'none';
  $('dash').style.display = 'block';
  load();
}

function showLogin() {
  $('dash').style.display = 'none';
  $('login').style.display = 'block';
}

$('loginBtn').addEventListener('click', doLogin);
$('key').addEventListener('keydown', (e) => { if (e.key === 'Enter') doLogin(); });

async function doLogin() {
  const key = $('key').value.trim();
  $('loginErr').textContent = '';
  if (!key) { $('loginErr').textContent = 'Vnesite geslo.'; return; }
  if (await login(key)) {
    KEY = key;
    sessionStorage.setItem('jt_admin_key', key);
    showDash();
  } else {
    $('loginErr').textContent = 'Napačno geslo.';
  }
}

$('logoutBtn').addEventListener('click', () => {
  sessionStorage.removeItem('jt_admin_key');
  KEY = '';
  $('key').value = '';
  showLogin();
});

$('refreshBtn').addEventListener('click', load);

$('filters').addEventListener('click', (e) => {
  const btn = e.target.closest('.chip');
  if (!btn) return;
  FILTER = btn.dataset.f;
  document.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === btn));
  render();
});

async function load() {
  try {
    const res = await fetch('/api/admin/bookings', { headers: headers() });
    if (res.status === 401) { sessionStorage.removeItem('jt_admin_key'); showLogin(); return; }
    const data = await res.json();
    CACHE = data.narocila || [];
    renderStats(data.statistika || {});
    render();
  } catch {
    $('list').innerHTML = '<div class="empty">Napaka pri nalaganju.</div>';
  }
}

function renderStats(s) {
  $('stats').innerHTML = `
    <div class="stat"><div class="n">${s.skupaj || 0}</div><div class="l">Vsa naročila</div></div>
    <div class="stat s-novo"><div class="n">${s.novo || 0}</div><div class="l">Nova</div></div>
    <div class="stat s-obr"><div class="n">${s.v_obravnavi || 0}</div><div class="l">V obravnavi</div></div>
    <div class="stat"><div class="n">${s.koncano || 0}</div><div class="l">Končana</div></div>`;
}

function esc(s) {
  return String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function fmtDate(ts) {
  return new Date(ts).toLocaleString('sl-SI', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function render() {
  const list = FILTER === 'vse' ? CACHE : CACHE.filter((b) => b.status === FILTER);
  if (!list.length) {
    $('list').innerHTML = '<div class="empty">Ni naročil v tej kategoriji.</div>';
    return;
  }
  $('list').innerHTML = list.map((b) => `
    <div class="booking">
      <div class="top">
        <h3>${esc(b.ime)}</h3>
        <span class="badge b-${b.status}">${STATUS_LABEL[b.status]}</span>
      </div>
      <div class="meta">${fmtDate(b.createdAt)}</div>
      <div class="grid2">
        <div><div class="k">Telefon</div><a href="tel:${esc(b.tel)}">${esc(b.tel)}</a></div>
        <div><div class="k">E-pošta</div>${b.email ? `<a href="mailto:${esc(b.email)}">${esc(b.email)}</a>` : '—'}</div>
        <div><div class="k">Storitev</div>${esc(b.storitev)}</div>
        <div><div class="k">Želeni termin</div>${esc(b.termin) || '—'}</div>
      </div>
      <div class="opis">${esc(b.opis)}</div>
      <div class="actions">
        <button class="btn btn-sm" data-id="${b.id}" data-status="novo">Novo</button>
        <button class="btn btn-sm" data-id="${b.id}" data-status="v_obravnavi">V obravnavi</button>
        <button class="btn btn-sm" data-id="${b.id}" data-status="koncano">Končano</button>
        <button class="btn btn-sm btn-red" data-del="${b.id}" style="margin-left:auto">Izbriši</button>
      </div>
    </div>`).join('');
}

$('list').addEventListener('click', async (e) => {
  const st = e.target.closest('[data-status]');
  const del = e.target.closest('[data-del]');
  if (st) {
    await fetch('/api/admin/bookings/' + st.dataset.id, {
      method: 'PATCH', headers: headers(), body: JSON.stringify({ status: st.dataset.status }),
    });
    load();
  } else if (del) {
    if (!confirm('Izbrišem to naročilo?')) return;
    await fetch('/api/admin/bookings/' + del.dataset.del, { method: 'DELETE', headers: headers() });
    load();
  }
});

// samodejna prijava, če je geslo že shranjeno
(async () => {
  if (KEY && (await login(KEY))) showDash();
  else showLogin();
})();
