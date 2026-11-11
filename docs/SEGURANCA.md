# Segurança — PAVIDEZ DOCS

## Quem pode acessar cada rota da API

Gerada a partir do código (`apps/api/src/**/*.controller.ts`). Toda rota é **privada por padrão**: o guard global
(`auth/auth.guard.ts`) exige sessão válida em tudo que não estiver marcado como público. Sem cookie de sessão a
resposta é **401**. Rotas que não existem (ex.: `/api/documents`) respondem 404 e não expõem nada.

| Método | Rota | Acesso |
|---|---|---|
| `POST` | `/api/auth/login` | Aberta |
| `POST` | `/api/auth/logout` | Aberta |
| `GET` | `/api/files/signed/:token` | **URL assinada** (HMAC, expira em 5 min, gerada por usuário logado) |
| `GET` | `/api/health` | Aberta |
| `GET` | `/api/portal/:token` | **Token do link** (válido, ativo, não expirado; só aquela solicitação) |
| `PUT` | `/api/portal/:token/answers` | **Token do link** (válido, ativo, não expirado; só aquela solicitação) |
| `POST` | `/api/portal/:token/documents/:docId/files` | **Token do link** (válido, ativo, não expirado; só aquela solicitação) |
| `DELETE` | `/api/portal/:token/documents/:docId/files/:fileId` | **Token do link** (válido, ativo, não expirado; só aquela solicitação) |
| `POST` | `/api/portal/:token/documents/:docId/not-applicable` | **Token do link** (válido, ativo, não expirado; só aquela solicitação) |
| `POST` | `/api/portal/:token/documents/:docId/text` | **Token do link** (válido, ativo, não expirado; só aquela solicitação) |
| `POST` | `/api/portal/:token/submit` | **Token do link** (válido, ativo, não expirado; só aquela solicitação) |
| `GET` | `/api/auth/me` | **Login** |
| `GET` | `/api/contract-templates` | **Login** + permissão `models.read, requests.manage` |
| `POST` | `/api/contract-templates` | **Login** + permissão `models.manage` |
| `GET` | `/api/contract-templates/:id` | **Login** + permissão `models.read` |
| `PUT` | `/api/contract-templates/:id` | **Login** + permissão `models.manage` |
| `GET` | `/api/contract-templates/:id/original` | **Login** + permissão `models.read` |
| `GET` | `/api/contract-templates/:id/preview` | **Login** + permissão `models.read` |
| `GET` | `/api/files/:id/url` | **Login** + permissão `files.read` |
| `GET` | `/api/models` | **Login** + permissão `models.read, requests.create` |
| `POST` | `/api/models` | **Login** + permissão `models.manage` |
| `GET` | `/api/models/:id` | **Login** + permissão `models.read, requests.create` |
| `PUT` | `/api/models/:id` | **Login** + permissão `models.manage` |
| `PATCH` | `/api/models/:id/active` | **Login** + permissão `models.manage` |
| `POST` | `/api/models/:id/duplicate` | **Login** + permissão `models.manage` |
| `GET` | `/api/requests` | **Login** + permissão `requests.read` |
| `POST` | `/api/requests` | **Login** + permissão `requests.create` |
| `GET` | `/api/requests/:id` | **Login** + permissão `requests.read` |
| `PATCH` | `/api/requests/:id` | **Login** + permissão `requests.manage` |
| `PUT` | `/api/requests/:id/answers` | **Login** + permissão `requests.manage, documents.review` |
| `POST` | `/api/requests/:id/cancel` | **Login** + permissão `requests.manage` |
| `POST` | `/api/requests/:id/documents` | **Login** + permissão `requests.manage` |
| `PATCH` | `/api/requests/:id/documents/:docId` | **Login** + permissão `requests.manage` |
| `DELETE` | `/api/requests/:id/documents/:docId` | **Login** + permissão `requests.manage` |
| `POST` | `/api/requests/:id/documents/:docId/approve` | **Login** + permissão `documents.review` |
| `POST` | `/api/requests/:id/documents/:docId/files` | **Login** + permissão `requests.manage` |
| `GET` | `/api/requests/:id/documents/:docId/pdf` | **Login** + permissão `files.read` |
| `POST` | `/api/requests/:id/documents/:docId/reject` | **Login** + permissão `documents.review` |
| `POST` | `/api/requests/:id/documents/:docId/review/start` | **Login** + permissão `documents.review` |
| `POST` | `/api/requests/:id/documents/:docId/text` | **Login** + permissão `requests.manage` |
| `PUT` | `/api/requests/:id/documents/order` | **Login** + permissão `requests.manage` |
| `POST` | `/api/requests/:id/final-pdf` | **Login** + permissão `pdf.generate` |
| `POST` | `/api/requests/:id/final-pdf/email` | **Login** + permissão `email.send` |
| `POST` | `/api/requests/:id/finalize` | **Login** + permissão `pdf.generate` |
| `POST` | `/api/requests/:id/link` | **Login** + permissão `requests.create, requests.manage` |
| `POST` | `/api/requests/:id/link/active` | **Login** + permissão `requests.manage` |
| `POST` | `/api/requests/:id/link/email` | **Login** + permissão `requests.create, requests.manage` |
| `POST` | `/api/requests/:id/link/sent` | **Login** + permissão `requests.create, requests.manage` |
| `POST` | `/api/requests/:id/reopen` | **Login** + permissão `requests.manage` |
| `GET` | `/api/requests/:requestId/contracts` | **Login** + permissão `requests.read` |
| `POST` | `/api/requests/:requestId/contracts` | **Login** + permissão `requests.manage` |
| `PUT` | `/api/requests/:requestId/contracts/:id` | **Login** + permissão `requests.manage` |
| `DELETE` | `/api/requests/:requestId/contracts/:id` | **Login** + permissão `requests.manage` |
| `POST` | `/api/requests/:requestId/contracts/:id/confirm` | **Login** + permissão `documents.review, requests.manage` |
| `POST` | `/api/requests/:requestId/contracts/:id/extract` | **Login** + permissão `requests.manage` |
| `POST` | `/api/requests/:requestId/contracts/:id/generate` | **Login** + permissão `pdf.generate` |
| `POST` | `/api/requests/:requestId/contracts/:id/refill` | **Login** + permissão `requests.manage` |
| `POST` | `/api/requests/preview` | **Login** + permissão `requests.create` |
| `GET` | `/api/requests/stats` | **Login** + permissão `requests.read` |
| `GET` | `/api/users` | **Login** + permissão `users.manage` |
| `POST` | `/api/users` | **Login** + permissão `users.manage` |
| `PATCH` | `/api/users/:id` | **Login** + permissão `users.manage` |
| `GET` | `/api/users/options` | **Login** |
| `GET` | `/api/users/roles` | **Login** + permissão `users.manage` |

