import React, { useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback } from "react";

/* ============================================================
   REGISTRO
   Scheda di monitoraggio (CBT-E): una riga per ogni cibo o bevanda,
   scritta subito dopo averla consumata.
   Niente calorie, niente grammi, niente conteggi, niente giudizi.
   Il vecchio diario a cinque voci resta leggibile in sola lettura.
   ============================================================ */

const CSS = `
.rg {
  --bg:#111A2B; --card:#1B2539; --sunk:#22304A; --ink:#EAEDF2; --ink2:#8E9CB2;
  --line:#2A3650; --line2:#657899; --acc:#D9A441; --acc-soft:#2E2A1E; --mark:#D9877A; --mark-soft:#2E2124;
  --ok:#63BE8A; --on-acc:#141C2B;
  --mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
  --sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, system-ui, sans-serif;
  background:var(--bg); color:var(--ink); font-family:var(--sans); min-height:100%;
  -webkit-font-smoothing:antialiased;
}
.rg *, .rg *::before, .rg *::after { box-sizing:border-box; }
:where(.rg button) { font:inherit; color:inherit; background:none; border:none; cursor:pointer;
  padding:0; margin:0; text-align:left; }
:where(.rg input, .rg textarea) { font:inherit; color:inherit; }
.rg :focus-visible { outline:2px solid var(--acc); outline-offset:2px; border-radius:4px; }
.rg-wrap { max-width:520px; margin:0 auto; padding:0 14px calc(60px + env(safe-area-inset-bottom)); }

.rg-top { position:sticky; top:0; z-index:20; background:var(--bg); padding:calc(14px + env(safe-area-inset-top)) 0 10px;
  border-bottom:1px solid var(--line); }
.rg-eyebrow { display:flex; align-items:baseline; justify-content:space-between; gap:12px; }
.rg-mark { font-family:var(--mono); font-size:12px; letter-spacing:.22em; text-transform:uppercase; color:var(--ink2); }
.rg-tool { font-family:var(--mono); font-size:12px; letter-spacing:.1em; text-transform:uppercase; color:var(--acc); }
.rg-save { font-family:var(--mono); font-size:10px; letter-spacing:.1em; text-transform:uppercase; color:var(--ink2); }

.rg-card { background:var(--card); border:1px solid var(--line); border-radius:18px; }
.rg-card.pad { padding:17px 20px; }
.rg-lab { font-family:var(--mono); font-size:11px; letter-spacing:.1em; text-transform:uppercase; color:var(--ink2); }
.rg-lab em { font-style:normal; letter-spacing:.02em; text-transform:none; opacity:.85; }
.rg-week { padding:15px 16px 13px; margin-top:14px; }
.rg-weekhead { width:100%; display:flex; align-items:center; justify-content:space-between; margin-bottom:12px; }
.rg-daysport { overflow:hidden; touch-action:pan-y; }
.rg-daystrack { display:flex; }
.rg-days { display:flex; justify-content:space-between; flex:0 0 auto; }
.rg-day { width:40px; text-align:center; }
.rg-dcircle { width:33px; height:33px; border-radius:50%; margin:0 auto; display:grid; place-items:center;
  font-size:13.5px; color:var(--ink2); border:1px solid var(--line); }
.rg-day.pieno .rg-dcircle { background:var(--ok); color:var(--on-acc); border-color:var(--ok); }
.rg-day.sel .rg-dcircle { background:var(--ink); color:var(--bg); border-color:var(--ink); font-weight:500; }
.rg-day.futuro { opacity:.32; }
.rg-dnum { display:block; font-family:var(--mono); font-size:10.5px; color:var(--ink2); margin-top:4px; }

.rg-daytitle { display:flex; align-items:baseline; justify-content:space-between; margin:20px 4px 10px; }
.rg-daytitle h2 { margin:0; font-size:20px; font-weight:500; letter-spacing:-.01em; }

.rg-add { width:100%; padding:17px 20px; border:1px dashed var(--line2); border-radius:18px; color:var(--acc);
  font-size:16px; display:flex; align-items:center; justify-content:space-between; }
.rg-add .o { font-family:var(--mono); font-size:13px; color:var(--ink2); }

.rg-eps { display:flex; flex-direction:column; gap:10px; margin-top:10px; }
.rg-ep { background:var(--card); border:1px solid var(--line); border-radius:18px; overflow:hidden; }
.rg-ep.open { border-color:var(--line2); }
.rg-ephead { width:100%; padding:15px 20px; display:block; }
.rg-eh1 { display:flex; align-items:center; justify-content:space-between; gap:10px; }
.rg-eora { font-family:var(--mono); font-size:13px; color:var(--ink2); }
.rg-etipo { font-size:15px; font-weight:500; }
.rg-etipo .l { font-weight:400; color:var(--ink2); }
.rg-badges { display:flex; gap:5px; }
.rg-badge { font-family:var(--mono); font-size:11px; padding:2px 8px; border-radius:20px;
  background:var(--acc-soft); color:var(--acc); }
.rg-elist { margin:10px 0 0; padding:0; list-style:none; display:flex; flex-direction:column; gap:4px; }
.rg-elist .li { font-size:15px; line-height:1.35; display:flex; gap:8px; align-items:baseline; }
.rg-elist .t { flex:1; }
.rg-elist .h { font-family:var(--mono); font-size:11px; color:var(--ink2); width:40px; flex:none; }
.rg-star { color:var(--acc); font-family:var(--mono); }
.rg-ecomm { margin-top:9px; font-size:13.5px; color:var(--ink2); line-height:1.4; white-space:pre-wrap; }
.rg-vuotogiorno { padding:22px 10px 6px; text-align:center; color:var(--ink2); font-size:14px; line-height:1.5; }

.rg-ed { border-top:1px solid var(--line); padding:17px 20px 20px; display:flex; flex-direction:column; gap:18px;
  animation:rgin .16s ease-out; }
@keyframes rgin { from { opacity:0; transform:translateY(-3px); } to { opacity:1; transform:none; } }
@media (prefers-reduced-motion: reduce) { .rg-ed { animation:none; } }
.rg-field { display:flex; flex-direction:column; gap:9px; }
.rg-in, .rg-ta { background:var(--sunk); border:1px solid var(--line); border-radius:12px;
  padding:11px 13px; font-size:16px; width:100%; }
.rg-ta { resize:vertical; min-height:44px; line-height:1.4; }
.rg-in:focus, .rg-ta:focus { outline:none; border-color:var(--acc); }
.rg-in.ora { font-family:var(--mono); width:130px; }
.rg-due { display:flex; gap:12px; }
.rg-due > * { flex:1; min-width:0; }

.rg-righe { display:flex; flex-direction:column; gap:8px; }
.rg-riga { display:flex; align-items:center; gap:6px; }
.rg-riga .rg-in { flex:1; min-width:0; }
.rg-rora { font-family:var(--mono); font-size:12px; color:var(--ink2); width:46px; flex:none; text-align:left; padding:4px 0; }
.rg-rora-in { font-family:var(--mono); font-size:16px; width:104px; flex:none; background:var(--sunk);
  border:1px solid var(--acc); border-radius:10px; padding:8px 6px; color:var(--ink); }
.rg-sq { width:44px; height:44px; flex:none; border:1px solid var(--line); border-radius:12px; display:grid; place-items:center;
  font-family:var(--mono); font-size:17px; color:var(--ink2); }
.rg-sq[disabled] { opacity:.35; cursor:default; }
.rg-sq.on { border-color:var(--acc); color:var(--on-acc); background:var(--acc); }
.rg-sq.x { font-size:15px; }
.rg-sq.x.attesa { border-color:var(--mark); color:var(--mark); font-size:11px; }
.rg-nuova { display:flex; gap:6px; }
.rg-nuova .rg-in { flex:1; min-width:0; }

.rg-chips { display:flex; gap:7px; flex-wrap:wrap; }
.rg-chip { padding:8px 15px; border:1px solid var(--line); border-radius:22px; font-size:14px; color:var(--ink2); }
.rg-chip.on { border-color:var(--acc); color:var(--acc); background:var(--acc-soft); }
.rg-flags { display:grid; grid-template-columns:repeat(4,1fr); gap:8px; }
.rg-fl { padding:10px 0 8px; border:1px solid var(--line); border-radius:14px; text-align:center; color:var(--ink2); }
.rg-fl b { display:block; font-family:var(--mono); font-size:16px; font-weight:500; }
.rg-fl span { display:block; font-size:11px; margin-top:2px; }
.rg-fl.on { border-color:var(--acc); color:var(--acc); background:var(--acc-soft); }
.rg-hint { font-size:12.5px; color:var(--ink2); line-height:1.45; }
.rg-edfoot { display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; }
.rg-btn { padding:12px 18px; border-radius:13px; font-size:14px; background:var(--acc); color:var(--on-acc);
  border:1px solid var(--acc); text-align:center; }
.rg-btn[disabled] { opacity:.3; cursor:default; }
.rg-btn.ghost { background:transparent; color:var(--ink2); border-color:var(--line); }
.rg-btn.danger { background:transparent; color:var(--mark); border-color:var(--mark); }

.rg-arch { margin-top:22px; }
.rg-secthead { font-family:var(--mono); font-size:11px; letter-spacing:.12em; text-transform:uppercase;
  color:var(--ink2); margin:0 6px 8px; }
.rg-arow { padding:12px 20px; border-bottom:1px solid var(--line); font-size:13.5px; line-height:1.45; color:var(--ink2); }
.rg-arow:last-child { border-bottom:none; }
.rg-arow b { color:var(--ink); font-weight:500; }
.rg-arow .h { font-family:var(--mono); font-size:11.5px; margin-right:8px; }

.rg-ov { position:fixed; inset:0; background:rgba(6,10,18,.7); z-index:50; display:flex;
  align-items:flex-end; justify-content:center; }
@media (min-width:600px){ .rg-ov { align-items:center; padding:24px; } }
.rg-modal { background:var(--bg); border:1px solid var(--line); width:100%; max-width:640px; max-height:90vh;
  border-radius:20px 20px 0 0; display:flex; flex-direction:column; padding:18px; gap:14px; overflow-y:auto; }
@media (min-width:600px){ .rg-modal { border-radius:18px; } }
.rg-anteprima { background:#fff; color:#111; border-radius:12px; padding:14px; overflow-x:auto; }
.rg-empty { padding:30px 16px; text-align:center; color:var(--ink2); font-size:14px; line-height:1.5; }
.rg-footlink { display:block; margin:30px auto 0; font-family:var(--mono); font-size:10.5px;
  letter-spacing:.1em; text-transform:uppercase; color:var(--ink2); text-align:center; }
.rg-foot { margin-top:14px; font-size:12px; color:var(--ink2); line-height:1.5; text-align:center; }

/* la scheda come quella di carta: serve all'anteprima e alla stampa */
.sk-day { font-family: Arial, Helvetica, sans-serif; color:#111; }
.sk-day + .sk-day { margin-top:26px; }
.sk-tit { text-align:center; font-weight:bold; font-size:15px; margin:0 0 12px; }
.sk-dd { display:flex; gap:28px; font-size:12px; margin-bottom:10px; }
.sk-dd b { font-weight:bold; }
.sk-t { width:100%; border-collapse:collapse; font-size:11.5px; min-width:520px; }
.sk-t th { background:#e6e6e6; color:#444; font-weight:bold; text-align:left; padding:5px 6px; border:1px solid #777; }
.sk-t td { border-left:1px solid #777; border-right:1px solid #777; border-bottom:1px solid #ccc;
  padding:5px 6px; vertical-align:top; line-height:1.35; }
.sk-t tr:last-child td { border-bottom:1px solid #777; }
.sk-t .c-ora { width:46px; white-space:nowrap; }
.sk-t .c-st { width:18px; text-align:center; }
.sk-t .c-cmp { width:62px; white-space:nowrap; }
.sk-t .c-luo { width:70px; }
.sk-t td.c-com { white-space:pre-wrap; }

.rg-mgiorni { display:flex; justify-content:space-between; }
.rg-mgiorni .rg-dcircle { width:38px; height:38px; }
.rg-mgiorni .on .rg-dcircle { background:var(--ink); color:var(--bg); border-color:var(--ink); font-weight:500; }
.rg-mblocco h3 { margin:0 0 4px; font-size:17px; font-weight:500; }
.rg-mvoce { padding:11px 0; border-top:1px solid var(--line); font-size:15.5px; line-height:1.4; }
.rg-mvoce .rg-lab { display:block; margin-bottom:3px; }

.rg-print { display:none; }
@media print {
  @page { size:A4 portrait; margin:14mm; }
  html, body { background:#fff !important; }
  .rg { background:#fff !important; min-height:0; }
  .rg-wrap, .rg-ov { display:none !important; }
  .rg-print { display:block; }
  .rg-print .sk-day { break-after:page; page-break-after:always; margin:0; }
  .rg-print .sk-day:last-child { break-after:auto; page-break-after:auto; }
  .sk-t { min-width:0; font-size:10.5pt; }
  .sk-t tr { break-inside:avoid; page-break-inside:avoid; }
}
`;

