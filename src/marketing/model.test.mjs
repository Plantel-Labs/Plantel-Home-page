import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ORIGIN, CONSENT_DURATION, readConsent, readCampaign, safeTrackingUrl, safeReferrer, pagePath, classifyClick,
} from './model.js';

test('consent requires both booleans and a valid deadline', () => {
  const now = 1000;
  const choice = { analytics: true, advertising: false, expires: now + CONSENT_DURATION };
  assert.deepEqual(readConsent(JSON.stringify(choice), now), choice);
  assert.equal(readConsent(JSON.stringify(choice), choice.expires), null);
  assert.equal(readConsent('{"analytics":true}', now), null);
  assert.equal(readConsent('corrupt', now), null);
});

test('approved campaign and page context exclude unrestricted URL data', () => {
  const query = 'utm_source=instagram&utm_medium=paid_social&utm_campaign=efomm_aquisicao_01&utm_content=criativo_01';
  assert.deepEqual(readCampaign(new URLSearchParams(query)), {
    source: 'instagram', medium: 'paid_social', name: 'efomm_aquisicao_01', content: 'criativo_01',
  });
  assert.equal(safeTrackingUrl(ORIGIN + '/?' + query + '&fbclid=opaque', []).search, '?' + query);
  for (const url of [
    ORIGIN + '/?email=reader%40example.test',
    ORIGIN + '/?' + query + '&utm_term=reader%40example.test',
    ORIGIN + '/?' + query + '&utm_source=instagram',
    ORIGIN + '/?utm_campaign=constructor',
    ORIGIN + '/#reader@example.test',
    'https://plantellistas.planteldeduvidas.com.br/',
    'http://localhost/',
  ]) assert.equal(safeTrackingUrl(url, []), null, url);
  assert.equal(safeReferrer('https://example.test/private?email=personal'), 'https://example.test/');
  assert.equal(pagePath(new URL(ORIGIN + '/#calendario')), '/#calendario');
  assert.equal(pagePath(new URL(ORIGIN + '/efomm/index.html#parceiros')), '/efomm/');
});

test('click telemetry uses stable IDs for actual mapped destinations', () => {
  const link = (href, dataset = {}) => ({ href, dataset });
  assert.deepEqual(classifyClick(link('https://chat.whatsapp.com/KMwYVUctbqh1sPtlhcs3ip?mode=ac_t'), '/'), [
    'clique_grupo_whatsapp', { comunidade_id: 'plantel_psi' },
  ]);
  assert.deepEqual(classifyClick(link('https://pay.kiwify.com.br/OyFUYjX?afid=token'), '/'), [
    'clique_parceiro', { parceiro_id: 'thay_puppin' },
  ]);
  assert.deepEqual(classifyClick(link(ORIGIN + '/efomm/'), '/'), [
    'clique_servico', { categoria_servico: 'guia_concurso' },
  ]);
  assert.equal(classifyClick(link('https://chat.whatsapp.com/unregistered'), '/'), null);
  assert.equal(classifyClick(link('https://example.test/', { marketingPartner: 'user@example.test' }), '/'), null);
});
