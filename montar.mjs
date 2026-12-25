// Junta os arquivos de fonte/, compacta e deixa a versão pronta para os personagens baixarem.
// Uso: aumentar VERSAO em fonte/1-base.js, depois: npm i terser && node montar.mjs
import { minify } from "terser";
import fs from "fs";

const ORDEM = ["1-base", "2-motor", "2b-efeitos", "2c-historia", "3-cenario", "4-visual", "5-acoes", "6-som", "7-painel"];
const src = ORDEM.map(n => fs.readFileSync(new URL(`fonte/${n}.js`, import.meta.url), "utf8")).join("");
const v = +src.match(/const VERSAO = (\d+)/)[1];
const fim = src.indexOf("\n};\n") + 4, cab = src.slice(0, fim), resto = src.slice(fim); // o bloco de ajustes fica legível
const r = await minify(resto, { module: true, ecma: 2020, compress: { passes: 2, unsafe: false }, mangle: { toplevel: true, reserved: ["PADRAO", "oc"] }, format: { comments: false, ascii_only: false } });
const js = cab + "\n/* ===== daqui para baixo é o programa em versão compacta; a versão comentada está em fonte/ ===== */\n" + r.code + "\n";
new Function('"use strict";' + js); // confere se está inteiro
const arquivo = `conversa-viva-${v}.js`;
fs.writeFileSync(new URL(arquivo, import.meta.url), js);
fs.writeFileSync(new URL("versao.json", import.meta.url), JSON.stringify({ v, arquivo, tamanho: js.length }) + "\n");
console.log(arquivo, js.length);
