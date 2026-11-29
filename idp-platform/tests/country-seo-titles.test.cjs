const { test } = require('node:test');
const assert = require('node:assert/strict');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { loadSource, fixture, routeMocks } = require('./cms-test-helpers.cjs');
const entries = require('../src/lib/countrySeoTitles.json');
const approved = Object.fromEntries(Object.entries(entries).map(([slug, entry]) => [slug, entry.title]));
const baseline = Object.fromEntries(Object.entries(entries).map(([slug, entry]) => [slug, entry.previousTitle]));
const policy = loadSource('src/lib/countrySeoTitles.ts');
const { COUNTRY_PROFILES } = loadSource('src/components/country-explorer/profiles.ts');

// Research holds from the approved review scope. They must not acquire overrides.
const heldCountries = [
  'andorra','armenia','bahrain','bangladesh','bulgaria','ecuador','faroe-islands',
  'finland','georgia','iraq','luxembourg','mongolia','nepal','north-korea','oman',
  'pakistan','qatar','russia','san-marino','saudi-arabia','slovakia','south-korea',
  'sweden','tajikistan','timor-leste','turkmenistan','ukraine','uzbekistan',
  'vatican-city','yemen',
];

function harness(record) {
  const mocks = routeMocks(record);
  mocks['@/lib/countrySeoTitles'] = policy;
  let current = record;
  mocks['@/lib/prisma'].prisma.page.findUnique = async () => current;
  return {
    route: loadSource('src/app/[slug]/page.tsx', mocks),
    setRecord: next => { current = next; },
  };
}
const props = slug => ({ params: Promise.resolve({ slug }) });

test('the explicit allowlist covers exactly 83 known guides and excludes all 30 holds', () => {
  assert.equal(COUNTRY_PROFILES.length, 113);
  assert.equal(Object.keys(approved).length, 83);
  assert.equal(heldCountries.length, 30);
  const slugs = new Set(COUNTRY_PROFILES.map(c => c.slug));
  for (const slug of Object.keys(approved)) {
    assert.ok(slugs.has(slug), slug);
    assert.match(slug, /^idp-[a-z-]+-complete-guide$/);
    assert.equal(typeof policy.getCountrySeoTitle(slug, baseline[slug] || "CMS original"), 'string');
  }
  for (const country of heldCountries) {
    assert.equal(policy.getCountrySeoTitle(`idp-${country}-complete-guide`, baseline[`idp-${country}-complete-guide`] || "CMS original"), undefined, country);
  }
});

