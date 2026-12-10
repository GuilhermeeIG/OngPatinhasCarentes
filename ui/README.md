# AdotaPet UI (Angular)

Front-end do AdotaPet em **Angular 20 + PrimeNG**, seguindo a mesma estrutura dos
roteiros de aula do iFitness (componentes standalone, serviços com `firstValueFrom`,
`@auth0/angular-jwt`, formulários template-driven e `ErrorHandlerService`).

Substitui o front-end anterior em HTML/CSS/JS puro, que foi preservado em `../frontend-legacy/`.

## Como rodar

1. **Suba a API** (pasta `../api`). Ela precisa do MySQL rodando e da senha do banco em `DB_PASSWORD` (veja o README da raiz):

   ```bash
   cd ../api
   ./mvnw spring-boot:run
   ```

   A API sobe em `http://localhost:8080` e já libera CORS para `http://localhost:4200`.

2. **Suba o front-end**:

   ```bash
   npm install
   npm start
   ```

   Acesse `http://localhost:4200`.

## Usuários de teste

Vêm das migrations do Flyway (a tela de login **não** exibe credenciais). Todos com a senha `123456`; troque/remova antes de publicar:

| E-mail                    | Tipo      | O que pode fazer                                  |
| ------------------------- | --------- | ------------------------------------------------- |
| `admin@adotapet.com`      | ADMIN     | Tudo: gerencia qualquer animal e toda solicitação |
| `protetor1@adotapet.com`  | PROTETOR  | Cadastra/edita/exclui os **próprios** animais e responde solicitações |
| `adotante1@adotapet.com`  | ADOTANTE  | Solicita adoção e acompanha os próprios pedidos   |

## Páginas

| Rota              | Componente                 | Descrição                                    |
| ----------------- | -------------------------- | -------------------------------------------- |
| `/login`          | `LoginFormComponent`       | Página de login                              |
| `/animais`        | `AnimaisListComponent`     | **Página principal** — vitrine com filtros   |
| `/usuarios/novo`  | `UsuarioRegisterComponent` | Cadastro de usuário (público)                |
| `/usuarios`       | `UsuariosListComponent`    | Gestão de usuários (somente administrador)   |
| `**`              | `NotFoundComponent`        | Página não encontrada                        |
| `/animais/novo`   | `AnimalRegisterComponent`  | Cadastro de animal                           |
| `/animais/:id`    | `AnimalRegisterComponent`  | Edição de animal                             |
| `/solicitacoes`   | `SolicitacoesListComponent`| Solicitações de adoção                       |

## Estrutura

```
src/app/
├── core/
│   ├── model.ts                  Animal, Usuario, SolicitacaoAdocao (+ toJson)
│   ├── error-handler.service.ts  Trata erros da API e mostra no toast
│   └── navbar/                   Barra de navegação
├── security/
│   ├── auth.service.ts           Login, logout e leitura do JWT
│   ├── auth.guard.ts             Protege rotas por permissão
│   └── login-form/
├── shared/message/               Mensagens de validação dos formulários
├── animais/                      animal.service + lista + cadastro/edição
├── usuarios/                     usuario.service + cadastro
└── solicitacoes/                 solicitacao.service + lista
```

## Observações

- O `AuthService` lê as claims `user_id`, `name`, `type` e `authorities` do access token.
  Elas são geradas pela classe `TokenService` da API.
- A tela mostra cada ação conforme a permissão do usuário logado
  (ex.: o botão **Novo animal** só aparece para quem tem `ROLE_REGISTER_ANIMAL`).
- As rotas públicas (`/auth/login`, `/auth/logout` e o POST em `/usuarios`)
  estão em `disallowedRoutes` no `app.config.ts`, então não recebem o header `Authorization`.
