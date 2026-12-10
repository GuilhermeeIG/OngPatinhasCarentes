# AdotaPet

```
api/              API REST (Spring Boot 4, Java 17, MySQL, Flyway)
ui/               Front-end Angular 20 + PrimeNG
frontend-legacy/  Front-end antigo em HTML/CSS/JS puro (referência)
postman/          Coleção de requisições da API
```

## Rodando

### 1. API

Precisa de MySQL local. A senha do banco **não fica no repositório**: informe-a por variável de ambiente

```bash
cd api
export DB_PASSWORD='sua-senha'      # Windows (PowerShell): $env:DB_PASSWORD='sua-senha'
# opcionais: DB_USERNAME (padrão: root) e DB_URL
./mvnw spring-boot:run
```

ou copie `api/application-local.properties.example` para `api/application-local.properties` (ignorado pelo git) e preencha.
Sem a senha definida a API não sobe.

### 2. Front-end

```bash
cd ui
npm install
npm start          # http://localhost:4200
```

## Publicação (deploy)

- Site (Vercel): `https://TROQUE.vercel.app` _(preencher após publicar)_
- API (Render): `https://TROQUE.onrender.com/swagger-ui/index.html` _(preencher após publicar)_

```
Navegador ---> Vercel (Angular) --/api--> Render (API Spring, Docker) ---> TiDB Cloud (MySQL)
```

O navegador só conversa com o endereço do Vercel: o `ui/vercel.json` encaminha `/api/*` para a API.
Assim o cookie do refresh token (SameSite=Strict, Path `/api/auth`) continua funcionando.

### Banco – TiDB Cloud

Instância Starter (AWS Oregon), Public Endpoint, regra de acesso 0.0.0.0–255.255.255.255.
URL de conexão (o Flyway cria o banco e as tabelas na primeira subida):

```
jdbc:mysql://HOST:4000/adotapet?sslMode=VERIFY_IDENTITY&createDatabaseIfNotExist=true
```

### API – Render

Web Service, runtime **Docker**, branch `main`, região Oregon, **Root Directory `api`**, plano Free.
O `api/Dockerfile` ativa o perfil `prod` (`application-prod.properties`). Variáveis de ambiente:

| Variável | Valor |
| --- | --- |
| `DB_URL` | URL JDBC do TiDB (acima) |
| `DB_USERNAME` | usuário do TiDB (com o prefixo, ex.: `xxxx.root`) |
| `DB_PASSWORD` | senha do TiDB |
| `JWT_PRIVATE_KEY` | saída da classe `GenerateJwtKey` (em `api/src/test/java`), a linha inteira |
| `FRONT_URL` | endereço do site no Vercel, sem barra no final |

Segredos (senha do banco, chave JWT) **nunca** vão para o repositório: só nas variáveis do Render.

### Front-end – Vercel

1. Em `ui/vercel.json`, troque `TROQUE-PELO-NOME-DA-API` pelo endereço da API no Render.
2. Projeto no Vercel: Framework **Angular**, **Root Directory `ui`**, Output Directory `dist/adotapet-ui/browser`.
3. Depois do primeiro deploy, atualize `FRONT_URL` no Render com o endereço do Vercel.

O endereço da API vem de `ui/src/environments`: `http://localhost:8080` no `ng serve`, `/api` no `ng build`.
A cada push na `main`, Vercel e Render publicam a nova versão.

## Listagem de animais

`GET /animais` filtra e pagina no banco. Parâmetros (todos opcionais):
`name` (contém, sem diferenciar maiúsculas), `species`, `size`, `status`, `page` (0..), `pageSize` (padrão 12, máximo 50).
Resposta: `{ content, page, size, totalElements, totalPages }`.

## Usuários de teste

Criados pelas migrations (senha `123456`): `admin@adotapet.com`, `protetor1@adotapet.com`, `adotante1@adotapet.com`.
A tela de login não exibe credenciais. O administrador gerencia usuários em `/usuarios`.
**Antes de publicar, troque/remova esses usuários do banco** (as migrations os criam com senha conhecida).

## Fotos

Os animais de exemplo têm foto (migration `V05`), guardadas no projeto em `ui/public/animais/`. Detalhes em `CREDITOS-FOTOS.md`.
Animais novos recebem a foto pelo campo "Foto (endereço da imagem)" do formulário.