/* ---------------- schema ---------------- */

const COMP = [
  { id: "V", label: "vomito" },
  { id: "L", label: "lassativi" },
  { id: "D", label: "diuretici" },
  { id: "E", label: "esercizio" },
];
const LUOGHI = ["Casa", "Lavoro", "Fuori"];

/* vecchio diario, solo per leggere l'archivio */
const SLOTS = [
  { id: "colazione", label: "Colazione" },
  { id: "pasto1", label: "Pranzo" },
  { id: "spomeriggio", label: "Snack pomeriggio" },
  { id: "pasto2", label: "Cena" },
  { id: "ssera", label: "Snack sera" },
];
const ETICHETTE = {
  pastariso: "pasta o riso", pane: "pane", sostituti: "fette, crackers, grissini", biscotti: "biscotti secchi",
  cereali: "cornflakes o avena", patate: "patate o mais", pizza: "pizza", barrettalight: "barretta di cereali light",
  carne: "carne", pesce: "pesce", legumi: "legumi", formaggio: "formaggio", affettati: "affettati", uova: "uova",
  vegetale: "burger vegetale", latticini: "latte o yogurt", altro: "altro", niente: "niente",
};
const GG1 = ["L", "M", "M", "G", "V", "S", "D"];

/* ---------------- date ---------------- */

