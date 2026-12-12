# Rastreamento de marketing do Plantel de Dúvidas

## Diagnóstico inicial

- A raiz, YouTube, Plantel Labs, Privacidade, Termos e Cookies usam a entrada React. `SiteRouter` escolhe a página pelo pathname. A navegação entre documentos usa links. Na home, apenas `#calendario` e `#idiomas` trocam a tela. As demais âncoras apontam para seções.
- O Vite também compila `efomm/index.html` como entrada independente. `efomm-index-updated.html` é um arquivo de referência fora do build. O HTML legado `public/efomm.html` é copiado para `dist` e redirecionado a `/efomm/` pelo Apache. `scripts/build.mjs` pré-renderiza as páginas React, injeta os metadados de `src/data/seo.json` e gera o sitemap. `public/.htaccess` redireciona aliases e www para os caminhos canônicos. O workflow executa `npm ci`, compila em Node 24 e sincroniza `dist/` para a Hostinger via FTP em pushes na main.
- A inspeção do código e das entradas publicadas pelo build encontrou preferências locais de tema, idioma e tamanho de texto, fontes externas, links e capas de vídeo. A integração de tags, o armazenamento de consentimento e o controle de cookies opcionais ainda precisavam ser implementados. A análise do repositório não verifica injeções externas no servidor.
- Links relevantes estão no cabeçalho e seus painéis, barra flutuante, redes, parceiros, EFOMM, calendário, Plantel Listas, rodapé e Plantel Labs. As comunidades em WhatsApp têm convites distintos. Cosseno, Fênix, Thay Puppin, Inglês Audaz e JP Militares aparecem em indicações ou comunidades. Discord, Telegram, redes sociais gerais, canal de YouTube, editais, e-mail e navegação de seção têm destinos próprios. O subdomínio Plantel Listas e o projeto externo EFOMM ficam fora do escopo de coleta deste site.
- A política de cookies descrevia apenas armazenamento funcional. A política de privacidade previa revisão caso houvesse análise. Os Termos já descreviam links de afiliados e condições de serviços de terceiros.
- Os principais riscos de duplicidade são GTM ou scripts injetados pelo servidor, o `page_view` padrão de configuração do GA4, o histórico da métrica otimizada, callbacks da Meta e âncoras de seção.

## Controle de ativação

O rastreamento está **desativado** por padrão em `src/marketing/config.js` (`TRACKING_ENABLED = false`). Nesse estado, `src/marketing/index.js` não carrega `tracking.js`: nenhum SDK, aviso ou botão de preferências é exibido, e as políticas de Privacidade e de Cookies e os Termos mostram o texto correspondente ao site sem rastreamento. A implementação completa permanece em `tracking.js`, `model.js`, `vendors.js` e `preferences.js`.

Para ativar, após a liberação jurídica, altere a constante para `true` por PR e rode `npm run build`, `node --test` e `node scripts/marketing-browser.mjs`. O teste Chromium lê o mesmo controle: desativado, verifica a ausência de requisições, aviso e cookies; ativado, executa a suíte completa.

## Arquitetura e arquivos

A integração direta atende às duas entradas com os mesmos controles. Cada documento solicita cada SDK de forma assíncrona no máximo uma vez. O módulo só habilita coleta em `https://planteldeduvidas.com.br` e em caminhos públicos conhecidos. A base canônica é usada em `page_location` do Google. O GA4 recebe `send_page_view: false`, Google Signals e sinais de personalização desabilitados. As permissões de anúncios do Google permanecem negadas. A Meta inicializa sem dados de correspondência, desabilita `autoConfig` e o rastreamento de histórico pelo SDK. Cliques são capturados por delegação e a navegação prossegue imediatamente.

O visitante pode aceitar, rejeitar ou salvar escolhas independentes. O registro versionado de preferências dura 180 dias. A sincronização cobre atualizações em outra aba, expiração e restauração do cache de navegação. Ao revogar, o módulo aplica `ga-disable-G-VZG2T659LJ`, devolve `analytics_storage` a `denied`, revoga o consentimento do Pixel e apaga cookies próprios conhecidos e a atribuição da categoria revogada. Nenhum SDK é solicitado enquanto a categoria estiver pendente ou rejeitada. Requisições já iniciadas sob consentimento podem terminar e o histórico de dados dos fornecedores permanece sujeito a seus próprios mecanismos de exclusão.

| Arquivo | Papel |
| --- | --- |
| `index.html`, `efomm/index.html` | Entradas do módulo e política de referrer `strict-origin`. A EFOMM também inclui marcações de contato e parceria. |
| `src/marketing/config.js`, `index.js`, `tracking.js`, `model.js`, `vendors.js` | Consentimento, SDKs, classificação, atribuição e catálogo controlado de valores. |
| `src/marketing/preferences.js`, `preferences.css` | Aviso, botão de reabertura e diálogo de preferências com navegação por teclado. |
| `src/App.jsx`, `src/components/LegalHeader.jsx` | Notificação da volta do calendário à home e tolerância ao bloqueio de armazenamento do tema. |
| `src/components/Footer.jsx`, `SectionParceiros.jsx`, `plantel_Labs/headerLabs.jsx`, `src/pages/PlantelLab.jsx` | Marcações em ações cujo destino, sozinho, é insuficiente para identificar a intenção. |
| `src/pages/PrivacyPage.jsx`, `CookiePolicyPage.jsx`, `TermsPage.jsx` | Finalidades, fornecedores, armazenamento e escolhas opcionais. |
| `src/marketing/model.test.mjs`, `scripts/marketing-browser.mjs` | Testes unitários e verificação em Chromium usando o build local. |

