// CONVERSA VIVA: este trecho carrega o código e procura versão nova sozinho. Não precisa mexer aqui.
const cvLugar = "https://raw.githubusercontent.com/thestarrdust/conversa-viva/main/";
const cvTem = oc.character.customData?.cv || {}; let cvOk = false;
const cvPega = async f => { const r = await fetch(cvLugar + f, { signal: AbortSignal.timeout?.(9000) }); if (!r.ok) throw new Error(f + " " + r.status); return r.text(); };
const cvRoda = js => { (0, eval)('"use strict";' + js); cvOk = true; };
try { if (cvTem.js) cvRoda(cvTem.js); } catch (e) { console.error("Conversa Viva:", e); }
const cvNovo = (async () => {
  const v = JSON.parse(await cvPega("versao.json")); if (cvOk && !(v.v > cvTem.v)) return;
  const js = await cvPega(v.arquivo); if (js.length !== v.tamanho) throw new Error("arquivo incompleto");
  new Function('"use strict";' + js); // só aceita se o código estiver inteiro
  if (!cvOk) cvRoda(js); else window.cvNova = v.v;
  const cv = { v: v.v, js }; if (window.cvGuarda) window.cvGuarda(cv); else oc.character.customData = { ...oc.character.customData, cv };
})().catch(e => console.warn("Conversa Viva:", e.message));
if (!cvOk) await cvNovo;
