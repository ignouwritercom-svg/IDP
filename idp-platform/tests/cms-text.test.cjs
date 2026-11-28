const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

// Run the actual server routes with in-memory CMS records; no production DB needed.
function loadSource(relative, mocks = {}) {
  const filename = path.resolve(__dirname, '..', relative);
  const output = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  }).outputText;
  const module = { exports: {} };
  const sourceRequire = createRequire(filename);
  const localRequire = id => {
    if (id === 'entities' || id.startsWith('entities/')) {
      throw new Error('CMS text rendering must not require an external entity decoder');
    }
    return Object.hasOwn(mocks, id) ? mocks[id] : sourceRequire(id);
  };
  new Function('require', 'module', 'exports', output)(localRequire, module, module.exports);
  return module.exports;
}

const cms = loadSource('src/lib/cmsText.ts');

test('decodes named, decimal, hexadecimal and repeatedly encoded CMS text', () => {
  assert.equal(cms.decodeCmsText('Rules &amp; IDP &#38; &#x26;'), 'Rules & IDP & &');
  assert.equal(cms.decodeCmsText('Cura&ccedil;ao &ndash; &ldquo;IDP&rdquo;'), 'Curaçao – “IDP”');
  assert.equal(cms.decodeCmsText('Rules &amp;amp; IDP &amp;#x2014; permits'), 'Rules & IDP — permits');
  assert.equal(cms.decodeCmsText('AT&T / 20% / &unknown; / &#x110000;'), 'AT&T / 20% / &unknown; / \uFFFD');
});

test('decodes the complete checked-in HTML named-reference table without an external decoder', () => {
  const named = require('../src/lib/htmlNamedEntities.json');
  assert.equal(Object.keys(named).length, 2125);
  for (const [name, expected] of Object.entries(named)) {
    assert.equal(cms.decodeCmsText(`&${name};`), expected, name);
  }
  assert.equal(cms.decodeCmsText('&constructor; &toString; &AMP; &Amp;'), '&constructor; &toString; & &Amp;');
  assert.equal(cms.decodeCmsText('AT&T and &amp without semicolons'), 'AT&T and &amp without semicolons');
});

test('handles supplementary Unicode, invalid code points and legacy numeric references', () => {
  assert.equal(cms.decodeCmsText('&#x1F697; &#128663;'), '\u{1F697} \u{1F697}');
  assert.equal(cms.decodeCmsText('&#0; &#55296; &#xDFFF; &#1114112;'), '\uFFFD \uFFFD \uFFFD \uFFFD');
  assert.equal(cms.decodeCmsText('&#128; &#x93;IDP&#x94; &#151;'), '\u20AC \u201CIDP\u201D \u2014');
});

test('removes Markdown heading markers while preserving legitimate hashes and spacing', () => {
  assert.equal(cms.normalizeCmsTitle('  ### Argentina Driving &amp; IDP ###  '), 'Argentina Driving & IDP');
  assert.equal(cms.normalizeCmsTitle('&num; Argentina &amp; IDP'), 'Argentina & IDP');
  for (const title of ['C# driving tools', '#1 IDP guide', 'Route #5', 'Keep a # tag']) {
    assert.equal(cms.normalizeCmsTitle(title), title);
  }
  assert.equal(cms.normalizeCmsHeadingText('# Rules &amp; '), 'Rules & ');
});

test('normalizes display fields immutably and preserves raw HTML, URLs and nulls', () => {
  const original = {
    title: '# Rules &amp; IDP', seoTitle: '## IDP &#38; rules',
    seoDescription: 'Quotes &quot;here&quot;', excerpt: null, category: 'Travel &amp; Driving',
    content: '<h2>Terms &amp; rules</h2>', canonicalUrl: 'https://example.com/?a=1&amp;b=2',
  };
  const result = cms.normalizeCmsEntry(original);
  assert.equal(result.title, 'Rules & IDP');
  assert.equal(result.seoTitle, 'IDP & rules');
  assert.equal(result.seoDescription, 'Quotes "here"');
  assert.equal(result.category, 'Travel & Driving');
  assert.equal(result.excerpt, null);
  assert.equal(result.content, original.content);
  assert.equal(result.canonicalUrl, original.canonicalUrl);
  assert.equal(original.title, '# Rules &amp; IDP');
  assert.deepEqual(cms.normalizeCmsEntry({ title: 'No entities' }), { title: 'No entities' });
});

