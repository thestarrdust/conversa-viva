
/* ================= voz e som ambiente  ================= */
const paraVoz = texto => puro(texto).replace(/\*[^*]*\*/g, " ").replace(/\p{Extended_Pictographic}|\uFE0F/gu, " ").replace(/\bk{3,}\b/gi, " rá rá rá ").replace(/\bvc\b/gi, "você").replace(/\bvcs\b/gi, "vocês").replace(/\btbm\b/gi, "também").replace(/\bpq\b/gi, "porque").replace(/\s+/g, " ").trim();
function vozDoAparelho(x, p) {
  return new Promise(ok => {
    if (!("speechSynthesis" in window)) return ok();
    try {
      const v = speechSynthesis.getVoices().filter(v => /^pt/i.test(v.lang)), br = v.filter(v => /br/i.test(v.lang)), l = br.length ? br : v, u = new SpeechSynthesisUtterance(x);
      u.lang = "pt-BR"; if (l.length) u.voice = l[(p.c - 1) % l.length];
      u.pitch = p.tom ?? [1, .75, 1.3, .6, 1.5, .9, 1.15][(p.c - 1) % 7]; u.rate = 1.06; u.onend = u.onerror = ok; speechSynthesis.speak(u); setTimeout(ok, 2500 + x.length * 110);
    } catch (e) { console.warn(e); ok(); }
  });
}
/* Voz clonada: o Fish Audio lê a fala imitando a amostra que você deu para a pessoa. Só usa o modelo gratuito, nunca o pago. */
const chaveVoz = p => semAcento(nomeDe(p)), vozDe = p => { const v = PD.vozes?.[chaveVoz(p)]; return v && !v.x ? v : null; }, temVoz = p => !!(PD.fk && vozDe(p));
let vozErro = "", wavSempre = false; const audios = new Map(); // áudios já feitos, só enquanto a página está aberta
const bytes = u => Uint8Array.from(atob(u.split(",")[1]), c => c.charCodeAt(0));
function msgpack(v) { // o formato em que o serviço aceita áudio junto do texto
  const o = [], T = new TextEncoder(), n32 = n => [n >>> 24, n >>> 16 & 255, n >>> 8 & 255, n & 255];
  const f = v => {
    if (typeof v === "string") { const b = T.encode(v); o.push([0xdb, ...n32(b.length)], b); } else if (typeof v === "boolean") o.push([v ? 0xc3 : 0xc2]);
    else if (typeof v === "number") o.push([0xce, ...n32(v)]); else if (v instanceof Uint8Array) o.push([0xc6, ...n32(v.length)], v);
    else if (Array.isArray(v)) { o.push([0xdd, ...n32(v.length)]); v.forEach(f); } else { const e = Object.entries(v); o.push([0xdf, ...n32(e.length)]); for (const [k, x] of e) { f(k); f(x); } }
  };
  f(v); return new Blob(o.map(x => x instanceof Uint8Array ? x : new Uint8Array(x)));
}
const abrirAudio = b => new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 24000).decodeAudioData(b); // já sai em 24 kHz
const mono = a => { const m = new Float32Array(a.length); for (let c = 0; c < a.numberOfChannels; c++) { const d = a.getChannelData(c); for (let i = 0; i < m.length; i++) m[i] += d[i] / a.numberOfChannels; } return m; };
function wav(m, taxa) {
  const b = new ArrayBuffer(44 + m.length * 2), d = new DataView(b), t = (i, s) => [...s].forEach((c, k) => d.setUint8(i + k, c.charCodeAt(0)));
  t(0, "RIFF"); d.setUint32(4, 36 + m.length * 2, true); t(8, "WAVEfmt "); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, taxa, true); d.setUint32(28, taxa * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); t(36, "data"); d.setUint32(40, m.length * 2, true);
  for (let i = 0; i < m.length; i++) d.setInt16(44 + i * 2, limite(m[i], -1, 1) * 32767, true);
  return new Uint8Array(b);
}
const pedirVoz = corpo => new Promise(ok => { // XMLHttpRequest: o fetch desta página passa por um intermediário, que não deve ver a chave
  const x = new XMLHttpRequest(); x.open("POST", "https://api.fish.audio/v1/tts"); x.responseType = "arraybuffer"; x.timeout = 60000;
  x.setRequestHeader("authorization", "Bearer " + PD.fk); x.setRequestHeader("content-type", "application/msgpack"); x.setRequestHeader("model", "s3-pro-free");
  x.onload = () => ok({ s: x.status, b: x.response, h: x.getResponseHeader("content-type") }); x.onerror = x.ontimeout = () => ok({ s: 0 }); x.send(msgpack(corpo));
});
async function criarVoz(x, p) { // devolve o endereço do áudio pronto, ou null
  const v = vozDe(p), base = { text: x.slice(0, 500), format: "mp3", mp3_bitrate: 64, normalize: true };
  const com = async w => v.id ? { ...base, reference_id: v.id } : { ...base, references: [{ audio: w ? wav(mono(await abrirAudio(bytes(v.a).buffer)), 24000) : bytes(v.a), text: v.t }] };
  let r = await pedirVoz(await com(wavSempre));
  if (r.s === 400 && !v.id && !wavSempre) { r = await pedirVoz(await com(true)); if (r.s === 200) wavSempre = true; }
  if (r.s === 429) { await espera(3000); r = await pedirVoz(await com(wavSempre)); }
  if (r.s === 200 && r.b?.byteLength > 200) { vozErro = ""; return URL.createObjectURL(new Blob([r.b], { type: "audio/mpeg" })); }
  vozErro = r.s === 401 || r.s === 403 ? "O Fish Audio não aceitou a chave." : r.s === 402 ? "O modelo gratuito do Fish Audio não está mais liberado para esta conta." : r.s === 429 ? "O Fish Audio pediu para ir mais devagar." : r.s === 0 ? "Sem conexão com o Fish Audio." : v.id && r.s === 404 ? "O Fish Audio não achou essa voz." : r.s === 400 ? "O Fish Audio não aceitou a amostra desta voz." : "O Fish Audio não respondeu.";
  return null;
}
let filaVoz = Promise.resolve(), vezVoz = 0, noAr = null;
const somPreso = () => navigator.userActivation ? !navigator.userActivation.hasBeenActive : false; // o navegador só solta o som depois de um toque dentro do painel
function calar() { vezVoz++; filaVoz = Promise.resolve(); window.speechSynthesis?.cancel(); if (noAr) { noAr.a.pause(); noAr.ok(); noAr = null; } }
const tocarAudio = u => new Promise(ok => { const a = new Audio(u); noAr = { a, ok }; a.onended = a.onerror = () => { noAr = null; ok(); }; a.play().catch(() => { noAr = null; ok(); }); });
function dizerEmVoz(texto, p, id) { // cada fala espera a anterior terminar, mas o áudio já vai sendo preparado
  const x = paraVoz(texto); if (!x || !p) return; const minha = vezVoz, k = id != null ? id + "|" + x : null;
  const pronto = !temVoz(p) ? null : (k && audios.get(k)) || criarVoz(x, p).catch(e => { console.warn(e); return null; });
  if (k && pronto) { audios.set(k, pronto); pronto.then(u => { if (!u) audios.delete(k); }); if (audios.size > 30) audios.delete(audios.keys().next().value); }
  return filaVoz = filaVoz.then(async () => { if (minha !== vezVoz) return; const u = await pronto; if (minha !== vezVoz) return; return u ? tocarAudio(u) : vozDoAparelho(x, p); });
}
const falarVoz = (texto, p, id) => { if (cfg("voz")) dizerEmVoz(texto, p, id); };
// deixa a amostra pequena para não pesar no save (uns 50 KB)
async function amostra(arq) {
  const a = await abrirAudio(await arq.arrayBuffer()), s = a.duration; if (s < 5) throw Error("Muito curto. Use de 10 a 20 segundos."); if (s > 25) throw Error("Muito longo. Use de 10 a 20 segundos.");
  const m = mono(a), tipo = ["audio/webm;codecs=opus", "audio/ogg;codecs=opus", "audio/mp4"].find(t => window.MediaRecorder?.isTypeSupported(t)); if (!tipo) throw Error("Este navegador não consegue preparar o áudio.");
  const c = new AudioContext(); await c.resume(); const b = c.createBuffer(1, m.length, a.sampleRate); b.copyToChannel(m, 0); const f = c.createBufferSource(), d = c.createMediaStreamDestination(); f.buffer = b; f.connect(d);
  const g = new MediaRecorder(d.stream, { mimeType: tipo, audioBitsPerSecond: 24000 }), l = []; g.ondataavailable = e => l.push(e.data);
  const fim = new Promise(ok => { g.onstop = ok; }); g.start(); f.start(); f.onended = () => setTimeout(() => g.stop(), 150); await fim; c.close();
  return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok("data:audio/webm;base64," + r.result.split(",").pop()); r.onerror = no; r.readAsDataURL(new Blob(l)); });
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
