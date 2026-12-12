# Deploy do site

O workflow `.github/workflows/main.yml` compila o site e sincroniza `dist/` com a hospedagem por SSH + rsync.

## Funcionamento

| Job | O que faz | Acesso a secrets |
| --- | --- | --- |
| `build` | `npm ci`, `npm run build` e envio de `dist/` (incluindo `.htaccess`) como artefato `site-dist`. | Nenhum |
| `deploy` | Baixa o artefato, configura a chave e executa `rsync` no ambiente `production`. Só roda em `main`. | Secrets SSH |

- **Disparo:** push em `main` ou execução manual (`workflow_dispatch`) em `main`.
- **Modo:** a execução manual oferece `dry-run` (padrão) ou `publish`. Um push só publica quando a variável de repositório `DEPLOY_MODE` vale `publish`. Em qualquer outro caso, roda `rsync --dry-run`.
- **Host:** verificado com `StrictHostKeyChecking=yes` contra `SSH_KNOWN_HOSTS`. Uma chave de servidor diferente interrompe o deploy.
- **Sem exclusão:** o rsync não usa `--delete`. Arquivos que existem apenas no servidor (`.well-known/`, verificações de domínio, `.user.ini`, arquivos antigos) permanecem. Arquivos com o mesmo nome de um arquivo do build, como `.htaccess`, são substituídos, como já acontecia no FTP.
- **Permissões:** diretórios `755`, arquivos `644`. Arquivos `.git*` não são enviados.
- **Concorrência:** grupo `production-deploy`. Uma execução nova espera a atual terminar.
- **Proteções:** o job para se `SSH_DEPLOY_PATH` estiver vazio ou for `/` ou `.`, se faltar algum secret ou se o build não tiver `index.html` e `.htaccess`. A chave é apagada do runner ao final, mesmo em caso de falha.

## Configuração no GitHub

1. **Settings → Environments → `production`**
   - Deployment branches and tags: *Selected branches* → `main`.
   - Opcional: *Required reviewers*, para aprovar cada deploy.
   - Cadastre `SSH_HOST`, `SSH_PORT`, `SSH_USER`, `SSH_PRIVATE_KEY`, `SSH_KNOWN_HOSTS` e `SSH_DEPLOY_PATH` como **environment secrets** e remova as cópias de repositório. Assim, só jobs aprovados no ambiente recebem a chave.
2. **`SSH_KNOWN_HOSTS`:** a linha validada pela impressão digital ED25519, no formato `[host]:porta ssh-ed25519 AAAA…` quando a porta não é 22.
3. **`SSH_DEPLOY_PATH`:** caminho do diretório público, sem barra final, absoluto ou relativo à home do usuário SSH.
4. **Settings → Secrets and variables → Actions → Variables:** crie `DEPLOY_MODE` somente depois de validar o dry-run (veja abaixo).
5. Depois do primeiro deploy por SSH, apague os secrets `ftp_host`, `ftp_user` e `ftp_password` e desative a conta FTP, se ela não tiver outro uso.
6. A chave de deploy deve ser dedicada, sem senha, usada só neste repositório e revogável no hPanel.

## Validação (dry-run)

1. Com o workflow em `main` e sem `DEPLOY_MODE`, rode **Actions → Deploy website on push → Run workflow**, branch `main`, modo `dry-run`.
2. No passo *Sync files (dry-run)*, confira:
   - a conexão sem erro de host key;
   - linhas `<f…` (envio de arquivos) apenas para arquivos do site;
   - nenhuma linha `*deleting`;
   - o caminho de destino correto.
3. Nada é gravado nem apagado no servidor nesse modo.

## Publicação

- **Manual:** rode o workflow em `main` com o modo `publish`.
- **Automática:** crie a variável `DEPLOY_MODE=publish`. A partir daí, cada push em `main` publica.
- **Depois de publicar:** confira as sete rotas, `/.htaccess` (redirecionamentos e `www`), `sitemap.xml` e `robots.txt`.

## Rollback

1. Reverta o commit problemático em `main` (`git revert`) e faça push. Se `DEPLOY_MODE` não estiver ativo, rode depois o workflow manualmente em modo `publish`. O rsync regrava os arquivos com o conteúdo da versão anterior.
2. Como não há exclusão, arquivos novos da versão revertida (por exemplo, assets com hash) continuam no servidor, sem referência das páginas. Remova-os manualmente por SSH apenas se necessário, depois de conferir a lista.
3. **Emergência:** remova `DEPLOY_MODE` (ou mude para `dry-run`) para impedir que novos pushes publiquem enquanto investiga.
4. **Se o workflow SSH falhar e for preciso voltar ao FTP:** reverta o commit que alterou `.github/workflows/main.yml`. Isso só funciona enquanto os secrets de FTP ainda existirem.
