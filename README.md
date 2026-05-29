# J-Tech — spletna stran in sistem za naročanje

Spletna stran za **J-Tech** (tehnična pomoč na domu, Kras in okolica) s pravim zaledjem:
naročila se shranjujejo na strežniku, v **skrbniški plošči** pa jih pregleduješ in upravljaš.

- **Frontend:** HTML + CSS + JavaScript (brez build koraka)
- **Backend:** Node.js + Express
- **Shranjevanje:** preprosta JSON datoteka (`data/bookings.json`) — brez dodatnih namestitev

---

## 1. Zagon (lokalno)

Potrebuješ **Node.js 18 ali novejši**.

```bash
npm install          # namesti odvisnosti (Express)
```

Nastavi skrbniško geslo in zaženi:

```bash
# Linux / macOS
ADMIN_KEY=mojeMocnoGeslo npm start

# Windows (PowerShell)
$env:ADMIN_KEY="mojeMocnoGeslo"; npm start
```

Lahko pa kopiraš `.env.example` v `.env`, vpišeš geslo in zaženeš z:

```bash
node --env-file=.env server.js
```

Nato odpri:
- **Stran:** http://localhost:3000
- **Skrbnik:** http://localhost:3000/admin  (prijava s tvojim `ADMIN_KEY`)

Za samodejni ponovni zagon med razvojem: `npm run dev`.

---

## 2. Kako deluje

1. Obiskovalec izpolni obrazec **Naročilo** → podatki se pošljejo na `POST /api/bookings`.
2. Naročilo se shrani v `data/bookings.json`.
3. Ti se prijaviš v `/admin`, vidiš statistiko in vsa naročila, jih filtriraš ter
   označuješ status (**Novo → V obravnavi → Končano**) ali izbrišeš.

---

## 3. Kaj zamenjati (tvoji podatki)

Poišči in zamenjaj naslednje (vse je označeno):

| Kaj | Kje |
|-----|-----|
| Telefon `070 123 456` in povezave `tel:+38670123456` | `public/index.html`, `public/admin.html` ni potreben |
| E-pošta `info@j-tech.si` | `public/index.html` |
| Besedilo »O meni«, cene, kraji | `public/index.html` |
| Mnenja strank (zdaj primeri) | `public/index.html`, sklop `#mnenja` |
| Skrbniško geslo | spremenljivka `ADMIN_KEY` (NE v kodi) |

---

## 4. Struktura

```
j-tech/
├─ server.js            # Express strežnik + API
├─ src/store.js         # shranjevanje naročil (JSON)
├─ public/
│  ├─ index.html        # glavna stran
│  ├─ admin.html        # skrbniška plošča
│  ├─ css/styles.css
│  └─ js/main.js, admin.js
├─ data/bookings.json   # nastane samodejno ob prvem naročilu
├─ .env.example
└─ package.json
```

---

## 5. Objava na splet (deploy)

Ker stran potrebuje strežnik (Node), je **GitHub Pages ne zadošča**.
Brezplačne/poceni možnosti: **Render**, **Railway** ali lasten VPS.
Povsod nastaviš okoljsko spremenljivko `ADMIN_KEY` (in `PORT`, če je treba).

---

## 6. Ideje za naprej

- E-poštno obvestilo ob novem naročilu (npr. z `nodemailer`).
- Zamenjava JSON shrambe za **SQLite** (`src/store.js` ima že primeren vmesnik).
- Preprost koledar prostih terminov.
- Slovenska domena `.si` in lasten e-naslov.

---

© J-Tech • Tehnična pomoč na domu • Kras in okolica
