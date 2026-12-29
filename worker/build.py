"""Gera dist/worker.js: o código do Worker com os arquivos do site embutidos.

Uso: python3 worker/build.py
Precisa de worker/grupos.json (copie de grupos.exemplo.json) e, para as páginas
de obrigado, de obrigado/paginas.json e obrigado/<plano>.html. Nada disso vai ao git.
"""
import base64, gzip, json, pathlib

raiz = pathlib.Path(__file__).resolve().parent.parent
TIPOS = {".html": "text/html; charset=utf-8", ".svg": "image/svg+xml", ".webp": "image/webp"}
arquivos = {}


def incluir(rota, caminho):
    dados = gzip.compress(caminho.read_bytes(), 9, mtime=0)
    arquivos[rota] = [TIPOS[caminho.suffix], base64.b64encode(dados).decode()]


for nome in ["index.html", "marca.html", "logo.svg", "logo-negativo.svg", "favicon.svg"]:
    incluir("/" + nome, raiz / nome)
for img in sorted((raiz / "img").glob("*.webp")):
    incluir("/img/" + img.name, img)

paginas = raiz / "obrigado/paginas.json"
if paginas.exists():
    for rota, *_ in json.loads(paginas.read_text()):
        plano = rota.rsplit("/", 1)[1].rsplit("-", 1)[0]
        incluir(rota, raiz / f"obrigado/{plano}.html")
else:
    print("Aviso: sem obrigado/paginas.json; as páginas de obrigado ficarão fora do build.")

codigo = (raiz / "worker/worker.js").read_text()
trocas = {"__FILES__": json.dumps(arquivos, separators=(",", ":"))}
for chave, link in json.loads((raiz / "worker/grupos.json").read_text()).items():
    trocas[f"__{chave}__"] = json.dumps(link)
for marca, valor in trocas.items():
    assert codigo.count(marca) == 1, marca
    codigo = codigo.replace(marca, valor)

saida = raiz / "dist/worker.js"
saida.parent.mkdir(exist_ok=True)
saida.write_text(codigo)
print(f"{saida} ({len(codigo)} bytes, {len(arquivos)} arquivos)")