const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromIso = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = fromIso(s); d.setDate(d.getDate() + n); return iso(d); };
const lunedi = (s) => { const d = fromIso(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return iso(d); };
const oggiIso = () => iso(new Date());
const fmtLungo = (s) => fromIso(s).toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" });
const fmtNum = (s) => fromIso(s).toLocaleDateString("it-IT", { day: "2-digit", month: "2-digit", year: "numeric" });
const fmtGiorno = (s) => fromIso(s).toLocaleDateString("it-IT", { weekday: "long" });
const oraOra = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const MESI = ["gennaio","febbraio","marzo","aprile","maggio","giugno","luglio","agosto","settembre","ottobre","novembre","dicembre"];
function labelSettimana(lun) {
  const a = fromIso(lun), b = fromIso(addDays(lun, 6));
  if (a.getMonth() === b.getMonth()) return `${a.getDate()}-${b.getDate()} ${MESI[a.getMonth()]}`;
  return `${a.getDate()} ${MESI[a.getMonth()].slice(0, 3)} - ${b.getDate()} ${MESI[b.getMonth()].slice(0, 3)}`;
}

/* ---------------- storage ---------------- */

const PRE = "registro:";
const store = {
  async get(k) {
    const v = localStorage.getItem(PRE + k);
    if (v === null) throw new Error("assente");
    return { key: k, value: v };
  },
  async set(k, v) { localStorage.setItem(PRE + k, v); return { key: k, value: v }; },
  async del(k) { localStorage.removeItem(PRE + k); },
  async list(p = "") {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const kk = localStorage.key(i);
      if (kk && kk.startsWith(PRE + p)) keys.push(kk.slice(PRE.length));
    }
    return { keys };
  },
};

const nuovoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const pieno = (x) => !!(x && String(x).trim());

/* Episodio = { id, ora, pasto:true|false|null, luogo, righe:[Riga], comp:["V","E"...], commento }
   Riga     = { id, ora, testo, eccesso } */
const nuovoEpisodio = (ora) => ({ id: nuovoId(), ora, pasto: null, luogo: "", righe: [], comp: [], commento: "" });
const epVuoto = (e) => !e.righe.some((r) => pieno(r.testo)) && !e.comp.length && !pieno(e.commento);
const ordina = (eps) => [...eps].sort((a, b) => (a.ora || "").localeCompare(b.ora || ""));

function migraScheda(s) {
  const eps = Array.isArray(s?.episodi) ? s.episodi : [];
  return {
    episodi: eps.map((e) => ({
      id: e.id || nuovoId(), ora: e.ora || "12:00", pasto: e.pasto ?? null, luogo: e.luogo || "",
      righe: (e.righe || []).map((r) => ({ id: r.id || nuovoId(), ora: r.ora || e.ora || "12:00", testo: r.testo || "", eccesso: !!r.eccesso })),
      comp: Array.isArray(e.comp) ? e.comp.filter((c) => COMP.some((x) => x.id === c)) : [],
      commento: e.commento || "",
    })),
  };
}

/* Menù settimanale: testo libero incollato dall'app (chiave "menu"), mai nel sorgente.
   Una riga col nome del giorno apre il giorno, una riga "Note" apre le note,
   "Pranzo: ..." diventa una voce, il resto continua la voce precedente. */
const GIORNI = ["lunedi", "martedi", "mercoledi", "giovedi", "venerdi", "sabato", "domenica"];
const GIORNI_LABEL = ["Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato", "Domenica"];
const normale = (t) => t.normalize("NFD").replace(/[^a-zA-Z]/g, "").toLowerCase();
const indiceGiorno = (s) => (fromIso(s).getDay() + 6) % 7;

function leggiMenu(testo) {
  const giorni = GIORNI.map(() => []);
  const note = [];
  let dove = null;
  for (const grezza of String(testo || "").split(/\r?\n/)) {
    const t = grezza.trim();
    if (!t) continue;
    const n = normale(t);
    const g = GIORNI.indexOf(n);
    if (g >= 0) { dove = giorni[g]; continue; }
    if (n === "note") { dove = note; continue; }
    if (!dove) continue;
    const m = t.match(/^([^:]{1,24}):\s*(.*)$/);
    if (m) dove.push({ nome: m[1].trim(), testo: m[2] });
    else if (dove.length && dove !== note) { const u = dove[dove.length - 1]; u.testo = u.testo ? u.testo + "\n" + t : t; }
    else dove.push({ nome: "", testo: t });
  }
  return { giorni, note, valido: giorni.some((v) => v.length > 0) };
}

/* lettura del vecchio formato a cinque voci, comprese le sue versioni precedenti */
function migraVoceVecchia(v) {
  if (!v) return v;
  if (v.carbo) return v;
  return {
    ora: v.ora || "", carbo: { tipo: v.opzione === "pizza" ? "pizza" : null, testo: v.cosa || "" },
    prot: { tipo: v.fonte && v.fonte !== "nessuna" ? v.fonte : null, testo: "" },
    vf: { verdura: 0, frutta: 0, testo: "" }, dove: v.dove || null, conChi: v.conChi || null,
    conChiNome: v.conChiNome || "", voto: v.voto ?? null, note: v.note || "",
  };
}
function migraSettimana(s) {
  if (!s || !s.giorni) return { giorni: {} };
  const g = {};
  for (const [d, gg] of Object.entries(s.giorni)) {
    const voci = {};
    let bed = !!gg.bed, vai = !!gg.vai;
    const note = [gg.notaEpisodio].filter(Boolean);
    for (const [k, v] of Object.entries(gg.voci || {})) {
      if (v && (v.bed || v.vai)) { bed = bed || !!v.bed; vai = vai || !!v.vai; if (v.notaEpisodio) note.push(v.notaEpisodio); }
      voci[k] = migraVoceVecchia(v);
    }
    g[d] = { camminata: gg.camminata ?? null, minuti: gg.minuti ?? null, note: gg.note || "", bed, vai, notaEpisodio: note.join(" · "), voci };
  }
  return { giorni: g };
}
const haArchivio = (g) => !!g && (Object.keys(g.voci || {}).length > 0 || pieno(g.note) || g.bed || g.vai || g.camminata != null);

