
/* ================= painel (abre ao lado no computador e em tela cheia no celular) ================= */
let raiz = null, aba = "pessoas", rasc = null, novaP = { nome: "", desc: "" }, trabalhando = "", abertos = new Set();
const h = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const ABAS = { pessoas: "Pessoas", cena: "Cena", memoria: "Memória", ajustes: "Ajustes", ajuda: "Ajuda" };
function abrirPainel(a) {
  if (a && (ABAS[a] || a === "foto" || a === "som")) aba = a; else if (!ABAS[aba]) aba = "pessoas";
  if (!raiz) montarPainel();
  rasc = novoRasc(); pintar(); raiz.scrollTop = 0; oc.window.show({ width: 390 }); S.pa = 1;
}
function fecharPainel() { oc.window.hide(); delete S.pa; salvar(); }
function montarPainel() {
  document.head.insertAdjacentHTML("beforeend", `<style>
#cv{--f:#0d1418;--c:#162127;--c2:#1f2d34;--t:#e8eff2;--m:#93a5ae;--b:#2b3b44;--a:#00c298;--at:#04231c;--p:#ff7d7d;position:fixed;inset:0;overflow-y:auto;background:var(--f);color:var(--t);font:400 15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-text-size-adjust:100%}
@media(prefers-color-scheme:light){#cv{--f:#eef2f3;--c:#fff;--c2:#eaf0f2;--t:#14212a;--m:#5c6f79;--b:#d3dde1;--a:#00806a;--at:#fff;--p:#c23636}}
#cv *{box-sizing:border-box}#cv header{position:sticky;top:0;z-index:5;background:var(--f);padding:.6rem 3.4rem 0 .8rem}
#cv header .l{display:flex;align-items:center;gap:.7rem;min-height:2rem}#cv header b{font-size:1.02rem}
#cv button{font:600 .88rem/1.2 inherit;font-family:inherit;color:var(--t);background:var(--c2);border:0;border-radius:8px;padding:.6rem .85rem;cursor:pointer}
#cv button:active{opacity:.75}#cv button:focus-visible{outline:2px solid var(--a);outline-offset:2px}#cv button.ok{background:var(--a);color:var(--at)}#cv button.x{color:var(--p)}#cv button:disabled{opacity:.5}
#cv nav{display:grid;grid-template-columns:repeat(5,1fr);margin:.45rem -3.4rem 0 -.8rem;padding:0 .4rem;border-bottom:1px solid var(--b)}
#cv nav button{border-radius:0;padding:.7rem .1rem .65rem;font-size:.84rem;font-weight:500;background:transparent;color:var(--m);border-bottom:2px solid transparent;margin-bottom:-1px}#cv nav button.on{color:var(--t);border-bottom-color:var(--a)}
#cv main{padding:.9rem .8rem 5rem;display:grid;gap:.75rem;max-width:560px;margin:0 auto}
#cv .k{background:var(--c);border-radius:10px;padding:.85rem .9rem}#cv h3{font-size:.95rem;margin:0 0 .5rem}#cv small,#cv .m{color:var(--m);font-size:.82rem}#cv p{margin:.2rem 0 .6rem}
#cv .topo{display:flex;align-items:center;gap:.75rem}#cv .topo img{width:46px;height:46px;border-radius:50%;object-fit:cover;flex:none}#cv .topo .i{flex:1;min-width:0}
#cv .bar{height:3px;background:var(--b);margin-top:.4rem}#cv .bar i{display:block;height:100%;background:var(--a)}
#cv label.c{display:block;margin:.7rem 0 0;font-size:.82rem;color:var(--m)}#cv textarea,#cv input:is([type=text],[type=password]){width:100%;margin-top:.3rem;font:400 16px/1.4 inherit;font-family:inherit;color:var(--t);background:var(--f);border:1px solid var(--b);border-radius:8px;padding:.6rem .7rem}#cv textarea{min-height:7rem;resize:vertical}
#cv input[type=range]{width:100%;accent-color:var(--a);margin:.35rem 0 0}#cv details summary{cursor:pointer;color:var(--m);font-size:.86rem;padding:.55rem 0 0;list-style-position:inside}
#cv .r{display:flex;flex-wrap:wrap;gap:.45rem;margin-top:.6rem}#cv .r button.on{background:var(--a);color:var(--at)}#cv .r button{font-weight:500}#cv .r img{width:24px;height:24px;border-radius:50%;object-fit:cover;vertical-align:-7px;margin:-3px .4rem -3px -.3rem}
#cv .sw{position:relative;width:46px;height:27px;flex:none}#cv .sw input{position:absolute;inset:0;opacity:0;width:100%;height:100%;margin:0;cursor:pointer;z-index:1}#cv .sw span{position:absolute;inset:0;border-radius:99px;background:var(--b);transition:.15s}#cv .sw span:after{content:"";position:absolute;width:21px;height:21px;left:3px;top:3px;border-radius:50%;background:#fff;transition:.15s}#cv .sw input:checked+span{background:var(--a)}#cv .sw input:checked+span:after{left:22px}#cv .sw input:focus-visible+span{outline:2px solid var(--t);outline-offset:2px}
#cv .li{display:flex;align-items:center;gap:.7rem;padding:.55rem 0;border-top:1px solid var(--b)}#cv .li:first-of-type{border-top:0}#cv .li>div:first-child{flex:1}#cv .li button{padding:.35rem .6rem}
#cv .pre{display:block;width:100%;height:132px;object-fit:cover;object-position:50% 36%;border-radius:8px}#cv .fim{position:sticky;bottom:0;margin:0 -.8rem -5rem;padding:.7rem .8rem .9rem;background:var(--f);border-top:1px solid var(--b)}#cv .fim button{width:100%;padding:.8rem}#cv .av{position:sticky;bottom:.8rem;margin:0 auto;width:fit-content;background:var(--t);color:var(--f);border-radius:8px;padding:.55rem 1rem;font-size:.85rem;font-weight:600}#cv .fim~.av{bottom:5.4rem}
</style>`);
  raiz = document.createElement("div"); raiz.id = "cv"; document.body.appendChild(raiz);
  raiz.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (!b || b.disabled || b.matches("input,textarea")) return; const f = CLIQUES[b.dataset.a]; if (f) Promise.resolve(f(b.dataset.v, b.dataset.id, b)).catch(x => console.error("Conversa Viva:", x)); });
  raiz.addEventListener("change", e => { const b = e.target.closest("[data-a]"); if (b && b.matches("input,textarea") && MUDOU[b.dataset.a]) MUDOU[b.dataset.a](b.type === "checkbox" ? b.checked : b.value, b.dataset.id || b.dataset.v, b); });
  raiz.addEventListener("input", e => { const b = e.target; if (b.dataset.n) novaP[b.dataset.n] = b.value; if (b.dataset.o) raiz.querySelector(b.dataset.o).textContent = b.value; });
  raiz.addEventListener("toggle", e => { const d = e.target; if (d.dataset?.d) d.open ? abertos.add(d.dataset.d) : abertos.delete(d.dataset.d); }, true);
}
let tAviso = 0;
function avisar(t) { let a = raiz.querySelector(".av"); if (!a) { a = document.createElement("div"); a.className = "av"; raiz.querySelector("main").append(a); } a.textContent = t; clearTimeout(tAviso); tAviso = setTimeout(() => a.remove(), 2600); }
const liga = (k, t, s = "", v = cfg(k)) => `<div class="li"><div>${t}${s ? `<br><small>${s}</small>` : ""}</div><label class="sw"><input type="checkbox" aria-label="${h(t)}" data-a="cfg" data-v="${k}" ${v ? "checked" : ""}><span></span></label></div>`;
const opcoes = (o, a, atual) => `<div class="r">${Object.entries(o).map(([k, t]) => `<button data-a="${a}" data-v="${k}" class="${atual === k ? "on" : ""}">${t}</button>`).join("")}</div>`;
const nomes = (o, a, atual) => opcoes(Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v[1].replace(/^(em|no|na|num|numa|à|de|está) /, "")])), a, atual);
const naoSabe = f => { const x = (f.ns || []).map(id => S.gente.find(p => p.id === id)).filter(Boolean).map(nomeB); return x.length ? `<br><small>${h(eDe(x))} não ${x.length > 1 ? "sabem" : "sabe"}</small>` : ""; };
const TELAS = {
  pessoas() {
    const c = S.gente.map(p => {
      const st = [p.aqui === false ? "não está aqui" : p.h?.[1], p.af != null && `${nivelAfeto(p.af)} você`].filter(Boolean).join(" · ");
      return `<div class="k"><div class="topo"><img src="${h(rosto(p))}" alt="" style="${p.aqui === false ? "opacity:.45;filter:grayscale(1)" : ""}"><div class="i"><b>${h(nomeB(p))}</b><br><small>${h(st || (p.id === "m" ? "personagem principal" : "participa da conversa"))}</small>${p.af != null ? `<div class="bar"><i style="width:${p.af}%"></i></div>` : ""}</div>${S.gente.length > 1 ? `<label class="sw"><input type="checkbox" aria-label="${h(nomeB(p))} está aqui" data-a="aqui" data-id="${p.id}" ${p.aqui === false ? "" : "checked"}><span></span></label>` : ""}</div>
${p.semFicha ? `<p class="m" style="margin-top:.6rem">Ainda não sei quem é ${h(nomeB(p))}. Toque em <b>conhecer ${h(nomeB(p))}</b> acima da caixa de texto para puxar a personalidade do Perchance, ou escreva aqui embaixo.</p>` : ""}
<details data-d="${p.id}" ${abertos.has(p.id) || p.semFicha ? "open" : ""}><summary>Editar</summary>${p.id === "m" ? `<p class="m" style="margin-top:.5rem">A ficha de ${h(nomeB(p))} você muda no próprio Perchance, no botão “edit character”.</p>` : `<label class="c">Quem é, como age e como fala<textarea data-a="desc" data-id="${p.id}">${h(p.desc || "")}</textarea></label>`}
<label class="c">Vida própria: o que quer, do que tem medo e o que esconde<textarea data-a="vida" data-id="${p.id}" style="min-height:5rem" placeholder="Quer: …&#10;Teme: …&#10;Esconde: …">${h(vidaDe(p))}</textarea></label><div class="r"><button data-a="criarvida" data-id="${p.id}" ${trabalhando ? "disabled" : ""}>${trabalhando === "vida" + p.id ? "Escrevendo…" : "Criar com a IA"}</button></div>
${S.gente.filter(q => q !== p && !q.semFicha).map(q => `<label class="c">O que sente por ${h(nomeB(q))}<input type="text" data-a="rel" data-id="${p.id}>${q.id}" value="${h(relDe(p, q))}" maxlength="100"></label>`).join("")}
<label class="c">Quanto gosta de você: <span id="af${p.id}">${p.af ?? 50}</span><input type="range" min="0" max="100" value="${p.af ?? 50}" data-a="af" data-id="${p.id}" data-o="#af${p.id}"></label>
<label class="c">Tom de voz (grave ↔ agudo)<input type="range" min="0.3" max="1.8" step="0.05" value="${p.tom ?? 1}" data-a="tom" data-id="${p.id}"></label>${partesVoz(p)}
<div class="r"><button data-a="foto" data-id="${p.id}">Trocar foto</button><button data-a="ouvir" data-id="${p.id}">Ouvir a voz</button>${p.id === "m" ? "" : `<button class="x" data-a="tirar" data-id="${p.id}">Tirar da conversa</button>`}</div></details></div>`;
    }).join("");
    const ja = new Set(S.gente.map(p => semAcento(nomeDe(p)))), cat = catalogo().filter(x => !ja.has(semAcento(x.nome)));
    return `${c}${cat.length ? `<div class="k"><h3>Chamar alguém da sua lista</h3><small>Um toque e a pessoa chega na conversa, já com a personalidade dela.</small><div class="r">${cat.map(x => `<button data-a="chamar" data-v="${h(x.nome)}"><img src="${h(x.foto || letra(x.nome, corDe({ id: "x", nome: x.nome })))}" alt="">${h(bonito(x.nome))}</button>`).join("")}</div></div>` : ""}
<div class="k"><h3>Criar alguém na hora</h3><small>Serve para um garçom, a mãe de alguém, um vizinho…</small><label class="c">Nome<input type="text" data-n="nome" value="${h(novaP.nome)}" maxlength="30"></label><label class="c">Como é essa pessoa?<textarea data-n="desc" placeholder="Ex.: garçom do bar, 50 anos, mal-humorado mas engraçado, corintiano">${h(novaP.desc)}</textarea></label><div class="r"><button data-a="completar" ${trabalhando ? "disabled" : ""}>${trabalhando === "ficha" ? "Escrevendo…" : "Completar com a IA"}</button><button class="ok" data-a="criar">Colocar na conversa</button></div></div>`;
  },
  cena() {
    const { modo, quem, fala, ...c } = rasc; const url = rasc.modo === "cel" ? svgUrl(papelDeParede()) : svgUrl(cenario(LUGARES[c.lugar] ? c.lugar : "", c.hora || horaReal(), c.clima || "", true));
    return `<div class="k"><img class="pre" src="${url}" alt="Prévia do cenário"><p style="margin:.6rem 0 0">${h(bonito(resumoCena(c)) || "Escolha onde vocês estão")}</p></div>
${(PD.turmas || []).length ? `<div class="k"><h3>Turmas salvas</h3><div class="r">${PD.turmas.map((t, i) => `<button data-a="usarturma" data-v="${i}">${h(t.n)}</button>`).join("")}</div><details data-d="turmas" ${abertos.has("turmas") ? "open" : ""}><summary>Apagar uma turma</summary><div class="r">${PD.turmas.map((t, i) => `<button class="x" data-a="apagarturma" data-v="${i}">${h(t.n)}</button>`).join("")}</div></details></div>` : ""}
<div class="k"><h3>Quem está aqui</h3><small>Toque para pôr ou tirar.</small><div class="r">${genteDaCena().map(x => `<button data-a="rquem" data-v="${h(x.k)}" class="${quem.includes(x.k) ? "on" : ""}"><img src="${h(x.foto)}" alt="">${h(bonito(x.nome))}</button>`).join("")}</div><details data-d="salvar" ${abertos.has("salvar") ? "open" : ""}><summary>Salvar esta turma para usar de novo</summary><label class="c" style="margin-top:.4rem">Nome da turma<input type="text" id="turma" maxlength="30" placeholder="Ex.: pessoal do trabalho"></label><div class="r"><button data-a="salvarturma">Salvar turma</button></div></details></div>
<div class="k"><h3>Lugar</h3>${nomes(LUGARES, "rlugar", rasc.lugar)}<label class="c">Outro lugar<input type="text" data-a="rtexto" value="${h(LUGARES[rasc.lugar] ? "" : rasc.lugar || "")}" placeholder="Ex.: na casa da avó da Ana"></label></div>
<div class="k"><h3>O que está acontecendo</h3><textarea data-a="rextra" style="min-height:4.5rem" placeholder="Ex.: é aniversário do João e ninguém lembrou">${h(rasc.extra || "")}</textarea><div class="li" style="margin-top:.5rem"><div>Alguém já começa falando</div><label class="sw"><input type="checkbox" aria-label="Alguém já começa falando" data-a="rfala" ${fala ? "checked" : ""}><span></span></label></div></div>
<div class="k"><h3>Hora</h3>${nomes(HORAS, "rhora", rasc.hora)}</div><div class="k"><h3>Tempo</h3>${nomes(CLIMAS, "rclima", rasc.clima)}</div>
<div class="k"><h3>Como vocês estão conversando</h3>${opcoes({ vivo: "Pessoalmente", cel: "Por celular" }, "rmodo", rasc.modo)}</div>
<div class="r" style="margin:0"><button data-a="limparcena">Tirar cenário</button></div>
<div class="fim"><button class="ok" data-a="aplicar">Começar a cena</button></div>`;
  },
  memoria() {
    const l = conversas(), anotadas = outras(), quando = q => q > 1e11 ? new Date(q).toLocaleDateString("pt-BR", { day: "numeric", month: "short" }) : "";
    const linha = (k, nome, sub, on) => `<div class="li"><div>${nome}${sub ? `<br><small>${sub}</small>` : ""}</div><label class="sw"><input type="checkbox" aria-label="${nome}" data-a="conversa" data-id="${h(k)}" ${on ? "checked" : ""} ${trabalhando ? "disabled" : ""}><span></span></label></div>`;
    const com = x => [/^(com |a dois)/.test(x.n) ? "" : x.p?.length > 1 ? "com " + eDe(x.p.slice(1, 5).map(bonito)) + (x.p.length > 5 ? " e outros" : "") : "a dois", quando(x.q)].filter(Boolean).join(" · ");
    return `<div class="k"><h3>A mesma história em outras conversas</h3><small>Marque as conversas que são da mesma história. O que acontece numa vale nas outras, e quem não estava continua sem saber.</small><div style="margin-top:.4rem">${linha(S.tid, "Esta conversa", "", S.hist)}${l.map(x => linha(x.k, h(bonito(x.n)), h(com(x)), x.on)).join("")}</div>
<p class="m" style="margin:.5rem 0 0">${l.length ? `Aqui aparecem as conversas em que ${h(bonito(nomePrincipal()))} é personagem principal.` : `Ainda não há outra conversa em que ${h(bonito(nomePrincipal()))} seja personagem principal. As que você já tinha aparecem depois de abertas uma vez.`}</p>
${S.hist ? `<label class="c">O que as outras vão saber desta aqui<textarea data-a="hm" style="min-height:6rem" placeholder="Ainda sem anotações.">${h(S.hm || "")}</textarea></label><div class="r"><button data-a="anotar" ${trabalhando ? "disabled" : ""}>${trabalhando === "hist" ? "Anotando…" : "Anotar agora"}</button></div>` : ""}
${anotadas.length ? `<details data-d="anotadas" ${abertos.has("anotadas") ? "open" : ""}><summary>O que esta aqui sabe das outras</summary>${anotadas.map(x => `<p style="margin:.6rem 0 0"><b>${h(bonito(x.n))}</b></p><p class="m" style="white-space:pre-line;margin:.1rem 0 0">${h(x.m || x.u || "Ainda sem anotações.")}</p>`).join("")}</details>` : ""}
${l.length ? `<details data-d="tirarconversa" ${abertos.has("tirarconversa") ? "open" : ""}><summary>Tirar uma conversa da lista</summary><div class="r">${l.map(x => `<button class="x" data-a="esquecerconversa" data-v="${h(x.k)}">${h(bonito(x.n))}</button>`).join("")}</div></details>` : ""}</div>
<div class="k"><h3>O que já aconteceu</h3><small>Resumo que as pessoas usam para não esquecer a história. Ele se atualiza sozinho nas conversas em grupo.</small><textarea data-a="memoria" style="min-height:11rem;margin-top:.6rem" placeholder="Ainda não há resumo.">${h(S.memoria)}</textarea><div class="r"><button data-a="resumir" ${trabalhando ? "disabled" : ""}>${trabalhando === "memoria" ? "Resumindo…" : "Atualizar agora"}</button></div></div>
<div class="k"><h3>Para nunca esquecer</h3><small>Fatos fixos. A conversa também guarda alguns sozinha.</small><div style="margin-top:.4rem">${S.fatos.map((f, i) => `<div class="li"><div>${h(f.t)}${naoSabe(f)}</div><button class="x" data-a="esquecer" data-v="${i}">apagar</button></div>`).join("") || `<p class="m">Nada guardado ainda.</p>`}</div><label class="c">Guardar um fato<input type="text" id="fato" placeholder="Ex.: Ana tem medo de altura" maxlength="160"></label><div class="r"><button class="ok" data-a="guardar">Guardar</button></div></div>
<div class="k"><h3>Ainda vai dar assunto</h3><small>Coisas que ficaram em aberto. De vez em quando uma delas volta, com alguma consequência.</small><div style="margin-top:.4rem">${S.fios.map((f, i) => `<div class="li"><div>${h(f.t)}</div><button class="x" data-a="soltarfio" data-v="${i}">apagar</button></div>`).join("") || `<p class="m">Nada em aberto agora.</p>`}</div><label class="c">Deixar algo em aberto<input type="text" id="fio" placeholder="Ex.: alguém riscou o carro do João e ninguém contou" maxlength="150"></label><div class="r"><button class="ok" data-a="guardarfio">Guardar</button></div></div>`;
  },
  ajustes() {
    return `<div class="k"><h3>Quem responde em grupo</h3>${opcoes({ auto: "Quem fizer sentido", manual: "Só quem eu tocar", perchance: "Jeito original" }, "quem", cfg("quem"))}<p class="m" style="margin-top:.6rem">${{ auto: "Você fala e uma ou mais pessoas respondem sozinhas. Se citar um nome, essa pessoa responde primeiro.", manual: "Depois da sua mensagem ninguém fala até você tocar em alguém.", perchance: "A personagem principal responde sempre; as outras, só pelos botões." }[cfg("quem")]}</p><label class="c">Até quantas falas por vez: <span id="nf">${cfg("falas")}</span><input type="range" min="1" max="4" value="${cfg("falas")}" data-a="falas" data-o="#nf"></label></div>
<div class="k"><h3>Aparência</h3>${opcoes(Object.fromEntries(Object.entries(TEMAS).map(([k, v]) => [k, v.nome])), "tema", cfg("tema"))}<div style="margin-top:.6rem">${liga("fundo", "Cenário desenhado no fundo")}${liga("anima", "Cenário com movimento", "Desligue se o celular esquentar ou ficar lento.")}${liga("hora", "Mostrar a hora nas mensagens")}</div></div>
<div class="k"><h3>Vida própria</h3>${liga("humor", "Humor, afeto e relações", "O que acontece muda como cada pessoa se sente com você e com os outros.")}${liga("volta", "O que ficou em aberto volta depois", "Promessa, briga ou mentira pode ter consequência mais tarde.")}${liga("sug", "Ideias do que dizer")}${liga("reac", "Reações com emoji")}${liga("cenaAuto", "Cenário acompanha a história", "Se vocês forem para o bar, o fundo muda sozinho.")}${liga("presenca", "Quem se despede vai embora", "Dá para chamar de volta com um toque.")}${liga("silencio", "Puxar assunto no silêncio", "Se ninguém falar por um minuto e meio, alguém fala.")}${liga("limpeza", "Corrigir falas estranhas", "Tira frases de robô e falas de uma pessoa no lugar de outra.")}</div>
<div class="k"><h3>Imagens</h3><div class="li"><div>Sempre realistas<br><small>Pede ao Perchance foto de verdade, sem cara de desenho, e tenta evitar erros como mãos e rostos tortos. Se uma sair ruim, gere de novo.</small></div><label class="sw"><input type="checkbox" aria-label="Imagens sempre realistas" data-a="real" ${fotoReal() ? "checked" : ""}><span></span></label></div></div>
<div class="k"><h3>Todos os personagens</h3><div class="li"><div>Usar as mesmas chaves e vozes em todos<br><small>${PD.sg ? "Ligado. Quando você abre a conversa de outro personagem sem recarregar a página, ele recebe e guarda." : PD.sg === 0 ? "Desligado neste personagem." : "Liga sozinho quando você guarda uma chave."}</small></div><label class="sw"><input type="checkbox" aria-label="Usar em todos" data-a="todos" ${PD.sg ? "checked" : ""}><span></span></label></div>${PD.sg && !aberto() ? `<div class="r"><button data-a="maisum">Passar para um personagem novo</button></div>` : ""}</div>
<div class="k"><h3>Som</h3>${liga("voz", "Ler as falas em voz alta", "Quem não tem voz própria usa a do aparelho. Depois de recarregar a página, toque em liberar o som, na conversa.")}${PD.fk ? `<p class="m">Vozes próprias: chave guardada. Escolha a voz de cada um na aba Pessoas, em Editar.</p><div class="r"><button class="x" data-a="tirarchavevoz">Tirar a chave</button></div>` : `<details data-d="chavevoz" ${abertos.has("chavevoz") ? "open" : ""}><summary>Vozes próprias (clonadas)</summary><p class="m">O Fish Audio imita uma voz a partir de um áudio curto. Crie uma conta grátis em fish.audio, faça uma chave de API e cole aqui. A chave vale para todos os personagens e vai junto se você exportar o save.</p><label class="c">Chave do Fish Audio<input type="password" id="chavef" autocomplete="off" placeholder="Cole a chave"></label><div class="r"><button data-a="guardarchavevoz">Guardar chave</button></div></details>`}${liga("som", "Som ambiente", "Chuva, mar, vento, gente conversando… feito no aparelho, sem baixar nada.")}<label class="c">Volume do ambiente<input type="range" min="0" max="1" step="0.05" value="${S.cfg.vol ?? .35}" data-a="vol"></label></div>
<div class="k"><h3>Economizar internet</h3><p class="m">Humor e ideias usam uma consulta extra à IA depois de cada resposta (alguns KB). Desligar deixa tudo mais rápido também.</p><div class="r"><button data-a="economia">Desligar extras</button><button data-a="padrao">Voltar ao padrão</button></div></div>
<div class="k"><h3>Atualização</h3><p class="m" style="margin:0">Versão ${VERSAO}. ${window.cvNova > VERSAO ? "Uma versão nova já foi baixada: recarregue a página para usar." : "O código procura versão nova sozinho quando você abre a conversa."}</p></div>`;
  },
  ajuda: () => `<div class="k"><h3>O básico</h3><p>Escreva e toque num nome <b>acima da caixa de texto</b>: a mensagem vai e só aquela pessoa responde. Enviando normal, responde quem fizer sentido. Em <b>todos</b>, cada um fala uma vez.</p><p>Os <b>rostos embaixo da última mensagem</b> fazem a pessoa falar sem você escrever nada. Rosto apagado é de quem não está ali: toque para chamar.</p></div>
<div class="k"><h3>Quem não estava não sabe</h3><p>Se alguém sai e volta, não sabe o que rolou nesse meio-tempo. Vale também para quem chega no meio da conversa. Quando a pessoa volta, aparece o botão <b>contar o que rolou</b>.</p></div>
<div class="k"><h3>Montar a cena</h3><p>Na aba Cena você escolhe de uma vez quem está ali, onde, quando e o que está acontecendo. A turma pode ser salva e usada de novo em outra conversa da mesma pessoa.</p></div>
<div class="k"><h3>Apagar desfaz</h3><p>Quando você apaga ou refaz uma fala, o que ela causou também volta atrás: raiva, carinho, lembranças, mudança de lugar, alguém que foi embora.</p></div>
<div class="k"><h3>A mesma história em várias conversas</h3><p>Na aba Memória, marque quais conversas são da mesma história. O que acontece numa vale nas outras, e quem não estava continua sem saber.</p></div>
<div class="k"><h3>Vida própria</h3><p>Se quiser, na aba Pessoas, em <b>Editar</b>, dá para escrever o que cada um quer, teme e esconde. Fica vazio até você preencher. Ali também dá para mudar o que um sente pelo outro.</p></div>
<div class="k"><h3>Escolher o que alguém vai falar</h3><p>Toque em <b>escolher o que alguém vai falar</b>, escolha a pessoa, escreva na caixa e envie. Ela diz isso do jeito dela, e o seu pedido não aparece na conversa. Se você escrever “entre aspas”, sai exatamente igual.</p></div>
<div class="k"><h3>Mandar foto</h3><p>Toque em <b>mandar foto</b>, escolha a imagem e diga o que aparece nela. Com uma chave gratuita do OpenRouter, a IA olha a foto e escreve isso sozinha: o passo a passo está na mesma tela.</p></div>
<div class="k"><h3>Vozes</h3><p>Em Ajustes, ligue <b>Ler as falas em voz alta</b>. Para uma voz sua, coloque a chave do Fish Audio ali mesmo e depois, em Pessoas > Editar, escolha o áudio de cada um. O botão <b>ouvir</b>, na fala, repete.</p></div>
<div class="k"><h3>Em “mais”, na conversa</h3><p>Deixar conversarem entre si, cochichar com alguém, puxar assunto, fazer acontecer algo, mudar de lugar, passar o tempo, refazer ou mudar a última fala.</p></div>
<div class="k"><h3>Dirigir a cena</h3><p>Termine a mensagem com uma orientação entre colchetes. Ninguém ouve, mas quem falar vai seguir. Ex.: <b>oi, sumida [ela está fingindo que não me viu]</b>. Também dá para mandar só os colchetes e tocar num nome.</p></div>
<div class="k"><h3>Comandos</h3><p class="m">/cena praia, /evento, /conversem, /lembrar a Ana odeia coentro, /sai Ana, /chega Ana, /resumo, /painel</p></div>`,
};
function pintar() {
  if (!raiz) return; const y = raiz.scrollTop;
  raiz.innerHTML = `<header><div class="l"><button data-a="fechar">Voltar à conversa</button></div><nav>${Object.entries(ABAS).map(([k, v]) => `<button data-a="aba" data-v="${k}" class="${k === aba ? "on" : ""}">${v}</button>`).join("")}</nav></header><main>${TELAS[aba]()}</main>`;
  raiz.scrollTop = y;
}
const pessoa = id => S.gente.find(p => p.id === id);
const guardar = () => { salvar(); pintar(); };
// foto para a conversa: pequena o bastante para não pesar no save
let fotoNova = { u: "", d: "", l: "" };
// quem enxerga a foto: modelos gratuitos do OpenRouter, com a chave que você colocou. A IA do Perchance só lê texto.
// (vai por XMLHttpRequest porque o fetch desta página passa por um intermediário do Perchance, que não deve ver a sua chave)
const VISAO = ["nvidia/nemotron-3.5-super-vl:free", "google/gemma-4-31b-it:free", "google/gemma-4-26b-a4b-it:free", "particle-ai/particle-1:free"];
const PEDIDO_FOTO = "Descreva em português do Brasil o que aparece nesta foto, para quem não está vendo: pessoas (roupa, expressão, o que fazem), objetos, lugar e clima. Se houver texto escrito, copie o principal. No máximo 45 palavras, uma frase corrida, sem opinião, sem dizer quem é a pessoa e sem começar com “a foto mostra”. Se a foto tiver nudez ou sexo, responda só a palavra NUDEZ.";
const pedirVisao = (modelo, u) => new Promise(ok => {
  const x = new XMLHttpRequest(); x.open("POST", "https://openrouter.ai/api/v1/chat/completions"); x.timeout = 45000;
  x.setRequestHeader("content-type", "application/json"); x.setRequestHeader("authorization", "Bearer " + PD.ok);
  x.onload = () => { let j = {}; try { j = JSON.parse(x.responseText); } catch (e) { /* resposta estranha */ } ok({ s: x.status, j }); }; x.onerror = x.ontimeout = () => ok({ s: 0, j: {} });
  x.send(JSON.stringify({ model: modelo, messages: [{ role: "user", content: [{ type: "text", text: PEDIDO_FOTO }, { type: "image_url", image_url: { url: u } }] }], max_tokens: 1500, temperature: .2, reasoning: { effort: "low", exclude: true } }));
});
async function enxergar(u) { // devolve { t: descrição } ou { e: o que deu errado }
  if (!/^data:[^;]+;base64,.+$/.test(u)) return { e: "Não consegui ler a foto." };
  let s = 0, priv = false;
  for (const m of VISAO) {
    const r = await pedirVisao(m, u), c = r.j.choices?.[0]; s = r.s; if (/data policy|privacy/i.test(r.j.error?.message || "")) priv = true;
    const t = String(c?.message?.content || "").replace(/<think>[\s\S]*?<\/think>/g, "").replace(/\s+/g, " ").trim();
    if (/^\W*nudez\W*$/i.test(t) || c?.finish_reason === "content_filter") return { e: "Esta foto a IA não descreve." };
    if (t) return { t: t.slice(0, 300) };
    if (s === 401 || s === 402) break;
  }
  return { e: s === 401 ? "O OpenRouter não aceitou a chave. Confira se copiou inteira." : s === 402 ? "O OpenRouter diz que a conta está com saldo negativo." : priv ? "No OpenRouter, em Settings > Privacy, libere os modelos gratuitos e tente de novo." : s === 429 ? "O limite gratuito do OpenRouter acabou por agora. Escreva você mesmo desta vez." : s === 0 ? "Sem conexão com o OpenRouter. Tente de novo ou escreva você mesmo." : "Nenhum modelo gratuito respondeu. Tente de novo ou escreva você mesmo." };
}
let olhando = null, avisoFoto = "";
function olhar() {
  const u = fotoNova.u; if (!u || !PD.ok) return; avisoFoto = "";
  const p = olhando = enxergar(u).then(r => { if (olhando !== p) return; olhando = null; lerFoto(); if (r.t) { if (!fotoNova.d.trim()) fotoNova.d = r.t; } else avisoFoto = r.e; if (aba === "foto" && S.pa) pintar(); }); lerFoto(); pintar();
}
const lerFoto = () => { for (const k of ["d", "l"]) { const e = raiz.querySelector("#foto" + k); if (e) fotoNova[k] = e.value; } };
const reduzida = url => new Promise((ok, no) => {
  const i = new Image(); i.onerror = no;
  i.onload = () => { let lado = 512, q = .7, u = ""; for (let t = 0; t < 6; t++) { const k = Math.min(1, lado / Math.max(i.width, i.height)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(i.width * k)); c.height = Math.max(1, Math.round(i.height * k)); const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); u = c.toDataURL("image/webp", q); if (!u.startsWith("data:image/webp")) u = c.toDataURL("image/jpeg", q); if (u.length < 34000) break; lado *= .85; q -= .07; } ok(u); };
  i.src = url;
});
TELAS.som = () => `<div class="k"><h3>Liberar o som</h3><p>O navegador só deixa as vozes tocarem depois de um toque aqui dentro. Precisa uma vez a cada vez que a página abre.</p><div class="r"><button class="ok" data-a="fechar">Liberar e voltar</button></div></div>`;
// a parte da voz no cartão de cada pessoa
let vozNova = {};
const partesVoz = p => {
  const v = vozDe(p), n = vozNova[p.id] || {}, id = p.id; if (!PD.fk) return `<p class="m" style="margin:.8rem 0 0">Para usar uma voz sua, coloque antes a chave em Ajustes, na parte Vozes.</p>`;
  if (v) return `<p class="m" style="margin:.8rem 0 0">Voz própria: ligada (${v.id ? "voz do Fish Audio" : "sua amostra"}).</p>${vozErro ? `<p class="m">${h(vozErro)}</p>` : ""}<div class="r"><button class="x" data-a="tirarvoz" data-id="${id}">Tirar esta voz</button></div>`;
  return `<details data-d="voz${id}" ${abertos.has("voz" + id) ? "open" : ""}><summary>Colocar uma voz sua</summary>
<div class="r"><button data-a="amostravoz" data-id="${id}" ${trabalhando ? "disabled" : ""}>${trabalhando === "voz" + id ? "Preparando…" : n.a ? "Trocar áudio" : "Escolher áudio"}</button></div><small>${n.a ? "Áudio pronto. Agora escreva o que é falado nele." : "De 10 a 20 segundos, uma pessoa só falando, sem música nem barulho. Pode ser um áudio do gravador."}</small>
<label class="c">O que é falado no áudio, palavra por palavra<textarea id="vt${id}" style="min-height:4rem">${h(n.t || "")}</textarea></label>
<label class="c">Ou o código de uma voz do Fish Audio<input type="text" id="vi${id}" value="${h(n.id || "")}" placeholder="Opcional"></label>
<div class="r"><button class="ok" data-a="guardarvoz" data-id="${id}">Guardar voz</button></div><small>Use só a sua voz ou a de quem deixou. O áudio vai para o Fish Audio a cada fala.</small></details>`;
};
const lerVoz = id => { const n = vozNova[id] ||= {}; const t = raiz.querySelector("#vt" + id), i = raiz.querySelector("#vi" + id); if (t) n.t = t.value.trim(); if (i) n.id = i.value.trim(); return n; };
TELAS.foto = () => `<div class="k"><h3>Mandar uma foto</h3>${fotoNova.u ? `<img src="${fotoNova.u}" alt="" style="display:block;max-width:100%;max-height:300px;border-radius:8px;margin:.3rem 0 .6rem">` : ""}<div class="r"><button data-a="escolherfoto">${fotoNova.u ? "Trocar foto" : "Escolher foto"}</button></div>
<label class="c">O que aparece na foto<textarea id="fotod" style="min-height:6rem" placeholder="${olhando ? "Olhando a foto…" : "Ex.: eu na praia com um cachorro caramelo no colo"}">${h(fotoNova.d)}</textarea></label><small>${avisoFoto ? h(avisoFoto) : PD.ok ? "A IA preenche sozinha quando você escolhe a foto. Você pode corrigir antes de mandar." : "Sem a chave abaixo, as pessoas só sabem o que você escrever aqui."}</small>${PD.ok && fotoNova.u && !olhando ? `<div class="r"><button data-a="olhardenovo">Olhar de novo</button></div>` : ""}
<label class="c">Sua mensagem junto (opcional)<input type="text" id="fotol" value="${h(fotoNova.l)}" placeholder="Ex.: olha quem eu achei"></label></div>
${PD.ok ? `<details class="k" data-d="chave" ${abertos.has("chave") ? "open" : ""}><summary>IA que enxerga a foto: ligada</summary><p class="m">A foto vai para o OpenRouter só na hora de descrever, e a empresa do modelo pode guardar. A chave vale para todos os personagens e vai junto se você exportar o save.</p><div class="r"><button class="x" data-a="tirarchave">Tirar a chave</button></div></details>` : `<div class="k"><h3>Deixar a IA enxergar a foto</h3><p class="m">A IA do Perchance só lê texto. Com uma chave gratuita do OpenRouter, outra IA olha a foto e escreve a descrição para você. Crie a chave em openrouter.ai/keys e cole aqui.</p><label class="c">Chave do OpenRouter<input type="password" id="chaveg" autocomplete="off" placeholder="Cole a chave"></label><div class="r"><button data-a="guardarchave">Guardar chave</button></div><small>No plano gratuito, a empresa do modelo pode guardar as fotos e usar para treinar a IA dela. Não mande documento nem foto íntima. A chave vale para todos os personagens e vai junto se você exportar o save.</small></div>`}
<p class="m">A foto fica guardada na conversa e vai junto quando você exportar o save.</p>
<div class="fim"><button class="ok" data-a="mandarfoto" ${fotoNova.u ? "" : "disabled"}>Mandar foto</button></div>`;
function miniatura(url, lado = 96) { return new Promise((ok, no) => { const i = new Image(); i.onload = () => { const c = document.createElement("canvas"), s = Math.min(i.width, i.height); c.width = c.height = lado; c.getContext("2d").drawImage(i, (i.width - s) / 2, Math.max(0, (i.height - s) / 4), s, s, 0, 0, lado, lado); let u = c.toDataURL("image/webp", .75); if (!u.startsWith("data:image/webp")) u = c.toDataURL("image/jpeg", .75); ok(u); }; i.onerror = no; i.src = url; }); }
const separarVida = p => { const d = (p.id !== "m" && p.desc) || "", k = d.search(RE_VIDA); if (k >= 0) { p.vida = d.slice(k).trim().replace(/^vida pr[oó]pria\s*:\s*/i, ""); p.desc = d.slice(0, k).trim(); } return p; };
async function entrar(p) { S.gente.push(separarVida(p)); noRasc("c:" + p.nome); noRasc(p.id, true); S.aus.push({ p: p.id, de: null, ate: ultimoId() }); pintar(); botoes(); await narrar(`${nomeB(p)} chegou.`, false, { t: "chegou", p: p.id }); salvar(); }
/* montar a cena de uma vez: quem está, onde, quando e o que está acontecendo */
const noRasc = (id, sim) => { if (rasc?.quem) rasc.quem = sim ? [...new Set([...rasc.quem, id])] : rasc.quem.filter(k => k !== id); }; // acompanha quem entra e sai com o painel aberto
const novoRasc = () => ({ ...copia(S.cena), modo: cfg("modo"), quem: S.gente.filter(p => p.aqui !== false).map(p => p.id), fala: motor() ? cfg("quem") === "auto" : true });
// todo mundo que pode entrar na cena: quem já participa, a lista do personagem e quem foi salvo numa turma
function genteDaCena(extras = rasc?.novos || []) {
  const ja = new Set(), l = [], por = (k, nome, foto) => { const n = semAcento(nome); if (!n || ja.has(n) || n === semAcento(nomeEu())) return; ja.add(n); l.push({ k, nome, foto: foto || letra(nome, corDe({ id: "x", nome })) }); };
  for (const p of S.gente) por(p.id, nomeDe(p), rosto(p));
  for (const x of catalogo()) por("c:" + x.nome, x.nome, x.foto);
  for (const x of extras) if (x.desc) por("t:" + x.nome, x.nome, x.foto);
  return l;
}
async function comecarCena() {
  const { modo, quem, fala, novos = [], ...c } = rasc; if (!quem.length) return avisar("Escolha pelo menos uma pessoa");
  const ev = [], antes = { de: copia(S.cena), modo: cfg("modo") }, trocou = modo !== cfg("modo"), conversou = oc.thread.messages.some(m => m.author === "user"); let mudouGente = !conversou;
  S.cfg.modo = modo; S.cena = {}; mudarCena(c); ev.push({ t: "cena", ...antes, para: copia(S.cena) });
  for (const p of S.gente) {
    const fica = quem.includes(p.id); if (fica === (p.aqui !== false)) continue; mudouGente = true;
    if (fica) voltou(p); else sumiu(p);
    ev.push({ t: fica ? "chegou" : "saiu", p: p.id });
  }
  for (const k of quem) {
    const x = k.startsWith("c:") ? catalogo().find(y => y.nome === k.slice(2)) : k.startsWith("t:") ? novos.find(y => y.nome === k.slice(2)) : null; if (!x) continue;
    const p = separarVida(novaPessoa({ nome: x.nome, desc: x.desc || "", lemb: x.lemb || "", foto: x.foto || "", vida: x.vida || "", semFoto: !x.foto }));
    S.gente.push(p); if (oc.thread.messages.length) S.aus.push({ p: p.id, de: null, ate: ultimoId() });
    ev.push({ t: "chegou", p: p.id }); mudouGente = true;
  }
  fecharPainel(); botoes(); S.sug = null;
  const onde = resumoCena({ ...S.cena, extra: "" }), g = presentes().map(nomeB);
  const texto = [trocou ? (modo === "cel" ? "Agora a conversa é por mensagens de celular." : "Agora vocês estão conversando pessoalmente.") : "", onde ? `${bonito(onde)}.` : "", mudouGente ? (modo === "cel" ? `Na conversa: ${eDe(g)}.` : `${g.length > 1 ? "Estão" : "Está"} aqui ${eDe(g)}.`) : "", c.extra ? `${bonito(c.extra).replace(/[.\s]+$/, "")}.` : ""].filter(Boolean).join(" ");
  await narrar(texto || "A cena mudou.", fala && !motor(), { t: "varios", l: ev }); await salvar();
  if (fala && motor()) return rodada({ n: Math.min(2, presentes().length), instr: "A cena acabou de começar, do jeito que está na última narração. Alguém puxa a conversa a partir disso, de um jeito natural, sem explicar a cena." });
}
const CLIQUES = {
  escolherfoto: () => {
    const i = document.createElement("input"); i.type = "file"; i.accept = "image/*";
    i.onchange = () => { const r = new FileReader(); r.onload = () => reduzida(r.result).then(u => { lerFoto(); if (fotoNova.u) fotoNova.d = ""; fotoNova.u = u; avisoFoto = ""; pintar(); olhar(); }).catch(() => avisar("Não consegui abrir essa imagem")); if (i.files[0]) r.readAsDataURL(i.files[0]); }; i.click();
  },
  maisum: () => { noPersonagem(d => { d.ab = Date.now() + 7 * 864e5; }); paraTodas({ cvT: "mudou" }); pintar(); avisar("Agora abra a conversa dele"); },
  guardarchavevoz: () => { const k = raiz.querySelector("#chavef").value.trim(); if (k.length < 16) return avisar("Essa chave parece incompleta"); noPersonagem(d => { d.fk = k; d.vw = Date.now(); abrirGrupo(d); }); vozErro = ""; pintar(); avisar("Chave guardada"); },
  tirarchavevoz: () => { noPersonagem(d => { delete d.fk; d.vw = Date.now(); }); pintar(); avisar("Chave tirada"); },
  amostravoz: (v, id) => {
    const i = document.createElement("input"); i.type = "file"; i.accept = "audio/*,.ogg,.opus,.m4a";
    i.onchange = async () => { if (!i.files[0]) return; const n = lerVoz(id); trabalhando = "voz" + id; pintar(); let e = ""; try { n.a = await amostra(i.files[0]); } catch (x) { e = /segundos|navegador/.test(x.message) ? x.message : "Não consegui abrir esse áudio."; } lerVoz(id); trabalhando = ""; pintar(); if (e) avisar(e); }; i.click();
  },
  guardarvoz: (v, id) => {
    const n = lerVoz(id), p = pessoa(id), cod = n.id.match(/[a-f0-9]{32}/i)?.[0]; if (n.id && !cod) return avisar("Esse código de voz parece incompleto");
    if (!cod && !n.a) return avisar("Escolha o áudio primeiro"); if (!cod && n.t.length < 15) return avisar("Escreva o que é falado no áudio");
    const x = cod ? { id: cod } : { a: n.a, t: n.t.slice(0, 600) }, k = chaveVoz(p); noPersonagem(d => { d.vozes = { ...d.vozes, [k]: { ...x, w: Date.now() } }; }); delete vozNova[id]; vozErro = ""; pintar(); avisar("Voz guardada"); CLIQUES.ouvir(0, id);
  },
  tirarvoz: (v, id) => { const k = chaveVoz(pessoa(id)); noPersonagem(d => { d.vozes = { ...d.vozes, [k]: { x: 1, w: Date.now() } }; }); vozErro = ""; pintar(); },
  olhardenovo: () => { lerFoto(); fotoNova.d = ""; pintar(); olhar(); },
  guardarchave: () => { const k = raiz.querySelector("#chaveg").value.trim(); if (k.length < 20) return avisar("Essa chave parece incompleta"); lerFoto(); noPersonagem(d => { d.ok = k; d.ow = Date.now(); abrirGrupo(d); }); pintar(); avisar("Chave guardada"); olhar(); },
  tirarchave: () => { lerFoto(); noPersonagem(d => { delete d.ok; d.ow = Date.now(); }); avisoFoto = ""; pintar(); avisar("Chave tirada"); },
  async mandarfoto() {
    lerFoto(); if (olhando && !fotoNova.d.trim()) { avisar("Olhando a foto…"); await olhando; lerFoto(); if (!fotoNova.d.trim()) return; }
    const { u, d, l } = fotoNova; if (!u) return;
    const x = d.replace(/[()\[\]\n]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 300); fotoNova = { u: "", d: "", l: "" }; fecharPainel(); S.mando = null;
    return dizer(`(${cfg("modo") === "cel" ? "mandou" : "mostrou"} uma foto${x ? `: ${x}` : ""})${l.trim() ? "\n" + l.trim() : ""}`, u);
  },
  fechar: fecharPainel, aba: v => { aba = v; pintar(); raiz.scrollTop = 0; },
  chamar: v => { const x = catalogo().find(c => c.nome === v); if (x) { entrar(novaPessoa({ nome: x.nome, desc: x.desc || "", lemb: x.lemb || "", foto: x.foto || "", vida: x.vida || "", semFoto: !x.foto })); avisar(`${bonito(x.nome)} chegou`); } },
  criar: () => { const n = novaP.nome.trim(); if (!n) return avisar("Falta o nome"); if (S.gente.some(p => semAcento(nomeDe(p)) === semAcento(n)) || semAcento(n) === semAcento(nomeEu())) return avisar("Já tem alguém com esse nome"); entrar(novaPessoa({ nome: n, desc: novaP.desc.trim(), semFoto: true })); novaP = { nome: "", desc: "" }; pintar(); avisar(`${bonito(n)} chegou`); },
  async completar() {
    if (!novaP.nome.trim() && !novaP.desc.trim()) return avisar("Escreva um nome ou uma ideia");
    trabalhando = "ficha"; pintar();
    try { const r = await ia(`Escreva a ficha de uma pessoa fictícia adulta para uma conversa realista do dia a dia no Brasil.\nNome: ${novaP.nome || "(invente um nome comum)"}\nIdeia: ${novaP.desc || "(livre)"}\n${resumoCena(S.cena) ? `Onde ela aparece: ${resumoCena(S.cena)}\n` : ""}\nUse este formato, em português, com frases curtas:\nNome:\nQuem é:\nPersonalidade (com um defeito):\nAssuntos de que gosta:\nJeito de falar:\nVida própria:\nQuer:\nTeme:\nEsconde:\nComo fala (dois exemplos curtos entre “ ”):`, "Nome:"); const n = (r.match(/^Nome:\s*(.+)$/m) || [])[1]; if (!novaP.nome.trim() && n) novaP.nome = n.split(/[\s,]/)[0]; const d = r.replace(/^Nome:.*\n?/m, "").trim(); if (d) novaP.desc = d.slice(0, 1800); } catch (e) { avisar("Não deu certo, tente de novo"); }
    trabalhando = ""; pintar();
  },
  tirar: (v, id, b) => { if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = "Tocar de novo para tirar"; return; } const p = pessoa(id); S.gente = S.gente.filter(x => x.id !== id); noRasc(id); if (p?.real) S.fora = [...(S.fora || []), p.real]; guardar(); botoes(); },
  foto: (v, id) => { const i = document.createElement("input"); i.type = "file"; i.accept = "image/*"; i.onchange = () => { const r = new FileReader(); r.onload = () => miniatura(r.result).then(u => { const p = pessoa(id); p.foto = u; delete p.semFoto; guardar(); }).catch(() => avisar("Não consegui abrir essa imagem")); if (i.files[0]) r.readAsDataURL(i.files[0]); }; i.click(); },
  ouvir: (v, id) => { calar(); dizerEmVoz(`Oi, eu sou ${nomeB(pessoa(id))}. Tudo bem com você?`, pessoa(id))?.then(() => { if (vozErro) avisar(vozErro); }); },
  rquem: v => { rasc.quem = rasc.quem.includes(v) ? rasc.quem.filter(x => x !== v) : [...rasc.quem, v]; pintar(); },
  salvarturma: () => {
    const n = raiz.querySelector("#turma").value.trim(); if (!n) return avisar("Dê um nome para a turma"); if (!rasc.quem.length) return avisar("Escolha quem faz parte");
    const doCat = new Set(catalogo().map(x => semAcento(x.nome))), gente = genteDaCena().filter(x => rasc.quem.includes(x.k)).map(x => {
      const p = S.gente.find(p => p.id === x.k); if (!p || p.id === "m" || doCat.has(semAcento(x.nome))) return { nome: x.nome };
      return { nome: x.nome, desc: p.desc || "", vida: p.vida || "", lemb: p.lemb || "", foto: (p.foto || "").length < 9000 ? p.foto || "" : "" };
    }), { modo, quem, fala, novos, ...c } = rasc;
    noPersonagem(d => { d.turmas = [...(d.turmas || []).filter(t => semAcento(t.n) !== semAcento(n)), { n, g: gente, c: copia(c), modo }].slice(-12); d.tw = Date.now(); }); abertos.delete("salvar"); pintar(); avisar("Turma salva");
  },
  usarturma: v => {
    const t = PD.turmas?.[v]; if (!t) return; const achou = genteDaCena(t.g);
    rasc = { ...copia(t.c), modo: t.modo || cfg("modo"), fala: rasc.fala, quem: t.g.map(g => achou.find(x => semAcento(x.nome) === semAcento(g.nome))?.k).filter(Boolean), novos: t.g }; pintar(); avisar(bonito(t.n));
  },
  apagarturma: v => { const n = PD.turmas?.[v]?.n; noPersonagem(d => { d.turmas = (d.turmas || []).filter(t => t.n !== n); d.tw = Date.now(); }); pintar(); },
  rmodo: v => { rasc.modo = v; pintar(); }, rlugar: v => { rasc.lugar = rasc.lugar === v ? "" : v; pintar(); }, rhora: v => { rasc.hora = rasc.hora === v ? "" : v; pintar(); }, rclima: v => { rasc.clima = rasc.clima === v ? "" : v; pintar(); },
  aplicar: () => comecarCena(),
  limparcena: () => { S.cena = {}; rasc = { ...novoRasc(), quem: rasc.quem }; mudarCena({}, true); guardar(); avisar("Cenário tirado"); },
  async anotar() { trabalhando = "hist"; pintar(); await manterHistoria(true); trabalhando = ""; pintar(); avisar("Anotado"); },
  esquecerconversa: v => { anotarLista(v, { x: 1 }); pintar(); avisar("Tirada da lista"); },
  async resumir() { trabalhando = "memoria"; pintar(); const r = await manterMemoria(turno, true); trabalhando = ""; pintar(); avisar(r === "ok" ? "Resumo atualizado" : r === "vazio" ? "Já está em dia" : "Não deu certo, tente de novo"); },
  esquecer: v => { S.fatos.splice(+v, 1); guardar(); }, guardar: () => { if (guardarFato(raiz.querySelector("#fato").value)) guardar(); },
  soltarfio: v => { S.fios.splice(+v, 1); guardar(); }, guardarfio: () => { const t = raiz.querySelector("#fio").value.trim(); if (t) { novoFio(t); guardar(); } },
  async criarvida(v, id) {
    const p = pessoa(id), n = nomeB(p); trabalhando = "vida" + id; pintar();
    try {
      const r = await ia(`Leia a ficha e dê vida própria a esta pessoa, para ela não ficar só reagindo aos outros.\n\n# ${n}\n${fichaDe(p).slice(0, 2400)}\n\n# REGRAS\n- Coisas comuns e concretas do dia a dia (trabalho, dinheiro, família, orgulho, um plano, uma vergonha), coerentes com a ficha. Nada de crime, doença grave ou tragédia.\n${limites()}\n\n# TAREFA\nEscreva só estas linhas, em português, uma frase curta em cada:\nQuer: <algo que está tentando conseguir>\nTeme: <do que tem medo ou vergonha>\nEsconde: <algo que não conta para ninguém>\nComo fala: <três exemplos curtos de frases típicas, entre “ ” e separados por />`, "Quer:");
      const t = r.split("\n").map(x => x.replace(/^[-*\s]+/, "").trim()).filter(x => /^(quer|teme|esconde|como fala)\s*:/i.test(x)).join("\n").slice(0, 900);
      if (t && !intimo(t)) { p.vida = t; salvar(); avisar("Pronto. Você pode editar."); } else avisar("Não deu certo, tente de novo");
    } catch (e) { avisar("Não deu certo, tente de novo"); }
    trabalhando = ""; pintar();
  },
  quem: v => { S.cfg.quem = v; guardar(); botoes(); }, tema: v => { S.cfg.tema = v; guardar(); },
  economia: () => { S.cfg.humor = S.cfg.sug = false; guardar(); avisar("Extras desligados"); }, padrao: () => { S.cfg = { modo: S.cfg.modo }; pararSom(); mudarCena({}, true); guardar(); botoes(); avisar("Tudo no padrão"); },
};
const MUDOU = {
  conversa: (v, k) => { const f = marcarConversa(k, v); trabalhando = f ? "hist" : ""; pintar(); salvar(); return f?.then(() => { trabalhando = ""; pintar(); }); },
  aqui: (v, id) => { presenca(pessoa(id), v); pintar(); }, desc: (v, id) => { const p = pessoa(id); p.desc = v.trim(); if (RE_VIDA.test(p.desc)) { separarVida(p); pintar(); } if (p.desc) p.semFicha = false; salvar(); botoes(); avisar("Ficha guardada"); },
  vida: (v, id) => { pessoa(id).vida = v.trim(); salvar(); avisar("Guardado"); }, rel: (v, id) => { S.rel[id] = v.trim(); salvar(); avisar("Guardado"); },
  af: (v, id) => { pessoa(id).af = +v; guardar(); }, tom: (v, id) => { pessoa(id).tom = +v; salvar(); CLIQUES.ouvir(0, id); },
  rfala: v => { rasc.fala = v; }, hm: v => { S.hm = v.trim().slice(0, 1500); S.hp = { m: S.hm, k: S.hk || null }; publicar(); salvar(); avisar("Guardado"); },
  rtexto: v => { rasc.lugar = v.trim(); pintar(); }, rextra: v => { rasc.extra = v.trim(); }, memoria: v => { S.memoria = v.trim(); salvar(); avisar("Memória guardada"); },
  falas: v => { S.cfg.falas = +v; salvar(); }, vol: v => { S.cfg.vol = +v; salvar(); if (tocando) tocando.g.gain.value = +v; },
  real: v => { noPersonagem(d => { d.imR = v; }); pintar(); },
  todos: v => { noPersonagem(d => { d.sw = Date.now(); if (v) { d.sg = null; abrirGrupo(d); } else { d.sg = 0; d.ab = 0; } }); oiTodas(); pintar(); },
  cfg: (v, k) => {
    S.cfg[k] = v; if (k === "voz") noPersonagem(d => { d.vl = v; d.lw = Date.now(); }); if (k === "som") tocarSom(); if (k === "voz") v ? CLIQUES.ouvir(0, "m") : calar(); if (k === "fundo" || k === "anima") mudarCena({}, true); salvar();
  },
};

