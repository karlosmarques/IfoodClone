"""Gera o SQL e as imagens das novas lojas de demonstração.

Uso (dentro de ifood_java): python3 db/gerar_seed.py src/main/resources/seed uploads
"""
import os
import re
import sys
import uuid

from PIL import Image, ImageDraw, ImageFont

SEED = sys.argv[1]
UPLOADS = os.path.join(SEED, "uploads")
SQL_PATH = os.path.join(SEED, "dados-apresentacao.sql")

EMOJI_FONT = ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf", 109)
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

# Senhas: hashes BCrypt já usados no projeto (loja123 e cliente123)
HASH_LOJA = "$2a$10$26K7ECLDJYuCRvXWB5i41O/ofo3S7sHPMgOUOHlAGrjsknXkFpzhW"
HASH_CLIENTE = "$2a$10$j/wtVApF/yDU2L8TWKNjK.d0IvWpUCiGC85meXP1NK7xdl7koqn7e"

# Fotos reais que já existem no projeto e continuam em uso
FOTO = {
    "pizza_cat": "b570bb61-72f4-4651-a163-032530100c6d_pizza.categoria.jpg",
    "burger_cat": "303d86cb-9546-4eff-8bbc-13dffa8d9b4d_categoria-hamburguer.avif",
    "doce_cat": "858cc7fa-3431-4560-89f0-9eac90950a3a_doce.png",
    "marguerita": "f3ea64c4-3cce-4e84-9fc5-b4f247c2e816_marguerita.jpg",
    "calabresa": "2cf9d654-c22f-4947-a40d-2a64672e6f9c_calabresa.jpg",
    "portuguesa": "a686b420-e83a-47bf-804b-db8455f1db3b_portuguesa.jpg",
    "frango_catupiry": "de59e93c-02e1-4619-a93b-6c77b27db90f_frangocomcatupiry.jpg",
    "coca": "1ed7a4e3-5757-4cd1-811c-8f43ad7eda3f_coca.jfif",
    "xburguer": "231076c2-b2ce-4eb3-9888-2aa809ec2f0e_xburguer.jfif",
    "hamburguer": "b12b5cec-4bb7-47be-8188-11faf5702b10_hamburguer.avif",
    "batata": "23dca0d9-2283-4764-a8fa-16c8aab2f1f3_batata.jfif",
    "pepsi": "16f8b653-14c1-464d-8303-7b30e98898d3_pepsi.jfif",
    "refrigerante": "522e1055-f048-43ab-a66b-7951af06c4b1_refrigerante.jpg",
    "caldo_feijao": "8293f964-b4ce-4317-a205-a9204d4d7e14_sopa_de_feijao.jfif",
    "macarronada": "8ad4613d-b2de-4cd5-839e-1104e4f1261a_macarronada.jfif",
    "brigadeiros": "974266ad-5608-4f5d-9ad1-b6b2d6df03f1_brigadeiros.jfif",
    "cupcake": "a7eb8f22-8f5d-4ff0-b673-06af62d85830_cupcake.jfif",
    "cookie": "de4d2eb6-99c8-4889-b219-c18240a1bf82_cookie.jfif",
    "alfajor": "b4cbfee6-af38-41ed-9f98-ad03d8b46533_alfajor.jfif",
    "fatia_bolo": "a7a92e1c-b4ac-47b9-8975-6c686a38b0f3_fatiadebolo.jfif",
    "carne_farofa": "6afb103a-dbbd-4451-9e9c-5b3cf5407570_porcao_de_carne_fatiada_com_farofa_e_vinagrete.jpg",
}


def hex_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def misturar(c1, c2, t):
    return tuple(int(a + (b - a) * t) for a, b in zip(c1, c2))


def emoji_img(emoji, tamanho):
    tela = Image.new("RGBA", (160, 160), (0, 0, 0, 0))
    ImageDraw.Draw(tela).text((80, 80), emoji, font=EMOJI_FONT, embedded_color=True, anchor="mm")
    tela = tela.crop(tela.getbbox())
    escala = tamanho / max(tela.size)
    return tela.resize((int(tela.width * escala), int(tela.height * escala)), Image.LANCZOS)


def gradiente(w, h, cor):
    topo = misturar(hex_rgb(cor), (255, 255, 255), 0.55)
    base = misturar(hex_rgb(cor), (255, 255, 255), 0.15)
    img = Image.new("RGB", (w, h))
    d = ImageDraw.Draw(img)
    for y in range(h):
        d.line([(0, y), (w, y)], fill=misturar(topo, base, y / h))
    return img


