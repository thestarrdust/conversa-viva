# Conversa Viva

Código personalizado para o [AI Character Chat](https://perchance.org/ai-character-chat) do Perchance. Deixa a conversa em grupo mais parecida com gente de verdade: cada pessoa tem humor, lembra das coisas, chega, vai embora e só sabe o que viu.

Aqui tem só o programa. Nada de personagem nem de conversa fica neste lugar.

## Como usar

1. No Perchance, abra **edit character** no personagem principal da conversa.
2. Cole o conteúdo de [`codigo-curto.js`](codigo-curto.js) no campo **custom code**, no lugar do que estiver lá.
3. Salve e recarregue a página.

Dentro da conversa, em **mais > painel**, ficam os ajustes e a ajuda.

## Atualizações

O código curto guarda o programa no próprio personagem e olha `versao.json` quando a conversa abre. Se houver versão nova, ele baixa (uns 100 KB, uma vez só) e usa na próxima vez que a página for aberta. Sem internet, continua com a que já tem.

## Para mexer no código

Os arquivos comentados estão em `fonte/`. Depois de mudar, aumente `VERSAO` em `fonte/1-base.js` e rode:

```
npm i terser
node montar.mjs
```

Isso cria o arquivo da versão nova e atualiza `versao.json`.
