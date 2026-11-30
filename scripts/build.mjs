import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const { origin, organization, pages } = JSON.parse(
  await readFile(new URL('../src/data/seo.json', import.meta.url), 'utf8'),
);
const home = origin + '/';
const organizationId = home + '#organization';
const websiteId = home + '#website';
const escape = value => value.replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);

function metadata(page) {
  const url = origin + page.path;
  const graph = [
    { '@type': 'Organization', ...organization, '@id': organizationId, url: home, logo: origin + organization.logo },
    { '@type': 'WebSite', '@id': websiteId, url: home, name: organization.name, publisher: { '@id': organizationId } },
    { '@type': 'WebPage', '@id': url + '#webpage', url, name: page.title, description: page.description,
      inLanguage: 'pt-BR', isPartOf: { '@id': websiteId }, about: { '@id': organizationId } },
  ];
  if (page.path !== '/') {
    const breadcrumbId = url + '#breadcrumb';
    graph[2].breadcrumb = { '@id': breadcrumbId };
    graph.push({ '@type': 'BreadcrumbList', '@id': breadcrumbId, itemListElement: [
      { '@type': 'ListItem', position: 1, name: pages[0].label, item: home },
      { '@type': 'ListItem', position: 2, name: page.label, item: url },
    ] });
  }

  const title = escape(page.title);
  const description = escape(page.description);
  const schema = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c');
  return [
    '<title>' + title + '</title>',
    '<meta name="description" content="' + description + '">',
    '<link rel="canonical" href="' + url + '">',
    '<meta name="robots" content="index, follow, max-image-preview:large">',
    '<meta property="og:type" content="website">',
    '<meta property="og:locale" content="pt_BR">',
    '<meta property="og:site_name" content="' + escape(organization.name) + '">',
    '<meta property="og:title" content="' + title + '">',
    '<meta property="og:description" content="' + description + '">',
    '<meta property="og:url" content="' + url + '">',
    '<meta property="og:image" content="' + origin + '/images/plantel-comunidades.webp">',
    '<script type="application/ld+json">' + schema + '</script>',
  ].join('\n    ');
}

const serverDirectory = await mkdtemp(join(tmpdir(), 'plantel-render-'));
try {
  await build({ build: { manifest: true } });
  await build({
    publicDir: false,
    ssr: { noExternal: true },
    build: { ssr: 'src/entry-server.jsx', outDir: serverDirectory, emptyOutDir: true, rollupOptions: { input: 'src/entry-server.jsx', output: { entryFileNames: 'render.mjs', chunkFileNames: '[name]-[hash].mjs' } } },
  });
  const { render } = await import(pathToFileURL(join(serverDirectory, 'render.mjs')));
  const manifest = JSON.parse(await readFile('dist/.vite/manifest.json', 'utf8'));
  const pageModules = {
    '/youtube': 'YouTubePage', '/plantellabs': 'PlantelLab', '/privacidade': 'PrivacyPage',
    '/termos-de-uso': 'TermsPage', '/politica-de-cookies': 'CookiePolicyPage',
  };
  function stylesFor(module) {
    const entry = manifest[module];
    return [...(entry.css ?? []), ...(entry.imports ?? []).flatMap(stylesFor)];
  }
  const template = await readFile('dist/index.html', 'utf8');
  const sitemap = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'];
  for (const page of pages) {
    const efomm = page.path === '/efomm/';
    const file = page.path === '/' ? 'index.html' : efomm ? 'efomm/index.html' : page.path.slice(1) + '.html';
    const markup = efomm ? '' : await render(page.path);
    const html = efomm ? await readFile('dist/' + file, 'utf8') :
      template.replace('<div id="root"></div>', () => '<div id="root">' + markup + '</div>');
    const component = pageModules[page.path];
    const styles = component ? [...new Set(stylesFor('src/pages/' + component + '.jsx'))] : [];
    const links = styles.map(style => '<link rel="stylesheet" href="/' + style + '">').join('\n    ');
    await writeFile('dist/' + file, html.replace('<!--seo-->', () => metadata(page) + '\n    ' + links));
    sitemap.push('  <url><loc>' + escape(origin + page.path) + '</loc></url>');
  }
  await writeFile('dist/sitemap.xml', sitemap.concat('</urlset>', '').join('\n'));
  await rm('dist/.vite/manifest.json');
} finally {
  await rm(serverDirectory, { recursive: true, force: true });
}