const fixture = overrides => ({
  id: 'fixture', slug: 'idp-argentina-complete-guide', isActive: true, status: 'PUBLISHED',
  title: '# Argentina Complete Driving &amp; IDP Guide', seoTitle: '## Argentina &#38; IDP',
  seoDescription: 'Rules &amp;amp; documents', excerpt: 'Permits &#38; travel',
  content: JSON.stringify({ type: 'doc', content: [
    { type: 'heading', attrs: { level: 2 }, content: [
      { type: 'text', text: '# Rules &amp; ' },
      { type: 'text', text: 'tips &#x2014; documents', marks: [{ type: 'bold' }] },
    ] },
  ] }),
  publishedAt: new Date('2026-07-13'), createdAt: new Date('2026-07-13'),
  updatedAt: new Date('2026-07-13'), category: 'Travel &amp; Driving', tags: '',
  ...overrides,
});

function routeMocks(record) {
  const queries = [];
  const empty = () => null;
  return {
    '@/lib/cmsText': cms,
    '@/lib/prisma': { queries, prisma: {
      page: { findUnique: async () => record },
      blog: { findUnique: async () => record, findFirst: async () => record, findMany: async args => { queries.push(args); return []; } },
      country: { findFirst: async () => ({ requiresPhysical: false }) },
    } },
    '@/lib/dbRetry': { withDbRetry: fn => fn() },
    '@/components/Header': { Header: empty },
    '@/components/Footer': { Footer: empty },
    '@/components/ApplyCTACard': { ApplyCTACard: empty },
    '@/components/country-explorer/CountryExplorer': { CountryDetailEnhancements: empty },
    '@/components/country-explorer/profiles': { getCountryProfile: () => ({ key: 'argentina' }) },
    '@/components/JsonLd': { CustomStructuredData: empty },
    '@/components/blog/AuthorBox': { AuthorBox: empty },
    '@/lib/utils': { getBlogAuthor: () => 'DIA' },
    '@clerk/nextjs/server': { auth: () => { throw new Error('Published pages must not need auth'); } },
    'next/navigation': { notFound: () => { throw new Error('Unexpected 404'); } },
    'next/link': ({ href, children }) => React.createElement('a', { href }, children),
    'next/image': ({ src, alt }) => React.createElement('img', { src, alt }),
    'next/script': ({ strategy, ...props }) => React.createElement('script', props),
  };
}

