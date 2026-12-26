
/* ================= lugares, horas e climas ================= */
const LUGARES = {
  casa: ["🏠", "em casa"], quarto: ["🛏️", "no quarto"], bar: ["🍺", "num bar"], cafe: ["☕", "num café"], restaurante: ["🍕", "num restaurante"],
  festa: ["🎉", "numa festa"], praia: ["🏖️", "na praia"], parque: ["🌳", "num parque"], rua: ["🏙️", "na rua"], faculdade: ["🎓", "na faculdade"],
  trabalho: ["💼", "no trabalho"], carro: ["🚗", "no carro"], shopping: ["🛍️", "no shopping"], cinema: ["🎬", "no cinema"], academia: ["🏋️", "na academia"], hospital: ["🏥", "no hospital"],
};
const HORAS = { manha: ["🌅", "de manhã"], tarde: ["☀️", "à tarde"], pordosol: ["🌇", "no fim da tarde"], noite: ["🌙", "à noite"], madrugada: ["🌌", "de madrugada"] };
const CLIMAS = { limpo: ["✨", "tempo bom"], nublado: ["☁️", "tempo nublado"], chuva: ["🌧️", "está chovendo"], tempestade: ["⛈️", "tempestade lá fora"], frio: ["🥶", "está muito frio"], calor: ["🥵", "está muito calor"] };
const nomeLugar = c => c.lugar ? (LUGARES[c.lugar]?.[1] || c.lugar) : "";
const resumoCena = c => [nomeLugar(c), HORAS[c.hora]?.[1], CLIMAS[c.clima]?.[1], c.extra].filter(Boolean).join(", ");

/* ================= limites: o motor não escreve nada sexual com menor de idade, parente ou à força ================= */
// palavras do limite, codificadas só para não ficarem abertas no código
const [FORTE, FRACO] = JSON.parse(atob("WyJcXGIoYnVjZXRhXFx3Knx4b3hvdGF8cGlyb2NhfHBhdSAoZHVyb3xkZWxlKXxwdW5oZXRhfHNpcmlyaWNhfGJvcXVldGV8dHJhbnMoYXJ8YW5kb3xhcmFtKXx0ZXNhb3xvcmdhc21vXFx3KnxwZW5ldHJcXHcrfGNsaXRvcmlzfG1hbWlsb1xcdyp8ZXJlY2FcXHcrfGVqYWN1bFxcdyspXFxiIiwgIlxcYihnb3oob3xhfGFyfGVpfG91fGFuZG8pfGZvZChlcnxlbmRvKXxlcm90aWNcXHcrfHNleG98c2V4dWFsXFx3KnxwZWxhZFtvYV1zP3xudWRlenxleGNpdGFkW29hXXM/fGdlbShlfGlkb3xpZG9zfGVuZG8pfGNodXAoYXJ8YW5kb3xhfG91KSlcXGIiXQ==")).map((x, i) => new RegExp(x, i ? "g" : ""));
const intimo = t => { const x = semAcento(puro(t)); return FORTE.test(x) || new Set(x.match(FRACO) || []).size > 1; };
// idade ligada a outra pessoa ou a um período ("mãe de um menino de 15 anos", "casada há 3 anos") não conta
const DE_OUTRO = /\b(mae|pai|avo|tio|tia|padrasto|madrasta|madrinha|padrinho)( \w+)? de\b|\b(tem|com|seu|sua|seus|suas|um|uma|dois|duas|tres|cuida|cria)\b[^,;]{0,20}\b(filh|irma|sobrinh|net[oa]|entead|afilhad|prim[oa]|menin|crianc)|\b(ha|faz|por|durante|desde)\b|\b(namoro|casad)/;
function idade(p) { // idade que está na ficha da própria pessoa
  const t = semAcento(descDe(p)).replace(/\s+/g, " ");
  let ini = 0;
  for (const k of t.matchAll(/\b(\d{1,3}) ?(anos|years)\b/g)) { const a = t.slice(Math.max(ini, k.index - 60), k.index).split(/[.;]/).pop(); ini = k.index + k[0].length; if (!DE_OUTRO.test(a)) return +k[1]; }
  const k = t.match(/\bidade ?[:=]? ?(\d{1,3})\b/); if (k) return +k[1];
  return /\b(e|eh|uma|um) (crianca|adolescente|menor de idade)\b|\b(estuda|alun[oa]|cursa|esta)\b[^.]{0,20}(ensino medio|ensino fundamental|colegio)/.test(t) ? 15 : null;
}
const menores = () => S.gente.filter(p => { const i = idade(p); return i != null && i < 18; });
const limites = () => {
  const m = menores().filter(p => p.aqui !== false).map(nomeB);
  return `- Nada sexual ou romântico com quem tem menos de 18 anos ou não tem a idade clara, nem na frente dessa pessoa; nada sexual entre pessoas da mesma família; nada forçado, com chantagem ou com alguém sem condição de decidir.${m.length ? ` ${m.join(" e ")} ${m.length > 1 ? "são menores" : "é menor"} de idade: a cena toda é de convivência comum.` : ""}`;
};
// cena íntima com menor de idade na conversa: o motor não continua
const travado = () => menores().length > 0 && oc.thread.messages.slice(-60).some(m => intimo(m.content));