def salvar(img, nome):
    arquivo = f"{uuid.uuid4()}_{nome}.png"
    img.save(os.path.join(UPLOADS, arquivo), optimize=True)
    return arquivo


def ilustracao_produto(emoji, cor, nome):
    w, h = 800, 600
    img = gradiente(w, h, cor)
    d = ImageDraw.Draw(img, "RGBA")
    d.ellipse([w / 2 - 230, h / 2 - 200, w / 2 + 230, h / 2 + 230], fill=(255, 255, 255, 235))
    d.ellipse([w / 2 - 190, h / 2 - 160, w / 2 + 190, h / 2 + 190], outline=(0, 0, 0, 18), width=6)
    e = emoji_img(emoji, 300)
    img.paste(e, (int(w / 2 - e.width / 2), int(h / 2 + 15 - e.height / 2)), e)
    return salvar(img, nome)


def logo_loja(emoji, cor, nome_loja, arquivo):
    s = 600
    img = Image.new("RGB", (s, s), hex_rgb(cor))
    d = ImageDraw.Draw(img, "RGBA")
    d.ellipse([150, 70, 450, 370], fill=(255, 255, 255, 255))
    e = emoji_img(emoji, 190)
    img.paste(e, (int(s / 2 - e.width / 2), int(220 - e.height / 2)), e)
    tamanho = 64
    while True:
        fonte = ImageFont.truetype(BOLD, tamanho)
        linhas = quebrar(nome_loja, fonte, d, 540)
        if len(linhas) <= 2 or tamanho <= 40:
            break
        tamanho -= 4
    y = 430 if len(linhas) == 1 else 405
    for linha in linhas:
        d.text((s / 2, y), linha, font=fonte, fill="white", anchor="mm")
        y += tamanho + 10
    return salvar(img, arquivo)


def quebrar(texto, fonte, d, largura):
    linhas, atual = [], ""
    for palavra in texto.split():
        teste = (atual + " " + palavra).strip()
        if d.textlength(teste, font=fonte) <= largura:
            atual = teste
        else:
            linhas.append(atual)
            atual = palavra
    linhas.append(atual)
    return linhas


def capa_categoria(emoji, cor, nome):
    w, h = 800, 500
    img = gradiente(w, h, cor)
    e = emoji_img(emoji, 280)
    img.paste(e, (int(w / 2 - e.width / 2), int(h / 2 - e.height / 2)), e)
    return salvar(img, nome)


def cpf(base):
    nums = [int(c) for c in base]
    for n in (10, 11):
        s = sum(v * (n - i) for i, v in enumerate(nums)) % 11
        nums.append(0 if s < 2 else 11 - s)
    return "".join(map(str, nums))


def cnpj(base):
    nums = [int(c) for c in base]
    for pesos in ([5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2], [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]):
        s = sum(v * p for v, p in zip(nums, pesos)) % 11
        nums.append(0 if s < 2 else 11 - s)
    return "".join(map(str, nums))


def q(v):
    if v is None:
        return "NULL"
    if isinstance(v, (int, float)):
        return f"{v:.2f}" if isinstance(v, float) else str(v)
    return "'" + str(v).replace("\\", "\\\\").replace("'", "\\'") + "'"


# ---------------------------------------------------------------- dados

CATEGORIAS_PRODUTO = [
    "Pizzas", "Bebidas", "Lanches", "Acompanhamentos", "Sushis", "Pratos",
    "Açaí", "Salgados", "Pães", "Doces", "Bolos", "Caldos", "Marmitas",
]
CP = {nome: i + 1 for i, nome in enumerate(CATEGORIAS_PRODUTO)}

# (nome, emoji, cor, foto existente ou None)
CATEGORIAS_LOJA = [
    ("Pizzaria", "🍕", "#E4572E", "pizza_cat"),
    ("Hamburgueria", "🍔", "#F0A202", "burger_cat"),
    ("Japonesa", "🍣", "#D7263D", None),
    ("Nordestina", "🌵", "#C46D2B", None),
    ("Açaí", "🍇", "#6A2C70", None),
    ("Padaria", "🥖", "#B9854E", None),
    ("Marmitaria", "🍱", "#2E8B57", None),
    ("Doceria", "🧁", "#E56399", "doce_cat"),
]
CL = {c[0]: i + 1 for i, c in enumerate(CATEGORIAS_LOJA)}

