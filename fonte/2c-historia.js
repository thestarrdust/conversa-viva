
/* ================= a mesma história em outras conversas =================
   O personagem principal guarda a lista das conversas dele (cvt), cada uma com um resumo curto do que as pessoas vão lembrar.
   As que você marca como a mesma história leem os resumos umas das outras. Quem não estava não fica sabendo. */
const LINHAS_DE = p => { // o que cada pessoa sente por você e pelas outras, pelo nome (os números mudam de uma conversa para outra)
  const af = {}, rel = {};
  for (const a of p) { if (a.af != null) af[semAcento(nomeDe(a))] = a.af; for (const b of p) if (a !== b && relDe(a, b)) rel[semAcento(nomeDe(a)) + ">" + semAcento(nomeDe(b))] = relDe(a, b); }
  return { af, rel };
};
const tituloDaqui = () => {
  const n = String(oc.thread.name || "").trim(), g = S.gente.filter(p => p.id !== "m").map(nomeB);
  return n && !/^(unnamed|sem nome|untitled|new chat)/i.test(n) ? n.slice(0, 50) : g.length ? `com ${eDe(g.slice(0, 4))}${g.length > 4 ? " e outros" : ""}` : "a dois";
};
const conversas = () => Object.entries(PD.cvt || {}).filter(([k, v]) => k !== S.tid && !v.x).map(([k, v]) => ({ k, ...v })).sort((a, b) => b.q - a.q);
const outras = () => S.hist ? conversas().filter(c => c.on) : [];
const anotarLista = (k, e) => noPersonagem(d => { d.cvt = { ...d.cvt, [k]: { ...e, w: Date.now() } }; });
const estavaLa = (h, p) => h.p.some(n => semAcento(n) === semAcento(nomeDe(p)));
const visiveis = () => oc.thread.messages.filter(m => !(m.hiddenFrom || []).includes("ai") && puro(m.content));
const quemParticipa = l => { const f = new Set(l.map(autorDe).filter(Boolean)); return S.gente.filter(p => f.has(p) || p.aqui !== false).map(nomeDe); };
const ultimasFalas = (l, de = 0) => l.slice(Math.max(de, l.length - 8)).filter(m => !m.customData?.so).map(m => rotuloFala(m) + puro(m.content).slice(0, 140)).join("\n").slice(-900);
const fimDe = (t, n) => { t = String(t || ""); if (t.length <= n) return t; const c = t.slice(-n), k = c.indexOf("\n"); return k < 0 ? c : c.slice(k + 1); };