## Catálogo de eventos

| GA4 | Meta | Regra | Parâmetros adicionais |
| --- | --- | --- | --- |
| `page_view` | `PageView` | Uma vez por documento e por mudança de tela entre home, calendário e idiomas. Âncoras de seção não geram outra visualização. | `concurso_id` na EFOMM |
| `clique_grupo_whatsapp` | `clique_grupo_whatsapp` | Link para convite cadastrado, incluindo o convite de JP Militares. | `comunidade_id`; `parceiro_id` quando o grupo tem parceiro identificado |
| `clique_parceiro` | `clique_parceiro` | Abertura de uma indicação, página comercial ou checkout conhecido. | `parceiro_id` |
| `clique_servico` | `clique_servico` | Calendário, guia EFOMM, Plantel Listas, Labs, contato ou proposta de parceria. | `categoria_servico` |

Todos usam `pagina_origem`. Quando houver campanha aprovada, usam `origem_campanha`. A EFOMM e os cliques para seu guia incluem `concurso_id=efomm`. O Google recebe os campos de campanha nativos e URL/referrer normalizados. O catálogo contém IDs como `plantel_psi`, `plantel_sigma`, `efomm_fisica`, `cosseno`, `fenix`, `thay_puppin` e `biblioteca`. Cliques medem interesse. O ingresso, pagamento ou cadastro acontece fora desses eventos.

## UTMs

Use minúsculas, valores estáveis, sem acentos e com palavras separadas por sublinhado. Registre novas combinações em `CAMPAIGNS` no `src/marketing/model.js` antes de distribuir links. A lista de permissões impede que valores digitados livremente, mesmo com formato aparentemente válido, sejam enviados.

| Chave | Uso | Exemplos |
| --- | --- | --- |
| `utm_source` | Rede ou parceiro identificável | `instagram`, `youtube`, `cosseno` |
| `utm_medium` | Canal e tipo de distribuição | `paid_social`, `organic_social`, `community`, `referral` |
| `utm_campaign` | Concurso, objetivo e sequência | `efomm_aquisicao_01`, `efomm_organico_01`, `efomm_parceiros_01` |
| `utm_content` | Variante ou posição | `criativo_01`, `bio`, `divulgacao_01` |
| `utm_term` | Termo de mídia de busca, quando aplicável | Cadastre somente termos genéricos aprovados. As campanhas iniciais dispensam esse campo. |

`https://planteldeduvidas.com.br/?utm_source=instagram&utm_medium=paid_social&utm_campaign=efomm_aquisicao_01&utm_content=criativo_01`

Cada categoria consentida mantém a campanha aprovada em `sessionStorage` na aba. Os destinos dos links permanecem originais. Uma campanha aprovada mais recente substitui a anterior. Identificadores de clique como `fbclid` e `gclid` são removidos da URL ativa antes de carregar SDKs autorizados. Caminhos, fragmentos ou parâmetros fora do catálogo suspendem a coleta para aquela URL. O Pixel também exige referrer vazio, canônico do site ou de origem sem caminho adicional, porque seu SDK pode ler o referrer bruto. Essas restrições reduzem cobertura de atribuição e preservam o acesso ao conteúdo.

## Ajustes nos painéis antes da publicação

