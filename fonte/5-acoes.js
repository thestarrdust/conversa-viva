
/* ================= botões da barra de baixo =================
   Tocar num nome envia o que você escreveu e chama aquela pessoa. O comando vai invisível no fim
   da sua mensagem, então a caixa de texto sempre fica limpa depois de enviar. */
const FICHA = "[pedido de ficha]";
const meuBotao = b => { const n = String(b.name || ""), m = String(b.message || ""); return /^(💬|🎲|📣|🆕|➤) ?/u.test(n) || /\u2063/.test(m) || m.includes(FICHA) || /^\s*\/ai( <[^>]*>)?\s*$/.test(m) || /^\s*\/ai @[^#\s]+#\d+( <[^>]*>)?\s*$/.test(m); };
function botoes() {
  const atuais = copia(oc.thread.shortcutButtons) || [], base = { insertionType: "append", autoSend: true, clearAfterSend: false, type: "message" }, meus = [];
  const real = (nome, msg) => ({ ...base, insertionType: "replace", clearAfterSend: true, name: nome, message: msg });
  if (!emGrupo()) meus.push({ ...base, name: "{{char}}", message: marca(S.gente[0].c) });
  else {
    for (const p of presentes()) {
      const cmd = nomeDe(p).replace(/\s+/g, "");
      if (p.semFicha && p.real) meus.push(real(`conhecer ${nomeB(p)}`, `/ai @${cmd}#${p.real} ${FICHA} Só desta vez, não continue a conversa: escreva em um único parágrafo, em terceira pessoa, a ficha completa de ${nomeB(p)} (idade, aparência, trabalho, gostos, personalidade, relação com as outras pessoas e jeito de falar), fiel à descrição original.`));
      else if (motor()) meus.push({ ...base, name: nomeB(p), message: marca(p.c) });
      else meus.push(p.id === "m" ? real("{{char}}", "/ai") : real(nomeB(p), `/ai @${cmd}#${p.real}`));
    }
    if (motor()) { meus.push({ ...base, name: "alguém", message: marca(0) }); if (presentes().length > 1) meus.push({ ...base, name: "todos", message: marca(63) }); }
  }
  // nos outros botões, garante que o comando não fique preso na caixa de texto
  const outros = atuais.filter(b => !meuBotao(b)).map(b => /^\s*\//.test(b.message || "") && !b.clearAfterSend ? { ...b, clearAfterSend: true } : b);
  const novos = [...meus.filter(b => !/#undefined/.test(b.message)), ...outros];
  const igual = l => JSON.stringify(l.map(({ cv, ...b }) => b));
  if (igual(novos) !== igual(botoesNovos || atuais)) { botoesNovos = novos; salvar(); }
}

/* ================= narração e cenário ================= */
const limparNarra = t => String(t || "").replace(/^[\s"“(*_]*(narra[çc][ãa]o|narrador)\s*[:：]\s*/i, "").replace(/^["“(*_\s]+|["”)*_\s]+$/g, "").replace(/\n+/g, " ").slice(0, 420).trim();
// ev = o que esta narração mudou (para desfazer se ela for apagada). Devolve o número da mensagem.
async function narrar(texto, responde, ev) {
  const u = novoId(), m = { author: "system", name: "Narrador", content: texto, expectsReply: !!responde, customData: responde ? { cv: u, cont: u } : { cv: u } };
  if (S.mudouFundo) { m.scene = { background: { url: fundoAtual() } }; delete S.mudouFundo; }
  const ok = await mudar(l => { l.push(m); }, l => l.some(x => x.customData?.cv === u));
  const x = (Array.isArray(ok) ? ok : oc.thread.messages).find(x => x.customData?.cv === u && x.id != null);
  if (x && ev) S.ev[x.id] = ev;
  return x?.id;
}
// narração que muda o lugar, a hora ou o jeito de conversar
const mudandoCena = async (muda, texto, responde) => { const de = copia(S.cena), modo = cfg("modo"); muda(); return narrar(typeof texto === "function" ? texto() : texto, responde, { t: "cena", de, para: copia(S.cena), modo }); };
async function trocarFundo() { // aplica o cenário na última mensagem, sem narrar nada
  const url = fundoAtual(); delete S.mudouFundo;
  const atual = l => l.at(-1)?.scene?.background?.url || "";
  await mudar(l => { if (!l.length || atual(l) === url) return false; l.at(-1).scene = { background: { url } }; }, l => atual(l) === url);
}
function mudarCena(novo, discreto) {
  Object.assign(S.cena, novo); for (const k in S.cena) if (!S.cena[k]) delete S.cena[k];
  S.mudouFundo = true;
  if (discreto) depois(trocarFundo);
  if (cfg("som")) tocarSom();
}
const depois = f => setTimeout(() => Promise.resolve().then(f).catch(e => console.error("Conversa Viva:", e)), 0);
const reagirAgora = () => !motor() || cfg("quem") === "auto";

/* ================= suas mensagens ================= */
// junta à sua mensagem o cochicho e a citação que estiverem ligados, e diz quem deve responder
function detalhes(alvo, geral) {
  const d = {}, seg = segredo();
  if (S.cit) { d.re = { n: S.cit.n, t: S.cit.t }; if (!alvo && !geral) alvo = S.gente.find(p => p.id === S.cit.p && p.aqui !== false) || null; S.cit = null; }
  if (seg) { if (!geral && (!alvo || alvo === seg)) { alvo = seg; d.so = seg.id; } else S.seg = null; }
  return { d, alvo };
}
async function dizer(texto, foto) {
  const u = novoId(), m = motor(), { d, alvo } = detalhes(null);
  turno++; S.sug = null; S.erro = null; S.dif = null; ultimaAtividade = Date.now(); quebrouSilencio = false;
  await mudar(l => { l.push({ author: "user", content: texto, expectsReply: !m, customData: { cv: u, ...d, ...(foto && { foto }) } }); }, l => l.some(x => x.customData?.cv === u));
  const x = oc.thread.messages.find(x => x.customData?.cv === u); if (x?.id != null) S.horas[x.id] = agora();
  if (m && (alvo || cfg("quem") === "auto")) return rodada(alvo ? { quem: alvo.id, so: d.so } : {});
  salvar();
}
// no papo a dois quem responde é o próprio Perchance (com a memória dele); aqui só pedimos para continuar
let ultimoStream = 0, pedidoReal = 0; // leituraIA (acima) avisa quando o Perchance começou a responder
async function continuar() {
  if (travado()) { S.erro = { limite: 1 }; return salvar(); }
  if (motor() || !oc.thread.messages.length) return rodada({ quem: "m" });
  const u = novoId(), t0 = pedidoReal = Date.now(), meu = ++turno; S.sug = null; S.dif = null; salvar();
  await mudar(l => { const id = ultimaVista("ai")?.id, m = l.find(x => x.id === id); if (!m || meu !== turno) return false; pedirResposta(m, u); }, l => l.some(m => m.customData?.cont === u));
  await espera(3500);
  if (leituraIA < t0 && ultimoStream < t0 && pedidoReal === t0) { await mudar(l => soltar(l), l => !l.some(m => m.customData?.cont)); rodada({ quem: "m" }); } // resposta automática desligada: responde por aqui
}
const pedirResposta = (m, u = novoId()) => { m.expectsReply = true; m.customData = { ...copia(m.customData), cont: u }; };
function soltar(l) { let x = false; for (const m of l) if (m.customData?.cont) { m.expectsReply = false; const c = copia(m.customData); delete c.cont; m.customData = c; x = true; } return x; }
// Apaga uma mensagem que acabou de chegar. Se a lista voltasse a ficar igualzinha à de antes, o Perchance acharia
// que nada mudou e a mensagem continuaria lá; por isso a anterior ganha um carimbo (ou, sem anterior, some em dois passos).
function tirar(m) {
  const l = oc.thread.messages, i = l.findIndex(x => x.id === m.id); if (i < 0) return;
  const id = m.id; quero(id, { apaga: true });
  if (l.length > 1) { l.splice(i, 1); const a = l.at(-1); a.customData = { ...copia(a.customData), cvt: Date.now() }; }
  else { m.hiddenFrom = ["user"]; m.expectsReply = false; } // conferir() apaga logo em seguida
}

/* ================= o que cada botão faz ================= */
async function pensando(x, f) { // mostra "..." enquanto a IA prepara algo fora da conversa
  if (travado()) { S.erro = { limite: 1 }; salvar(); return null; }
  const meu = ++turno; S.falando = { n: "", x }; S.erro = null; salvar();
  let r = ""; try { r = await f(); } catch (e) { console.error("Conversa Viva:", e); }
  if (meu !== turno) return null;
  S.falando = null; if (!r) salvar(); return r;
}
const ultimaDela = () => [...oc.thread.messages].reverse().find(m => m.author === "ai" && !(m.hiddenFrom || []).includes("user"));
const ACOES = {
  falar: id => { const s = segredo(); if (s && s.id !== id) S.seg = null; return rodada({ quem: id, so: s?.id === id ? id : null }); },
  todos: () => { S.seg = null; return rodada({ todos: true }); },
  async chamar(id) { const p = S.gente.find(x => x.id === id); if (!p) return; await presenca(p, true); if (motor() && reagirAgora()) rodada({ quem: id, instr: `${nomeB(p)} acabou de chegar${S.perdeu === id ? " e não sabe o que aconteceu enquanto estava fora" : ""}.` }); },
  // alguém que estava lá conta para quem voltou o que ele perdeu
  async contar() {
    const p = S.gente.find(x => x.id === S.perdeu); delete S.perdeu; if (!p) return salvar();
    const quem = presentes().filter(x => x !== p && !S.aus.some(a => a.p === x.id && a.ate === S.aus.findLast(b => b.p === p.id)?.ate)), q = sorteia(quem.length ? quem : presentes().filter(x => x !== p));
    for (const f of S.fatos) if (f.ns && !f.so) { f.ns = f.ns.filter(i => i !== p.id); if (!f.ns.length) delete f.ns; }
    if (q) return rodada({ quem: q.id, instr: `${nomeB(q)} conta para ${nomeB(p)}, do seu jeito e em poucas frases, o que aconteceu enquanto ${nomeB(p)} estava fora (sem entregar o que foi combinado de esconder dele(a)).` });
  },
  assunto: k => { const x = ASSUNTOS[k]; S.seg = null; if (x) return rodada(emGrupo() ? { n: Math.min(2, presentes().length), instr: x[1] } : { quem: "m", instr: x[1] }); },
  cochichar(id) { S.seg = id && S.seg !== id ? id : null; return salvar(); },
  citar(id) { const m = id != null && oc.thread.messages.find(x => x.id === id), p = m && autorDe(m); S.cit = m ? { p: p?.id || null, n: bonito(m.name || nomePrincipal()), t: puro(m.content).slice(0, 110) } : null; return salvar(); },
  mandar(id) { S.mando = id && S.mando !== id ? id : null; if (S.mando) S.cit = null; return salvar(); },
  ouvirfala(id) { const m = oc.thread.messages.find(x => x.id === id), p = m && autorDe(m); if (!p) return; if (somPreso()) return abrirPainel("som"); calar(); return dizerEmVoz(m.content, p, id)?.then(() => { if (vozErro) { S.dif = [vozErro.replace(/\.$/, "")]; salvar(); } }); },
  mais: () => { S.mais = !S.mais; },
  alguem: () => { S.seg = null; return rodada({}); },
  entre: () => { S.seg = null; return rodada({ entre: true, n: sorteia([3, 4, 4, 5]) }); },
  parar, continuar,
  tentar: () => rodada(copia(S.erro) || {}),
  sug: i => { const x = S.sug?.l?.[i]; if (x) return dizer(x); },
  async maissug() { const meu = ++turno; S.sug = null; S.falando = { n: "", x: "pensando em ideias" }; salvar(); await extras(meu, null, true); S.falando = null; salvar(); },
  reagir(id, i) {
    const eu = nomeEu(), e = EMOJIS[i], r = S.reacoes[id] || [], tinha = r.some(x => x.q === eu && x.e === e);
    S.reacoes[id] = r.filter(x => x.q !== eu); if (!tinha) S.reacoes[id].push({ e, q: eu });
    const m = oc.thread.messages.find(x => x.id === id), p = m && autorDe(m);
    if (!tinha && p?.af != null && i !== 3) p.af = limite(p.af + 1, 0, 100);
    salvar();
  },
  async pensar() {
    const m = ultimaDela(); if (!m) return; const p = autorDe(m), n = p ? nomeB(p) : bonito(m.name);
    const r = await pensando(`lendo a mente de ${n}`, () => ia(pedido(`Escreva, em primeira pessoa e em no máximo 2 frases curtas, o que ${n} está pensando agora e não disse em voz alta. Seja sincero com a ficha e com o que aconteceu, no jeito de falar de ${n}. Não escreva nada além do pensamento.`, p)));
    if (r) { S.pens[m.id] = limparNarra(r.replace(RE_NOME, "$2")).slice(0, 300); salvar(); }
  },
  async evento(txt) {
    const fio = !txt && cfg("volta") && Math.random() < .5 ? S.fios.find(f => f.r >= 3) : null; if (fio) S.fios = S.fios.filter(f => f !== fio);
    const r = txt || await pensando("algo está acontecendo", () => ia(pedido(`Invente um acontecimento pequeno, realista e inesperado que mexe com esta cena agora${fio ? `, como consequência disto que tinha ficado em aberto: “${fio.t}”` : ` (alguém chega, uma ligação, algo quebra, uma notícia, um mal-entendido, uma coincidência...)`}, coerente com o lugar e com as pessoas e diferente do que já aconteceu. Escreva só a narração, em 1 ou 2 frases curtas, no presente, sem falas e sem decidir o que ${nomeEu()} faz ou sente.`)));
    const n = limparNarra(r); if (!n) return;
    const x = n.replace(/[.\s]+$/, "").slice(0, 150), abriu = cfg("volta") && !fio && novoFio(x);
    await narrar(n, !motor(), abriu ? { t: "fio", x } : null);
    if (motor()) rodada({ n: Math.min(2, presentes().length), instr: "Acabou de acontecer o que está na última narração: as pessoas reagem a isso." });
  },
  async lugar(k) { S.sug = null; await mudandoCena(() => mudarCena({ lugar: k }), () => `Agora vocês estão ${nomeLugar(S.cena)}.`); salvar(); },
  async tempo(k) {
    const x = TEMPOS[k]; if (!x) return; S.sug = null;
    passou(5); // com o tempo, o que ficou em aberto aparece
    await mudandoCena(() => { if (HORA_DO_TEMPO[k]) mudarCena({ hora: HORA_DO_TEMPO[k] }); }, `${x}…`, !motor()); salvar();
    if (motor() && reagirAgora()) rodada({ n: 1, instr: `A cena pulou no tempo (${x.toLowerCase()}). Alguém retoma a conversa já nesse novo momento, de um jeito natural.` });
  },
  async ajustar(k) {
    const x = AJUSTES[k], m = ultimaDela(); if (!x || !m) return; const p = autorDe(m), n = p ? nomeB(p) : bonito(m.name), id = m.id;
    const r = await pensando(`deixando a fala ${x[0]}`, () => ia(pedido(`Reescreva a última fala de ${n} deixando-a ${x[1]}. Mantenha a ideia principal e o jeito de ${n}. Escreva só a fala.`, p) + `\n\nFala atual: ${puro(m.content)}`, `${n}:`));
    if (!r) return; const f = lerFalas(/^\s*[^:\n]{1,40}:/.test(r) ? r : `${n}: ${r}`, p)[0]?.t || acertar(r.replace(RE_NOME, "$2")); if (!f) return salvar();
    await mudar(l => { const y = l.find(z => z.id === id); if (!y || y.content === f) return false; y.content = f; }, l => l.find(z => z.id === id)?.content === f); salvar();
  },
  async refazer() {
    const l = oc.thread.messages, t0 = Date.now(); let i = l.length; const ids = [];
    const dela = new Set(S.ef.flatMap(e => e.nar)); // "Fulano saiu." que veio da resposta sai junto
    while (i > 0 && (l[i - 1].author === "ai" || dela.has(l[i - 1].id) || (l[i - 1].hiddenFrom || []).includes("user"))) { i--; if (l[i].author === "ai") ids.push(l[i].id); }
    if (!ids.length) return; const op = S.ult ? { ...copia(S.ult) } : {}; const da = ids.filter(id => S.ult?.ids?.includes(id)), so = da.includes(ids[0]) ? da : [ids[0]]; // só a última rodada, não as falas de antes
    turno++; S.sug = null; S.dif = null;
    const orfas = conferirEfeitos(l.filter(m => !so.includes(m.id))); await apagarMensagens([...so, ...orfas]);
    if (motor()) return rodada({ ...op, n: op.entre ? 4 : undefined });
    const u = ultimaVista("ai"), meu = turno; if (u?.author !== "user" || u.expectsReply === false) return continuar();
    salvar(); await espera(3500); // o Perchance responde sozinho; com a resposta automática dele desligada, responde por aqui
    if (meu === turno && leituraIA < t0 && ultimoStream < t0) rodada({ quem: "m" });
  },
  modo(k) {
    S.sug = null;
    return mudandoCena(() => { S.cfg.modo = k; S.mudouFundo = true; }, k === "cel" ? "A partir daqui, a conversa é por mensagens de celular." : "Agora vocês estão conversando pessoalmente.").then(salvar);
  },
  painel: a => abrirPainel(a),
};
let ocupadoAte = 0;
window.cv = (a, ...x) => {
  if (a === "mais") return ACOES.mais();
  const t = Date.now(); if (t < ocupadoAte && a !== "parar" && a !== "painel") return; ocupadoAte = t + 450; ultimaAtividade = t; S.mais = false;
  try { const r = ACOES[a]?.(...x); r?.catch?.(e => console.error("Conversa Viva:", e)); } catch (e) { console.error("Conversa Viva:", e); }
};

/* ================= comandos digitados ================= */
const achar = n => { const x = semAcento(n); return x && (S.gente.find(p => semAcento(nomeDe(p)) === x) || S.gente.find(p => semAcento(nomeDe(p)).startsWith(x))); };
const ultimoId = () => oc.thread.messages.at(-1)?.id ?? 0;
function voltou(p) { // fecha a ausência e lembra de oferecer "contar o que rolou"
  p.aqui = true; noRasc(p.id, true); const a = S.aus.findLast(x => x.p === p.id && x.ate == null); if (!a) return;
  a.ate = ultimoId(); if (oc.thread.messages.filter(m => m.author !== "system" && m.id > (a.de ?? -1) && m.id <= a.ate).length > 1) S.perdeu = p.id;
}
function sumiu(p) { p.aqui = false; noRasc(p.id); if (S.perdeu === p.id) delete S.perdeu; if (!S.aus.some(a => a.p === p.id && a.ate == null)) S.aus.push({ p: p.id, de: ultimoId(), ate: null }); }
async function presenca(p, aqui) {
  if (aqui) voltou(p); else sumiu(p);
  const id = await narrar(`${nomeB(p)} ${aqui ? "chegou" : "saiu"}.`, false, { t: aqui ? "chegou" : "saiu", p: p.id }); botoes(); salvar();
  return id;
}
const COMANDOS = {
  painel: () => abrirPainel(), ajuda: () => abrirPainel("ajuda"),
  cena: async t => { if (!t) return abrirPainel("cena"); const k = Object.keys(LUGARES).find(k => semAcento(t).split(/[^a-z]+/).includes(k)); await mudandoCena(() => mudarCena({ lugar: k || t, extra: k && t.length > k.length + 4 ? t : "" }), () => k && t.length <= k.length + 4 ? `Agora vocês estão ${nomeLugar(S.cena)}.` : t); salvar(); },
  evento: t => ACOES.evento(t), lembrar: t => { if (guardarFato(t)) S.dif = ["Anotado"]; salvar(); },
  chega: t => { const p = achar(t); return p ? presenca(p, true) : abrirPainel("pessoas"); }, sai: t => { const p = achar(t); return p && presenca(p, false); },
  conversem: () => ACOES.entre(), resumo: () => abrirPainel("memoria"),
};

/* ================= eventos do Perchance ================= */
oc.thread.on("StreamingMessage", async d => { ultimoStream = Date.now(); try { for await (const x of d.chunks) ultimoStream = Date.now(); } catch (e) { /* resposta interrompida */ } ultimoStream = Date.now(); });

// Dois envios muito rápidos: o Perchance avisa só sobre o último. Aqui as mensagens anteriores também são arrumadas.
function arrumarAnteriores(m) {
  let x = false;
  for (const a of oc.thread.messages.slice(-5, -1)) {
    if (a.author !== "user" || a.id === m.id) continue;
    const { n, t } = lerMarca(a.content), quieta = motor() && a.expectsReply !== false;
    if (n === null && !quieta) continue;
    x = true;
    if (n !== null && !t) { tirar(a); continue; }
    if (n !== null) { a.content = t; quero(a.id, { content: t }); }
    if (quieta) { a.expectsReply = false; quero(a.id, { expectsReply: false }); }
  }
  return x;
}
let ultimaMinha = { t: "", q: 0 };
const comandos = new Set(); // mensagens que eram só um comando: se o Perchance responder a elas, a resposta some
function chegouMinha(m) {
  let { n, t } = lerMarca(m.content), instr = ""; const id = m.id;
  turno++; S.falando = null; S.sug = null; S.erro = null; S.dif = null; S.horas[id] = agora();
  if (sincronizar()) depois(botoes);
  const c = t.match(/^\/([a-zà-ú]+)\s*([\s\S]*)$/i), cmd = c && COMANDOS[semAcento(c[1])];
  if (cmd) { comandos.add(id); tirar(m); depois(() => cmd(c[2].trim())); return true; }
  const man = mandado(); S.mando = null;
  if (man && t) { // você escreveu o que a pessoa vai falar: a sua mensagem some e ela fala
    const alvo = S.gente.find(p => p.c === n && n > 0 && p.aqui !== false && !p.semFicha) || man, asp = t.match(/^["“”«]([\s\S]+)["“”»]$/), seg = segredo();
    comandos.add(id); tirar(m); delete S.horas[id];
    if (menores().length && intimo(t)) { S.erro = { limite: 1 }; depois(salvar); return true; }
    instr = pedidoDeFala(alvo, asp ? asp[1] : t);
    if (!motor() && !asp) { S.dir = instr; depois(continuar); }
    else depois(() => rodada({ quem: alvo.id, so: seg === alvo ? seg.id : null, instr: instr + " ", ped: 1, exato: asp ? asp[1].trim() : "" }));
    return true;
  }
  const dir = t.match(RE_DIRECAO); if (dir) { t = t.slice(0, dir.index).trim(); instr = `Siga esta orientação: ${dir[1].trim()}.`; }
  // enviou e tocou num nome antes de a caixa limpar: a segunda mensagem é só o toque
  const antes = oc.thread.messages.at(-2);
  if (n !== null && t && antes?.author === "user" && ultimaMinha.t === t && Date.now() - ultimaMinha.q < 2500 && puro(antes.content) === puro(t)) t = "";
  else ultimaMinha = { t, q: Date.now() };
  const geral = n === 0 || n === 63, meu = motor(), tocado = n > 0 && !geral ? S.gente.find(p => p.c === n) || null : null;
  if (!t) { // só tocou no botão, sem escrever nada
    tirar(m);
    if (!meu) { S.dir = instr; depois(continuar); return true; }
    const seg = segredo(); if (seg && tocado !== seg) S.seg = null;
    depois(() => rodada({ quem: tocado?.id, todos: n === 63, so: tocado && tocado === seg ? seg.id : null, instr }));
    return true;
  }
  const { d, alvo } = detalhes(tocado, geral);
  if (d.re || d.so) m.customData = { ...copia(m.customData), ...d };
  if (m.content !== t) { m.content = t; quero(id, { content: t }); }
  if (!meu) { S.dir = instr; depois(salvar); return n !== null || !!d.re || !!dir; }
  m.expectsReply = false; quero(id, { expectsReply: false }); // quem responde é este código, não a personagem principal
  depois(() => alvo ? rodada({ quem: alvo.id, so: d.so, instr }) : n === 63 ? rodada({ todos: true, instr }) : n === 0 || instr || cfg("quem") === "auto" ? rodada({ instr }) : salvar());
  return true;
}
// Se a sua mensagem chega bem na hora em que o Perchance está redesenhando a tela, a personagem principal
// às vezes responde sem ser chamada. No modo em grupo essa resposta é descartada; quem você escolheu fala normalmente.
const intrometida = m => motor() && m.expectsReply !== false && !m.instruction && !m.customData?.cv && !/<image>/i.test(m.content || "");
async function chegouDela(m) {
  if (intrometida(m)) {
    tirar(m);
    depois(() => { if (!S.falando && cfg("quem") === "auto" && ultimaVista("ai")?.author === "user") rodada({}); });
    return true;
  }
  if (menores().length && intimo(m.content)) { turno++; tirar(m); S.falando = S.sug = null; S.erro = { limite: 1 }; depois(salvar); return true; }
  if (comandos.delete(lida) && !motor() && !m.instruction) { tirar(m); depois(salvar); return true; }
  const id = m.id, meu = ++turno; let mexeu = soltar(oc.thread.messages);
  S.falando = null; S.sug = null; S.erro = null; S.dif = null; S.ult = null; S.dir = ""; passou(1);
  if (motor()) delete S.volta; else S.volta = trazer(fioDeVolta()); // o que a próxima resposta traz de volta na conversa a dois
  if (String(m.instruction || "").includes(FICHA)) { // resposta de quem acabou de entrar no grupo
    const n = semAcento(m.name), p = S.gente.find(x => x.semFicha && semAcento(nomeDe(x)).replace(/\s/g, "") === n.replace(/[\s_]/g, "")) || S.gente.find(x => x.semFicha);
    if (p) { p.desc = puro(m.content).slice(0, 2600); p.nome = m.name || p.nome; p.semFicha = false; }
    tirar(m); depois(async () => { botoes(); await narrar(`${p ? nomeB(p) : "Alguém"} chegou.`, false, p && { t: "chegou", p: p.id }); salvar(); }); return true;
  }
  if (sincronizar()) depois(botoes);
  if (cfg("limpeza") && Date.now() - ultimoStream < 15000) mexeu = await limpar(m) || mexeu;
  if (fotoReal() && /<image>/i.test(m.content || "")) { const x = semDesenho(m.content); if (x !== m.content) { m.content = x; mexeu = true; } }
  S.horas[id] = agora();
  const texto = m.content, quem = autorDe(m);
  depois(async () => { await salvar(); if (quem) falarVoz(texto, quem, id); if (!/<image>/i.test(texto)) extras(meu, id); });
  return mexeu;
}
async function limpar(m) {
  let t = String(m.content || ""); if (!t.trim() || /<image>|```/i.test(t)) return false;
  const eu = semAcento(bonito(m.name || nomePrincipal())), outros = new Set([semAcento(nomeEu()), ...S.gente.map(p => semAcento(nomeDe(p)))]), s = [];
  for (const l of t.split("\n")) { const k = l.match(RE_NOME), n = k && semAcento(k[1]); if (n === eu) { s.push(k[2]); continue; } if (n && outros.has(n)) break; s.push(l); }
  t = s.join("\n").trim() || t;
  if (cfg("modo") === "cel") t = t.replace(/\*[^*\n]+\*/g, "").replace(/[ \t]{2,}/g, " ").trim() || t;
  if (FRASES_ROBO.test(t)) {
    const n = bonito(m.name || nomePrincipal());
    try { const r = await ia(`Reescreva esta fala de ${n} do jeito que uma pessoa de verdade diria numa conversa com amigos, sem parecer assistente virtual. Mantenha o sentido. Responda só com a fala.\n\n"${puro(t)}"`); if (r && !FRASES_ROBO.test(r)) t = acertar(r.replace(RE_NOME, "$2")); } catch (e) { /* fica como está */ }
  }
  if (t === m.content) return false; m.content = t; return true;
}
// O Perchance avisa sempre com a ÚLTIMA mensagem da lista, mesmo quando a nova é outra: por isso o código olha todas as que ainda não viu
const vistas = new Set(oc.thread.messages.map(m => m.id));
oc.thread.on("MessageAdded", evento(async ({ message: m }) => {
  if (!m) return false;
  const fim = oc.thread.messages.slice(-8), novas = fim.filter(x => !vistas.has(x.id)); let varreu = false;
  for (const x of fim) vistas.add(x.id);
  for (const x of novas) if (x.id !== m.id && x.author === "ai" && intrometida(x)) { tirar(x); varreu = true; }
  if (m.customData?.cv) { m = novas.filter(x => x.author === "user" && !x.customData?.cv).at(-1); if (!m) return varreu; }
  ultimaAtividade = Date.now(); quebrouSilencio = false;
  if (m.author === "user") { const x = arrumarAnteriores(m); return chegouMinha(m) || x; }
  if (m.author === "ai") return chegouDela(m);
  turno++; S.falando = null; S.sug = null; // narração escrita por você
  if (motor() && m.expectsReply !== false) { m.expectsReply = false; quero(m.id, { expectsReply: false }); depois(() => cfg("quem") === "auto" ? rodada({}) : salvar()); return true; }
  depois(salvar); return false;
}));
oc.thread.on("MessageEdited", evento(async ({ message: m }) => {
  if (!m) return false; const id = m.id, refez = m.author === "ai" && Date.now() - ultimoStream < 15000;
  turno++; S.falando = null; S.sug = null; delete S.pens[id];
  // fala refeita pelo botão do Perchance: o que a versão antiga causou volta atrás e a nova é avaliada
  const sentir = () => depois(async () => { await salvar(); if (oc.thread.messages.at(-1)?.id === id) extras(turno, id); });
  if (refez) { const orfas = conferirEfeitos(oc.thread.messages.filter(x => x.id !== id)); if (orfas.length) depois(() => apagarMensagens(orfas)); }
  if (refez && m.customData?.cv && motor()) { // numa fala nossa, refaz com a personalidade certa
    const p = autorDe(m); let f = []; try { f = p ? await gerarFalas({ antes: id, instr: m.customData.ped || "" }, p) : []; } catch (e) { console.error(e); }
    if (f[0]) { m.content = f[0].t; quero(id, { content: f[0].t }); sentir(); return true; }
  }
  if (refez) { const x = cfg("limpeza") ? await limpar(m) : false; sentir(); return x; }
  if (m.author === "user" && !motor() && m.expectsReply === false && ultimaVista("ai")?.id === id && !travado()) { pedirResposta(m); depois(salvar); return true; } // a dois, depois de apagar a resposta: editar pede outra
  if (m.author === "user" && motor() && ultimaVista("ai")?.id === id) { const x = m.expectsReply !== false; if (x) { m.expectsReply = false; quero(id, { expectsReply: false }); } depois(() => cfg("quem") === "auto" ? rodada({}) : salvar()); return x; }
  depois(salvar); return false;
}));
let antesDeApagar = null; // para o "undo deletion" do Perchance devolver também o que a fala tinha causado
const MEXEM = ["gente", "rel", "fatos", "fios", "cena", "aus", "ef", "ev", "medida", "reacoes", "cfg", "perdeu", "hm", "hk", "hp"];
oc.thread.on("MessageDeleted", evento(async ({ message: m }) => {
  turno++; S.falando = null; S.sug = null; S.erro = null; S.dif = null;
  antesDeApagar = { id: m?.id, t: turno, s: copia(Object.fromEntries(MEXEM.map(k => [k, S[k]]))) };
  const orfas = conferirEfeitos(); if (orfas.length) antesDeApagar = null;
  depois(async () => { await apagarMensagens(orfas); publicar(); salvar(); });
  const u = ultimaVista("ai"); // sem isto, apagar a resposta faria a personagem principal responder sozinha
  if (u && u.author !== "ai" && u.expectsReply !== false) { u.expectsReply = false; quero(u.id, { expectsReply: false }); return true; }
  return false;
}));
function voltouApagada(lista) { // a pessoa tocou em "undo deletion"
  const a = antesDeApagar; if (!a || !lista.some(m => m.id === a.id)) return;
  antesDeApagar = null; if (a.t !== turno) return;
  Object.assign(S, a.s); depois(() => { botoes(); publicar(); salvar(); });
}
oc.thread.on("MessageInserted", evento(async ({ message: m }) => { if (m) vistas.add(m.id); turno++; depois(salvar); return false; }));
