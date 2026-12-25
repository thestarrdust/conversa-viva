
/* ================= o que cada fala causou =================
   Quando uma fala é apagada ou refeita, o que ela mudou (carinho, humor, relações, lembranças, lugar, quem saiu) volta atrás. */
// u = sua mensagem · r = respostas · p = por pessoa: { m: fala dela, d: carinho, h: [humor antes, depois], rel: {par: [antes, depois]} }
const novoEfeito = (u, r) => ({ u, r, p: {}, fatos: [], fios: [], res: [], nar: [] });
function guardarEfeito(e) {
  const mudou = Object.keys(e.p).length || e.fatos.length || e.fios.length || e.res.length || e.nar.length || e.cena || e.re;
  if (!mudou || !e.r.length) return;
  S.ef.push(e); if (S.ef.length > 30) S.ef.shift();
}
function desfazerPessoa(id, x) {
  const p = S.gente.find(q => q.id === id); if (!p) return;
  if (x.d && p.af != null) p.af = limite(p.af - x.d, 0, 100);
  if (x.h && (p.h?.[1] || "") === x.h[1]) { if (x.h[0]) p.h = ["", x.h[0]]; else delete p.h; }
  for (const k in x.rel || {}) if ((S.rel[k] || "") === x.rel[k][1]) S.rel[k] = x.rel[k][0];
}
function desfazerNarracao(ev) {
  if (ev.t === "varios") return [...ev.l].reverse().forEach(desfazerNarracao);
  const p = ev.p && S.gente.find(x => x.id === ev.p), ult = p && S.aus.findLast(a => a.p === p.id);
  if (ev.t === "saiu" && p?.aqui === false) { p.aqui = true; if (ult && ult.ate == null) S.aus = S.aus.filter(a => a !== ult); }
  if (ev.t === "chegou" && p && p.aqui !== false) { p.aqui = false; if (S.perdeu === p.id) delete S.perdeu; if (ult) ult.ate = null; else S.aus.push({ p: p.id, de: ultimoId(), ate: null }); }
  if (ev.t === "cena" && JSON.stringify(S.cena) === JSON.stringify(ev.para)) { S.cena = copia(ev.de); if (ev.modo) S.cfg.modo = ev.modo; }
  if (ev.t === "fio") S.fios = S.fios.filter(f => f.t !== ev.x);
}
function desfazer(e, apagar) {
  for (const id in e.p) desfazerPessoa(id, e.p[id]);
  S.fatos = S.fatos.filter(f => !e.fatos.includes(f.t));
  S.fios = [...S.fios.filter(f => !e.fios.includes(f.t)), ...e.res];
  if (e.cena && S.cena.lugar === e.cena[1]) mudarCena({ lugar: e.cena[0] }, true);
  if (e.u != null) { if (S.medida === e.u) delete S.medida; if (e.re && S.reacoes[e.u]) S.reacoes[e.u] = S.reacoes[e.u].filter(x => x.q !== e.re); }
  for (const id of e.nar) if (S.ev[id]) { desfazerNarracao(S.ev[id]); delete S.ev[id]; apagar.push(id); } // "Fulano saiu." que veio dessa fala
}
// compara o que está guardado com as mensagens que ainda existem; devolve as narrações que ficaram sem motivo
function conferirEfeitos(lista = oc.thread.messages) {
  const tem = new Set(lista.map(m => m.id)), apagar = [], ficam = []; let mudou = false;
  for (const e of [...S.ef].reverse()) {
    if ((e.u != null && !tem.has(e.u)) || e.r.every(id => !tem.has(id))) { desfazer(e, apagar); mudou = true; continue; }
    for (const k in e.p) if (!tem.has(e.p[k].m)) { desfazerPessoa(k, e.p[k]); delete e.p[k]; mudou = true; }
    ficam.unshift(e);
  }
  S.ef = ficam;
  for (const id of Object.keys(S.ev).sort((a, b) => b - a)) if (!tem.has(+id)) { const ev = S.ev[id]; delete S.ev[id]; desfazerNarracao(ev); mudou = true; }
  if (S.hk && !tem.has(S.hk)) { // a última fala já anotada para as outras conversas sumiu: volta para a anotação anterior
    if (S.hp) S.hm = S.hp.m; S.hk = tem.has(S.hp?.k) ? S.hp.k : null; delete S.hp;
  }
  if (mudou) botoes();
  return apagar.filter(id => tem.has(id));
}
const apagarMensagens = ids => ids.length ? mudar(l => { let n = 0; for (const id of ids) { const k = l.findIndex(m => m.id === id); if (k >= 0) { l.splice(k, 1); n++; } } return n > 0; }, l => !l.some(m => ids.includes(m.id))) : null;
