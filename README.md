# MasterClass Concursos

Landing page do curso preparatório para o concurso da Seduc-SP (Professor PEFM).
No ar em https://masterclassconcursos.com.br

## O que tem aqui

- `index.html`: landing page. `marca.html`: guia da marca.
- `logo.svg`, `logo-negativo.svg`, `favicon.svg`, `logos/`: identidade visual.
- `img/`: fotos dos professores e logo do desenvolvedor.
- `artes/`: artes para WhatsApp e redes sociais (o HTML de origem e a imagem pronta).
- `obrigado/template.html`: modelo da página enviada a quem pagou.
- `worker/`: código do Cloudflare Worker que serve o site e recebe o pré-cadastro em `/api/lead`.

## Publicação

O site roda no Cloudflare Worker `masterclass-concursos`. Enviar commits para este repositório **não** atualiza o site.

1. Copie `worker/grupos.exemplo.json` para `worker/grupos.json` e preencha os links dos grupos.
2. Rode `python3 worker/build.py`, que gera `dist/worker.js`.
3. Publique `dist/worker.js` no Worker, mantendo o KV `LEADS` e o segredo `RESEND_API_KEY`.

## Fora do repositório

Este repositório é público. Os links dos grupos dos planos, os endereços das páginas de obrigado e a chave do Resend não são salvos aqui.

---

Desenvolvido por DM ObservaIT Soluções em Tecnologia LTDA.