- **Google.** Selecione o fluxo web com ID `G-VZG2T659LJ`. Nas opções avançadas de visualizações da métrica otimizada, desmarque detecção por histórico do navegador. Mantenha rolagens e desabilite cliques de saída, pesquisa interna, formulários, downloads e vídeos automáticos. Confira também as configurações de detecção automática da tag e seus destinos conectados. O motivo é impedir duplicidade e coleta de `link_url` e outros valores livres. [Visualizações manuais](https://developers.google.com/analytics/devguides/collection/ga4/views), [Métrica otimizada](https://support.google.com/analytics/answer/9216061)
- **Google.** Mantenha Google Signals, dados fornecidos por usuários e personalização de anúncios desligados. Verifique redaction para e-mails e parâmetros sensíveis como defesa adicional. Se precisar de relatórios exploratórios, crie dimensões de escopo de evento apenas para os IDs controlados. [Configuração da tag](https://developers.google.com/analytics/devguides/collection/ga4/reference/config), [Redação de dados](https://support.google.com/analytics/answer/13544947)
- **Meta.** No conjunto de dados do Pixel `1503225161990724`, confira o vínculo à conta de anúncios correta e restrinja a permissão de tráfego ao domínio autorizado, se disponível. Mantenha correspondência avançada automática, detecção automática e regras da ferramenta de configuração de eventos desabilitadas. Desabilite cookies próprios da Meta se o painel oferecer essa opção compatível com a medição aprovada. Use Eventos de Teste e Pixel Helper após publicação. Mantenha audiências de remarketing, personalização e conversões comerciais fora desta fase. [Meta Pixel](https://www.facebook.com/business/tools/meta-pixel)
- **Publicação.** Confira se os painéis da Hostinger, do GTM e plugins já ativos injetam tags no HTML entregue. A medição direta deve ser a única fonte desses IDs.

## Validação após deploy aprovado

1. Abra um perfil limpo em desktop e em celular real. Em Network e Storage, verifique as sete rotas com JavaScript habilitado e, na home e EFOMM, também sem JavaScript. Procure SDKs, endpoints de eventos, pixels e cookies antes da escolha e após rejeitar. Fontes e demais recursos da interface têm tráfego próprio.
2. Teste somente análise, somente publicidade, aceitação conjunta e alteração nas duas direções. Em abas simultâneas e após recarregar, confira revogação, ausência de novos beacons da categoria revogada e remoção de seus cookies próprios. Inspecione cookies e redirecionamentos reais de SDKs, incluindo interações automáticas após rolar e perder o foco.
3. Use GA4 DebugView/Tempo Real, Meta Eventos de Teste e a aba Network para confirmar uma visualização por documento ou tela virtual, rolagem esperada no GA4 e um único evento por plataforma por clique. Visite âncoras, use voltar/avançar, confirme navegação entre React e EFOMM e confira os links de parceiros, cupons e convites originais.
4. Valide UTMs aprovadas e atribuição ao cruzar páginas. Use valores sentinela sintéticos para confirmar que querystrings, referrers, convites, contatos, IDs de clique e dados indevidos ficam fora das cargas úteis. Confirme alias, canonical, sitemap, robots, tags duplicadas e rejeição de coleta em previews.

## Rollback

Após autorização, publique novamente o artefato completo da revisão anterior pelo fluxo normal de deploy. Restaure HTML e assets em conjunto e confirme que URLs, canonical e sitemap voltaram à revisão esperada. Verifique no navegador que os SDKs deixaram de ser solicitados. A chave local versionada é ignorada pela revisão anterior. O rollback não elimina eventos já recebidos nem cookies existentes no navegador. Se for necessária uma limpeza ativa em rollback, publique uma revisão de desativação que mantenha o controle de preferências e expire os cookies conhecidos, sem carregar tags.

## Testes locais

| Verificação | Resultado |
| --- | --- |
| `npm run build` | Passou em Node 24.22.1. O aviso SSR para `/images/background-tech.webp` também apareceu no build de HEAD. |
| `node --test` | 7 testes passaram, incluindo três casos novos para consentimento, dados de URL e classificação de cliques. |
| `node scripts/marketing-browser.mjs` | Chromium testa as sete rotas canônicas, o fluxo móvel, bloqueio antes da escolha e após rejeição, consentimentos separados, revogação entre abas, visualizações, cliques, campanhas e cookies simulados. O cenário JavaScript desligado, a origem local, a volta do calendário e a Meta isolada também são verificados. Passou em quatro execuções consecutivas (Playwright 1.61.1). |
| Comparação com o build de HEAD | As oito páginas HTML conservaram títulos, canonical, metadados, JSON-LD e links originais. Sitemap, robots e `.htaccess` são idênticos. |
| `npm run lint` | Sete erros preexistentes em Header, SectionProfessores, headerLabs, footerLabs e PlantelLab. A revisão HEAD tinha oito erros. O ajuste da leitura do tema eliminou o erro de App. |
| `git diff --check` | Passou. |

O teste de navegador necessita de Playwright e Chromium locais e lê `dist/` após o build. Se o Playwright estiver instalado fora deste projeto, use `PLANTEL_PLAYWRIGHT` com o caminho absoluto de sua entrada ESM e, se necessário, `PLANTEL_CHROMIUM` com o executável do Chromium. O script intercepta todas as requisições e fornece SDKs simulados. A validação de produção segue pendente de publicação aprovada.

## Riscos e pendências

- Antes de publicar, validar com assessoria jurídica a mensuração publicitária em um site educacional acessível a crianças e adolescentes, a base legal aplicável e o melhor interesse desse público. Confirmar também transparência sobre os fornecedores, retenção, transferências internacionais e como atender revogação e exclusão. A interface não solicita idade. Consentimento na interface não substitui essa avaliação. [LGPD, art. 14](https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm), [Guias da ANPD](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes)
- Reprodução local com stubs verifica o contrato da integração. A coleta real, cookies remotos, o comportamento automático dos SDKs, a efetividade dos ajustes dos painéis e as regras de servidor exigem validação pós-deploy. Bloqueadores, falhas de rede e cliques antes de o SDK terminar de carregar reduzem contagens. A métrica otimizada de rolagem depende do documento e da configuração do Google.
- `npm ci` reportou 14 vulnerabilidades na árvore instalada a partir do lockfile existente. Nenhuma dependência foi adicionada por esta implementação.
