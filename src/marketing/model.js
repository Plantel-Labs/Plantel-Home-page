export const ORIGIN = 'https://planteldeduvidas.com.br';
export const CONSENT_KEY = 'plantel-marketing-consent-v1';
export const CONSENT_DURATION = 180 * 24 * 60 * 60 * 1000;
export const DENIED = { analytics: false, advertising: false };

const routes = new Map([
  ['/', '/'], ['/index.html', '/'],
  ['/efomm', '/efomm/'], ['/efomm/index.html', '/efomm/'], ['/efomm.html', '/efomm/'],
  ['/youtube', '/youtube'], ['/plantellabs', '/plantellabs'], ['/plantel-labs', '/plantellabs'],
  ['/plantellab', '/plantellabs'], ['/plantel-lab', '/plantellabs'],
  ['/privacidade', '/privacidade'], ['/politica-de-privacidade', '/privacidade'],
  ['/termos', '/termos-de-uso'], ['/termos-de-uso', '/termos-de-uso'],
  ['/cookies', '/politica-de-cookies'], ['/politica-de-cookies', '/politica-de-cookies'],
]);

export function publicPath(pathname) {
  return routes.get(pathname.replace(/\/$|\.html$/g, '') || '/') ?? routes.get(pathname);
}

export function pagePath({ pathname, hash }) {
  const path = publicPath(pathname);
  return path === '/' && ['#calendario', '#idiomas'].includes(hash) ? path + hash : path;
}

export function readConsent(raw, now = Date.now()) {
  try {
    const choice = JSON.parse(raw);
    if (typeof choice?.analytics === 'boolean' && typeof choice.advertising === 'boolean'
      && choice.expires > now && choice.expires <= now + CONSENT_DURATION) return choice;
  } catch { /* Invalid or unavailable storage. */ }
  return null;
}

// Campaigns are registered here before links go live. Never forward arbitrary UTM strings.
export const CAMPAIGNS = {
  efomm_aquisicao_01: {
    origins: ['instagram:paid_social', 'facebook:paid_social'],
    content: ['criativo_01', 'criativo_02'],
  },
  efomm_organico_01: {
    origins: ['instagram:organic_social', 'youtube:organic_social', 'whatsapp:community'],
    content: ['bio', 'post_01', 'video_01', 'grupo_01'],
  },
  efomm_parceiros_01: {
    origins: ['cosseno:referral', 'fenix:referral', 'thay_puppin:referral', 'ingles_audaz:referral'],
    content: ['divulgacao_01'],
  },
};

export function readCampaign(query) {
  const source = query.get('utm_source');
  const medium = query.get('utm_medium');
  const name = query.get('utm_campaign');
  const campaign = Object.hasOwn(CAMPAIGNS, name) && CAMPAIGNS[name];
  if (!campaign || !campaign.origins.includes(source + ':' + medium)) return null;
  const result = { source, medium, name };
  const content = query.get('utm_content');
  const term = query.get('utm_term');
  if (campaign.content.includes(content)) result.content = content;
  if (campaign.terms?.includes(term)) result.term = term;
  return result;
}

const clickIds = new Set(['fbclid', 'gclid', 'gbraid', 'wbraid', 'dclid', 'msclkid']);
const knownHashes = new Set([
  '', '#top', '#main', '#sobre', '#como-funciona', '#comunidades', '#redes', '#efomm',
  '#parceiros', '#plantel-labs', '#calendario', '#idiomas', '#plantel-listas',
  '#concurso', '#disciplinas', '#plantel', '#cupons', '#projetos', '#time', '#contato',
  '#responsavel', '#dados', '#finalidades', '#compartilhamento', '#direitos', '#conceito',
  '#uso-atual', '#preferencias', '#terceiros', '#controle', '#aceitacao', '#conteudo',
  '#responsabilidade', '#uso', '#redes-sociais', '#retencao', '#menores', '#alteracoes',
  '#mudancas', '#informacoes', '#afiliados', '#privacidade',
]);

export function safeTrackingUrl(input, locales) {
  const url = new URL(input);
  if (url.origin !== ORIGIN || !publicPath(url.pathname) || !knownHashes.has(url.hash)) return null;
  for (const key of clickIds) {
    if (url.searchParams.has(key)) url.searchParams.delete(key);
  }
  const campaign = readCampaign(url.searchParams);
  const fields = { utm_source: 'source', utm_medium: 'medium', utm_campaign: 'name', utm_content: 'content', utm_term: 'term' };
  for (const [key, value] of url.searchParams) {
    if (url.searchParams.getAll(key).length > 1) return null;
    if (key === 'lang' && locales.includes(value)) continue;
    if (!Object.hasOwn(fields, key) || campaign?.[fields[key]] !== value) return null;
  }
  return url;
}

export function safeReferrer(value) {
  if (!value) return '';
  try {
    const url = new URL(value);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return '';
    return url.origin === ORIGIN && publicPath(url.pathname)
      ? ORIGIN + publicPath(url.pathname) : url.origin + '/';
  } catch {
    return '';
  }
}

const communities = new Map([
  ['/KMwYVUctbqh1sPtlhcs3ip', 'plantel_psi'],
  ['/G8CA8y1gvKlJ7I4tKMO7dZ', 'plantel_sigma'],
  ['/DFre6T6TjbnGxSiY6zM0jS', 'efomm_fisica'],
  ['/Gj5x1HQWkUlHltIBxraFBh', 'efomm_ingles'],
  ['/JG52SLYtHNh2dRJDVtoLco', 'efomm_comunidade'],
]);

const partnerSites = new Map([
  ['cosseno.com', 'cosseno'], ['fenixconcursosmilitares.com.br', 'fenix'],
]);
const serviceSites = new Map([
  ['plantellistas.planteldeduvidas.com.br', 'biblioteca'],
  ['plantel-efomm.vercel.app', 'guia_concurso'],
]);
const services = new Set(['contato', 'parceria', 'biblioteca', 'guia_concurso', 'calendario', 'laboratorio']);
const partners = new Set(['cosseno', 'fenix', 'thay_puppin', 'ingles_audaz']);

export function classifyClick(anchor, from) {
  const { marketingService, marketingPartner } = anchor.dataset;
  if (services.has(marketingService)) return ['clique_servico', { categoria_servico: marketingService }];
  if (partners.has(marketingPartner)) return ['clique_parceiro', { parceiro_id: marketingPartner }];
  if (!anchor.href) return null;

  const url = new URL(anchor.href);
  const host = url.hostname;
  const community = host === 'chat.whatsapp.com' && communities.get(url.pathname);
  if (community) return ['clique_grupo_whatsapp', { comunidade_id: community,
    ...(community === 'efomm_fisica' ? { parceiro_id: 'jp_militares' } : {}),
  }];
  const partner = partnerSites.get(host)
    || (host === 'pay.kiwify.com.br' && ['/OyFUYjX', '/ctsiQfg', '/Vb6d4Sk'].includes(url.pathname) && 'thay_puppin');
  if (partner) return ['clique_parceiro', { parceiro_id: partner }];
  const service = serviceSites.get(host) || (url.origin === ORIGIN && (
    (publicPath(url.pathname) === '/efomm/' && from !== '/efomm/' && 'guia_concurso')
    || (publicPath(url.pathname) === '/plantellabs' && from !== '/plantellabs' && 'laboratorio')
    || (publicPath(url.pathname) === '/' && url.hash === '#calendario' && from !== '/#calendario' && 'calendario')
  ));
  return service ? ['clique_servico', { categoria_servico: service }] : null;
}