/* ================= início ================= */
(async () => {
  await espera(250);
  const estava = S.pa; delete S.pa; if (estava) oc.window.hide();
  let mudou = sincronizar() || chegouGente || eraCopia || antigo.v !== VERSAO; iniciou = true; if ((PD.ok || PD.fk) && PD.sg == null) noPersonagem(abrirGrupo); oiTodas(); acertarImagens();
  if (PD.cvt?.[S.tid]) S.hist = !!PD.cvt[S.tid].on; // pode ter sido marcada ou desmarcada de outra conversa
  if (S.hist) { if (trazerSentimentos()) mudou = true; const m = PD.cvt?.[S.tid]; if (!m?.af || m.q < (S.hq || 0)) publicar(); }
  registrar();
  botoes();
  const eu = S.gente.find(p => p.id === "m"), f = fotoPrincipal();
  if (eu && f.startsWith("data:") && eu.origem !== f.length) { try { eu.foto = await miniatura(f); eu.origem = f.length; mudou = true; } catch (e) { /* fica a letra */ } }
  if (mudou) salvar();
  // percebe quando alguém é adicionado pelo Perchance e cuida do "silêncio"
  let vistos = JSON.stringify(oc.thread.shortcutButtons || []);
  setInterval(() => {
    if (emEvento || S.falando) return;
    const b = JSON.stringify(oc.thread.shortcutButtons || []);
    if (b !== vistos) { if (sincronizar()) salvar(); botoes(); vistos = JSON.stringify(oc.thread.shortcutButtons || []); }
    if (cfg("silencio") && !quebrouSilencio && document.visibilityState === "visible" && Date.now() - ultimaAtividade > 90000 && oc.thread.messages.length > 2) { quebrouSilencio = true; rodada({ n: 1, instr: `Faz um tempinho que ninguém fala nada e ${nomeEu()} está quieto(a). Alguém quebra o silêncio puxando um assunto ou comentando algo do momento.` }); }
  }, 1500);
})();
