
/* ================= aparência (só na tela; o que fica salvo não muda) ================= */
const TEMAS = {
  whats: { nome: "Zap escuro", eu: "#005c4b", euT: "#e9edef", el: "#202c33", elT: "#e9edef", ficha: "#1b272e", fichaT: "#dfe6ea", borda: "#33424c", cor: "#00c298", acao: "#8fd8c6", cartao: "#0e171ddd" },
  claro: { nome: "Zap claro", eu: "#d9fdd3", euT: "#111b21", el: "#ffffff", elT: "#111b21", ficha: "#ffffff", fichaT: "#1d2a31", borda: "#cfd8dc", cor: "#008069", acao: "#4c7a6d", cartao: "#eef2f3ee" },
  roxo: { nome: "Noite roxa", eu: "#5a3fd4", euT: "#ffffff", el: "#251e3d", elT: "#efeaff", ficha: "#2b2347", fichaT: "#eae4ff", borda: "#45396d", cor: "#b69bff", acao: "#c9b8ff", cartao: "#150f26dd" },
  insta: { nome: "Colorido", eu: "linear-gradient(135deg,#7b3ff2,#d6337c)", euT: "#ffffff", el: "#262626", elT: "#f5f5f5", ficha: "#303030", fichaT: "#f0f0f0", borda: "#454545", cor: "#ff6aa9", acao: "#ffb3d3", cartao: "#121212dd" },
  pagina: { nome: "Cores do site", eu: "var(--button-bg)", euT: "var(--text-color)", el: "var(--box-color)", elT: "var(--text-color)", ficha: "var(--button-bg)", fichaT: "var(--text-color)", borda: "var(--button-border-color)", cor: "var(--link-color)", acao: "inherit", cartao: "var(--background)" },
};
const tema = () => TEMAS[cfg("tema")] || TEMAS.whats;
const segredo = () => S.seg && motor() ? S.gente.find(p => p.id === S.seg && p.aqui !== false) : null; // com quem você está cochichando
const mandado = () => S.mando ? S.gente.find(p => p.id === S.mando && p.aqui !== false && !p.semFicha) || null : null; // a próxima mensagem é o que esta pessoa vai falar
const ultimaVista = quem => { const l = oc.thread.messages; for (let i = l.length - 1; i >= 0; i--) if (!(l[i].hiddenFrom || []).includes(quem)) return l[i]; return null; };
const PONTOS = `<span class="tiblock" style="display:inline-flex;height:auto"><span class="ticontainer" style="display:inline-flex;gap:3px"><span class="tidot" style="width:6px;height:6px;border-radius:50%"></span><span class="tidot" style="width:6px;height:6px;border-radius:50%"></span><span class="tidot" style="width:6px;height:6px;border-radius:50%"></span></span></span>`;
const LINHA = "display:flex;align-items:flex-start;gap:.35rem;overflow-x:auto;scrollbar-width:none;";
const CORTE = "display:block;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;";
function botao(acao, conteudo, extra = "") {
  const t = tema();
  return `<button onclick="${acao}" style="flex:0 0 auto;margin:0;border:0;background:${t.ficha};color:${t.fichaT};border-radius:8px;padding:.45rem .7rem;font:500 .82rem/1.2 sans-serif;cursor:pointer;white-space:nowrap;${extra}">${conteudo}</button>`;
}
const foto = (p, t) => `<img src="${rosto(p)}" alt="" style="width:${t}px;height:${t}px;border-radius:50%;object-fit:cover;display:block;margin:0 auto">`;
// um rosto com o nome embaixo; tocar faz a pessoa falar (ou voltar, se estiver fora)
function cara(p, acao, legenda, fora) {
  return `<button onclick="${acao}" style="flex:0 0 auto;width:3.9rem;margin:0;border:0;background:transparent;color:${tema().fichaT};padding:0;cursor:pointer;font:500 .74rem/1.25 sans-serif;${fora ? "opacity:.5;filter:grayscale(1);" : ""}">${foto(p, 38)}<span style="${CORTE}margin-top:.22rem">${esc(nomeB(p))}</span>${legenda ? `<span style="${CORTE}font-weight:400;font-size:.66rem;opacity:.65">${esc(legenda)}</span>` : ""}</button>`;
}
const TEMPOS = { minutos: "Alguns minutos depois", horas: "Algumas horas depois", noite: "Mais tarde, à noite", amanha: "No dia seguinte", semana: "Uma semana depois" };
const HORA_DO_TEMPO = { noite: "noite", amanha: "manha" };
const ASSUNTOS = {
  fofoca: ["fofoca", "Alguém solta uma fofoca fresquinha sobre um conhecido em comum e as outras pessoas reagem."],
  polemica: ["polêmica boba", "Alguém puxa uma discussão boba e divertida do dia a dia (comida, futebol, série, mania) e já defende um lado."],
  historia: ["história engraçada", "Alguém conta uma história engraçada ou vergonhosa que aconteceu com ele(a), com detalhes."],
  lembranca: ["lembrança", "Alguém relembra um momento que viveram juntos, coerente com a história deles."],
  desabafo: ["desabafo", "Alguém resolve se abrir sobre algo que está incomodando de verdade."],
  planos: ["combinar algo", "Alguém propõe um plano concreto para fazerem juntos, com dia e lugar."],
  conselho: ["pedir conselho", "Alguém está em dúvida sobre uma decisão da própria vida e pede opinião."],
  eununca: ["eu nunca", "Alguém propõe brincar de “eu nunca” e já manda a primeira frase."],
  verdade: ["verdade ou desafio", "Alguém propõe verdade ou desafio e já escolhe quem começa."],
  provavel: ["quem é mais provável", "Alguém propõe a brincadeira “quem aqui é mais provável de…” e já faz a primeira pergunta sobre o grupo."],
};
const AJUSTES = { natural: ["mais natural", "mais natural e solta, como gente falando de verdade"], curta: ["mais curta", "bem mais curta e direta"], engracada: ["mais engraçada", "mais engraçada e espontânea"], brava: ["mais brava", "mais irritada, sem paciência"], carinhosa: ["mais carinhosa", "mais carinhosa e próxima"] };
const semPrep = s => s.replace(/^(em|no|na|num|numa) /, "");