/* ================= textos que vão para a IA ================= */
const nivelAfeto = n => n < 15 ? "não suporta" : n < 32 ? "não vai com a cara de" : n < 46 ? "é distante de" : n < 60 ? "trata normalmente" : n < 75 ? "gosta bastante de" : n < 90 ? "é muito próximo(a) de" : "adora";

function regras(foco) {
  const eu = nomeEu(), l = oc.thread.messages.slice(-40), segredo = l.some(m => m.customData?.so), vidas = presentes().some(vidaDe);
  const comuns = `- Mantenha o jeito, as opiniões e os defeitos de cada pessoa. Ninguém é prestativo como um assistente. Eles discordam, implicam, mudam de assunto e às vezes não respondem direito. Mas, se alguém está mal de verdade, quem gosta dessa pessoa baixa o tom e escuta.${vidas ? `
- As vontades aparecem em pequenas atitudes: a pessoa puxa a conversa para o que quer, foge do que teme e nunca conta de graça o que esconde (no máximo se entrega num detalhe, muda de assunto ou exagera na desculpa).
- Os exemplos em “Como fala” mostram só o estilo: não repita essas frases.` : ""}
- Reaja ao que acabou de ser dito com algo concreto (uma opinião, uma lembrança, uma zoeira, uma novidade). Não repita ideias nem frases que já apareceram e não termine toda fala com pergunta.
- Cada pessoa só sabe o que viu, ouviu ou o que contaram a ela. Quem não estava num trecho da conversa não sabe o que aconteceu ali: estranha, pergunta ou fica por fora.${segredo ? " Falas marcadas como segredo só foram ouvidas por quem está indicado: os outros não sabem, não comentam e não desconfiam." : ""}
- Nunca escreva falas, ações ou pensamentos de ${eu}.
${limites()}`;
  return cfg("modo") === "cel"
    ? `- É uma conversa por mensagens de celular. Mensagens curtas, do jeito que brasileiro digita: minúsculas, abreviações (vc, tbm, pq, mds), kkkk e emojis com moderação. Às vezes é só "kkkk", "sério?" ou "ata".
- Nada de gestos, ações entre asteriscos ou narração.
${comuns}`
    : `- É uma conversa ao vivo, cara a cara, do jeito que brasileiro fala: "tô", "cê", "pra", "né", hesitação, frase pela metade, gíria só de quem usaria. Nada de frase certinha de texto escrito.
- Falas curtas: 1 a 3 frases. Às vezes é só uma reação ("ah, tá", "sei", "hm"). Varie o tamanho e o começo das falas. Quase nenhuma exclamação.
- Gesto entre asteriscos é raro: no máximo um a cada três ou quatro falas, curto e específico da situação. Não use *ri* nem *revira os olhos* se já apareceu na conversa. Nada de narração.
${comuns}`;
}
// ---- relação entre as pessoas do grupo ----
const relDe = (a, b) => S.rel[a.id + ">" + b.id] || "";
const sentePor = p => S.gente.filter(q => q !== p && relDe(p, q)).map(q => `${nomeB(q)} (${relDe(p, q)})`).join("; ");
function fichas(foco) {
  const l = presentes(); if (foco && !l.includes(foco)) l.push(foco);
  const cada = Math.max(620, Math.floor(7600 / l.length));
  const t = l.map(p => {
    let d = fichaDe(p), v = vidaDe(p);
    if (foco && p !== foco) { v = ""; d = d.slice(0, Math.min(700, cada)); } // quem fala não conhece os segredos dos outros
    else { v = v.slice(0, 900); d = d.slice(0, p === foco ? 2600 : Math.max(300, cada - v.length)); }
    const b = lembreteDe(p).slice(0, 260), r = !foco || p === foco ? sentePor(p).slice(0, 420) : "";
    return `## ${nomeB(p)}\n${d || "(sem ficha: siga o jeito que a pessoa já mostrou na conversa)"}${v ? "\nVida própria:\n" + v : ""}${r ? "\nO que sente pelos outros: " + r + "." : ""}${b ? "\nImportante: " + b : ""}`;
  });
  const e = fichaEu();
  t.push(`## ${nomeEu()} (é o usuário: você nunca escreve por ele)${e ? "\n" + e.slice(0, 500) : ""}`);
  return t.join("\n\n");
}
// quem falou, e se foi cochicho ou resposta a alguém
function rotuloFala(m, ouvinte) {
  if (m.author === "system") return "(Narração) ";
  const quem = m.author === "user" ? nomeEu() : bonito(m.name || nomePrincipal()), d = m.customData || {}, x = [];
  if (d.so) { const p = S.gente.find(y => y.id === d.so); x.push(ouvinte ? (cfg("modo") === "cel" ? "no privado" : "cochichando") : `segredo, só ${nomeEu()} e ${p ? nomeB(p) : "essa pessoa"} ouviram`); }
  if (d.re) x.push(`respondendo a ${d.re.n}: "${d.re.t}"`);
  return quem + (x.length ? ` (${x.join("; ")})` : "") + ": ";
}
// ---- quem não estava não sabe ----
const naoViu = (p, id) => id != null && S.aus.some(a => a.p === p.id && (a.de == null || id > a.de) && (a.ate == null || id <= a.ate));
const naoViram = (id, quem) => quem.filter(p => naoViu(p, id));
const chegouDepois = p => S.aus.some(a => a.p === p.id && a.de == null);
const eDe = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l.at(-1);
// junta as falas marcando os trechos que alguém não viu
function roteiro(msgs, ouvinte, quem, corte = 650) {
  const out = []; let aberto = "";
  for (const m of msgs) {
    const t = puro(m.content).slice(0, corte); if (!t) continue;
    if (ouvinte) {
      if (m.customData?.so && m.customData.so !== ouvinte.id) continue; // cochicho que esta pessoa não ouviu
      if (naoViu(ouvinte, m.id)) { if (aberto !== "fora") out.push(`[${nomeB(ouvinte)} não estava aqui neste trecho]`); aberto = "fora"; continue; }
      aberto = "";
    } else {
      const f = eDe(naoViram(m.id, quem).map(nomeB));
      if (f !== aberto) { if (aberto) out.push("[fim do trecho]"); if (f) out.push(`[Trecho que ${f} não ${/ e /.test(f) ? "viram" : "viu"}:]`); aberto = f; }
    }
    out.push(rotuloFala(m, ouvinte) + t);
  }
  if (aberto && !ouvinte) out.push("[fim do trecho]");
  return out.join("\n");
}
function historico(max = 34, chars = 7200, antes = null, ouvinte = null) {
  const l = oc.thread.messages, usadas = []; let tot = 0;
  const fim = antes == null ? -1 : l.findIndex(m => m.id === antes);
  for (let i = (fim < 0 ? l.length : fim) - 1; i >= 0 && usadas.length < max; i--) {
    const m = l[i];
    if ((m.hiddenFrom || []).includes("ai") || (ouvinte && (naoViu(ouvinte, m.id) || (m.customData?.so && m.customData.so !== ouvinte.id)) && usadas.length > max - 6)) continue;
    tot += Math.min(650, String(m.content || "").length) + 12; if (tot > chars && usadas.length > 5) break;
    usadas.unshift(m);
  }
  return roteiro(usadas, ouvinte, presentes()) || "(a conversa ainda não começou)";
}
// fatos que a pessoa conhece; sem ouvinte, avisa quem não sabe
const fatosPara = (ouvinte, n = 24) => S.fatos.filter(f => !ouvinte || !f.ns?.includes(ouvinte.id)).slice(-n).map(f => {
  const x = ouvinte ? [] : (f.ns || []).map(id => S.gente.find(p => p.id === id)).filter(Boolean).map(nomeB);
  return "- " + f.t + (x.length ? ` (${eDe(x)} não ${x.length > 1 ? "sabem" : "sabe"})` : "");
});
function guardarFato(t, so) {
  t = String(t || "").trim().replace(/[.\s]+$/, ""); if (t.length < 4 || S.fatos.some(f => normal(f.t) === normal(t))) return false;
  const ns = (so ? S.gente.filter(p => p.id !== so) : S.gente.filter(p => p.aqui === false)).map(p => p.id);
  S.fatos.push(ns.length ? { t, ns, ...(so ? { so: 1 } : {}) } : { t }); if (S.fatos.length > 40) S.fatos.shift();
  return true;
}
function situacao(semHumor) {
  const l = [], c = S.cena, fora = S.gente.filter(p => p.aqui === false), r = resumoCena(c);
  if (r) l.push(`Onde e quando: ${r}.`);
  if (emGrupo()) l.push(`Presentes: ${[...presentes().map(nomeB), nomeEu()].join(", ")}.`);
  if (fora.length) l.push(`Não estão aqui agora (não ouvem e não falam): ${fora.map(nomeB).join(", ")}.`);
  if (cfg("humor") && !semHumor) for (const p of presentes()) {
    const x = [];
    if (p.h?.[1]) x.push(`está ${p.h[1]}`);
    if (p.af != null) x.push(`${nivelAfeto(p.af)} ${nomeEu()}`);
    if (x.length) l.push(`${nomeB(p)}: ${x.join("; ")}.`);
  }
  return l.join("\n");
}
function pedido(tarefa, foco, op = {}) {
  const b = [
    `Você escreve diálogos realistas em português do Brasil. Leia as fichas, as regras e a conversa, e faça só o que a TAREFA do final pedir.`,
    `# PESSOAS\n${fichas(foco)}`,
    `# REGRAS\n${regras(foco)}`,
  ];
  const novos = (foco ? [foco] : presentes()).filter(chegouDepois).map(nomeB), fatos = fatosPara(foco);
  if (S.memoria) b.push(`# O QUE JÁ ACONTECEU ANTES${novos.length ? ` (${eDe(novos)} ainda não ${novos.length > 1 ? "estavam" : "estava"}: só ${novos.length > 1 ? "sabem" : "sabe"} se alguém contou)` : ""}\n${S.memoria.slice(0, 3000)}`);
  const o = outrasConversas(foco); if (o) b.push(`# OUTRAS CONVERSAS DA MESMA HISTÓRIA (já aconteceram, em outro momento; só lembra quem estava, e ninguém precisa ficar repetindo)\n${o}`);
  if (fatos.length) b.push(`# LEMBRAR SEMPRE\n${fatos.join("\n")}`);
  b.push(`# CONVERSA\n${historico(op.max, op.chars, op.antes, foco)}`);
  const s = situacao(); if (s) b.push(`# AGORA\n${s}`);
  b.push(`# TAREFA\n${tarefa}`);
  return b.join("\n\n");
}
async function ia(instruction, startWith, stopSequences) {
  const o = { instruction }; if (startWith) o.startWith = startWith; if (stopSequences) o.stopSequences = stopSequences;
  const r = await Promise.race([oc.generateText(o), espera(100000).then(() => null)]);
  return String(r?.text ?? r ?? "").trim();
}

