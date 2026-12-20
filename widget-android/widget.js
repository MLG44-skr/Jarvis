// Español: słówko dnia i seria nauki. Przycisk "Zrobione" liczy serię dni.
const WORDS = [["hola", "cześć"], ["adiós", "żegnaj"], ["gracias", "dziękuję"], ["la casa", "dom"], ["el agua", "woda"], ["el pan", "chleb"], ["el café", "kawa"], ["la leche", "mleko"], ["el libro", "książka"], ["el amigo", "przyjaciel"], ["ciudad", "miasto"], ["la calle", "ulica"], ["comer", "jeść"], ["beber", "pić"], ["hablar", "mówić"], ["vivir", "mieszkać"], ["trabajo", "praca"], ["familia", "rodzina"], ["madre", "matka"], ["padre", "ojciec"], ["hermano", "brat"], ["azul", "niebieski"], ["rojo", "czerwony"], ["grande", "duży"], ["pequeño", "mały"], ["bueno", "dobry"], ["hoy", "dzisiaj"], ["mañana", "jutro"], ["ayer", "wczoraj"], ["siempre", "zawsze"], ["nunca", "nigdy"], ["mucho", "dużo"], ["tiempo", "czas"], ["el viaje", "podróż"], ["la playa", "plaża"], ["estación", "dworzec"]];
const M = Modifier, P = ColorProvider;
const K = { ground: P("#E8F3FF", "#10263A"), ink: P("#0B2A44", "#EAF4FF"), soft: P("#42627F", "#A9C2D8"), box: P("#D2E8FB", "#183650"), line: P("#5B7C99", "#6E8BA6"), accent: P("#1B6FB5", "#8CC8FF"), onAccent: P("#FFFFFF", "#0E2336"), track: P("#B6D3EE", "#2C4B66") };
const { Bold, SemiBold, Medium, Normal } = FontWeight;
// DATES AND COUNTS (from start.js)
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const dayOfYear = day => day - dayAt(partsOf(day).year, 1, 1) + 1;
const streak = (markOf, today) => { if (markOf(today) === false) return 0; let n = 0; for (let day = markOf(today) ? today : today - 1; markOf(day) && n < 3660; day--) n++; return n; };
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
// SYSTEM
const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const fit = (lo, hi) => ({ autoSize: TextAutoSize.StepBased({ minFontSize: Math.min(lo, hi), maxFontSize: hi }) });
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...more });
const heroSize = (value, room, most = 34) => [48, 34, 28].find(s => s <= most && [...String(value)].reduce((w, c) => w + (/[a-z .,:]/.test(c) ? 0.52 : c > "\u2E7F" ? 1 : 0.6), 0) * s <= room * 0.92) ?? 20;
const pill = (text, onClick, fill, ink, m = M, high = 40) => Button(m.height(high), { onClick, shape: CircleShape, colors: ButtonDefaults.buttonColors({ containerColor: fill, contentColor: ink }), contentPadding: PaddingValues({ horizontal: 12 }) }, say(text, 15, SemiBold, ink, M, fit(11, 15)));
const quiet = (text, onClick, m = M, high = 36, icon) => OutlinedButton(m.height(high), { onClick, shape: CircleShape, border: BorderStroke(1, K.line), colors: ButtonDefaults.outlinedButtonColors({ contentColor: K.ink }), contentPadding: PaddingValues({ horizontal: 12 }) }, icon ? [Icon(icon, M.size(20), { bold: true }), Spacer(M.width(6))] : null, say(text, 15, Medium, K.ink, M, fit(11, 15)));
const tag = (text, width, lit = true, size = 13) => Box(M.width(width).heightIn({ min: size > 13 ? 36 : 30 }).background(lit ? K.accent : K.box, RoundedCornerShape(10)), { contentAlignment: Alignment.Center }, say(text, size, Bold, lit ? K.onAccent : K.ink, M, fit(11, size)));
const fits = (room, pitch, ctx) => Math.max(1, Math.floor(room / (pitch * Math.min(ctx.fontScale, 1.2)) + (ctx.fontScale > 1 ? 0.15 : 0)));