// deixa esta conversa na lista do personagem; desmarcada, com um resumo simples, para valer na hora se você marcar de outro lugar
function registrar() {
  S.tid ||= novoId(); const t = PD.cvt?.[S.tid];
  if (travado()) { if (t && !t.x) anotarLista(S.tid, { x: 1 }); return; }
  if (S.hist) return;
  const l = visiveis(), e = { q: Date.now(), n: tituloDaqui(), p: quemParticipa(l), on: false, m: S.hm || fimDe(S.memoria, 900), u: ultimasFalas(l) };
  if (!t || ["n", "p", "on", "m", "u"].some(x => JSON.stringify(t[x]) !== JSON.stringify(e[x]))) anotarLista(S.tid, e);
}
// atualiza o que as outras conversas marcadas vão saber desta
function publicar() {
  if (!S.hist || travado()) return;
  S.tid ||= novoId();
  const l = visiveis(), k = S.hk ? l.findIndex(m => m.id === S.hk) + 1 : 0;
  const e = { q: Date.now(), n: tituloDaqui(), p: quemParticipa(l), on: true, m: S.hm || fimDe(S.memoria, 900), u: ultimasFalas(l, k), f: S.fatos.filter(f => !f.ns).slice(-8).map(f => f.t), ...LINHAS_DE(S.gente) };
  S.hq = e.q; anotarLista(S.tid, e);
}
let anotando = false;
async function manterHistoria(forcar) { // de tempos em tempos, refaz o resumo curto
  if (!S.hist || anotando || travado()) return;
  const l = visiveis(), i = S.hk ? l.findIndex(m => m.id === S.hk) : -1, novas = l.slice(i < 0 ? -60 : i + 1);
  if (novas.length < (forcar ? 1 : 10)) return publicar();
  anotando = true;
  try {
    const r = await ia(`Você anota o que as pessoas desta conversa vão lembrar quando se encontrarem de novo.\n\n# O QUE JÁ ESTAVA ANOTADO\n${S.hm || S.memoria.slice(0, 1800) || "(nada)"}\n\n# O QUE ACONTECEU DEPOIS\n${roteiro(novas, null, S.gente, 320).slice(-7000)}\n\n# TAREFA\nReescreva as anotações em português, em até 6 tópicos curtos começando com "- ", só com o que importa para o próximo encontro: o que aconteceu, o que combinaram, brigas, novidades. Não invente nada. Quando algo só foi visto ou contado para algumas pessoas, termine com quem sabe, assim: (só Fulano e Beltrano sabem). Responda só com os tópicos.`, "-");
    if (r.length > 20 && !(menores().length && intimo(r))) { S.hp = { m: S.hm || "", k: S.hk || null }; S.hm = r.slice(0, 900); S.hk = l.at(-1).id; }
  } catch (e) { console.error("Conversa Viva:", e); } finally { anotando = false; }
  publicar(); salvar();
}
// texto que vai no pedido: só entram as conversas em que quem vai falar estava
function outrasConversas(foco) {
  const t = []; let tot = 0;
  for (const h of outras().slice(0, 5)) {
    if (foco && !estavaLa(h, foco)) continue;
    const faltou = foco ? [] : presentes().filter(p => !estavaLa(h, p)).map(nomeB);
    if (!foco && faltou.length === presentes().length) continue;
    const x = `## Conversa ${/^(com|a dois)\b/.test(h.n) ? h.n : `“${h.n}”`} (estavam: ${eDe([...h.p.map(bonito), nomeEu()])}${faltou.length ? `; ${eDe(faltou)} não ${faltou.length > 1 ? "estavam e não sabem" : "estava e não sabe"}` : ""})\n${[h.m, h.f?.length ? "Para lembrar: " + h.f.join("; ") + "." : "", h.u && t.length < 2 ? "Últimas falas:\n" + h.u : ""].filter(Boolean).join("\n")}`;
    if (tot + x.length > 3000 && t.length) break; tot += x.length; t.push(x.slice(0, 2200));
  }
  return t.join("\n\n");
}
// carinho e relações vividos em outra conversa depois da última vez que esta foi usada
function trazerSentimentos() {
  const l = outras().filter(h => h.q > Math.max(S.hq || 0, S.hv || 0)); if (!l.length) return false; let mudou = false;
  S.hv = l[0].q;
  for (const a of S.gente) {
    const ka = semAcento(nomeDe(a)), h = l.find(h => h.af?.[ka] != null); if (h && a.af !== h.af[ka]) { a.af = h.af[ka]; mudou = true; }
    for (const b of S.gente) if (a !== b) { const kr = ka + ">" + semAcento(nomeDe(b)), k = a.id + ">" + b.id, r = l.find(h => h.rel?.[kr])?.rel[kr]; if (r && S.rel[k] !== r) { S.rel[k] = r; mudou = true; } }
  }
  return mudou;
}
function chegouPD() { // chamado quando chega a cópia mais nova do personagem: outra conversa pode ter marcado ou desmarcado esta
  const t = iniciou && PD.cvt?.[S.tid];
  if (t && !!t.on !== !!S.hist) { S.hist = !!t.on; depois(S.hist ? publicar : salvar); }
  if (S.hist) trazerSentimentos();
}
function dividirHistoria(liga) { // marca ou desmarca esta conversa
  S.hist = liga; if (!liga) return registrar();
  trazerSentimentos(); publicar(); return manterHistoria(true);
}
function marcarConversa(k, liga) { // marca ou desmarca qualquer conversa do mesmo personagem, sem precisar abrir
  if (k === S.tid) return dividirHistoria(liga);
  const t = PD.cvt?.[k]; if (t) anotarLista(k, { ...t, on: liga });
  if (liga && !S.hist) return dividirHistoria(true); // se outra é da mesma história, esta também é
}
