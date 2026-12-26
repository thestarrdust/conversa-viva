// =====================================================================
//  CONVERSA VIVA — código personalizado para o Perchance (ai-character-chat)
//  Quem carrega este arquivo é o trecho curto que fica no campo "custom code" do personagem.
//  Quase tudo se ajusta no painel, dentro da conversa (mais > painel). Aqui ficam só os padrões:
// =====================================================================
const PADRAO = {
  quem: "auto",      // quem responde em grupo: "auto" (quem fizer sentido), "manual" (só quem você tocar) ou "perchance" (jeito original)
  falas: 2,          // no automático, até quantas falas por rodada (1 a 4)
  modo: "vivo",      // "vivo" = cara a cara · "cel" = mensagens de celular
  tema: "whats",     // whats, claro, roxo, insta, pagina
  sug: true,         // sugestões do que você pode dizer
  humor: true,       // humor, afeto, lembranças e relação entre as pessoas
  volta: true,       // o que ficou em aberto volta depois, com consequência
  reac: true,        // reações com emoji
  cenaAuto: true,    // o cenário acompanha a história sozinho
  fundo: true,       // cenário desenhado atrás da conversa (não gasta internet)
  anima: true,       // cenário com movimento
  hora: false,       // mostra a hora nas mensagens
  voz: false,        // lê as falas em voz alta
  som: false,        // som ambiente
  presenca: true,    // quem se despede vai embora de verdade (dá para chamar de volta)
  silencio: false,   // alguém puxa assunto se ninguém falar nada
  limpeza: true,     // corta falas de outra pessoa e frases de robô
};

const VERSAO = 15;

/* ================= relógio =================
   Este código roda num quadro escondido da página, e o navegador atrasa os relógios de quadros escondidos para uma volta
   por segundo: cada passo (enviar, mostrar a resposta, guardar) esperava até 1 s à toa, inclusive os passos do Perchance.
   Enquanto algo está acontecendo, um segundo relógio, fora do quadro, avisa na hora certa. Parado, ele não gasta nada.
   O relógio normal continua valendo: o que tocar primeiro vence, então nada depende só do segundo. */
const relogio = (() => {
  const nativo = window.setTimeout.bind(window), cancelar = window.clearTimeout.bind(window), marcados = new Map(); let fora = null, ate = 0;
  const tocar = id => { const t = marcados.get(id); if (!t) return; marcados.delete(id); cancelar(id); t.f(...t.a); };
  const mandar = (id, t) => { const falta = t.fim - Date.now(); if (!t.foi && falta < 5000) { t.foi = true; fora.postMessage([id, Math.max(0, falta)]); } };
  try {
    fora = new Worker(URL.createObjectURL(new Blob(["onmessage=e=>setTimeout(()=>postMessage(e.data[0]),e.data[1])"], { type: "text/javascript" })));
    fora.onmessage = e => tocar(e.data); fora.onerror = () => { fora = null; };
    window.setTimeout = (f, ms, ...a) => {
      if (typeof f !== "function") return nativo(f, ms, ...a);
      const id = nativo(() => tocar(id), ms), t = { f, a, fim: Date.now() + (+ms || 0) }; marcados.set(id, t);
      if (fora && Date.now() < ate) mandar(id, t);
      return id;
    };
    window.clearTimeout = id => { marcados.delete(id); cancelar(id); };
  } catch (e) { fora = null; }
  return { // acelera por alguns segundos, inclusive o que já estava marcado
    acelerar() { if (!fora || document.hidden) return; ate = Date.now() + 5000; for (const [id, t] of marcados) mandar(id, t); },
  };
})();

