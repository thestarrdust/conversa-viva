
/* ================= voz e som ambiente (feitos no próprio aparelho, sem baixar nada) ================= */
function falarVoz(texto, p) {
  if (!cfg("voz") || !("speechSynthesis" in window)) return;
  const x = puro(texto).replace(/\*[^*]*\*/g, " ").replace(/\p{Extended_Pictographic}|\uFE0F/gu, " ").replace(/\bk{3,}\b/gi, " rá rá rá ").replace(/\bvc\b/gi, "você").replace(/\bvcs\b/gi, "vocês").replace(/\btbm\b/gi, "também").replace(/\bpq\b/gi, "porque").replace(/\s+/g, " ").trim();
  if (!x) return;
  try {
    const v = speechSynthesis.getVoices().filter(v => /^pt/i.test(v.lang)), br = v.filter(v => /br/i.test(v.lang)), l = br.length ? br : v, u = new SpeechSynthesisUtterance(x);
    u.lang = "pt-BR"; if (l.length) u.voice = l[(p.c - 1) % l.length];
    u.pitch = p.tom ?? [1, .75, 1.3, .6, 1.5, .9, 1.15][(p.c - 1) % 7]; u.rate = 1.06; speechSynthesis.speak(u);
  } catch (e) { console.warn(e); }
}
let caixaSom = null, tocando = null;
function tipoDeSom() {
  const c = S.cena, h = c.hora || horaReal(), noite = h === "noite" || h === "madrugada";
  if (cfg("modo") === "cel") return "";
  if (c.clima === "chuva" || c.clima === "tempestade") return "chuva";
  if (c.clima === "frio" && !["festa", "bar"].includes(c.lugar)) return "vento";
  return { praia: "mar", festa: "festa", bar: "gente", cafe: "gente", restaurante: "gente", shopping: "gente", rua: "cidade", carro: "cidade", parque: noite ? "grilos" : "vento" }[c.lugar] || (noite ? "grilos" : "");
}
function amostras(tipo, sr) {
  const dur = tipo === "festa" ? 60 / 124 * 8 : 8, n = Math.floor(sr * dur), d = new Float32Array(n), r = () => Math.random() * 2 - 1;
  let grave = 0, a = 0, b = 0, c = 0; const vozes = [0, 1, 2, 3, 4].map(() => [Math.floor(2 + Math.random() * 4) * 4, Math.random() * 6.28, Math.floor(1 + Math.random() * 3)]);
  for (let i = 0; i < n; i++) {
    const t = i / sr, f = t / dur * 6.28318, w = r(); grave = grave * .985 + w * .12; let x = 0; // f completa voltas inteiras: o som emenda sem estalo
    if (tipo === "chuva") { a += (w - a) * .5; x = a * .3 + grave * .12 + (Math.random() < .0008 ? r() * .4 : 0); }
    else if (tipo === "mar") { a += (w - a) * .18; x = (grave * .55 + a * .4) * (.25 + .75 * Math.pow(.5 - .5 * Math.cos(f), 2)); }
    else if (tipo === "vento") { a += (w - a) * (.035 + .02 * Math.sin(f * 2)); b += (a - b) * .2; x = b * 2.1 * (.6 + .3 * Math.sin(f * 3 + 1)); }
    else if (tipo === "cidade") { a += (grave - a) * .05; x = a * 1.5 * (.7 + .3 * Math.sin(f)) + grave * .05; }
    else if (tipo === "grilos") { const g = (t * 1.25) % 1, p = g < .32 ? Math.max(0, Math.sin(g * 150)) : 0; x = Math.sin(t * 6.28318 * 4300) * p * .09 + grave * .03; }
    else if (tipo === "gente") { let s = 0; for (const [k, o, q] of vozes) s += Math.pow(Math.max(0, Math.sin(f * k * 3 + o)), 2) * Math.max(0, Math.sin(f * q + o)); a += (w - a) * .11; b += (a - b) * .11; c += (b - c) * .01; x = (b - c) * (.35 + s * .85) * 1.7; }
    else if (tipo === "festa") { const p = (t * 124 / 60) % 1 * 60 / 124; x = Math.sin(6.28318 * (48 * p + 5 * (1 - Math.exp(-p * 28)))) * Math.exp(-p * 9) * .7; a += (w - a) * .06; x += a * .25; }
    d[i] = x;
  }
  const j = Math.floor(sr * .15); for (let i = 0; i < j; i++) d[n - j + i] = d[n - j + i] * (1 - i / j) + d[i] * 0; // some no fim
  for (let i = 0; i < j; i++) d[i] *= i / j;
  return d;
}
function pararSom() { try { tocando?.g.gain.setTargetAtTime(0, caixaSom.currentTime, .4); const x = tocando; setTimeout(() => { try { x?.f.stop(); } catch (e) { /* já parou */ } }, 1800); } catch (e) { /* nada tocando */ } tocando = null; }
function tocarSom() {
  const tipo = cfg("som") ? tipoDeSom() : "";
  if (tocando?.tipo === tipo) return; pararSom(); if (!tipo) return;
  try {
    caixaSom = caixaSom || new (window.AudioContext || window.webkitAudioContext)(); caixaSom.resume?.();
    const sr = 22050, dados = amostras(tipo, sr), bf = caixaSom.createBuffer(1, dados.length, sr); bf.copyToChannel(dados, 0);
    const f = caixaSom.createBufferSource(), g = caixaSom.createGain(); f.buffer = bf; f.loop = true; g.gain.value = 0;
    f.connect(g); g.connect(caixaSom.destination); f.start(); g.gain.setTargetAtTime(S.cfg.vol ?? .35, caixaSom.currentTime, 1);
    tocando = { tipo, f, g };
  } catch (e) { console.warn("som:", e); }
}
