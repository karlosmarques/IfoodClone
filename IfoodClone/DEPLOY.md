# Como publicar o projeto

| Parte | Pasta | Onde hospedar |
|---|---|---|
| Banco MySQL | `ifood_java/db` | Railway (MySQL) |
| API Spring Boot | `ifood_java` | Railway (usa o `Dockerfile`) |
| Painel web React | `ifood-web` | Vercel |
| App mobile (Expo) | `ifood-front-mobile` | aponta para a API publicada |

Siga na ordem: banco → API → site → voltar na API para liberar o domínio do site.

## 1. Banco de dados (Railway)

1. Entre em https://railway.app e crie um projeto (**New Project → Deploy MySQL**).
2. Abra o serviço MySQL → aba **Variables** e anote `MYSQLHOST`, `MYSQLPORT`,
   `MYSQLUSER`, `MYSQLPASSWORD` e `MYSQLDATABASE`.
3. Carregue os dados da apresentação: em **Settings → Networking**, habilite o
   *TCP Proxy* para ter um host e uma porta públicos. Conecte pelo MySQL Workbench ou
   DBeaver e execute `ifood_java/db/init/01-dados-apresentacao.sql`.
   Se o projeto for começar sem dados, pule este passo: o Hibernate (`ddl-auto=update`)
   cria as tabelas sozinho.

   **Atalho:** em vez de importar à mão, defina `SEED_DEMO_DATA=true` na API (passo 2).
   Na inicialização, se o banco não tiver nenhum usuário, a API importa 8 lojas (pizzaria,
   hamburgueria, japonesa, nordestina, açaí, padaria, marmitaria e doceria) com 5 produtos
   cada, as categorias e um cliente, e copia as imagens para `uploads/`.
   Logins: `fornodavila`, `brasaburger`, `sakurasushi`, `sabordosertao`, `acaidapraia`,
   `paoquentinho`, `marmitadavo` e `doceponto` (todos `@ifood.com`, senha `loja123`) e
   `cliente@ifood.com` / `cliente123`.
   Para mudar essas lojas, edite `ifood_java/db/gerar_seed.py` e rode, de dentro de `ifood_java`:
   `python3 db/gerar_seed.py src/main/resources/seed uploads` (precisa do Pillow).

## 2. API Java (Railway)

1. No mesmo projeto: **New → GitHub Repo** → escolha este repositório.
2. Em **Settings**, defina o **Root Directory** como `IfoodClone/ifood_java`.
   O Railway encontra o `Dockerfile` e faz o build.
3. Em **Variables**, adicione:

   | Variável | Valor |
   |---|---|
   | `DB_URL` | `jdbc:mysql://${{MySQL.MYSQLHOST}}:${{MySQL.MYSQLPORT}}/${{MySQL.MYSQLDATABASE}}` |
   | `DB_USERNAME` | `${{MySQL.MYSQLUSER}}` |
   | `DB_PASSWORD` | `${{MySQL.MYSQLPASSWORD}}` |
   | `JWT_SECRET` | um texto aleatório e longo (mín. 32 caracteres) |
   | `MAIL_USERNAME` | o Gmail que envia os e-mails |
   | `MAIL_PASSWORD` | a senha de app do Gmail |
   | `MP_ACCESS_TOKEN` | token do Mercado Pago |
   | `JPA_SHOW_SQL` | `false` |
   | `FRONTEND_URL` | preencha depois do passo 3 |
   | `CORS_ALLOWED_ORIGINS` | preencha depois do passo 3 |

   | `DEMO_AVANCAR_PEDIDOS` | opcional: `true` liga o modo demonstração |
   | `DEMO_INTERVALO_SEGUNDOS` | opcional: segundos entre cada etapa (padrão `60`) |

   **Modo demonstração:** com `DEMO_AVANCAR_PEDIDOS=true`, a API avança os pedidos
   sozinha (Recebido → Em preparo → A caminho → Entregue), uma etapa a cada
   `DEMO_INTERVALO_SEGUNDOS`. Pedidos aguardando pagamento e cancelados não mudam.
   Se o dono mudar o status pelo painel, a contagem recomeça a partir daí.
   Deixe desligado em uso normal.

   A porta não precisa ser configurada: o Railway informa a variável `PORT` e a API
   já usa esse valor.
4. **Settings → Networking → Generate Domain**: você recebe algo como
   `https://ifood-api-production.up.railway.app`.
5. **Imagens enviadas:** crie um **Volume** no serviço montado em `/app/uploads`.
   Sem o volume, as fotos de produtos e restaurantes somem a cada novo deploy.
   As imagens que já estão na pasta `uploads/` do repositório não vão para o
   servidor. Para que as fotos dos dados de exemplo apareçam, envie as imagens de novo
   pelo painel.

Teste abrindo `https://SUA-API/categorias/restaurantes` no navegador: deve aparecer
um JSON.

## 3. Site React (Vercel)

1. Entre em https://vercel.com → **Add New → Project** → importe este repositório.
2. Defina o **Root Directory** como `IfoodClone/ifood-web`. A Vercel detecta Create React App.
3. Em **Environment Variables**, adicione
   `REACT_APP_API_URL` = a URL da API do passo 2, **sem barra no final**.
4. Clique em **Deploy**. Você recebe algo como `https://meu-ifood.vercel.app`.

## 4. Liberar o site na API

Volte às variáveis da API no Railway e preencha:

- `CORS_ALLOWED_ORIGINS` = `https://meu-ifood.vercel.app`
  (para vários domínios, separe por vírgula)
- `FRONTEND_URL` = `https://meu-ifood.vercel.app`
  (usado no link do e-mail de troca de senha)

O Railway faz um novo deploy sozinho. Depois disso o login pelo site já funciona.

## App mobile

**Versão web (Vercel):** crie outro projeto na Vercel com o mesmo repositório e
**Root Directory** `IfoodClone/ifood-front-mobile`. O `vercel.json` da pasta já define
o build (`npx expo export --platform web`) e a pasta `dist`. Defina
`EXPO_PUBLIC_API_URL` com a URL da API e inclua o domínio desse projeto em
`CORS_ALLOWED_ORIGINS` na API.

**No celular (Expo Go):** crie `ifood-front-mobile/.env` com
`EXPO_PUBLIC_API_URL=https://SUA-API.up.railway.app` e rode `npx expo start --tunnel`.

## Rodando localmente (continua igual)

```bash
cd ifood_java && docker compose up -d   # MySQL local com os dados
./mvnw spring-boot:run                  # API em http://localhost:8081
cd ../ifood-web && npm install && npm start
```

Sem variáveis de ambiente, tudo usa os valores locais (`localhost`, senha do
docker-compose, etc.).