/* ---------------- piccoli componenti ---------------- */

function BottoneDue({ className, etichetta, conferma, onConferma, attesaClass = "" }) {
  const [attesa, setAttesa] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const tocca = () => {
    if (!attesa) { setAttesa(true); timer.current = setTimeout(() => setAttesa(false), 4000); return; }
    clearTimeout(timer.current); setAttesa(false); onConferma();
  };
  return (
    <button type="button" className={className + (attesa ? " " + attesaClass : "")} onClick={tocca}
      aria-label={attesa ? conferma : (typeof etichetta === "string" ? etichetta : undefined)}>
      {attesa ? conferma : etichetta}
    </button>
  );
}

/* striscia dei pallini della settimana: segue il dito, cambia settimana solo a rilascio oltre soglia */
function RigaSettimane({ lun, oggi, giorno, haDati, onSeleziona, onSposta, bloccataAvanti }) {
  const portRef = useRef(null);
  const [w, setW] = useState(0);
  const [dx, setDx] = useState(0);
  const [scatto, setScatto] = useState(false);
  const rif = useRef(null);
  const SOGLIA = 60;

  useLayoutEffect(() => {
    const misura = () => setW(portRef.current?.clientWidth || 0);
    misura();
    window.addEventListener("resize", misura);
    return () => window.removeEventListener("resize", misura);
  }, []);

  const inizio = (e) => { const t = e.touches[0]; rif.current = { x0: t.clientX, y0: t.clientY, asse: null }; setScatto(false); };
  const muovi = (e) => {
    const r = rif.current; if (!r) return;
    const t = e.touches[0];
    const ddx = t.clientX - r.x0, ddy = t.clientY - r.y0;
    if (!r.asse) {
      if (Math.abs(ddx) < 8 && Math.abs(ddy) < 8) return;
      r.asse = Math.abs(ddx) > Math.abs(ddy) * 1.3 ? "x" : "y";
    }
    if (r.asse !== "x") return;
    e.preventDefault();
    setDx(ddx < 0 && bloccataAvanti ? ddx / 3 : ddx);
  };
  const fine = () => {
    const r = rif.current; const asseX = r && r.asse === "x"; rif.current = null;
    if (!asseX) { setDx(0); return; }
    const avanti = dx < 0, oltre = Math.abs(dx) > SOGLIA;
    setScatto(true);
    setDx(oltre && !(avanti && bloccataAvanti) ? (avanti ? -w : w) : 0);
  };
  const fineAnimazione = () => {
    if (!scatto) return;
    setScatto(false);
    if (w > 0 && Math.abs(dx) >= w - 1) onSposta(dx < 0 ? 1 : -1);
    setDx(0);
  };

  const riga = (lunX) => (
    <div className="rg-days" style={{ width: w }} key={lunX}>
      {Array.from({ length: 7 }, (_, i) => addDays(lunX, i)).map((d, i) => {
        const futuro = d > oggi;
        return (
          <button key={d} className={"rg-day" + (d === giorno ? " sel" : "") + (futuro ? " futuro" : "") + (haDati(d) ? " pieno" : "")}
            disabled={futuro} onClick={() => onSeleziona(d)} aria-label={fmtLungo(d)}>
            <span className="rg-dcircle">{GG1[i]}</span>
            <span className="rg-dnum">{fromIso(d).getDate()}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="rg-daysport" ref={portRef} onTouchStart={inizio} onTouchMove={muovi} onTouchEnd={fine} onTouchCancel={fine}>
      <div className="rg-daystrack" style={{
        width: w * 3, transform: `translate3d(${-w + dx}px,0,0)`,
        transition: scatto ? "transform .22s ease" : "none",
      }} onTransitionEnd={fineAnimazione}>
        {riga(addDays(lun, -7))}
        {riga(lun)}
        {riga(addDays(lun, 7))}
      </div>
    </div>
  );
}

/* ---------------- episodio ---------------- */

function Riassunto({ e }) {
  const righe = e.righe.filter((r) => pieno(r.testo));
  const senzaCibo = COMP.filter((c) => e.comp.includes(c.id)).map((c) => c.label).join(", ");
  const tipo = e.pasto === true ? "Pasto" : e.pasto === false ? "Fuori pasto" : righe.length ? "Senza tipo"
    : senzaCibo ? senzaCibo[0].toUpperCase() + senzaCibo.slice(1) : "Nota";
  return (
    <>
      <span className="rg-eh1">
        <span style={{ display: "flex", gap: 12, alignItems: "baseline", minWidth: 0 }}>
          <span className="rg-eora">{e.ora}</span>
          <span className="rg-etipo">{tipo}{pieno(e.luogo) && <span className="l"> · {e.luogo}</span>}</span>
        </span>
        {e.comp.length > 0 && (
          <span className="rg-badges">{COMP.filter((c) => e.comp.includes(c.id)).map((c) => <span key={c.id} className="rg-badge">{c.id}</span>)}</span>
        )}
      </span>
      {righe.length > 0 && (
        <span className="rg-elist">
          {righe.map((r, i) => (
            <span className="li" key={r.id}>
              <span className="h">{r.ora !== e.ora || i === 0 ? r.ora : ""}</span>
              <span className="t">
                {e.pasto === true && i === 0 ? "(" : ""}{r.testo}{e.pasto === true && i === righe.length - 1 ? ")" : ""}
                {r.eccesso && <span className="rg-star" aria-label="eccessivo"> *</span>}
              </span>
            </span>
          ))}
        </span>
      )}
      {pieno(e.commento) && <span className="rg-ecomm" style={{ display: "block" }}>{e.commento}</span>}
    </>
  );
}

function Editor({ e, oggi, set, chiudi, elimina }) {
  const [nuova, setNuova] = useState("");
  const [oraEdit, setOraEdit] = useState(null);
  const inRef = useRef(null);

  const aggiungi = () => {
    const t = nuova.trim();
    if (!t) return;
    set({ righe: [...e.righe, { id: nuovoId(), ora: oggi ? oraOra() : e.ora, testo: t, eccesso: false }] });
    setNuova("");
    inRef.current?.focus();
  };
  const setRiga = (id, p) => set({ righe: e.righe.map((r) => (r.id === id ? { ...r, ...p } : r)) });
  const togliRiga = (id) => set({ righe: e.righe.filter((r) => r.id !== id) });
  const toggleComp = (c) => set({ comp: e.comp.includes(c) ? e.comp.filter((x) => x !== c) : [...e.comp, c] });

  return (
    <div className="rg-ed">
      <div className="rg-due">
        <div className="rg-field" style={{ flex: "none" }}>
          <label className="rg-lab" htmlFor={"o" + e.id}>Ora</label>
          <input id={"o" + e.id} className="rg-in ora" type="time" value={e.ora}
            onChange={(ev) => set({ ora: ev.target.value })} />
        </div>
        <div className="rg-field">
          <span className="rg-lab">Tipo</span>
          <div className="rg-chips">
            {[[true, "Pasto"], [false, "Fuori pasto"]].map(([v, l]) => (
              <button key={l} type="button" className={"rg-chip" + (e.pasto === v ? " on" : "")} aria-pressed={e.pasto === v}
                onClick={() => set({ pasto: e.pasto === v ? null : v })}>{l}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="rg-field">
        <span className="rg-lab">Cibi e bevande <em>(una riga per volta, subito dopo)</em></span>
        <div className="rg-righe">
          {e.righe.map((r) => (
            <div className="rg-riga" key={r.id}>
              {oraEdit === r.id
                ? <input className="rg-rora-in" type="time" value={r.ora} autoFocus
                    onChange={(ev) => setRiga(r.id, { ora: ev.target.value })} onBlur={() => setOraEdit(null)} />
                : <button type="button" className="rg-rora" onClick={() => setOraEdit(r.id)} aria-label="Cambia ora">{r.ora}</button>}
              <input className="rg-in" value={r.testo} aria-label="Cibo o bevanda"
                onChange={(ev) => setRiga(r.id, { testo: ev.target.value })} />
              <button type="button" className={"rg-sq" + (r.eccesso ? " on" : "")} aria-pressed={r.eccesso}
                aria-label="Eccessivo" onClick={() => setRiga(r.id, { eccesso: !r.eccesso })}>*</button>
              <BottoneDue className="rg-sq x" attesaClass="attesa" etichetta="×" conferma="ok?" onConferma={() => togliRiga(r.id)} />
            </div>
          ))}
          <div className="rg-nuova">
            <input ref={inRef} className="rg-in" value={nuova} placeholder="Cosa hai appena mangiato o bevuto"
              enterKeyHint="done" autoFocus={e.righe.length === 0}
              onChange={(ev) => setNuova(ev.target.value)}
              onKeyDown={(ev) => { if (ev.key === "Enter") { ev.preventDefault(); aggiungi(); } }} />
            <button type="button" className="rg-sq" style={{ color: "var(--acc)" }} disabled={!nuova.trim()}
              aria-label="Aggiungi" onClick={aggiungi}>+</button>
          </div>
        </div>
        <span className="rg-hint">L'asterisco va su ogni cosa che ti è sembrata eccessiva.</span>
      </div>

      <div className="rg-field">
        <span className="rg-lab">Luogo</span>
        <div className="rg-chips">
          {LUOGHI.map((l) => (
            <button key={l} type="button" className={"rg-chip" + (e.luogo === l ? " on" : "")}
              onClick={() => set({ luogo: e.luogo === l ? "" : l })}>{l}</button>
          ))}
        </div>
        {!LUOGHI.includes(e.luogo) ? (
          <input className="rg-in" value={e.luogo} placeholder="Oppure scrivi dove"
            onChange={(ev) => set({ luogo: ev.target.value })} />
        ) : null}
      </div>

      <div className="rg-field">
        <span className="rg-lab">V / L / D / E</span>
        <div className="rg-flags">
          {COMP.map((c) => (
            <button key={c.id} type="button" className={"rg-fl" + (e.comp.includes(c.id) ? " on" : "")}
              aria-pressed={e.comp.includes(c.id)} onClick={() => toggleComp(c.id)}>
              <b>{c.id}</b><span>{c.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="rg-field">
        <label className="rg-lab" htmlFor={"c" + e.id}>Commenti</label>
        <textarea id={"c" + e.id} className="rg-ta" rows={3} value={e.commento}
          placeholder={e.comp.includes("E") ? "Tipo e durata dell'esercizio, da solo o in compagnia, perché." : "Eventi, pensieri, emozioni."}
          onChange={(ev) => set({ commento: ev.target.value })} />
      </div>

      <div className="rg-edfoot">
        <BottoneDue className="rg-btn danger" etichetta="Elimina" conferma="Confermi?" onConferma={elimina} />
        <button className="rg-btn" onClick={chiudi}>Fatto</button>
      </div>
    </div>
  );
}

/* ---------------- menù, solo consultazione ---------------- */

function VociMenu({ titolo, voci }) {
  return (
    <div className="rg-mblocco">
      <h3>{titolo}</h3>
      {voci.length === 0 && <div className="rg-mvoce" style={{ color: "var(--ink2)" }}>Niente per questo giorno.</div>}
      {voci.map((v, i) => (
        <div className="rg-mvoce" key={i}>
          {v.nome && <span className="rg-lab">{v.nome}</span>}
          <span style={{ whiteSpace: "pre-wrap" }}>{v.testo}</span>
        </div>
      ))}
    </div>
  );
}

function Menu({ testo, giorno, salva, chiudi }) {
  const [vista, setVista] = useState(indiceGiorno(giorno)); // 0-6, "settimana", "note"
  const [bozza, setBozza] = useState(testo ? null : "");
  const [errore, setErrore] = useState("");
  const menu = useMemo(() => leggiMenu(testo), [testo]);
  const modifica = bozza !== null;

  const conferma = async () => {
    if (pieno(bozza) && !leggiMenu(bozza).valido) { setErrore("Non trovo i giorni: serve una riga con scritto Lunedì, poi le voci sotto."); return; }
    try { await salva(bozza.trim()); } catch (e) { setErrore("Non salvato."); return; }
    setErrore("");
    if (pieno(bozza)) setBozza(null); else chiudi();
  };

  return (
    <div className="rg-ov" onClick={(e) => { if (e.target === e.currentTarget && !modifica) chiudi(); }}>
      <div className="rg-modal">
        <div className="rg-eyebrow">
          <span className="rg-mark">Menù</span>
          <button className="rg-tool" onClick={chiudi}>Chiudi</button>
        </div>
        {modifica ? (
          <div className="rg-field">
            <label className="rg-lab" htmlFor="menu-testo">Testo del menù</label>
            <textarea id="menu-testo" className="rg-ta" style={{ minHeight: 260 }} value={bozza}
              placeholder={"Lunedì\nColazione: ...\nPranzo: ...\nSpuntino: ...\n\nMartedì\n...\n\nNote\n..."}
              onChange={(e) => { setBozza(e.target.value); setErrore(""); }} />
            <span className="rg-hint">Resta su questo telefono e finisce nel backup.</span>
            {errore && <span className="rg-hint" style={{ color: "var(--mark)" }}>{errore}</span>}
            <div style={{ display: "flex", gap: 8 }}>
              <button className="rg-btn" onClick={conferma}>Salva</button>
              {testo && <button className="rg-btn ghost" onClick={() => { setBozza(null); setErrore(""); }}>Annulla</button>}
            </div>
          </div>
        ) : (
          <>
            <div className="rg-mgiorni">
              {GG1.map((l, i) => (
                <button key={i} className={vista === i ? "on" : ""} aria-pressed={vista === i} aria-label={GIORNI_LABEL[i]}
                  onClick={() => setVista(i)}><span className="rg-dcircle">{l}</span></button>
              ))}
            </div>
            <div className="rg-chips">
              {[["settimana", "Tutta la settimana"], ["note", "Note"]].filter(([v]) => v !== "note" || menu.note.length > 0).map(([v, l]) => (
                <button key={v} className={"rg-chip" + (vista === v ? " on" : "")} aria-pressed={vista === v} onClick={() => setVista(v)}>{l}</button>
              ))}
            </div>
            {vista === "note" ? <VociMenu titolo="Note" voci={menu.note} />
              : vista === "settimana" ? GIORNI_LABEL.map((l, i) => <VociMenu key={l} titolo={l} voci={menu.giorni[i]} />)
              : <VociMenu titolo={GIORNI_LABEL[vista]} voci={menu.giorni[vista]} />}
            <button className="rg-tool" onClick={() => setBozza(testo)}>Cambia il testo</button>
          </>
        )}
      </div>
    </div>
  );
}

/* ---------------- archivio del vecchio diario ---------------- */

function Archivio({ g }) {
  const testo = (x) => [x?.tipo && ETICHETTE[x.tipo], x?.testo].filter(Boolean).join(", ");
  return (
    <div className="rg-arch">
      <div className="rg-secthead">Dal vecchio registro <em style={{ textTransform: "none", letterSpacing: 0 }}>(sola lettura)</em></div>
      <div className="rg-card">
        {SLOTS.filter((s) => g.voci?.[s.id]).map((s) => {
          const v = g.voci[s.id];
          const vf = [v.vf?.verdura ? `verdura ${v.vf.verdura}` : null, v.vf?.frutta ? `frutta ${v.vf.frutta}` : null, v.vf?.testo].filter(Boolean).join(", ");
          const meta = [v.dove, v.conChi === "solo" ? "solo" : v.conChi === "altri" ? "con altri" + (v.conChiNome ? ` (${v.conChiNome})` : "") : null,
            v.voto != null ? v.voto + "/10" : null].filter(Boolean).join(" · ");
          return (
            <div className="rg-arow" key={s.id}>
              <span className="h">{v.ora}</span><b>{s.label}</b>
              {[testo(v.carbo), testo(v.prot), vf].filter(Boolean).map((t, i) => <div key={i}>{t}</div>)}
              {meta && <div>{meta}</div>}
              {pieno(v.note) && <div>{v.note}</div>}
            </div>
          );
        })}
        {g.camminata != null && (
          <div className="rg-arow"><b>Camminata</b> {g.camminata ? "sì" + (g.minuti ? `, ${g.minuti} min` : "") : "no"}</div>
        )}
        {(g.bed || g.vai) && (
          <div className="rg-arow"><b>{[g.bed && "BED", g.vai && "VAI"].filter(Boolean).join(" + ")}</b>{g.notaEpisodio ? ` ${g.notaEpisodio}` : ""}</div>
        )}
        {pieno(g.note) && <div className="rg-arow"><b>Note</b> {g.note}</div>}
      </div>
    </div>
  );
}

/* ---------------- scheda stampabile ---------------- */

function SchedaGiorno({ d, episodi }) {
  const righeTab = [];
  for (const e of ordina(episodi)) {
    const righe = e.righe.filter((r) => pieno(r.testo));
    const n = Math.max(1, righe.length);
    const comp = COMP.filter((c) => e.comp.includes(c.id)).map((c) => c.id).join(" ");
    for (let i = 0; i < n; i++) {
      const r = righe[i];
      const testo = r ? (e.pasto === true && i === 0 ? "(" : "") + r.testo + (e.pasto === true && i === n - 1 ? ")" : "") : "";
      righeTab.push(
        <tr key={e.id + "-" + i}>
          <td className="c-ora">{r ? r.ora : e.ora}</td>
          <td>{testo}</td>
          {i === 0 && <td className="c-luo" rowSpan={n}>{e.luogo}</td>}
          <td className="c-st">{r?.eccesso ? "*" : ""}</td>
          {i === 0 && <td className="c-cmp" rowSpan={n}>{comp}</td>}
          {i === 0 && <td className="c-com" rowSpan={n}>{e.commento}</td>}
        </tr>
      );
    }
  }
  return (
    <div className="sk-day">
      <div className="sk-tit">Scheda di Monitoraggio</div>
      <div className="sk-dd"><span><b>Data</b> {fmtNum(d)}</span><span><b>Giorno</b> {fmtGiorno(d)}</span></div>
      <table className="sk-t">
        <thead>
          <tr><th className="c-ora">Ora</th><th>Cibi e bevande consumati</th><th className="c-luo">Luogo</th>
            <th className="c-st">*</th><th className="c-cmp">V/L/D/E</th><th>Commenti</th></tr>
        </thead>
        <tbody>{righeTab}</tbody>
      </table>
    </div>
  );
}

/* ============================================================ */

export default function Registro() {
  const [giorno, setGiorno] = useState(oggiIso());
  const [schede, setSchede] = useState({});
  const [settimane, setSettimane] = useState({});
  const [pronto, setPronto] = useState(false);
  const [aperto, setAperto] = useState(null);
  const [salvaMsg, setSalvaMsg] = useState("");
  const [espOpen, setEspOpen] = useState(false);
  const [espDa, setEspDa] = useState(addDays(oggiIso(), -6));
  const [espA, setEspA] = useState(oggiIso());
  const [datiOpen, setDatiOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuTesto, setMenuTesto] = useState("");
  const [backupTesto, setBackupTesto] = useState("");
  const [backupMsg, setBackupMsg] = useState("");

  const schRef = useRef({});
  const sRef = useRef({});
  const timers = useRef({});
  const apertoRef = useRef(null);
  const lun = lunedi(giorno);
  const oggi = oggiIso();

  const segnala = (s) => { setSalvaMsg(s); if (s) setTimeout(() => setSalvaMsg(""), 1400); };

  const caricaSettimana = useCallback(async (wk) => {
    if (sRef.current[wk]) return;
    let d = { giorni: {} };
    try { const r = await store.get("settimana:" + wk); d = migraSettimana(JSON.parse(r.value)); } catch (e) { /* niente */ }
    sRef.current = { ...sRef.current, [wk]: d };
    setSettimane(sRef.current);
  }, []);

  useEffect(() => {
    (async () => {
      const tutte = {};
      try {
        const r = await store.list("scheda:");
        for (const k of r.keys) {
          try { tutte[k.slice(7)] = migraScheda(JSON.parse((await store.get(k)).value)); } catch (e) { /* salta */ }
        }
      } catch (e) { /* niente */ }
      schRef.current = tutte; setSchede(tutte);
      try { setMenuTesto((await store.get("menu")).value); } catch (e) { /* nessun menù */ }
      await caricaSettimana(lunedi(oggiIso()));
      setPronto(true);
    })();
  }, [caricaSettimana]);

  useEffect(() => {
    if (!pronto) return;
    caricaSettimana(lun); caricaSettimana(addDays(lun, -7)); caricaSettimana(addDays(lun, 7));
  }, [lun, pronto, caricaSettimana]);

  /* scrittura ritardata, un giorno per chiave; un giorno vuoto sparisce dallo storage */
  const salvaGiorno = (d) => {
    clearTimeout(timers.current[d]);
    timers.current[d] = setTimeout(async () => {
      const g = schRef.current[d];
      const eps = (g?.episodi || []).filter((e) => !epVuoto(e) || e.id === apertoRef.current);
      setSalvaMsg("salvo");
      try {
        if (!eps.length) await store.del("scheda:" + d);
        else await store.set("scheda:" + d, JSON.stringify({ episodi: eps }));
        segnala("salvato");
      } catch (e) { setSalvaMsg("non salvato"); console.error(e); }
    }, 400);
  };
  const aggiornaGiorno = (d, fn) => {
    const g = schRef.current[d] || { episodi: [] };
    schRef.current = { ...schRef.current, [d]: { episodi: fn(g.episodi) } };
    setSchede(schRef.current);
    salvaGiorno(d);
  };

  const episodi = ordina(schede[giorno]?.episodi || []);
  const archivio = settimane[lun]?.giorni?.[giorno];

  const chiudiEditor = () => {
    const id = aperto;
    setAperto(null);
    apertoRef.current = null;
    aggiornaGiorno(giorno, (eps) => eps.filter((e) => e.id !== id || !epVuoto(e)));
  };
  const nuovo = () => {
    if (aperto) chiudiEditor();
    const e = nuovoEpisodio(giorno === oggi ? oraOra() : "12:00");
    aggiornaGiorno(giorno, (eps) => [...eps.filter((x) => !epVuoto(x)), e]);
    setAperto(e.id); apertoRef.current = e.id;
  };
  const apri = (id) => {
    if (aperto === id) { chiudiEditor(); return; }
    if (aperto) aggiornaGiorno(giorno, (eps) => eps.filter((e) => e.id !== aperto || !epVuoto(e)));
    setAperto(id); apertoRef.current = id;
  };
  const cambiaGiorno = (d) => {
    if (aperto) {
      const vecchio = giorno, id = aperto;
      aggiornaGiorno(vecchio, (eps) => eps.filter((e) => e.id !== id || !epVuoto(e)));
      setAperto(null); apertoRef.current = null;
    }
    setGiorno(d);
  };

  const haDati = (d) => !!schede[d]?.episodi?.some((e) => !epVuoto(e)) || haArchivio(sRef.current[lunedi(d)]?.giorni?.[d]);

  const salvaMenu = async (t) => {
    if (t) await store.set("menu", t); else await store.del("menu");
    setMenuTesto(t);
  };

  /* --- esporta --- */
  const giorniEsp = useMemo(() => {
    if (!espOpen || !espDa || !espA || espDa > espA) return [];
    const out = [];
    for (let d = espDa; d <= espA && out.length < 400; d = addDays(d, 1)) {
      const eps = (schede[d]?.episodi || []).filter((e) => !epVuoto(e));
      if (eps.length) out.push({ d, eps });
    }
    return out;
  }, [espOpen, espDa, espA, schede]);

  const stampa = () => { try { window.print(); } catch (e) { /* niente */ } };

  /* --- backup e ripristino --- */
  const creaBackup = async () => {
    const tutto = {};
    const r = await store.list("");
    for (const k of r.keys) { try { tutto[k] = (await store.get(k)).value; } catch (e) { /* salta */ } }
    setBackupTesto(JSON.stringify(tutto));
    setBackupMsg("Backup pronto qui sopra. Copialo e mettilo al sicuro.");
    try { await navigator.clipboard.writeText(JSON.stringify(tutto)); setBackupMsg("Backup copiato negli appunti."); }
    catch (e) { /* resta da copiare a mano */ }
  };

  const backupInfo = useMemo(() => {
    if (!backupTesto.trim()) return null;
    let dati;
    try { dati = JSON.parse(backupTesto); } catch (e) { return { valido: false }; }
    if (!dati || typeof dati !== "object" || Array.isArray(dati)) return { valido: false };
    const chiavi = Object.keys(dati);
    const sch = chiavi.filter((k) => k.startsWith("scheda:")).length;
    const sett = chiavi.filter((k) => k.startsWith("settimana:")).length;
    if (!sch && !sett && !chiavi.includes("pesate") && !chiavi.includes("menu")) return { valido: false };
    return { valido: true, sch, sett };
  }, [backupTesto]);

  const ripristina = async () => {
    if (!backupInfo?.valido) { setBackupMsg("Questo non è un backup valido."); return; }
    const dati = JSON.parse(backupTesto);
    for (const [k, v] of Object.entries(dati)) { try { await store.set(k, String(v)); } catch (e) { /* salta */ } }
    setBackupMsg("Ripristinato. Riapro.");
    setTimeout(() => window.location.reload(), 700);
  };

  /* --- navigazione --- */
  const settSuccBloccata = addDays(lun, 7) > oggi;
  const settimanaPrec = () => cambiaGiorno(addDays(giorno, -7));
  const settimanaSucc = () => {
    if (settSuccBloccata) return;
    cambiaGiorno(addDays(giorno, 7) > oggi ? oggi : addDays(giorno, 7));
  };

  /* ---------------- render ---------------- */

  if (!pronto) return <div className="rg"><style>{CSS}</style><div className="rg-wrap"><div className="rg-empty" style={{ marginTop: 60 }}>Apro il registro.</div></div></div>;

  return (
    <div className="rg">
      <style>{CSS}</style>
      <div className="rg-wrap">

        <div className="rg-top">
          <div className="rg-eyebrow">
            <span className="rg-mark">Scheda</span>
            <div style={{ display: "flex", gap: 14 }}>
              {salvaMsg && <span className="rg-save">{salvaMsg}</span>}
              <button className="rg-tool" onClick={() => setMenuOpen(true)}>Menù</button>
              <button className="rg-tool" onClick={() => { if (aperto) chiudiEditor(); setEspOpen(true); }}>Esporta</button>
            </div>
          </div>
        </div>

        <div className="rg-card rg-week">
          <div className="rg-weekhead">
            <span className="rg-lab">{labelSettimana(lun)}</span>
          </div>
          <RigaSettimane lun={lun} oggi={oggi} giorno={giorno} haDati={haDati}
            onSeleziona={cambiaGiorno} onSposta={(dir) => (dir > 0 ? settimanaSucc() : settimanaPrec())}
            bloccataAvanti={settSuccBloccata} />
        </div>

        <div className="rg-daytitle">
          <h2>{fmtLungo(giorno)}</h2>
          {giorno === oggi ? <span className="rg-lab" style={{ color: "var(--acc)" }}>oggi</span>
            : <button className="rg-tool" onClick={() => cambiaGiorno(oggi)}>torna a oggi</button>}
        </div>

        <button className="rg-add" onClick={nuovo}>
          <span>+ Nuova riga</span>
          <span className="o">{giorno === oggi ? "adesso, " + oraOra() : "ore 12:00, poi la cambi"}</span>
        </button>

        <div className="rg-eps">
          {episodi.map((e) => {
            const ap = aperto === e.id;
            return (
              <div key={e.id} className={"rg-ep" + (ap ? " open" : "")}>
                <button className="rg-ephead" onClick={() => apri(e.id)} aria-expanded={ap}>
                  <Riassunto e={e} />
                </button>
                {ap && (
                  <Editor e={e} oggi={giorno === oggi}
                    set={(p) => aggiornaGiorno(giorno, (eps) => eps.map((x) => (x.id === e.id ? { ...x, ...p } : x)))}
                    chiudi={chiudiEditor}
                    elimina={() => { setAperto(null); apertoRef.current = null; aggiornaGiorno(giorno, (eps) => eps.filter((x) => x.id !== e.id)); }} />
                )}
              </div>
            );
          })}
        </div>

        {!episodi.length && !haArchivio(archivio) && (
          <div className="rg-vuotogiorno">Niente scritto per questo giorno.</div>
        )}

        {haArchivio(archivio) && <Archivio g={archivio} />}

        <button className="rg-footlink" onClick={() => { setDatiOpen(true); setBackupTesto(""); setBackupMsg(""); }}>
          Dati e backup
        </button>
        <div className="rg-foot">I dati restano su questo telefono.<br />Fai un backup ogni tanto.</div>
      </div>

      {menuOpen && <Menu testo={menuTesto} giorno={giorno} salva={salvaMenu} chiudi={() => setMenuOpen(false)} />}

      {datiOpen && (
        <div className="rg-ov" onClick={(e) => { if (e.target === e.currentTarget) setDatiOpen(false); }}>
          <div className="rg-modal">
            <div className="rg-eyebrow">
              <span className="rg-mark">Dati</span>
              <button className="rg-tool" onClick={() => setDatiOpen(false)}>Chiudi</button>
            </div>
            <div className="rg-field">
              <span className="rg-secthead" style={{ margin: 0 }}>Backup e ripristino</span>
              <span className="rg-hint">Il backup contiene tutto: la scheda, il menù, il vecchio registro e le vecchie pesate.</span>
              <textarea className="rg-ta" style={{ minHeight: 120, fontFamily: "var(--mono)", fontSize: 16 }}
                value={backupTesto} placeholder="Incolla qui un backup, oppure creane uno con il tasto sotto."
                onChange={(e) => { setBackupTesto(e.target.value); setBackupMsg(""); }} />
              {backupInfo && (backupInfo.valido
                ? <span className="rg-hint">{backupInfo.sch} giorni di scheda, {backupInfo.sett} settimane del vecchio registro.</span>
                : <span className="rg-hint" style={{ color: "var(--mark)" }}>Questo non è un backup valido.</span>)}
              {backupMsg && <span className="rg-hint" style={{ color: "var(--acc)" }}>{backupMsg}</span>}
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button className="rg-btn ghost" onClick={creaBackup}>Crea backup</button>
                <BottoneDue className="rg-btn ghost" etichetta="Ripristina" conferma="Sovrascrivo tutto?" onConferma={ripristina} />
              </div>
            </div>
          </div>
        </div>
      )}

      {espOpen && (
        <div className="rg-ov" onClick={(e) => { if (e.target === e.currentTarget) setEspOpen(false); }}>
          <div className="rg-modal">
            <div className="rg-eyebrow">
              <span className="rg-mark">Esporta la scheda</span>
              <button className="rg-tool" onClick={() => setEspOpen(false)}>Chiudi</button>
            </div>
            <div className="rg-due">
              <div className="rg-field">
                <label className="rg-lab" htmlFor="eda">Dal</label>
                <input id="eda" className="rg-in" type="date" value={espDa} max={oggi} onChange={(e) => setEspDa(e.target.value)} />
              </div>
              <div className="rg-field">
                <label className="rg-lab" htmlFor="ea">Al</label>
                <input id="ea" className="rg-in" type="date" value={espA} max={oggi} onChange={(e) => setEspA(e.target.value)} />
              </div>
            </div>
            <span className="rg-hint">
              Un giorno per pagina, come la scheda di carta. Dal foglio di stampa puoi salvare il PDF
              (su iPhone: tasto condividi, poi Salva su File).
            </span>
            <button className="rg-btn" disabled={!giorniEsp.length} onClick={stampa}>Stampa o salva PDF</button>
            {giorniEsp.length
              ? <div className="rg-anteprima">{giorniEsp.map(({ d, eps }) => <SchedaGiorno key={d} d={d} episodi={eps} />)}</div>
              : <div className="rg-empty">Nessuna voce in questo periodo.</div>}
          </div>
        </div>
      )}

      {espOpen && (
        <div className="rg-print" aria-hidden="true">
          {giorniEsp.map(({ d, eps }) => <SchedaGiorno key={d} d={d} episodi={eps} />)}
        </div>
      )}
    </div>
  );
}
