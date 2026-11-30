const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const ts = require('typescript');
const React = require('react');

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
const contentDate = loadSource('src/lib/contentDate.ts');
const blogContent = loadSource('src/lib/blogContent.ts', { '@/lib/cmsText': cms });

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
    '@/lib/contentDate': contentDate,
    '@/lib/blogContent': blogContent,
    '@/lib/countrySeoTitles': { getCountrySeoTitle: () => undefined },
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

module.exports = { cms, loadSource, fixture, routeMocks };
