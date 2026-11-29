const { test } = require('node:test');
const assert = require('node:assert/strict');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { cms, loadSource, fixture, routeMocks } = require('./cms-test-helpers.cjs');

test('production auth context is present during SSR instead of wrapping the page after a timer', () => {
  let providers = 0;
  const sdk = {
    ClerkProvider: ({ children }) => { providers++; return React.createElement('div', { 'data-sdk': 'ready' }, children); },
  };
  const { ClerkProvider } = loadSource('src/lib/clerk.tsx', { '@clerk/nextjs': sdk });
  const html = renderToStaticMarkup(React.createElement(ClerkProvider, null, React.createElement('h1', null, 'Existing heading')));
  assert.equal(providers, 1);
  assert.match(html, /data-sdk="ready"/);
  assert.match(html, /<h1>Existing heading<\/h1>/);
});

test('production auth hooks and user controls forward the actual SDK state', () => {
  const auth = { userId: 'signed-in-user', isLoaded: true };
  const user = { user: { id: 'signed-in-user' }, isLoaded: true };
  const module = loadSource('src/lib/clerk.tsx', { '@clerk/nextjs': {
    useAuth: () => auth, useUser: () => user,
    UserButton: () => React.createElement('button', null, 'Account'),
  } });
  assert.equal(module.useAuth(), auth);
  assert.equal(module.useUser(), user);
  assert.equal(renderToStaticMarkup(React.createElement(module.UserButton)), '<button>Account</button>');
});

test('country card images are native lazy images instead of eager flag preloads and CSS photo URLs', () => {
  const profiles = loadSource('src/components/country-explorer/profiles.ts');
  const explorer = loadSource('src/components/country-explorer/CountryExplorer.tsx', { './profiles': profiles });
  const guides = profiles.COUNTRY_PROFILES.map(p => ({ slug:p.slug, name:p.name, description:`Documents for ${p.name}.` }));
  const html = renderToStaticMarkup(React.createElement(explorer.CountryDirectory, { guides }));
  const flags = html.match(/<img[^>]*class="cg-flag"[^>]*>/g) || [];
  assert.equal(flags.length, 113);
  assert.ok(flags.every(img => img.includes('loading="lazy"') && img.includes('decoding="async"')));
  const photos = html.match(/<img[^>]*class="cg-card-photo"[^>]*>/g) || [];
  assert.ok(photos.length > 0);
  assert.ok(photos.every(img => img.includes('loading="lazy"') && img.includes('width="640"') && img.includes('height="320"')));
  assert.doesNotMatch(html, /background-image:[^;]*url\(/);
  assert.ok(html.includes('/idp-greece-complete-guide'));
});

function memoize(fn) {
  const values = new Map();
  return (...args) => {
    const key = JSON.stringify(args);
    if (!values.has(key)) values.set(key, fn(...args));
    return values.get(key);
  };
}

test('CMS metadata and article share their database read within a request', async () => {
  const record = fixture();
  const mocks = routeMocks(record);
  let reads = 0;
  mocks.react = { ...React, cache: memoize };
  mocks['@/lib/prisma'].prisma.page.findUnique = async () => { reads++; return record; };
  const route = loadSource('src/app/[slug]/page.tsx', mocks);
  const props = { params: Promise.resolve({ slug: record.slug }) };
  await route.generateMetadata(props);
  const html = renderToStaticMarkup(await route.default(props));
  assert.equal(reads, 1);
  assert.match(html, /Argentina Complete Driving/);
});

test('SEO metadata and homepage JSON-LD can reuse a single SEO record read', async () => {
  let reads = 0;
  const record = { title:'Home title', description:'Home description' };
  const seo = loadSource('src/lib/seo.ts', {
    react: { ...React, cache:memoize }, '@/lib/cmsText':cms,
    '@/lib/prisma':{prisma:{seoMeta:{findUnique:async()=>{reads++;return record;}}}},
  });
  assert.equal((await seo.getSeoMetadata('home')).title.absolute, record.title);
  assert.equal(await seo.getSeoRecord('home'), record);
  assert.equal(reads, 1);
});

test('editorial dates are stable across visitor timezones, including month boundaries', () => {
  const { formatContentDate } = loadSource('src/lib/contentDate.ts');
  const previousTZ = process.env.TZ;
  try {
    for (const timezone of ['UTC', 'Asia/Kolkata', 'America/Los_Angeles']) {
      process.env.TZ = timezone;
      assert.equal(formatContentDate('2026-06-30T20:00:00Z'), '30 Jun 2026', timezone);
      assert.equal(formatContentDate('2026-06-30T20:00:00Z', 'month'), 'Jun 2026', timezone);
      assert.equal(formatContentDate('invalid'), '');
    }
  } finally {
    if (previousTZ === undefined) delete process.env.TZ; else process.env.TZ = previousTZ;
  }
});