widget = {
  initialState: { log: {} },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    done(ctx) {
      const today = dayOf(ctx.now, ctx.timeZone), log = ctx.state.log;
      if (log[today]) delete log[today]; else log[today] = 1;
      Object.keys(log).forEach(k => { if (+k < today - 200) delete log[k]; });
    },
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, E = edge(ctx), room = W - 2 * E, today = dayOf(ctx.now, ctx.timeZone), log = ctx.state.log;
    const ok = !!log[today], n = streak(d => (log[d] ? true : undefined), today), w = WORDS[dayOfYear(today) % WORDS.length];
    const short = W < 300 || H < 200, seria = short ? "Seria " + n : "Seria: " + n + (n === 1 ? " dzień" : " dni");
    const streakTag = tag(seria, Math.ceil(seria.length * 7.6 * Math.min(ctx.fontScale, 1.3)) + 24);
    const page = M.fillMaxSize().padding({ horizontal: E, vertical: E }), middle = { verticalAlignment: Alignment.CenterVertically };
    const act = (m, high) => (ok ? quiet(short ? "Cofnij" : "Zrobione", action("done"), m, high, short ? null : "check") : pill(short ? "Zrobione" : "Zrobione dziś", action("done"), K.accent, K.onAccent, m, high));
    const hs = most => heroSize(w[0], room, most);
    const word = (most, m) => Column(m, { verticalArrangement: Arrangement.spacedBy(6) }, say(w[0], hs(most), Bold, K.ink, M, fit(20, hs(most))), say(w[1], 15, Normal, K.soft, M, fit(12, 15)));
    const root = (...kids) => Surface({ color: K.ground, contentColor: K.ink }, ...kids);
    if (f === "small") return root(Column(page, streakTag, H < 170 ? null : Spacer(M.height(4)), word(28, M), Spacer(M.weight(1)), act(M.fillMaxWidth(), H < 190 ? 32 : 44)));
    if (f === "wide") {
      if (H < 130) { const bw = Math.min(140, Math.round(W * 0.42)); return root(Row(page, { ...middle, horizontalArrangement: Arrangement.spacedBy(12) }, word(28, M.weight(1)), Column({ verticalArrangement: Arrangement.spacedBy(4), horizontalAlignment: Alignment.End }, streakTag, act(M.size(bw, 32), 32)))); }
      if (H < 200) { const bw = Math.min(150, Math.round(W * 0.42)); return root(Row(page, { ...middle, horizontalArrangement: Arrangement.spacedBy(12) }, Column(M.weight(1), { verticalArrangement: Arrangement.spacedBy(6) }, streakTag, word(28, M)), act(M.size(bw, 40), 40))); }
      return root(Column(page, streakTag, Spacer(M.height(8)), word(34, M), Spacer(M.weight(1)), act(M.fillMaxWidth(), 44)));
    }
    // tall, large: 4 or 3 rows of days, and under them the next words in the room that is left
    const cols = W >= 300 ? 14 : 7, pitch = 1.3 * room / (cols + 0.3 * (cols - 1)), base = cols === 7 ? 4 : 3, rp = room >= 200 ? 40 : 50;
    const avail = H - 2 * E - 118 - 23 - 52 - 8, roomList = avail - base * pitch - 24, useList = roomList >= 3 * rp * Math.min(ctx.fontScale, 1.2);
    const rows = useList ? base : Math.max(0, Math.min(14, Math.floor(avail / pitch))), N = rows * cols, k = fits(roomList, rp, ctx);
    const data = Array.from({ length: N }, (_, i) => (log[today - (N - 1 - i)] ? 1 : 0));
    const next = Array.from({ length: 14 }, (_, i) => WORDS[(dayOfYear(today) + 1 + i) % WORDS.length]);
    const rowOf = x => (room >= 200
      ? Row(M.fillMaxWidth().fillParentMaxHeight(1 / k), { ...middle, horizontalArrangement: Arrangement.spacedBy(8) }, say(x[0], 15, SemiBold, K.ink, M.weight(1)), say(x[1], 15, Normal, K.soft))
      : Column(M.fillMaxWidth().fillParentMaxHeight(1 / k), { verticalArrangement: Arrangement.Center }, say(x[0], 15, SemiBold, K.ink), say(x[1], 13, Normal, K.soft)));
    const list = Column(M.weight(1).padding({ top: 12 }), say("Następne słówka", 13, Normal, K.soft, M, fit(11, 13)), Spacer(M.height(8)), LazyColumn(M.weight(1), items(next, { key: x => x[0] }, rowOf)));
    return root(Column(page, streakTag, Spacer(M.height(12)), word(34, M), Spacer(M.height(14)),
      rows ? [say("Ostatnie dni", 13, Normal, K.soft), Spacer(M.height(8)), Dots(M.fillMaxWidth(), { data, columns: cols, gap: 0.3, color: K.accent, empty: K.track, today: N - 1 })] : null,
      useList ? list : Spacer(M.weight(1)), Spacer(M.height(8)), act(M.fillMaxWidth(), 44)));
  },
};