# Cada produto: (nome, descrição, preço, categoria, foto existente | emoji)
LOJAS = [
    {
        "nome": "Forno da Vila Pizzaria", "email": "fornodavila", "dono": "Rafael Moretti",
        "categoria": "Pizzaria", "emoji": "🍕", "cor": "#C0392B", "raio": "6",
        "rua": "Rua da Hora", "numero": "210", "bairro": "Espinheiro", "cep": "52020010",
        "produtos": [
            ("Pizza Margherita", "Molho de tomate, mussarela de búfala e manjericão", 52.90, "Pizzas", "marguerita"),
            ("Pizza Calabresa", "Calabresa artesanal, cebola roxa e azeitonas", 54.90, "Pizzas", "calabresa"),
            ("Pizza Portuguesa", "Presunto, ovos, cebola, ervilha e mussarela", 57.90, "Pizzas", "portuguesa"),
            ("Pizza Frango com Catupiry", "Frango desfiado temperado e catupiry original", 58.90, "Pizzas", "frango_catupiry"),
            ("Coca-Cola 2L", "Garrafa de 2 litros", 14.00, "Bebidas", "coca"),
        ],
    },
    {
        "nome": "Brasa Burger", "email": "brasaburger", "dono": "Lucas Ferraz",
        "categoria": "Hamburgueria", "emoji": "🍔", "cor": "#D35400", "raio": "7",
        "rua": "Rua dos Navegantes", "numero": "1480", "bairro": "Boa Viagem", "cep": "51021010",
        "produtos": [
            ("X-Brasa", "Blend 160g na brasa, cheddar, bacon e molho da casa", 34.90, "Lanches", "xburguer"),
            ("Smash Duplo", "Dois smash de 90g, queijo prato e cebola caramelizada", 32.90, "Lanches", "hamburguer"),
            ("Batata Frita Rústica", "Porção com páprica e maionese de alho", 18.90, "Acompanhamentos", "batata"),
            ("Onion Rings", "Anéis de cebola empanados e crocantes", 19.90, "Acompanhamentos", "🧅"),
            ("Pepsi Lata", "Lata de 350ml", 6.50, "Bebidas", "pepsi"),
        ],
    },
    {
        "nome": "Sakura Sushi", "email": "sakurasushi", "dono": "Akemi Tanaka",
        "categoria": "Japonesa", "emoji": "🍣", "cor": "#B83B5E", "raio": "5",
        "rua": "Av. Rui Barbosa", "numero": "715", "bairro": "Graças", "cep": "52011040",
        "produtos": [
            ("Combinado Sakura (20 peças)", "Sashimi, niguiri, uramaki e hossomaki variados", 79.90, "Sushis", "🍣"),
            ("Hot Roll (10 peças)", "Salmão e cream cheese empanados com molho tarê", 36.90, "Sushis", "🍤"),
            ("Temaki de Salmão", "Cone de alga com arroz, salmão e cebolinha", 29.90, "Sushis", "🍙"),
            ("Yakisoba de Frango", "Macarrão oriental com legumes e frango", 39.90, "Pratos", "🍜"),
            ("Chá Verde Gelado", "Garrafa de 500ml", 8.90, "Bebidas", "🍵"),
        ],
    },
    {
        "nome": "Sabor do Sertão", "email": "sabordosertao", "dono": "Severino Alves",
        "categoria": "Nordestina", "emoji": "🌵", "cor": "#A0522D", "raio": "8",
        "rua": "Rua do Futuro", "numero": "88", "bairro": "Aflitos", "cep": "52050005",
        "produtos": [
            ("Baião de Dois", "Arroz, feijão verde, queijo coalho e nata", 42.90, "Pratos", "🍛"),
            ("Carne de Sol com Macaxeira", "Carne de sol na manteiga de garrafa com macaxeira", 54.90, "Pratos", "carne_farofa"),
            ("Cuscuz com Ovo e Queijo", "Cuscuz de milho, ovo estrelado e queijo coalho", 19.90, "Pratos", "🍳"),
            ("Tapioca de Charque", "Charque desfiada com queijo coalho", 17.90, "Salgados", "🫓"),
            ("Caldo de Feijão", "Caldo de feijão com bacon e cheiro-verde", 14.90, "Caldos", "caldo_feijao"),
        ],
    },
    {
        "nome": "Açaí da Praia", "email": "acaidapraia", "dono": "Juliana Costa",
        "categoria": "Açaí", "emoji": "🍇", "cor": "#5B2A86", "raio": "6",
        "rua": "Av. Boa Viagem", "numero": "3200", "bairro": "Boa Viagem", "cep": "51020001",
        "produtos": [
            ("Açaí 300ml", "Açaí puro com banana e granola", 16.90, "Açaí", "🍇"),
            ("Açaí 500ml Completo", "Leite condensado, leite ninho, morango e paçoca", 24.90, "Açaí", "🍓"),
            ("Tigela Tropical 700ml", "Açaí, manga, kiwi, banana e mel", 32.90, "Açaí", "🥭"),
            ("Creme de Cupuaçu 300ml", "Cupuaçu batido com granola", 18.90, "Açaí", "🍨"),
            ("Água de Coco 500ml", "Natural e gelada", 8.00, "Bebidas", "🥥"),
        ],
    },
    {
        "nome": "Pão Quentinho Padaria", "email": "paoquentinho", "dono": "Maria Helena Silva",
        "categoria": "Padaria", "emoji": "🥐", "cor": "#9C6B30", "raio": "4",
        "rua": "Rua Real da Torre", "numero": "540", "bairro": "Madalena", "cep": "50610000",
        "produtos": [
            ("Pão Francês (10 unid.)", "Fornada saindo a cada hora", 9.90, "Pães", "🥖"),
            ("Croissant de Presunto e Queijo", "Massa folhada amanteigada", 11.90, "Salgados", "🥐"),
            ("Pão de Queijo (6 unid.)", "Feito com queijo canastra", 12.90, "Salgados", "🧀"),
            ("Bolo de Rolo (fatia)", "Bolo de rolo pernambucano com goiabada", 9.50, "Bolos", "fatia_bolo"),
            ("Café com Leite", "Copo de 300ml", 6.50, "Bebidas", "☕"),
        ],
    },
    {
        "nome": "Marmita da Vó", "email": "marmitadavo", "dono": "Dona Célia Ramos",
        "categoria": "Marmitaria", "emoji": "🍱", "cor": "#27775B", "raio": "7",
        "rua": "Rua Amélia", "numero": "302", "bairro": "Graças", "cep": "52011050",
        "produtos": [
            ("Marmita de Frango Grelhado", "Arroz, feijão, salada e frango grelhado", 22.90, "Marmitas", "🍗"),
            ("Marmita de Feijoada", "Feijoada completa com couve, farofa e laranja", 27.90, "Marmitas", "🍲"),
            ("Macarronada à Bolonhesa", "Espaguete com molho de carne caseiro", 24.90, "Marmitas", "macarronada"),
            ("Strogonoff de Carne", "Com arroz branco e batata palha", 26.90, "Marmitas", "🥘"),
            ("Suco de Laranja 500ml", "Natural, sem açúcar", 9.00, "Bebidas", "🍊"),
        ],
    },
    {
        "nome": "Doce Ponto Doceria", "email": "doceponto", "dono": "Beatriz Nogueira",
        "categoria": "Doceria", "emoji": "🧁", "cor": "#D6336C", "raio": "5",
        "rua": "Rua da Aurora", "numero": "1020", "bairro": "Santo Amaro", "cep": "50040090",
        "produtos": [
            ("Caixa de Brigadeiros (6 unid.)", "Brigadeiro belga, ninho e paçoca", 21.90, "Doces", "brigadeiros"),
            ("Cupcake Red Velvet", "Massa red velvet com cobertura de cream cheese", 12.90, "Doces", "cupcake"),
            ("Cookie Gigante", "Gotas de chocolate meio amargo", 10.90, "Doces", "cookie"),
            ("Alfajor de Doce de Leite", "Coberto com chocolate ao leite", 8.90, "Doces", "alfajor"),
            ("Fatia de Bolo de Chocolate", "Bolo molhadinho com brigadeiro", 14.90, "Bolos", "fatia_bolo"),
        ],
    },
]