// barra embaixo da última mensagem: rostos, sugestões e, em "mais", o resto
function rodape() {
  const t = tema(), g = [], ult = ultimaVista("user"), grupo = emGrupo(), cel = cfg("modo") === "cel", meu = grupo && motor();
  const caixa = x => `<div style="direction:ltr;width:100%;margin-top:.7rem;background:${t.cartao};border-radius:12px;padding:.55rem .6rem;color:${t.fichaT};font:400 .84rem/1.35 sans-serif;box-sizing:border-box">${x}</div>`;
  if (S.falando) {
    const quem = S.falando.x || (S.falando.n ? `${S.falando.n} está ${cel ? "digitando" : "falando"}` : cel ? "alguém está digitando" : "alguém vai falar");
    return caixa(`<div style="display:flex;align-items:center;gap:.5rem"><span style="opacity:.8">${esc(quem)}</span>${PONTOS}<span style="flex:1"></span>${botao("cv('parar')", "parar", "background:transparent;padding:.2rem .4rem;font-size:.76rem;opacity:.7;")}</div>`);
  }
  const aviso = (x, k) => `<div style="display:flex;align-items:center;gap:.5rem;font-size:.8rem;margin-bottom:.5rem;border-left:2px solid ${t.cor};padding-left:.55rem"><span style="flex:1;min-width:0">${x}</span>${k ? botao(`cv('${k}')`, "parar", "background:transparent;padding:.2rem .4rem;font-size:.76rem;opacity:.7;") : ""}</div>`;
  if (S.erro?.limite) g.push(aviso("Tem alguém menor de idade nesta conversa, então não continuo cena íntima aqui. Uma conversa nova, com outro assunto, funciona normalmente."));
  else if (S.erro) g.push(`<div style="display:flex;align-items:center;gap:.6rem;margin-bottom:.5rem"><span>A resposta não veio.</span>${botao("cv('tentar')", "tentar de novo")}</div>`);
  const seg = segredo();
  if (seg) g.push(aviso(cel ? `No privado com <b>${esc(nomeB(seg))}</b>. O grupo não vê.` : `Cochichando com <b>${esc(nomeB(seg))}</b>. Ninguém mais ouve.`, "cochichar"));
  const man = mandado();
  if (man) g.push(aviso(`Escreva na caixa o que <b>${esc(nomeB(man))}</b> vai falar e envie. Entre aspas, sai igualzinho.`, "mandar"));
  if (S.cit) g.push(aviso(`Sua próxima mensagem responde a <b>${esc(S.cit.n)}</b>: “${esc(S.cit.t.slice(0, 60))}${S.cit.t.length > 60 ? "…" : ""}”`, "citar"));
  if (cfg("voz") && somPreso()) g.push(`<div style="margin-bottom:.5rem">${botao("cv('painel','som')", "liberar o som das vozes")}</div>`);
  if (S.dif?.length) g.push(`<div style="font-size:.76rem;opacity:.7;margin-bottom:.45rem">${S.dif.map(x => esc(x) + ".").join(" ")}</div>`);
  if (meu && ult?.author === "user" && cfg("quem") === "manual") g.push(`<div style="font-size:.78rem;opacity:.7;margin-bottom:.35rem">Quem responde?</div>`);
  // rostos
  const hum = p => cfg("humor") ? p.h?.[1] : "";
  if (meu) g.push(`<div style="${LINHA}">${presentes().map(p => p.semFicha ? cara(p, "cv('painel','pessoas')", "sem ficha") : cara(p, `cv('falar','${p.id}')`, hum(p))).join("")}${S.gente.filter(p => p.aqui === false).map(p => cara(p, `cv('chamar','${p.id}')`, "chamar", true)).join("")}</div>`);
  else if (!grupo) g.push(`<div style="${LINHA}">${cara(S.gente[0], "cv('continuar')", hum(S.gente[0]) || "continuar")}</div>`);
  const per = S.perdeu && meu && S.gente.find(p => p.id === S.perdeu && p.aqui !== false);
  const desde = per ? S.aus.findLast(a => a.p === per.id)?.ate ?? 0 : 0; // o convite some depois de três mensagens suas
  if (per && presentes().length > 1 && oc.thread.messages.filter(m => m.author === "user" && m.id > desde).length < 3) g.push(`<div style="margin-top:.5rem">${botao("cv('contar')", `contar a ${esc(nomeB(per))} o que rolou`)}</div>`);
  const foto = botao("cv('painel','foto')", "mandar foto"), lado = x => g.push(`<div style="display:flex;flex-wrap:wrap;align-items:flex-start;gap:.35rem;margin-top:.55rem">${x}${foto}</div>`);
  if (man) { /* a caixa está reservada para a fala da pessoa */ }
  else { // escolher o que alguém vai falar
    const quem = grupo ? (motor() ? presentes().filter(p => !p.semFicha) : []) : [S.gente[0]], quer = p => `cv('mandar','${p.id}')`;
    if (quem.length === 1) lado(botao(quer(quem[0]), `escolher o que ${esc(nomeB(quem[0]))} vai falar`));
    else if (quem.length) lado(`<details><summary style="display:inline-block;list-style:none;cursor:pointer;user-select:none;background:${t.ficha};border-radius:8px;padding:.45rem .7rem;font:500 .82rem/1.2 sans-serif">escolher o que alguém vai falar</summary><div style="display:flex;flex-wrap:wrap;gap:.35rem;padding:.45rem 0 0">${quem.map(p => botao(quer(p), esc(nomeB(p)))).join("")}</div></details>`);
    else lado("");
  }
  // sugestões do que dizer
  if (S.sug?.l?.length && S.sug.id === ult?.id) g.push(`<div style="${LINHA}margin-top:.55rem;align-items:stretch">${S.sug.l.map((x, i) => botao(`cv('sug',${i})`, esc(x), "max-width:210px;white-space:normal;text-align:left;font-weight:400;line-height:1.3;")).join("")}</div>`);
  if (!oc.thread.messages.some(m => m.author === "user")) g.push(`<div style="margin-top:.55rem">${botao("cv('painel','cena')", "montar a cena")}</div>`); // conversa nova
  // o resto fica guardado em "mais"
  const falou = [...oc.thread.messages].reverse().find(m => m.author === "ai"), quemF = falou && autorDe(falou), nF = esc(quemF ? nomeB(quemF) : "a pessoa");
  const chips = (o, ac, nome) => Object.entries(o).map(([k, v]) => botao(`cv('${ac}','${k}')`, nome(v))).join("");
  const linha = (tit, corpo) => corpo ? `<details style="border-top:1px solid ${t.borda}"><summary style="cursor:pointer;padding:.55rem .1rem;font:500 .84rem/1.2 sans-serif;user-select:none">${tit}</summary><div style="display:flex;flex-wrap:wrap;gap:.35rem;padding:.05rem 0 .65rem">${corpo}</div></details>` : "";
  g.push(`<details ${S.mais ? "open" : ""} style="margin-top:.5rem"><summary onclick="cv('mais')" style="cursor:pointer;user-select:none;padding:.15rem .1rem;font-size:.78rem;opacity:.75">mais${resumoCena(S.cena) ? ` · ${esc(resumoCena(S.cena))}` : ""}</summary>
<div style="display:flex;flex-wrap:wrap;gap:.35rem;padding:.5rem 0 .6rem">${meu && presentes().length > 1 ? botao("cv('entre')", "deixar conversarem entre si") + botao("cv('todos')", "todos respondem") : ""}${botao("cv('evento')", "acontece algo")}${falou ? botao("cv('refazer')", "refazer resposta") + botao("cv('pensar')", `o que ${nF} pensou`) : ""}${S.sug ? "" : botao("cv('maissug')", "ideias do que dizer")}</div>
${linha("Puxar assunto", chips(ASSUNTOS, "assunto", v => v[0]))}${meu && presentes().length > 1 ? linha(cel ? "Chamar no privado" : "Cochichar com", presentes().filter(p => !p.semFicha).map(p => botao(`cv('cochichar','${p.id}')`, esc(nomeB(p)))).join("")) : ""}${linha("Mudar de lugar", chips(LUGARES, "lugar", v => semPrep(v[1])))}${linha("Passar o tempo", chips(TEMPOS, "tempo", v => v.toLowerCase()))}${falou ? linha(`Mudar a fala de ${nF}`, chips(AJUSTES, "ajustar", v => v[0])) : ""}
<div style="border-top:1px solid ${t.borda};display:flex;gap:.35rem;padding-top:.6rem">${botao(`cv('modo','${cel ? "vivo" : "cel"}')`, cel ? "voltar a falar pessoalmente" : "virar conversa de celular")}${botao("cv('painel')", "painel")}</div></details>`.replace(/\n/g, ""));
  return caixa(g.join(""));
}