for (const route of ['src/app/[slug]/page.tsx', 'src/app/blog/[slug]/page.tsx']) {
  test(`${route}: real hero, rich heading, metadata and JSON-LD render decoded text`, async () => {
    const mocks = routeMocks(fixture());
    const page = loadSource(route, mocks);
    const props = { params: Promise.resolve({ slug: 'idp-argentina-complete-guide' }) };
    const meta = await page.generateMetadata(props);
    assert.equal(meta.title, 'Argentina & IDP');
    assert.equal(meta.openGraph.title, 'Argentina & IDP');
    assert.equal(meta.twitter.title, 'Argentina & IDP');
    assert.equal(meta.description, 'Rules & documents');
    const html = renderToStaticMarkup(await page.default(props));
    assert.match(html, /<h1[^>]*>Argentina Complete Driving &amp; IDP Guide<\/h1>/);
    assert.match(html, /<h2>Rules &amp; <strong>tips — documents<\/strong><\/h2>/);
    assert.doesNotMatch(html, /&amp;amp;|&#38;|&#x2014;/);
    const json = JSON.parse(html.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1]);
    assert.equal(json.name || json.headline, 'Argentina Complete Driving & IDP Guide');
    if (route.includes('/blog/')) {
      assert.equal(mocks['@/lib/prisma'].queries[0].where.category, 'Travel &amp; Driving');
    }
  });

  test(`${route}: decoded markup stays text and cannot break out of JSON-LD`, async () => {
    const text = '&lt;/script&gt;&lt;img src=x onerror=alert(1)&gt; &amp; IDP';
    const record = fixture({ title: text, content: JSON.stringify({ type: 'doc', content: [
      { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text }] },
    ] }) });
    const page = loadSource(route, routeMocks(record));
    const html = renderToStaticMarkup(await page.default({ params: Promise.resolve({ slug: record.slug }) }));
    assert.doesNotMatch(html, /<img src=x/);
    assert.match(html, /&lt;\/script&gt;&lt;img src=x onerror=alert\(1\)&gt; &amp; IDP/);
    assert.equal((html.match(/<\/script>/g) || []).length, 1);
    const json = JSON.parse(html.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1]);
    assert.equal(json.name || json.headline, '</script><img src=x onerror=alert(1)> & IDP');
  });

  test(`${route}: existing raw HTML article and encoded link attributes are unchanged`, async () => {
    const content = '<h2>Rules &amp; documents</h2><a href="/guide?a=1&amp;b=2">Guide</a>';
    const page = loadSource(route, routeMocks(fixture({ content })));
    const html = renderToStaticMarkup(await page.default({ params: Promise.resolve({ slug: 'idp-argentina-complete-guide' }) }));
    assert.ok(html.includes(content));
  });
}

for (const [source, name, prop] of [
  ['src/components/BlogClientPage.tsx', 'BlogClientPage', 'initialBlogs'],
  ['src/components/KnowMoreClientPage.tsx', 'KnowMoreClientPage', 'initialPages'],
]) {
  test(`${name}: listing cards render the same decoded titles as article pages`, () => {
    const Component = loadSource(source, routeMocks(fixture()))[name];
    const html = renderToStaticMarkup(React.createElement(Component, { [prop]: [fixture()] }));
    assert.match(html, /Argentina Complete Driving &amp; IDP Guide/);
    assert.doesNotMatch(html, /# Argentina|&amp;amp;/);
  });
}

test('shared site SEO metadata decodes browser, Open Graph and Twitter text', async () => {
  const { getSeoMetadata } = loadSource('src/lib/seo.ts', {
    '@/lib/cmsText': cms,
    '@/lib/prisma': { prisma: { seoMeta: { findUnique: async () => ({
      title: '# Terms &amp; Conditions', description: 'Rules &#38; documents',
      ogTitle: '## Travel &amp;amp; IDP', ogDescription: 'Roads &mdash; guidance',
    }) } } },
  });
  const meta = await getSeoMetadata('terms');
  assert.equal(meta.title.absolute, 'Terms & Conditions');
  assert.equal(meta.description, 'Rules & documents');
  assert.equal(meta.openGraph.title, 'Travel & IDP');
  assert.equal(meta.twitter.description, 'Roads — guidance');
});

test('country card excerpts remove stored markup and decode entities before truncation', async () => {
  const { getCountryGuides } = loadSource('src/lib/countryGuides.ts', {
    '@/lib/cmsText': cms,
    '@/lib/dbRetry': { withDbRetry: fn => fn() },
    '@/lib/prisma': { prisma: {
      page: { findMany: async () => [{ slug: 'idp-argentina-complete-guide',
        seoDescription: '<style>hidden</style><b>Rules &amp;amp; documents</b>&nbsp; for Argentina' }] },
      country: { findMany: async () => [] },
    } },
  });
  const guides = await getCountryGuides();
  assert.equal(guides[0].description, 'Rules & documents for Argentina');
});