Permissões por papel: **Administrador** tem todas (`*`); **RH** tem `requests.*`, `documents.review`, `files.read`,
`models.*`, `pdf.generate`, `email.send`; **Conferente** tem `requests.read`, `documents.review`, `files.read`,
`models.read`. Usuário desativado perde o acesso na hora (o guard consulta o banco a cada requisição).

## Páginas do site

`apps/web/src/middleware.ts` barra **no servidor** todas as páginas do painel sem sessão válida (assinatura,
emissor e validade do JWT conferidos) e redireciona para `/login`. Ficam abertas só: `/login`, `/enviar/*`
(link do solicitante), `/api/*` (a API faz a própria checagem) e arquivos estáticos.

## Link do solicitante (`/enviar/[token]`)

- Token aleatório de 192 bits; no banco ficam só o hash e uma cópia cifrada.
- **Sempre tem validade**: 14 dias por padrão (`LINK_DEFAULT_EXPIRATION_DAYS`), nunca antes do fim do dia do prazo;
  máximo de 90 dias (`LINK_MAX_EXPIRATION_DAYS`). O banco recusa link sem data (`requests_link_expiry_required`).
- **Vencido**: a API recusa leitura, envio, exclusão e alteração (HTTP 410, "Este link expirou").
- **Finalizado ou cancelado**: não aceita envios. Desativado: recusa tudo.
- **Depois de "Finalizar envio"**: o solicitante não consegue mais trocar/apagar o que entregou nem mudar respostas;
  só reenvia documentos **reprovados** ou envia os **pendentes** (ex.: incluídos depois pelo RH).
- **Gerar novo link** invalida o anterior e dá validade nova.

## Login

- No máximo **5 tentativas erradas por e-mail e por IP a cada 15 minutos** (`LOGIN_MAX_ATTEMPTS`,
  `LOGIN_WINDOW_MINUTES`); depois, bloqueio temporário com a mesma mensagem para e-mail existente ou não.
  O controle fica no banco (`login_attempts`), então vale mesmo com várias instâncias do servidor.
- O IP real chega do proxy do site pelo cabeçalho `x-pd-client-ip`, aceito só com o segredo `PROXY_SHARED_SECRET`
  (cabeçalhos enviados pelo navegador com esses nomes são descartados).
- **Trocar a senha encerra todas as sessões abertas antes da troca** (`users.password_changed_at`).
- Não há recuperação de senha por e-mail nem usuário padrão. O administrador redefine senhas em *Usuários*.

## Como testar (sem ler código)

**Link**
1. Crie uma solicitação e gere o link: em *Link exclusivo* aparece "Expira em" ~14 dias à frente.
2. *Editar dados*: o campo "Link expira em" é obrigatório; não aceita data passada nem mais de 90 dias.
3. Para ver o vencimento: defina a expiração para amanhã, espere passar (ou peça para o RH ajustar no banco) e abra o
   link: aparece "Este link expirou" e nenhum documento é mostrado.
4. Abra o link no celular, envie tudo e toque **Finalizar envio**: os botões de trocar/remover somem.
   Reprove um documento no painel: só ele volta a aceitar reenvio.
5. *Gerar novo* link: o antigo passa a mostrar "Link inválido".

**Páginas e API**
1. Em uma janela anônima, abra `https://<site>/solicitacoes/qualquer-coisa` ou `/modelos`: vai direto para o login,
   sem piscar a tela do painel.
2. Na mesma janela anônima, abra `https://<site>/api/requests`, `/api/models`, `/api/users`, `/api/files/x/url`:
   todas respondem `{"statusCode":401,...}`.
3. `https://<site>/api/health` responde só `{"ok":true}`.

**Login**
1. Erre a senha 5 vezes: a 6ª tentativa, mesmo com a senha certa, mostra "Muitas tentativas de login. Aguarde
   alguns minutos". Faça o mesmo com um e-mail que não existe: a mensagem é idêntica.
2. Espere 15 minutos: o login volta a funcionar.
3. Entre no painel em dois navegadores. Em *Usuários*, troque a senha desse usuário: ao clicar em qualquer coisa no
   outro navegador, ele é mandado para o login.