/* ================= utilidades ================= */
const espera = ms => { relogio.acelerar(); return new Promise(r => setTimeout(r, ms)); };
const copia = o => JSON.parse(JSON.stringify(o ?? null));
const sorteia = l => l[Math.floor(Math.random() * l.length)];
const limite = (n, a, b) => Math.max(a, Math.min(b, n));
const semAcento = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const bonito = n => String(n || "").trim().replace(/^\p{Ll}/u, c => c.toUpperCase());
// deixa um texto seguro para entrar no HTML da mensagem
const esc = s => String(s ?? "").replace(/\s+/g, " ").replace(/[&<>"'~`*_\[\]\\]/g, c => "&#" + c.charCodeAt(0) + ";");
const base64 = t => { let b = ""; for (const x of new TextEncoder().encode(t)) b += String.fromCharCode(x); return btoa(b); };
const svgUrl = t => "data:image/svg+xml;base64," + base64(t);
const novoId = () => Math.random().toString(36).slice(2, 10);

// marca invisível que os botões colocam no fim da sua mensagem para dizer quem deve responder
const [ZERO, UM, FIM] = [8203, 8204, 8291].map(c => String.fromCharCode(c));
const marca = n => FIM + [...n.toString(2).padStart(6, "0")].map(b => b === "1" ? UM : ZERO).join("") + FIM;
const RE_MARCA = /\u2063([\u200B\u200C]{6})\u2063/g;
const lerMarca = s => { let n = null; const t = String(s || "").replace(RE_MARCA, (_, b) => { n = parseInt(b.replace(/\u200B/g, "0").replace(/\u200C/g, "1"), 2); return ""; }); return { n, t: t.trim() }; };
const puro = s => String(s || "").replace(RE_MARCA, "").replace(/<image>[\s\S]*?<\/image>/gi, " [imagem] ").replace(/<!-{2}[\s\S]*?-{2}>/g, " ").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

/* ================= estado (guardado na própria conversa) ================= */
const CORES = ["#e0569b", "#2f9df4", "#1fae7f", "#d9902a", "#9270f2", "#e8683f", "#17a7b8", "#c25bd0", "#7aa82f", "#e0505a"];
const antigo = copia(oc.thread.customData) || {};
const S = { ...antigo, v: VERSAO };
S.cfg = S.cfg || {}; S.gente = S.gente || []; S.cena = S.cena || {};
S.fatos = (S.fatos || []).map(f => typeof f === "string" ? { t: f } : f).filter(f => f?.t); // { t: texto, ns: quem não sabe }
S.fios = S.fios || []; // o que ficou em aberto: { t: texto, r: rodadas desde então }
S.aus = S.aus || [];   // quando alguém esteve fora: { p, de, ate } (ids das mensagens)
for (const k of ["horas", "reacoes", "pens", "rel", "ev"]) S[k] = S[k] || {}; // rel: "a>b" = o que a sente por b · ev: o que cada narração mudou
S.ef = S.ef || [];     // o que cada troca de falas causou (para desfazer se ela for apagada)
S.memoria = typeof S.memoria === "string" ? S.memoria : "";
S.falando = null; S.erro = null; S.mais = false;
for (const k of ["sugestoes", "contador", "hum", "lemb"]) delete S[k];
// Conversa duplicada, ou importada junto com outras: o Perchance troca o número de todas as mensagens, e o que foi guardado precisa acompanhar.
const numeros = () => oc.thread.messages.map(m => m.id).filter(n => n != null).sort((a, b) => a - b);
const faixas = l => { const o = []; for (const n of l) { const u = o.at(-1); if (u && n === u[1] + 1) u[1] = n; else o.push([n, n]); } return o.map(([a, b]) => a === b ? a : a + "-" + b).join(); }; // 1,2,3,7 vira "1-3,7"
const deFaixas = t => String(t || "").split(",").filter(Boolean).flatMap(x => { const [a, b = a] = x.split("-").map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); });
function acompanharCopia() {
  const novos = numeros(), velhos = deFaixas(S.ids), ha = new Set(novos);
  if (!novos.length || !velhos.length || velhos.some(n => ha.has(n))) return false;
  const mapa = new Map(velhos.map((v, i) => [v, novos[i]])), certo = id => mapa.get(id), perto = id => id == null ? null : certo(id) ?? certo(velhos.findLast(v => v < id)) ?? 0;
  for (const a of S.aus) { a.de = perto(a.de); a.ate = perto(a.ate); }
  for (const k of ["horas", "reacoes", "pens", "ev"]) S[k] = Object.fromEntries(Object.entries(S[k]).map(([id, v]) => [certo(+id), v]).filter(([id]) => id != null));
  S.ef = S.ef.map(e => ({ ...e, u: e.u == null ? null : certo(e.u), r: e.r.map(certo), nar: e.nar.map(certo).filter(id => id != null), p: Object.fromEntries(Object.entries(e.p).map(([k, x]) => [k, { ...x, m: certo(x.m) }])) }))
    .filter(e => e.u !== undefined && e.r.every(id => id != null) && Object.values(e.p).every(x => x.m != null));
  for (const k of ["medida", "ate", "hk"]) if (S[k]) S[k] = perto(S[k]) || null;
  S.hist = false; for (const k of ["tid", "hq", "hv", "hp", "sug", "pa"]) delete S[k]; // a cópia é outra conversa: não divide a história até você ligar
  return true;
}
const eraCopia = acompanharCopia();
const cfg = k => (k === "voz" ? PD.vl : null) ?? S.cfg[k] ?? PADRAO[k]; // “ler em voz alta” vale para todas as conversas
let iniciou = false;

const nomePrincipal = () => oc.thread.character.name || oc.character.name || "Personagem";
const nomeEu = () => bonito(oc.thread.userCharacter.name || oc.character.userCharacter?.name || oc.userCharacter?.name || "Você");
const nomeDe = p => p.id === "m" ? nomePrincipal() : p.nome;
const nomeB = p => bonito(nomeDe(p));
const trocar = (t, n) => String(t || "").replace(/\{\{user\}\}/gi, nomeEu()).replace(/\{\{char\}\}/gi, bonito(n));
const descDe = p => trocar(p.id === "m" ? (oc.thread.character.roleInstruction || oc.character.roleInstruction) : p.desc, nomeDe(p)).trim();
// "Vida própria" (o que a pessoa quer, teme e esconde) pode vir no fim da ficha ou do painel; o painel vale mais
const RE_VIDA = /(^|\n)\s*vida pr[oó]pria\s*:/i;
const fichaDe = p => { const d = descDe(p), k = d.search(RE_VIDA); return k < 0 ? d : d.slice(0, k).trim(); };
const vidaDe = p => { const d = descDe(p), k = d.search(RE_VIDA); return trocar(p.vida, nomeDe(p)).trim() || (k < 0 ? "" : d.slice(k).trim().replace(/^vida pr[oó]pria\s*:\s*/i, "")); };
const lembreteDe = p => trocar(p.id === "m" ? (oc.thread.character.reminderMessage || oc.character.reminderMessage) : p.lemb, nomeDe(p)).trim();
const fichaEu = () => trocar(oc.thread.userCharacter.roleInstruction || oc.character.userCharacter?.roleInstruction || oc.userCharacter?.roleInstruction, nomeEu()).trim();
// Dados guardados no personagem (valem para todas as conversas dele). Mais de uma conversa pode gravar ao mesmo tempo,
// então as cópias são juntadas: em cada item vale a anotação mais nova (w = quando foi anotada).
let PD = copia(oc.character.customData) || {}, sujo = false;
const semGoogle = () => { if ("gk" in PD || "gw" in PD) { delete PD.gk; delete PD.gw; sujo = true; } }; semGoogle(); // chave que as versões 10 a 12 usavam
const noPersonagem = f => { const a = deTodos(PD); f(PD); sujo = true; if (deTodos(PD) !== a) paraTodas({ cvT: "mudou" }); return salvar(); };
/* Chaves, vozes e “ler em voz alta” valem para todos os personagens. O Perchance não tem um lugar comum para guardar isso, então
   as conversas abertas na mesma página passam de uma para a outra, e cada personagem fica com a sua cópia.
   sg = senha sorteada que os personagens do mesmo grupo dividem (só recebe quem prova que a tem, sem mandá-la); sg 0 = desligado.
   ab = até quando um personagem que ainda não tem a senha pode entrar no grupo. */
const deTodos = d => JSON.stringify([d.ok, d.ow, d.fk, d.vw, d.vl, d.lw, d.vozes, d.sg]);
const abrirGrupo = d => { if (d.sg !== 0) { d.sg ||= Array.from(crypto.getRandomValues(new Uint32Array(5)), n => n.toString(36)).join(""); d.ab = Date.now() + 7 * 864e5; } };
const aberto = () => (PD.ab || 0) > Date.now();
function juntarTodos(d, o) { // põe em d o que o tem de mais novo
  if ((o.ow || 0) > (d.ow || 0)) { d.ok = o.ok; d.ow = o.ow; } if ((o.vw || 0) > (d.vw || 0)) { d.fk = o.fk; d.vw = o.vw; } if ((o.lw || 0) > (d.lw || 0)) { d.vl = o.vl; d.lw = o.lw; }
  for (const [k, v] of Object.entries(o.vozes || {})) if (v && (!d.vozes?.[k] || (v.w || 0) > (d.vozes[k].w || 0))) d.vozes = { ...d.vozes, [k]: v };
}
function prova(n) { // resumo da senha com um número sorteado por quem pergunta
  const s = PD.sg + "|" + n + "|" + PD.sg; let a = 0xdeadbeef, b = 0x41c6ce57; for (let r = 0; r < 3; r++) for (const c of s) { a = Math.imul(a ^ c.charCodeAt(0), 2654435761); b = Math.imul(b ^ c.charCodeAt(0) + r, 1597334677); a ^= b >>> 13; b ^= a >>> 16; } return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}
const perguntei = new Map(); // janela -> número que mandei para ela
const paraTodas = m => { try { for (let i = 0; i < parent.length; i++) if (parent[i] !== window) parent[i].postMessage(m, "*"); } catch (e) { /* sem acesso às outras */ } };
const oiPara = w => { const n = novoId() + novoId(); perguntei.set(w, n); w.postMessage({ cvT: "oi", n }, "*"); };
const oiTodas = () => { if (PD.sg !== 0) try { for (let i = 0; i < parent.length; i++) if (parent[i] !== window) oiPara(parent[i]); } catch (e) { /* sem acesso às outras */ } };
function entreTodos(m, w) {
  if (!w || w === window || PD.sg === 0) return; const manda = x => w.postMessage(x, "*"), meu = perguntei.get(w);
  if (m.cvT === "mudou") return oiPara(w);
  if (m.cvT === "oi") { if (!PD.sg) return; const n = novoId() + novoId(); perguntei.set(w, meu || n); return manda({ cvT: "tenho", n: perguntei.get(w), r: m.n, p: prova(m.n) }); }
  if (!meu) return;
  if (m.cvT === "tenho" && m.r === meu) { const certo = PD.sg && m.p === prova(meu); if (PD.sg && !certo && !aberto()) return; return manda({ cvT: "pede", n: m.n, p: PD.sg ? prova(m.n) : "" }); }
  if (m.cvT === "pede" && PD.sg && m.n === meu && (m.p === prova(meu) || aberto())) return manda({ cvT: "toma", d: JSON.parse(deTodosObj()) });
  if (m.cvT === "toma" && m.d?.sg && (!PD.sg || m.d.sg === PD.sg || aberto())) {
    const antes = deTodos(PD), d = { ...PD }; juntarTodos(d, m.d); d.sg = !PD.sg || m.d.sg < PD.sg ? m.d.sg : PD.sg; d.ab = Math.max(PD.ab || 0, m.d.ab || 0);
    if (deTodos(d) !== antes) { PD = d; sujo = true; salvar(); if (S.pa && !raiz?.querySelector("input:focus,textarea:focus")) pintar(); paraTodas({ cvT: "mudou" }); }
    else if (faltaNele(m.d)) paraTodas({ cvT: "mudou" });
  }
}
const deTodosObj = () => JSON.stringify({ ok: PD.ok, ow: PD.ow, fk: PD.fk, vw: PD.vw, vl: PD.vl, lw: PD.lw, vozes: PD.vozes, sg: PD.sg, ab: PD.ab });
const faltaNele = o => { const d = { ...o }; juntarTodos(d, PD); return deTodos(d) !== deTodos(o) || o.sg !== PD.sg; };
function receberPD(novo) {
  const meu = PD, cvt = { ...novo.cvt }; let atrasada = false; // a cópia que chegou não tem algo que esta conversa anotou?
  for (const [k, v] of Object.entries(meu.cvt || {})) if (!cvt[k] || (v.w || 0) > (cvt[k].w || 0)) { cvt[k] = v; atrasada = true; }
  PD = { ...novo, cvt: Object.fromEntries(Object.entries(cvt).sort((a, b) => (b[1].w || 0) - (a[1].w || 0)).slice(0, 60)) };
  if ((meu.tw || 0) > (novo.tw || 0)) { PD.turmas = meu.turmas; PD.tw = meu.tw; atrasada = true; }
  const veio = deTodos(PD); juntarTodos(PD, meu); if ((meu.sw || 0) > (novo.sw || 0) || PD.sg == null) { PD.sg = meu.sg; PD.sw = meu.sw; PD.ab = meu.ab; } if (deTodos(PD) !== veio) atrasada = true;
  semGoogle();
  if ((meu.cv?.v || 0) > (novo.cv?.v || 0)) { PD.cv = meu.cv; atrasada = true; }
  if (atrasada) { sujo = true; salvar(); }
  chegouPD();
}
// Conversas do mesmo personagem abertas na mesma página se avisam quando uma grava (o Perchance só manda a cópia nova junto com uma mensagem).
// O aviso vai sem conteúdo nenhum; os dados só vão para quem responde com o código certo.
const souEu = () => { let h = 5381; for (const c of semAcento(oc.character.name) + "|" + (oc.character.roleInstruction || "")) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return "p" + h.toString(36); };
function avisarOutras() { try { for (let i = 0; i < parent.length; i++) if (parent[i] !== window) parent[i].postMessage({ cvMudou: souEu() }, "*"); } catch (e) { /* sem acesso às outras */ } }
function deOutra(d, quem) {
  const eu = souEu(); if (!quem || quem === window) return;
  if (d.cvMudou === eu) quem.postMessage({ cvPede: eu }, "*");
  else if (d.cvPede === eu) quem.postMessage({ cvToma: eu, PD: copia(PD) }, "*");
  else if (d.cvToma === eu && d.PD) receberPD(d.PD);
}
window.cvGuarda = cv => noPersonagem(d => { if (!(d.cv?.v > cv.v)) d.cv = cv; }); // o carregador usa para guardar uma versão nova do código
const catalogo = () => copia(PD.catalogo) || [];
const presentes = () => S.gente.filter(p => p.aqui !== false);
const emGrupo = () => S.gente.length > 1;
const motor = () => emGrupo() && cfg("quem") !== "perchance"; // true = este código cuida das respostas
const corDe = p => p?.cor || CORES[[...semAcento(p ? nomeDe(p) : "")].reduce((a, c) => a + c.charCodeAt(0), 0) % CORES.length];
const letra = (n, cor) => svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${cor}"/><text x="32" y="43" font-size="31" font-family="sans-serif" font-weight="600" fill="#fff" text-anchor="middle">${(bonito(n)[0] || "?").replace(/[<&]/g, "?")}</text></svg>`);
const fotoPrincipal = () => { const u = oc.thread.character.avatar?.url || oc.character.avatar?.url || ""; return u; };
const rosto = p => p.foto || (p.id === "m" && /^https?:/.test(fotoPrincipal()) ? fotoPrincipal() : "") || letra(nomeDe(p), corDe(p));

function novaPessoa(o) {
  const usados = new Set(S.gente.map(p => p.c)); let c = 1; while (usados.has(c)) c++;
  return { id: o.id || "p" + novoId(), c, aqui: true, ...o };
}
function autorDe(m) {
  if (m.author !== "ai") return null;
  const n = semAcento(m.name || nomePrincipal());
  return S.gente.find(p => semAcento(nomeDe(p)) === n) || null;
}

// descobre quem participa: personagem principal + quem foi adicionado pelos botões do Perchance
function sincronizar() {
  let mudou = false;
  if (!S.gente.some(p => p.id === "m")) { S.gente.unshift(novaPessoa({ id: "m" })); mudou = true; }
  const juntar = s => semAcento(s).replace(/\s+/g, "");
  for (const b of copia(oc.thread.shortcutButtons) || []) {
    const k = String(b.message || "").match(/\/ai @([^#\s]+)#(\d+)/);
    if (!k || (S.fora || []).includes(+k[2])) continue;
    const igual = S.gente.find(p => juntar(nomeDe(p)) === juntar(k[1]));
    if (igual) { if (igual.id !== "m" && igual.real !== +k[2]) { igual.real = +k[2]; mudou = true; } continue; }
    const conhecida = catalogo().find(c => juntar(c.nome) === juntar(k[1]));
    S.gente.push(novaPessoa({ nome: conhecida?.nome || k[1], desc: conhecida?.desc || "", lemb: conhecida?.lemb || "", foto: conhecida?.foto || "", vida: conhecida?.vida || "", real: +k[2], semFicha: !conhecida }));
    if (antigo.v || iniciou) S.aus.push({ p: S.gente.at(-1).id, de: null, ate: oc.thread.messages.at(-1)?.id ?? 0 }); // chegou agora: não viu o que veio antes
    mudou = true;
  }
  return mudou;
}
const chegouGente = sincronizar(); // já deixa a lista pronta antes de desenhar qualquer coisa

/* ================= conversa com o Perchance =================
   Regras do Perchance que este código respeita:
   1) quando mensagens e outros dados mudam juntos, ele salva só as mensagens;
   2) se a lista de mensagens mudou no meio do caminho, ele descarta a nossa mudança.
   Por isso as gravações abaixo são separadas e conferidas. */
let emEvento = 0, esperandoSync = null, fila = Promise.resolve();
const naFila = f => { const r = fila.then(f); fila = r.catch(e => console.error("Conversa Viva:", e)); return r; };
async function quieto() {
  for (let i = 0; i < 160; i++) {
    const preso = esperandoSync && oc.thread.messages === esperandoSync.ref && Date.now() - esperandoSync.t < 5000;
    if (!emEvento && !preso) return;
    await espera(35);
  }
}
function podar() {
  const ids = new Set(oc.thread.messages.slice(-220).map(m => String(m.id)));
  S.aus = S.aus.filter(a => S.gente.some(p => p.id === a.p)).slice(-40);
  for (const k of ["horas", "reacoes", "pens", "ev"]) for (const id in S[k]) if (!ids.has(id)) delete S[k][id];
  S.ids = faixas(numeros());
}
// escuta as respostas do Perchance: "lista" = as mensagens foram gravadas ou recusadas; "fim" = terminou de tratar o que mandamos
const ouvintes = new Set();
window.addEventListener("message", e => {
  const d = e.data; if (!d) return;
  relogio.acelerar();
  if (d.cvT) return entreTodos(d, e.source);
  if (d.cvMudou || d.cvPede || d.cvToma) return deOutra(d, e.source);
  if (e.source !== window.parent) return;
  const novo = d.type === "event" && d.data?.updates?.character?.customData; // o que outra conversa do mesmo personagem gravou chega aqui
  if (novo) receberPD(novo);
  if (d.type === "syncMessages") voltouApagada(d.messages || []);
  if (!ouvintes.size) return;
  if (d.type === "syncMessages") for (const f of [...ouvintes]) f("lista", d.messages || []);
  else if (!d.type && d.success === true && d.result === null) for (const f of [...ouvintes]) f("fim");
});
// Guarda o estado (e os botões). Se a gravação foi junto com mensagens, o Perchance ignora o estado (regra 1): então grava de novo.
let salvando = null, falta = false, botoesNovos = null, botoesVez = null;
function salvar() { falta = true; return salvando ||= naFila(gravar).finally(() => { salvando = null; if (falta) salvar(); }); }
/* Imagens realistas: o Perchance junta estes dois textos a toda descrição de imagem. O que já havia nesses campos fica guardado em PD.imO. */
const FOTO_INI = "Candid real-life photograph, photorealistic, natural light.";
const FOTO_FIM = ". Unedited photo, sharp focus, true-to-life colors and textures, natural imperfections, correct anatomy and proportions, coherent background. (negativePrompt:::drawing, illustration, painting, anime, cartoon, 3d render, cgi, doll, plastic skin, airbrushed, deformed, bad anatomy, bad hands, extra fingers, fused fingers, missing fingers, extra limbs, duplicated person, distorted face, asymmetrical eyes, crossed eyes, warped objects, text, watermark, logo, blurry, low quality, jpeg artifacts, nudity)";
const fotoReal = () => PD.imR !== false;
function acertarImagens() {
  const c = oc.character, i = c.imagePromptPrefix || "", f = c.imagePromptSuffix || "", nossa = i.startsWith("Candid real-life photograph");
  if (fotoReal()) { if (i === FOTO_INI && f === FOTO_FIM) return; if (!nossa) { PD.imO = { i, f }; sujo = true; } c.imagePromptPrefix = FOTO_INI; c.imagePromptSuffix = FOTO_FIM; }
  else if (nossa) { c.imagePromptPrefix = PD.imO?.i || ""; c.imagePromptSuffix = PD.imO?.f || ""; }
}
// a descrição que a IA escreveu às vezes pede desenho: tira só o nome do estilo, de dentro da imagem
const RE_DESENHO = /(?<![\p{L}])(?:(?:in |no |em )?(?:an? )?(?:estilo |style of )?(?:anime|mang[aá]|cartoon|ghibli|pixar)(?:[- ]?(?:style|art|artwork|estilo))?|digital (?:art|painting|illustration)|arte digital|ilustração digital|desenho animado|concept art|3d render(?:ing)?|cgi|artstation|unreal engine(?: \d)?)(?![\p{L}])\s*,?/giu;
const semDesenho = t => t.replace(/<image>([\s\S]*?)<\/image>/gi, (tudo, d) => { const x = d.replace(RE_DESENHO, " "); return x === d || !/\p{L}/u.test(x.replace(/\(img\d+:0\)/, "")) ? tudo : `<image>${x.replace(/\s+([,.])/g, "$1").replace(/,\s*,/g, ",").replace(/ {2,}/g, " ").replace(/^[\s,.]+/, "").trim()}</image>`; });
async function gravar() {
  await espera(20); await quieto();
  falta = false; podar();
  const ref = oc.thread.messages, n = S.n = (S.n || 0) + 1, c = copia(S), b = botoesNovos, t0 = Date.now(); let lido = false, fim = "";
  Object.defineProperty(c, "n", { enumerable: true, configurable: true, get() { lido = true; return n; } }); // avisa quando o Perchance lê os dados
  const ouvir = tipo => { if (lido && !fim) fim = tipo; };
  ouvintes.add(ouvir);
  if (b) oc.thread.shortcutButtons = b.map((x, i) => i ? x : { ...x, cv: n });
  acertarImagens(); const mp = sujo; sujo = false; if (mp) oc.character.customData = copia(PD);
  oc.thread.customData = c;
  while (!fim && oc.thread.messages === ref && Date.now() - t0 < 6000) await espera(15);
  ouvintes.delete(ouvir);
  if (fim === "lista" || oc.thread.messages !== ref) { falta = true; sujo ||= mp; return; }
  if (mp) avisarOutras();
  if (b && botoesNovos === b) { // o Perchance desenha os botões como eram antes da gravação: uma segunda vez mostra os certos
    if (botoesVez === b) botoesNovos = botoesVez = null; else { botoesVez = b; falta = true; }
  }
}
// muda mensagens e só dá por feito quando o Perchance devolve a lista já com a mudança (senão, tenta de novo)
const mudar = (fazer, confere) => naFila(async () => {
  for (let t = 0; t < 5; t++) {
    await quieto();
    const ref = oc.thread.messages, t0 = Date.now(); let lido = false, fim = null, lista = null, falhou = 0;
    Object.defineProperty(ref, "toJSON", { configurable: true, value() { lido = true; return this; } }); // avisa quando o Perchance lê a lista
    const ouvir = (tipo, l) => {
      if (!lido || fim !== null) return;
      if (tipo === "lista") { if (confere(l)) { lista = l; fim = true; } else falhou = Date.now(); }
      else if (falhou || !confere(oc.thread.messages)) fim = false; else fim = true;
    };
    if (fazer(ref) === false) return false;
    ouvintes.add(ouvir);
    while (fim === null && Date.now() - t0 < 15000) {
      if (!lido && oc.thread.messages !== ref) fim = false; // a lista foi trocada antes de a mudança sair daqui
      else if (falhou && Date.now() - falhou > 3000) fim = false;
      else await espera(20);
    }
    ouvintes.delete(ouvir);
    if (fim !== false) return lista || true; // deu certo (ou demorou demais: não repete, para não duplicar)
    await espera(60);
  }
  return false;
});
// O que um evento mudou também pode ser descartado (regra 2). "quero" anota como a mensagem deve ficar e "conferir" garante depois.
const desejos = new Map();
const quero = (id, d) => { if (id != null) desejos.set(id, { ...desejos.get(id), ...d }); };
const faltaFazer = l => [...desejos].filter(([id, d]) => { const m = l.find(x => x.id === id); return m && (d.apaga || ("content" in d && m.content !== d.content) || ("expectsReply" in d && (m.expectsReply ?? null) !== d.expectsReply)); });
async function conferir() {
  if (!desejos.size) return;
  await mudar(l => {
    const f = faltaFazer(l); if (!f.length) return false;
    for (const [id, d] of f) { const i = l.findIndex(x => x.id === id); if (d.apaga) l.splice(i, 1); else for (const k in d) l[i][k] = copia(d[k]); }
  }, l => !faltaFazer(l).length);
  desejos.clear();
}
const evento = f => async e => {
  emEvento++;
  const ref = oc.thread.messages; let mexeu = false;
  try { mexeu = await f(e); } catch (x) { console.error("Conversa Viva:", x); }
  if (mexeu) { esperandoSync = { ref, t: Date.now() }; depois(conferir); }
  emEvento--;
};