# ---------------------------------------------------------------- geração

def main():
    texto = open(SQL_PATH, encoding="utf-8").read()
    # mantém cabeçalho e estrutura das tabelas, troca só os INSERTs
    estrutura = [l for l in texto.splitlines() if not l.startswith("INSERT INTO")
                 and not l.startswith("-- Dados") and not l.startswith("-- Carregado")
                 and not l.startswith("SET FOREIGN_KEY_CHECKS")]
    estrutura = [re.sub(r" AUTO_INCREMENT=\d+", "", l) for l in estrutura]
    # coluna tipo (CLIENTE/DONO) em usuarios, logo antes da chave primária
    if not any("`tipo`" in l for l in estrutura):
        i = next(n for n, l in enumerate(estrutura) if "CREATE TABLE `usuarios`" in l)
        j = next(n for n in range(i, len(estrutura)) if "PRIMARY KEY" in estrutura[n])
        estrutura.insert(j, "  `tipo` varchar(10) DEFAULT NULL,")

    for f in os.listdir(UPLOADS):
        os.remove(os.path.join(UPLOADS, f))

    def foto(chave):
        origem = os.path.join(ORIGEM_FOTOS, FOTO[chave])
        destino = os.path.join(UPLOADS, FOTO[chave])
        if not os.path.exists(destino):
            with open(origem, "rb") as a, open(destino, "wb") as b:
                b.write(a.read())
        return "/uploads/" + FOTO[chave]

    cat_loja_rows = []
    for i, (nome, emoji, cor, existente) in enumerate(CATEGORIAS_LOJA, start=1):
        url = foto(existente) if existente else "/uploads/" + capa_categoria(emoji, cor, "categoria_" + str(i))
        cat_loja_rows.append((i, nome, url))

    enderecos, usuarios, restaurantes, produtos = [], [], [], []
    pid = 1
    for i, loja in enumerate(LOJAS, start=1):
        end_dono = len(enderecos) + 1
        enderecos.append((end_dono, loja["bairro"], loja["cep"], "Recife", "PE", str(100 + i), "Rua do Proprietário"))
        end_loja = len(enderecos) + 1
        enderecos.append((end_loja, loja["bairro"], loja["cep"], "Recife", "PE", loja["numero"], loja["rua"]))
        usuarios.append((i, cpf(f"{i:01d}{317 + i * 41:03d}{528 + i * 73:03d}{4 + i:02d}"[:9]), "1988-04-12",
                         f"{loja['email']}@ifood.com", f"819999{i:05d}", loja["dono"], HASH_LOJA, None, None, end_dono, "DONO"))
        logo = "/uploads/" + logo_loja(loja["emoji"], loja["cor"], loja["nome"], "logo_" + loja["email"])
        restaurantes.append((i, cnpj(f"{40 + i * 7:02d}{512 + i * 37:03d}{698 + i * 13:03d}0001"), loja["nome"],
                             loja["raio"], f"813444{i:04d}", logo, CL[loja["categoria"]], end_loja, i))
        for nome, desc, preco, cat, img in loja["produtos"]:
            url = foto(img) if img in FOTO else "/uploads/" + ilustracao_produto(img, loja["cor"], "produto_" + str(pid))
            produtos.append((pid, nome, desc, preco, url, CP[cat], i))
            pid += 1

    end_cliente = len(enderecos) + 1
    enderecos.append((end_cliente, "Boa Vista", "50050000", "Recife", "PE", "325", "Rua da Aurora"))
    id_cliente = len(LOJAS) + 1
    usuarios.append((id_cliente, "24843803483", "2000-03-15", "cliente@ifood.com", "81988887777",
                     "Cliente Demo", HASH_CLIENTE, None, None, end_cliente, "CLIENTE"))

    def insert(tabela, linhas):
        return f"INSERT INTO `{tabela}` VALUES " + ",".join(
            "(" + ",".join(q(v) for v in linha) + ")" for linha in linhas) + ";"

    inserts = [
        insert("categoria_produtos", [(i + 1, n) for i, n in enumerate(CATEGORIAS_PRODUTO)]),
        insert("categoria_restaurante", cat_loja_rows),
        insert("enderecos", enderecos),
        insert("usuarios", usuarios),
        insert("restaurante", restaurantes),
        "INSERT INTO `produtos` VALUES " + ",".join(
            f"({p[0]},b'1',{q(p[2])},{q(p[1])},{p[3]:.2f},{q(p[4])},{p[5]},{p[6]})" for p in produtos) + ";",
    ]

    saida = [
        "-- Dados de demonstração: 8 lojas, cardápios, categorias e um cliente.",
        "-- Carregado pelo DemoDataSeeder quando SEED_DEMO_DATA=true e o banco não tem usuários.",
        "-- Lojas: <loja>@ifood.com / loja123   Cliente: cliente@ifood.com / cliente123",
        "SET FOREIGN_KEY_CHECKS=0;",
        *[l for l in estrutura if l.strip()],
        *inserts,
        "SET FOREIGN_KEY_CHECKS=1;",
    ]
    with open(SQL_PATH, "w", encoding="utf-8") as f:
        f.write("\n".join(saida) + "\n")

    print(f"{len(LOJAS)} lojas, {len(produtos)} produtos, {len(os.listdir(UPLOADS))} imagens")
    for u in usuarios:
        print(" ", u[3])


ORIGEM_FOTOS = sys.argv[2]

if __name__ == "__main__":
    main()