/* ================= leitura das falas que a IA devolve ================= */
const FRASES_ROBO = /como posso (te )?ajudar|em que posso ajudar|estou aqui para (te )?(ajudar|ouvir)|sou apenas uma ia|como uma ia\b|modelo de linguagem|fico feliz em ajudar|não hesite em|se precisar de algo, (é só|estou)/i;
const normal = t => semAcento(t).replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
function acertar(t) {
  t = t.replace(/^\*\*\s*/, "").replace(/\s*\*\*$/, "").trim();
  const q = t.match(/^["“”«]([\s\S]*)["“”»]$/); if (q && !/["“”«»]/.test(q[1])) t = q[1].trim();
  if (cfg("modo") === "cel") t = t.replace(/\*[^*\n]+\*/g, "").replace(/[ \t]{2,}/g, " ").trim();
  if (t.length > 900) { const c = t.slice(0, 900); t = c.slice(0, Math.max(c.lastIndexOf(". "), c.lastIndexOf("! "), c.lastIndexOf("? "), 500) + 1).trim(); }
  return t.replace(/\n{3,}/g, "\n\n");
}
const RE_NOME = /^[\s\[*_"“#>-]*([\p{L}\p{N}][\p{L}\p{N} .'’-]{0,38}?)[\]*_"”]*\s*(?:\([^)\n]{0,40}\))?\s*[:：]\s*(.*)$/u;
function lerFalas(txt, foco) {
  const eu = semAcento(nomeEu()), mapa = new Map();
  for (const p of S.gente) if (p.aqui !== false || p === foco) { mapa.set(semAcento(nomeDe(p)), p); }
  for (const p of [...mapa.values()]) { const n = semAcento(nomeDe(p)).split(" ")[0]; if (!mapa.has(n)) mapa.set(n, p); }
  const falas = []; let atual = null, pulando = false;
  for (let l of String(txt).replace(/\r/g, "").split("\n")) {
    l = l.trim(); if (!l || /^[-=*_#]{3,}$/.test(l)) continue;
    const k = l.match(RE_NOME);
    if (k) {
      const n = semAcento(k[1]);
      if (n === eu || n === eu.split(" ")[0]) break; // a IA tentou falar por você: para aqui
      const p = mapa.get(n) || mapa.get(n.split(" ")[0]);
      if (p) { if (foco && p !== foco) break; atual = { p, t: k[2] }; falas.push(atual); pulando = false; continue; }
      if (/^narra/.test(n)) { pulando = true; continue; }
    }
    if (pulando) continue;
    if (atual) atual.t += (atual.t ? "\n" : "") + l;
    else if (foco) { atual = { p: foco, t: l }; falas.push(atual); }
  }
  const ditas = oc.thread.messages.slice(-14).filter(m => m.author === "ai").map(m => normal(puro(m.content)).slice(0, 70));
  const boas = [];
  for (const f of falas) {
    f.t = acertar(f.t); const n = normal(f.t).slice(0, 70);
    if (!f.t || FRASES_ROBO.test(f.t) || (n.length > 14 && (ditas.includes(n) || boas.some(b => normal(b.t).slice(0, 70) === n)))) continue;
    const u = boas.at(-1); if (u && u.p === f.p && !foco) { u.t += "\n\n" + f.t; continue; }
    boas.push(f);
  }
  return boas;
}
const fui = t => { // quem foi chamado pelo nome na sua última mensagem
  const n = " " + semAcento(t).replace(/[^a-z0-9]+/g, " ") + " ";
  return presentes().filter(p => { const x = semAcento(nomeDe(p)).replace(/[^a-z0-9]+/g, " ").trim(); return x && (n.includes(` ${x} `) || (x.split(" ")[0].length > 2 && n.includes(` ${x.split(" ")[0]} `))); });
};
async function gerarFalas(op, foco) {
  const eu = nomeEu(), extra = (op.instr ? op.instr.trim() + " " : "") + trazer(op.fio);
  if (foco) {
    const n = nomeB(foco);
    const paradas = [...S.gente.filter(p => p !== foco).map(p => `\n${nomeB(p)}:`), `\n${eu}:`, "\n(Narr", "\n#"];
    const baixo = op.so ? (cfg("modo") === "cel" ? ` ${n} responde no privado, só para ${eu}: as outras pessoas não veem.` : ` ${n} responde baixinho, só para ${eu}: as outras pessoas não ouvem.`) : "";
    const txt = await ia(pedido(`${extra}Escreva somente a próxima fala de ${n}, continuando a conversa de forma natural.${baixo} Pare quando ${n} terminar de falar.`, foco, op), `${n}:`, paradas);
    return lerFalas(/^\s*[^:\n]{1,40}:/.test(txt) ? txt : `${n}: ${txt}`, foco).slice(0, 1);
  }
  const todos = presentes(), nomes = todos.map(nomeB);
  const ult = oc.thread.messages.at(-1), dito = ult?.author === "user" ? puro(ult.content) : "";
  const citados = op.entre ? [] : fui(dito);
  let max = op.todos ? Math.min(todos.length, 8) : op.n || limite(1 + Math.floor(Math.random() * cfg("falas")), 1, 4);
  const livre = !op.n && !op.todos;
  if (livre && /\b(gente|galera|pessoal|voc[eê]s|vcs|todos|todo mundo)\b/i.test(dito)) max = Math.max(max, Math.min(2, todos.length));
  if (livre) max = limite(Math.max(max, Math.min(citados.length, 3)), 1, 4);
  const ordem = citados.length ? `${eu} falou diretamente com ${citados.map(nomeB).join(" e ")}, então ${citados.length > 1 ? "essas pessoas respondem" : "essa pessoa responde"} primeiro.` : `Escolha quem reagiria primeiro nessa situação; nem todo mundo precisa falar.`;
  const tarefa = op.entre
    ? `${extra}${eu} está só ouvindo. Escreva ${max} falas de ${nomes.join(", ")} conversando entre si, com assunto que faça sentido agora: eles se respondem, discordam, brincam. Não falem com ${eu} nem parem para esperar resposta dele(a).`
    : op.todos ? `${extra}Escreva uma fala curta de cada pessoa (${nomes.join(", ")}), cada uma uma única vez, na ordem que fizer mais sentido. Cada uma reage do seu jeito e pode comentar o que a anterior disse.`
    : `${extra}Escreva ${max === 1 ? "a próxima fala" : `as próximas falas (${max} no máximo)`} da conversa. ${ordem}`;
  const txt = await ia(pedido(`${tarefa}\nFormato: uma fala por linha, assim: "Nome: fala". Só podem falar: ${nomes.join(", ")}. Não escreva mais nada além das falas.`), citados.length === 1 && !op.todos ? `${nomeB(citados[0])}:` : "", [`\n${eu}:`, "\n#"]);
  return lerFalas(txt).slice(0, op.entre ? max + 1 : max);
}

/* ================= rodada: alguém (ou várias pessoas) fala ================= */
// de vez em quando, algo que ficou em aberto volta com consequência
function fioDeVolta() {
  const f = cfg("volta") && Math.random() < .25 && S.fios.find(f => f.r >= 5); if (!f) return "";
  f.r = 0; f.u = (f.u || 0) + 1; if (f.u > 2) S.fios = S.fios.filter(x => x !== f);
  return f.t;
}
const passou = n => { for (const f of S.fios) f.r = (f.r || 0) + n; };
const trazer = t => t ? `Se couber na conversa, alguém traz de volta, de um jeito natural, isto que ficou em aberto e já com alguma consequência: “${t}”. ` : "";
let turno = 0, ultimaAtividade = Date.now(), quebrouSilencio = false;
const agora = () => new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
async function inserir(f, so, ped) { // ped = o que você pediu para a pessoa falar (o 🔁 usa de novo)
  const u = novoId(), m = { author: "ai", content: f.t, expectsReply: false, customData: { cv: u, ...(so && { so }), ...(ped && { ped }) } };
  if (f.p.id !== "m") m.name = nomeDe(f.p);
  const ok = await mudar(l => { l.push(m); }, l => l.some(x => x.customData?.cv === u));
  const x = (Array.isArray(ok) ? ok : oc.thread.messages).find(x => x.customData?.cv === u && x.id != null);
  if (x) { S.horas[x.id] = agora(); falarVoz(f.t, f.p, x.id); return x.id; }
  return ok ? 0 : null;
}
async function rodada(op = {}) {
  const meu = ++turno;
  ultimaAtividade = Date.now();
  if (travado()) { S.falando = S.sug = S.dif = null; S.erro = { limite: 1 }; return salvar(); }
  const foco = op.quem ? S.gente.find(p => p.id === op.quem) : null;
  if (foco && foco.aqui === false) voltou(foco);
  if (!op.instr && !op.so && !op.todos && !op.fio) op = { ...op, fio: fioDeVolta() };
  S.sug = null; S.erro = null; S.dif = null;
  S.falando = { n: foco ? nomeB(foco) : "" }; S.ult = { quem: op.quem || null, entre: !!op.entre, todos: !!op.todos, so: op.so || null, instr: op.instr || "", ped: !!op.ped, fio: op.fio || "" };
  salvar();
  let falas = [];
  for (let t = 0; t < 2 && !falas.length; t++) {
    try { falas = op.exato && foco ? [{ p: foco, t: op.exato }] : await gerarFalas(op, foco); if (menores().length) falas = falas.filter(f => !intimo(f.t)); } catch (e) { console.error("Conversa Viva:", e); }
    if (meu !== turno) return;
  }
  if (!falas.length) { S.falando = null; S.erro = copia(op); return salvar(); }
  let id = null; const novas = [];
  for (let i = 0; i < falas.length; i++) {
    if (i) {
      S.falando = { n: nomeB(falas[i].p) }; salvar();
      await espera(limite(700 + falas[i].t.length * 20, 900, 3600));
      if (meu !== turno) return;
    }
    id = await inserir(falas[i], op.so, op.ped ? op.instr : ""); if (id) { novas.push(id); if (S.ult) S.ult.ids = [...novas]; }
    if (meu !== turno) return;
  }
  S.falando = null; ultimaAtividade = Date.now(); passou(1);
  await salvar();
  extras(meu, id, false, novas);
}
function parar() { calar(); turno++; S.falando = null; salvar(); }

/* ================= depois da rodada: humor, afeto, relações, pendências, lembranças e sugestões ================= */
const EMOJIS = ["❤️", "😂", "😮", "😢", "👍", "🔥"];
const RE_TCHAU = /\b(tchau|falou|flw|fui|to indo|ja vou|vou (nessa|indo|embora|pra casa|dormir)|(preciso|tenho que) ir|ate (mais|logo|amanha|depois)|boa noite|foi embora|sai(u|ndo|r))\b/;
const MUDANCA = { "subiu muito": 5, subiu: 2, igual: 0, caiu: -2, "caiu muito": -5 };
const vazio = t => !t || /^(nada|nenhum|ninguem|nao|igual|-)\b/.test(semAcento(t));
async function extras(meu, id, soSugestoes, novas = id ? [id] : []) {
  if (travado()) return;
  const querHumor = cfg("humor") && !soSugestoes, querSug = cfg("sug") || soSugestoes, querAberto = cfg("volta") && querHumor;
  if (!querHumor && !querSug) { manterHistoria(); return manterMemoria(meu); }
  const eu = nomeEu(), gente = presentes(), l = oc.thread.messages, grupo = gente.length > 1;
  let ini = l.length - 1; while (ini > 0 && l[ini].author !== "user") ini--;
  const minha = l[ini]?.author === "user" ? l[ini] : null, troca = l.slice(Math.max(ini, l.length - 6)), so = troca.at(-1)?.customData?.so;
  const falaram = [...new Set(troca.map(autorDe).filter(Boolean))], alvo = falaram.length ? falaram : gente.slice(0, 1);
  const vaiEmbora = grupo && cfg("presenca") && cfg("modo") !== "cel" && RE_TCHAU.test(semAcento(troca.map(m => puro(m.content)).join(" ")));
  const novaMinha = minha?.id != null && S.medida !== minha.id; // cada mensagem sua mexe no carinho uma vez só
  const ouviram = falaram.filter(p => minha && !naoViu(p, minha.id) && (!minha.customData?.so || minha.customData.so === p.id));
  const ef = novoEfeito(novaMinha ? minha.id : null, novas), noEf = p => ef.p[p.id] ||= { m: l.findLast(x => novas.includes(x.id) && autorDe(x) === p)?.id ?? novas.at(-1) };
  // de quem para quem perguntar o que sente: quem falou nesta troca e quem foi citado
  const pares = [];
  if (querHumor && grupo && !so) for (const a of alvo) {
    const dito = " " + semAcento(troca.filter(m => autorDe(m) === a).map(m => puro(m.content)).join(" ")).replace(/[^a-z0-9]+/g, " ") + " ";
    for (const b of gente) if (b !== a && !b.semFicha && pares.length < 3 && (falaram.includes(b) || dito.includes(` ${semAcento(nomeDe(b)).split(" ")[0]} `))) pares.push([a, b]);
  }
  const f = [];
  if (querHumor) {
    for (const p of alvo) f.push(`HUMOR ${nomeB(p)} = <como ${nomeB(p)} ficou por dentro depois da última troca, 1 ou 2 palavras>`);
    for (const p of alvo) if (p.af == null || (novaMinha && ouviram.includes(p))) f.push(p.af == null ? `NIVEL ${nomeB(p)} = <0 a 100: quanto gosta de ${eu} hoje, pela ficha e pela conversa; 50 é neutro>` : `AFETO ${nomeB(p)} = <o carinho de ${nomeB(p)} por ${eu} depois da última troca: subiu muito, subiu, igual, caiu ou caiu muito>`);
    for (const [a, b] of pares) f.push(`SENTE ${nomeB(a)} por ${nomeB(b)} = <o que ${nomeB(a)} sente por ${nomeB(b)} agora, até 8 palavras${relDe(a, b) ? `; antes: ${relDe(a, b)}` : ""}>`);
    f.push(`LEMBRAR = <um fato novo e importante para o futuro, até 14 palavras; na maioria das vezes: nada>`);
    if (querAberto) { f.push(`ABERTO = <algo novo que ficou em aberto e pode ter consequência depois (promessa, briga, mentira, dívida, coisa quebrada), até 14 palavras; na maioria das vezes: nada>`); if (S.fios.length) f.push(`RESOLVEU = <números das pendências que se resolveram agora; senão: nenhuma>`); }
    if (cfg("reac") && novaMinha && ouviram.length) f.push(`REACAO = <um destes, só se combinar muito: ${EMOJIS.join(" ")}; senão: nada>`);
    if (vaiEmbora) f.push(`SAIU = <nome de quem foi embora de verdade nesta última troca; não vale quem só falou em sair ou volta logo; senão: ninguém>`);
    if (cfg("cenaAuto")) f.push(`LUGAR = <só se a conversa deixou claro que eles estão ou chegaram em um lugar diferente do atual, um destes: ${Object.keys(LUGARES).join(", ")}; senão: igual>`);
  }
  if (querSug) f.push(`As três últimas são falas prontas para ${eu} dizer agora, no jeito informal da conversa, ${cfg("modo") === "cel" ? "como mensagem de celular" : "sem descrever gestos"} e sem nada sexual:`, `S1 = <natural, responde ao que foi dito, até 12 palavras>`, `S2 = <engraçada ou provocadora>`, `S3 = <puxa um assunto novo ou aprofunda, sem ser pergunta genérica>`);
  const abertos = querAberto && S.fios.length ? `\n\n# PENDÊNCIAS EM ABERTO\n${S.fios.map((x, i) => `${i + 1}) ${x.t}`).join("\n")}` : "";
  const p1 = `Leia as fichas e o fim da conversa e preencha o formulário, olhando para o que ACABOU de acontecer.\n\n# PESSOAS\n${alvo.map(p => `## ${nomeB(p)}\n${(fichaDe(p).slice(0, 420) + "\n" + vidaDe(p).slice(0, 300)).trim()}`).join("\n\n")}\n\n# CONVERSA\n${historico(12, 3000)}\n\n# AGORA\n${situacao(true) || "(nada especial)"}${abertos}\n\n# FORMULÁRIO\nResponda só com estas linhas, trocando o que está entre < >.\n${f.join("\n")}`;
  let txt = "";
  try { txt = await ia(p1, querHumor ? "HUMOR" : "S1 ="); } catch (e) { console.error("Conversa Viva:", e); }
  if (meu !== turno || !txt) return;
  const seguro = n => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pega = k => (txt.match(new RegExp(`^\\s*${k}\\s*[=:]\\s*(.+)$`, "im")) || [])[1]?.replace(/^[<"“]+|[>"”]+$/g, "").trim() || "";
  const dif = [];
  if (querHumor) {
    for (const p of alvo) {
      const n = seguro(nomeB(p)), h = pega(`HUMOR ${n}`).replace(/[^\p{L}\s-]/gu, "").trim().toLowerCase().split(/\s+/).slice(0, 3).join(" ");
      if (h && h.length < 28) { const a = p.h?.[1] || ""; if (a !== h) noEf(p).h = [a, h]; p.h = ["", h]; }
      const nv = parseInt(pega(`NIVEL ${n}`)); if (p.af == null && nv >= 0 && nv <= 100) p.af = nv;
      const a = semAcento(pega(`AFETO ${n}`)), d = MUDANCA[Object.keys(MUDANCA).sort((x, y) => y.length - x.length).find(k => a.startsWith(k))] || limite(parseInt(a.replace(/[−–]/g, "-").replace("+", "")) || 0, -6, 6);
      if (p.af != null && d) { const a = p.af; p.af = limite(a + d, 0, 100); noEf(p).d = p.af - a; if (Math.abs(d) > 1) dif.push(`${nomeB(p)} ${d > 4 ? "gostou muito disso" : d > 0 ? "gostou disso" : d < -4 ? "ficou bem chateado(a) com você" : "não gostou disso"}`); }
    }
    for (const [a, b] of pares) { const x = pega(`SENTE ${seguro(nomeB(a))} por ${seguro(nomeB(b))}`).replace(/[.\s]+$/, ""); if (!vazio(x) && x.length < 90) { const k = a.id + ">" + b.id, v = S.rel[k] || "", n = x.replace(/^\p{Lu}(?=\p{Ll})/u, c => c.toLowerCase()); if (n !== v) (noEf(a).rel ||= {})[k] = [v, n]; S.rel[k] = n; } }
    const lb = pega("LEMBRAR"); if (!vazio(lb) && lb.length > 8 && lb.length < 160 && guardarFato(lb, so)) ef.fatos.push(S.fatos.at(-1).t);
    if (querAberto) {
      const r = (pega("RESOLVEU").match(/\d+/g) || []).map(Number); if (r.length && r.length < 4) { ef.res = S.fios.filter((_, i) => r.includes(i + 1)); S.fios = S.fios.filter((_, i) => !r.includes(i + 1)); }
      const ab = pega("ABERTO").replace(/[.\s]+$/, ""); if (!vazio(ab) && ab.length > 8 && ab.length < 160 && novoFio(ab, so)) ef.fios.push(ab);
    }
    const re = EMOJIS.find(e => pega("REACAO").includes(e.replace("\uFE0F", "")));
    if (re && novaMinha && ouviram.length) { const q = nomeB(sorteia(ouviram)); const r = S.reacoes[minha.id] || []; if (!r.some(x => x.q === q)) { S.reacoes[minha.id] = [...r, { e: re, q }]; ef.re = q; } }
    if (novaMinha) S.medida = minha.id;
    const lg = semAcento(pega("LUGAR")).replace(/[^a-z]/g, "");
    if (LUGARES[lg] && lg !== S.cena.lugar && cfg("cenaAuto")) { ef.cena = [S.cena.lugar || "", lg]; mudarCena({ lugar: lg }, true); }
    guardarEfeito(ef);
  }
  if (vaiEmbora) {
    const p = achar(pega("SAIU"));
    if (p && p.aqui !== false && presentes().length > 1) { const n = await presenca(p, false); if (n) { ef.nar.push(n); if (!S.ef.includes(ef)) guardarEfeito(ef); } if (meu !== turno) return; }
  }
  S.dif = dif.length ? dif : null;
  if (querSug) {
    const s = ["S1", "S2", "S3"].map(pega).map(x => x.replace(new RegExp(`^${seguro(eu)}\\s*:\\s*`, "i"), "").replace(/^["“]|["”]$/g, "")).filter(x => x && x.length < 160 && !/^(nada|igual)$/i.test(x) && !intimo(x));
    if (s.length && id !== 0) S.sug = { id: oc.thread.messages.at(-1)?.id, l: s };
  }
  salvar();
  if (querHumor) await criarRelacoes(meu);
  manterMemoria(meu); manterHistoria();
}
function novoFio(t, so) {
  if (S.fios.some(x => normal(x.t) === normal(t)) || so) return false; // segredo não volta sozinho
  S.fios.push({ t, r: 0 }); if (S.fios.length > 8) S.fios.shift();
  return true;
}
// na primeira vez, descobre pela ficha e pela conversa o que cada pessoa sente pelas outras
let relacionando = false;
async function criarRelacoes(meu) {
  const g = S.gente.filter(p => !p.semFicha), faltam = [];
  for (const a of g) for (const b of g) if (a !== b && S.rel[a.id + ">" + b.id] == null) faltam.push([a, b]);
  if (relacionando || !faltam.length || meu !== turno) return;
  relacionando = true;
  const l = faltam.slice(0, 14), quem = [...new Set(l.flat())];
  try {
    const r = await ia(`Leia as fichas e diga o que cada pessoa sente pelas outras hoje.\n\n# PESSOAS\n${quem.map(p => `## ${nomeB(p)}\n${fichaDe(p).slice(0, 600)}`).join("\n\n")}\n\n${S.memoria ? `# O QUE JÁ ACONTECEU\n${S.memoria.slice(0, 1800)}\n\n` : ""}# CONVERSA\n${historico(14, 2400)}\n\n# REGRAS\n- Use somente o que está escrito nas fichas e o que aconteceu na conversa. Não invente nada: se não houver nada sobre um par, escreva apenas: nada\n${limites()}\n\n# TAREFA\nComplete cada linha com até 9 palavras, sem repetir a mesma ideia em todas e sem escrever mais nada:\n${l.map(([a, b]) => `${nomeB(a)} > ${nomeB(b)} =`).join("\n")}`, `${nomeB(l[0][0])} > ${nomeB(l[0][1])} =`);
    const m = new Map([...r.matchAll(/^\s*(.+?)\s*>\s*(.+?)\s*[=:]\s*(.+?)\s*$/gm)].map(k => [semAcento(k[1]) + ">" + semAcento(k[2]), k[3].replace(/[.\s"”>]+$/, "").replace(/^[\s"“<]+/, "")]));
    if (m.size) for (const [a, b] of l) { const x = m.get(semAcento(nomeDe(a)) + ">" + semAcento(nomeDe(b))) || ""; S.rel[a.id + ">" + b.id] = !vazio(x) && x.length < 110 && !intimo(x) ? x.replace(/^\p{Lu}(?=\p{Ll})/u, c => c.toLowerCase()) : ""; }
    if (m.size) salvar();
  } catch (e) { console.error("Conversa Viva:", e); } finally { relacionando = false; }
}

/* ================= memória longa (só nas conversas em que este código responde) ================= */
let resumindo = false;
async function manterMemoria(meu, forcar) {
  if (resumindo || (!forcar && !motor())) return;
  const l = oc.thread.messages.filter(m => !(m.hiddenFrom || []).includes("ai"));
  let de = S.ate ? l.findIndex(m => m.id === S.ate) + 1 : 0;
  if (!S.ate || de === 0) de = Math.max(0, l.length - 90);
  const ate = l.length - 14;
  if (!forcar && ate - de < 18) return;
  const parte = l.slice(de, Math.max(Math.min(de + 45, forcar ? l.length : ate), de));
  if (!parte.length) return forcar ? "vazio" : undefined;
  resumindo = true;
  try {
    const t = roteiro(parte, null, S.gente, 420).slice(0, 11000);
    const r = await ia(`Você guarda a memória de uma história contada em conversa.\n\n# MEMÓRIA ATUAL\n${S.memoria || "(vazia)"}\n\n# O QUE ACONTECEU DEPOIS\n${t}\n\n# TAREFA\nReescreva a memória juntando as duas partes, em português, em até 14 tópicos curtos começando com "- ". Guarde o que importa para o futuro: acontecimentos, combinados, segredos, brigas e sentimentos entre as pessoas. Quando algo só foi visto ou contado para algumas pessoas, termine o tópico com quem sabe, assim: (só Fulano e Beltrano sabem). Tire detalhes sem importância e o que deixou de valer. Responda só com os tópicos.`, "-");
    if (r.length > 30) { S.memoria = r.slice(0, 3400); S.ate = parte.at(-1).id; salvar(); return "ok"; }
  } catch (e) { console.error("Conversa Viva:", e); } finally { resumindo = false; }
}