const RE_FOTO = /^\((?:mandou|mostrou) uma foto[^)]*\)\s*/; // a descrição que as pessoas leem no lugar da imagem
const temFundo = () => cfg("fundo") && (cfg("modo") === "cel" || !!(S.cena.lugar || S.cena.hora || S.cena.clima)); // os cenários são sempre escuros
function desenhar(m) {
  if ((m.hiddenFrom || []).includes("user")) return;
  const t = tema(), id = m.id, eu = m.author === "user", sis = m.author === "system", l = oc.thread.messages;
  const ult = ultimaVista("user"), fim = id != null && ult?.id === id, perto = fim || l.slice(-2).some(x => x.id === id);
  const p = autorDe(m), nome = eu ? nomeEu() : bonito(m.name || nomePrincipal());
  let txt = String(m.content || "").replace(RE_MARCA, "");
  if (eu && ((!txt.trim() && txt !== m.content) || (mandado() && !/^\s*\//.test(txt) && !l.some(x => x.id === id)))) { m.wrapperStyle = "display:none"; m.content = "…"; return; } // toque num botão sem texto: some antes de aparecer
  const av = { ...(m.avatar || {}) }; for (const k in av) if (av[k] == null) delete av[k];
  if (sis) {
    m.name = " "; m.avatar = { ...av, size: 0 };
    m.wrapperStyle = `color:${t.fichaT};`;
    m.content = /<image>/i.test(txt) ? txt : `<div style="margin:0 auto;width:fit-content;max-width:92%;background:${t.cartao};border-radius:8px;padding:.35rem .8rem;font-size:.84em;text-align:center;color:${t.fichaT}">\n\n${txt}\n\n</div>`;
    if (fim) m.content += "\n\n" + rodape();
    return;
  }
  m.name = nome + (eu ? "\u00a0\u00a0" : "");
  if (eu) m.avatar = { ...av, size: 0 };
  else {
    m.avatar = { ...av, size: .74, shape: "circle" };
    const url = p ? (p.id === "m" ? (fotoPrincipal() ? "" : rosto(p)) : p.foto || p.semFoto || m.customData?.cv ? rosto(p) : "") : m.customData?.cv ? letra(nome, corDe({ id: "x", nome })) : "";
    if (url && !av.url) m.avatar.url = url;
  }
  m.wrapperStyle = `color:${eu ? (temFundo() ? "#e9edef" : "inherit") : corDe(p || { id: "x", nome })};${eu ? "direction:rtl;" : ""}`;
  // gestos entre asteriscos ganham outra cor
  if (!/<image>|```/i.test(txt)) txt = txt.replace(/(^|[^*\\])\*(?![*\s])([^*\n]+?)\*(?!\*)/g, (_, a, b) => `${a}<em style="opacity:1;color:${eu ? "inherit" : t.acao}">${b}</em>`);
  const hora = (cfg("hora") || cfg("modo") === "cel") && S.horas[id] ? `<span style="margin-left:auto;font-size:.68rem;opacity:.65">${S.horas[id]}${eu && cfg("modo") === "cel" ? ` <span style="color:#53bdeb;letter-spacing:-3px">✓✓</span>&nbsp;` : ""}</span>` : "";
  const so = m.customData?.so, com = so && S.gente.find(x => x.id === so), re = m.customData?.re;
  if (m.customData?.foto) txt = `<img src="${m.customData.foto}" alt="foto" style="display:block;width:100%;max-width:300px;border-radius:8px;margin:.15rem 0 .3rem">\n\n${txt.replace(RE_FOTO, "") || " "}`;
  if (re) txt = `<div style="border-left:2px solid ${t.cor};background:#0000002b;border-radius:6px;padding:.25rem .55rem;margin-bottom:.35rem;font-size:.8em;line-height:1.3;opacity:.9"><b>${esc(re.n)}</b><br>${esc(re.t)}</div>\n\n${txt}`;
  // dentro do balão, para dar leitura em qualquer fundo: quem ouviu o cochicho e o "responder"
  const dentro = [], nota = "font-size:.74rem;opacity:.6;";
  if (so) dentro.push(`<span style="${nota}">${cfg("modo") === "cel" ? "no privado" : eu ? `só ${esc(com ? nomeB(com) : "essa pessoa")} ouviu` : "só você ouviu"}</span>`);
  if (cfg("reac") && !eu && perto && id != null && !S.falando) dentro.push(`<details><summary style="display:inline-block;list-style:none;cursor:pointer;${nota}padding:.1rem .3rem .1rem 0">responder</summary><span style="display:inline-flex;flex-wrap:wrap;align-items:center;gap:.1rem;padding:.2rem 0 .1rem">${botao(`cv('citar',${id})`, "citar na minha resposta", "background:#00000030;color:inherit;padding:.35rem .6rem;font-size:.76rem;margin-right:.25rem;")}${EMOJIS.map((e, i) => `<button onclick="cv('reagir',${id},${i})" style="border:0;background:transparent;cursor:pointer;font-size:1.05rem;padding:.15rem .22rem;margin:0">${e}</button>`).join("")}</span></details>`);
  if (!eu && perto && id != null && p && !S.falando && (cfg("voz") || temVoz(p))) dentro.push(`<button onclick="cv('ouvirfala',${id})" style="border:0;background:transparent;color:inherit;margin:0;cursor:pointer;font-family:sans-serif;${nota}padding:.1rem .3rem .1rem 0">ouvir</button>`);
  if (hora) dentro.push(hora);
  const pe = dentro.length ? `<div style="display:flex;flex-wrap:wrap;gap:0 .7rem;align-items:baseline;margin-top:-.7em;line-height:1.3">${dentro.join("")}</div>` : ""; // a margem compensa o espaço que o parágrafo de cima deixa
  let c = `<div style="direction:ltr;width:fit-content;max-width:96%;${eu ? "margin-left:auto;" : ""}${so ? `border:1px dashed ${t.cor};` : ""}background:${eu ? t.eu : t.el};color:${eu ? t.euT : t.elT};border-radius:${eu ? "14px 4px 14px 14px" : "4px 14px 14px 14px"};padding:.45rem .75rem;overflow-wrap:anywhere">\n\n${txt || "…"}\n\n${pe}</div>`;
  const rs = cfg("reac") ? S.reacoes[id] || [] : [];
  if (rs.length) c += `\n\n<div style="direction:ltr;margin-top:.2rem;${eu ? "text-align:right;" : ""}">${rs.map(x => `<span style="display:inline-block;background:${t.ficha};color:${t.fichaT};border-radius:8px;padding:.08rem .45rem;font-size:.74rem">${esc(x.e)} <span style="opacity:.75">${esc(x.q)}</span></span>`).join(" ")}</div>`;
  if (S.pens[id]) c += `\n\n<div style="direction:ltr;width:fit-content;max-width:94%;margin-top:.3rem;background:${t.cartao};color:${t.fichaT};border-radius:10px;padding:.4rem .7rem;font-size:.86em;font-style:italic">Pensou: ${esc(S.pens[id])}</div>`;
  if (fim) c += "\n\n" + rodape();
  m.content = c;
}
// o que a IA lê nas respostas normais do Perchance: um bilhete com a situação, só na última mensagem
// (o Perchance às vezes começa a responder antes de avisar que a sua mensagem chegou: por isso a mensagem ainda desconhecida conta como a última)
let leituraIA = 0, lida = 0;
const pedidoDeFala = (p, t) => { const n = nomeB(p), eu = nomeEu(); return `Agora ${n} fala isto, do jeito de ${n} e com naturalidade: “${t.trim().slice(0, 600)}”. Quem escreveu isso foi ${eu}: se estiver como um pedido (“fala que…”, “conta que…”), “eu”, “me” e “mim” são ${eu}; se já estiver como a fala pronta, são ${n}. ${n} fala por vontade própria: ninguém pediu nada, e não comente o pedido.`; };
const RE_DIRECAO = /\s*\[([^\[\]\n]{3,300})\]\s*$/; // [assim] no fim da mensagem: ninguém ouve, só orienta quem vai falar
function anotar(m) {
  leituraIA = Date.now();
  m.content = String(m.content || "").replace(RE_MARCA, "");
  const re = m.customData?.re; if (re) m.content = `(respondendo a ${re.n}, que disse: "${re.t}")\n${m.content}`;
  if (m.id == null) return;
  const l = oc.thread.messages, nova = m.id > (l.at(-1)?.id ?? -1) && !l.some(x => x.id === m.id);
  if (!nova && ultimaVista("ai")?.id !== m.id) return;
  lida = m.id; let dir = S.dir;
  if (m.author === "user" && nova && mandado() && !/^\s*\//.test(m.content)) { dir = pedidoDeFala(mandado(), m.content); m.content = "..."; } // era um pedido, não uma fala sua
  else if (m.author === "user") { const k = m.content.match(RE_DIRECAO); if (k) { m.content = m.content.slice(0, k.index); dir = `Siga esta orientação: ${k[1].trim()}.`; } }
  const n = [situacao()];
  const v = !motor() && S.gente[0]?.vida ? vidaDe(S.gente[0]) : ""; if (v) n.push(`Vida própria de ${nomePrincipal()} (nunca conta de graça o que esconde):\n${v}`);
  const h = !motor() && S.gente[0] ? outrasConversas(S.gente[0]).slice(0, 1500) : ""; if (h) n.push(`O que ${nomePrincipal()} lembra de outras conversas com ${nomeEu()} (só comente se vier ao caso):\n${h}`);
  if (S.fatos.length) n.push("Para lembrar: " + S.fatos.slice(-10).map(f => f.t).join("; ") + ".");
  n.push(cfg("modo") === "cel" ? "Agora eles estão conversando por mensagens de celular: textos curtos, sem gestos nem narração." : "Fala curta e solta, do jeito que brasileiro conversa pessoalmente: quase sem exclamação, com gesto só de vez em quando.");
  if (dir || S.volta) n.push(dir || S.volta);
  if (menores().length) n.push(limites().slice(2));
  const x = n.filter(Boolean).join("\n");
  if (x) m.content += `\n\n\n[[Bilhete_da_cena]]: (use com naturalidade, sem comentar este bilhete)\n${x}`;
}
oc.messageRenderingPipeline.push(({ message, reader }) => { try { reader === "user" ? desenhar(message) : anotar(message); } catch (e) { console.error("Conversa Viva:", e); } });