test('approved titles are unique, readable and preserve the selected intent exceptions', () => {
  assert.equal(new Set(Object.values(approved).map(s => s.toLowerCase())).size, 83);
  for (const title of Object.values(approved)) {
    assert.equal(title, title.trim());
    assert.doesNotMatch(title, /&(?:amp|quot|#\d+|#x[0-9a-f]+);|^#|Do You Need|Everything You Need|Complete Driving Guide|Essential Travel Information/i);
  }
  const examples = {
    greece: 'Driving in Greece: International Driving Permit (IDP) Requirements',
    india: 'International Driving License India: Fees & Requirements',
    uk: 'UK International Driving Permit: Types & Requirements',
    china: 'Driving in China: IDP Restrictions & Temporary Permits',
    japan: 'Driving in Japan: 1949 International Driving Permit Requirements',
    vietnam: 'Driving in Vietnam: 1968 International Driving Permit Requirements',
    'sri-lanka': 'Driving in Sri Lanka: IDP & Local Permit Requirements',
    egypt: 'Driving in Egypt: International Driving License Requirements',
  };
  for (const [country, expected] of Object.entries(examples)) {
    assert.equal(policy.getCountrySeoTitle(`idp-${country}-complete-guide`, baseline[`idp-${country}-complete-guide`] || "CMS original"), expected);
  }
});

test('83 approved pages change only Metadata.title; all other metadata and all 30 holds stay identical', async () => {
  const h = harness(fixture());
  let changed = 0, held = 0;
  for (const [index, country] of COUNTRY_PROFILES.entries()) {
    const record = fixture({
      slug: country.slug,
      title: `${country.name} existing article heading`,
      seoTitle: baseline[country.slug] || `${country.name} existing SEO title &amp; documents`,
      canonicalUrl: `https://example.com/keep/${country.slug}`,
      robots: index % 2 ? 'noindex, nofollow' : 'index, follow',
      ogImage: 'https://example.com/unchanged-image.jpg',
    });
    h.setRecord(record);
    const actual = await h.route.generateMetadata(props(country.slug));
    // An unapproved route with the identical CMS record exercises the original
    // metadata behavior without maintaining a duplicate implementation in tests.
    const control = await h.route.generateMetadata(props('unapproved-control-page'));
    if (Object.hasOwn(approved, country.slug)) {
      assert.deepEqual(actual.title, { absolute: approved[country.slug] }, country.slug);
      assert.notDeepEqual(actual.title, control.title);
      const { title: actualTitle, ...actualOther } = actual;
      const { title: controlTitle, ...controlOther } = control;
      assert.deepEqual(actualOther, controlOther, country.slug);
      changed++;
    } else {
      assert.deepEqual(actual, control, country.slug);
      held++;
    }
  }
  assert.equal(changed, 83); assert.equal(held, 30);
});

test('ordinary CMS routes and prototype-property slugs receive no override', async () => {
  const h = harness(fixture({ slug: 'about', seoTitle: 'Existing about title' }));
  for (const slug of ['about','contact','country-guides','apply-now','pricing','blog','verify','constructor','toString','__proto__','']) {
    assert.equal(policy.getCountrySeoTitle(slug, baseline[slug] || "CMS original"), undefined, slug);
    const meta = await h.route.generateMetadata(props(slug));
    assert.equal(meta.title, 'Existing about title');
  }
});

test('later CMS SEO-title edits remain effective for approved countries', async () => {
  const slug = 'idp-greece-complete-guide';
  assert.equal(policy.getCountrySeoTitle(slug, baseline[slug]), approved[slug]);
  assert.equal(policy.getCountrySeoTitle(slug, approved[slug]), approved[slug]);
  assert.equal(policy.getCountrySeoTitle(slug, 'A later editor-approved Greece title'), undefined);
  const h = harness(fixture({ slug, seoTitle: 'A later editor-approved Greece title' }));
  const meta = await h.route.generateMetadata(props(slug));
  assert.equal(meta.title, 'A later editor-approved Greece title');
});

test('draft and missing pages keep existing noindex/not-found metadata', async () => {
  const h = harness(fixture({ isActive: false, seoTitle: 'Draft &amp; original' }));
  assert.deepEqual(await h.route.generateMetadata(props('idp-greece-complete-guide')), {
    title: 'Draft & original', robots: { index: false, follow: false },
  });
  h.setRecord(null);
  assert.deepEqual(await h.route.generateMetadata(props('idp-greece-complete-guide')), {
    title: 'Page Not Found', robots: { index: false, follow: false },
  });
});

test('published article HTML, H1, schema, content and links are unaffected by title overrides', async () => {
  for (const country of ['greece', 'india', 'china']) {
    const slug = `idp-${country}-complete-guide`;
    const record = fixture({ slug, title: `Existing ${country} heading & documents`,
      canonicalUrl: `https://example.com/${slug}`,
      content: '<h2>Existing article</h2><a href="/apply-now?from=guide&amp;keep=1">Apply</a>',
    });
    const h = harness(record);
    const actual = renderToStaticMarkup(await h.route.default(props(slug)));
    const control = renderToStaticMarkup(await h.route.default(props('unapproved-control-page')));
    assert.equal(actual, control, country);
    assert.match(actual, /<h1[^>]*>Existing/);
    assert.ok(actual.includes(record.content));
    const schema = JSON.parse(actual.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1]);
    assert.equal(schema.name, record.title);
    assert.equal(schema.url, record.canonicalUrl);
  }
});
