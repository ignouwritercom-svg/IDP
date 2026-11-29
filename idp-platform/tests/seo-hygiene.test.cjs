const { test } = require('node:test');
const assert = require('node:assert/strict');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { cms, loadSource, fixture, routeMocks } = require('./cms-test-helpers.cjs');
const policy = loadSource('src/lib/sitemapPolicy.ts');
const matching = loadSource('src/lib/countryGuideMatching.ts', { './cmsText': cms });
const base = process.env.NEXT_PUBLIC_APP_URL || 'https://drivinginternationalassociation.com';
const url = path => `${base}${path}`;

test('preview text removes raw, encoded, incomplete and clipped stylesheet imports', () => {
  for (const text of [
    '<style>.country-guide{font-family:Arial;margin-',
    '.country-guide{font-family:Arial;line-height:1.6;color:#222}',
    '&amp;lt;style&amp;gt;body{display:none}',
    '<script>unclosed script',
  ]) assert.equal(cms.normalizeCmsDescription(text), '', text);
  assert.equal(cms.normalizeCmsDescription('<style>hidden</style><p>Rules &amp; documents</p><script>hidden()</script>'), 'Rules & documents');
  assert.equal(cms.normalizeCmsDescription('<h2>Requirements</h2><p>Read the guide</p><span'), 'Requirements Read the guide');
  assert.equal(cms.normalizeCmsDescription('Age <18 and fees >20; AT&amp;T'), 'Age <18 and fees >20; AT&T');
  assert.equal(cms.normalizeCmsDescription('<a title="Fee >20">Read the guide</a>'), 'Read the guide');
});

test('TipTap descriptions extract text nodes without leaking document JSON or URLs', () => {
  const description = JSON.stringify({ type: 'doc', content: [{ type: 'paragraph', content: [
    { type: 'text', text: 'Rules &amp; documents', marks: [{ type: 'link', attrs: { href: 'https://example.com/private-editor-value' } }] },
  ] }] });
  assert.equal(cms.normalizeCmsDescription(description), 'Rules & documents');
  assert.equal(cms.normalizeCmsDescription('{"type":"doc","content":['), '');
});

test('all 13 malformed descriptions observed in the live audit become plain text or readable fallbacks', () => {
  const imports=require('./fixtures/cms-description-imports.json');
  assert.equal(imports.length,13);
  for(const record of imports) {
    const text=cms.normalizeCmsDescription(record.description);
    assert.doesNotMatch(text, /<\/?[a-z]|font-family|\.country-guide\{|:root\{/i, record.url);
    if(!record.description.includes('<style>')) assert.ok(text,record.url);
  }
});

test('invalid country excerpts use readable country-specific fallbacks', async () => {
  const { getCountryGuides } = loadSource('src/lib/countryGuides.ts', {
    '@/lib/cmsText': cms, '@/lib/dbRetry': { withDbRetry: fn => fn() },
    '@/lib/prisma': { prisma: {
      page: { findMany: async () => ['brazil','ireland','netherlands','turkey'].map(country => ({
        slug: `idp-${country}-complete-guide`, seoDescription: '<style>.country-guide{font-family:Arial;margin-',
      })) }, country: { findMany: async () => [] },
    } },
  });
  for (const guide of await getCountryGuides()) {
    assert.equal(guide.description, `International Driving Permit requirements, driving rules and local tips for ${guide.name}.`);
  }
});

for (const source of ['src/app/[slug]/page.tsx','src/app/blog/[slug]/page.tsx']) {
  test(`${source}: descriptions are readable, article content stays intact, missing metadata throws 404`, async () => {
    const content = '<style>.article{color:red}</style><p>Original article &amp; links</p>';
    const record = fixture({ content, seoDescription: '<style>.country-guide{font-family:Arial;' });
    const page = loadSource(source, routeMocks(record));
    const props = { params: Promise.resolve({ slug: record.slug }) };
    const meta = await page.generateMetadata(props);
    assert.ok(meta.description);
    assert.doesNotMatch(meta.description, /font-family|<style/);
    assert.equal(meta.openGraph.description, meta.description);
    assert.equal(meta.twitter.description, meta.description);
    assert.ok(renderToStaticMarkup(await page.default(props)).includes(content));
    const missing = loadSource(source, routeMocks(null));
    await assert.rejects(missing.generateMetadata(props), /Unexpected 404/);
    const none = loadSource(source, routeMocks(fixture({ robots: 'NONE' })));
    assert.deepEqual((await none.generateMetadata(props)).robots, {
      index: false, follow: false, googleBot: { index: false, follow: false },
    });
  });
}

test('draft blog metadata is noindex without exposing an indexable draft URL', async () => {
  const route = loadSource('src/app/blog/[slug]/page.tsx', routeMocks(fixture({ status: 'DRAFT' })));
  const meta = await route.generateMetadata({ params: Promise.resolve({ slug: 'draft' }) });
  assert.deepEqual(meta.robots, { index: false, follow: false });
  assert.equal(meta.alternates, undefined);
});

test('country matching prefers canonical guides and handles aliases and manual overrides', () => {
  const guides = [
    { slug: 'greece-travel', title: 'Greece travel tips' },
    { slug: 'idp-greece-complete-guide', title: '# Greece Complete Driving Guide' },
    { slug: 'idp-usa-complete-guide', title: 'United States guide' },
  ];
  assert.equal(matching.findTravelGuideSlug('greece-international-driving-permit', guides), 'idp-greece-complete-guide');
  assert.equal(matching.findTravelGuideSlug('United States of America', guides), 'idp-usa-complete-guide');
  assert.equal(matching.findTravelGuideSlug('nonexistent', guides), null);
  assert.equal(matching.resolveCountryGuideRedirect('greece', 'Greece', guides), '/idp-greece-complete-guide');
  for (const value of ['none','default','/countries/greece']) {
    assert.equal(matching.resolveCountryGuideRedirect('greece','Greece',guides,{ greece:value }), null);
  }
  assert.equal(matching.resolveCountryGuideRedirect('greece','Greece',guides,{ greece:'/custom' }), '/custom');
  const { COUNTRY_PROFILES } = loadSource('src/components/country-explorer/profiles.ts');
  const allGuides = COUNTRY_PROFILES.map(p=>({slug:p.slug,title:`${p.name} country guide`}));
  for(const profile of COUNTRY_PROFILES) assert.equal(matching.findTravelGuideSlug(profile.name,allGuides),profile.slug,profile.name);
});

test('sitemap policy keeps indexable canonicals and removes drafts, noindex, utility and foreign URLs', () => {
  const entries = ['/good','/good/','/nofollow','/hidden','/draft','/alias','/external-canonical','/apply',
    '/apply/success','/verify/private','/card/private','/booklet/private','/dashboard','/admin','/sign-in',
    '/good?tracking=1','/legal-idp-facilitation-india','/apply-now.php','/apply-now'].map(path => ({ url:url(path) }));
  entries.push({ url:'https://example.com/foreign' });
  const policies = new Map([
    ['/hidden',{published:true,robots:'NoIndex, Follow'}], ['/draft',{published:false}],
    ['/alias',{published:true,canonicalUrl:url('/good')}], ['/nofollow',{published:true,robots:'index,nofollow'}],
    ['/external-canonical',{published:true,canonicalUrl:'https://example.com/original'}],
  ]);
  assert.deepEqual(policy.filterSitemapEntries(entries,base,policies).map(e=>e.url), [url('/good'),url('/nofollow'),url('/apply-now')]);
});

function sitemapHarness(settings = {}, failPages = false) {
  const pages = [
    { slug:'idp-greece-complete-guide',title:'Greece driving guide',category:'Travel Guides',isActive:true,updatedAt:new Date('2026-07-11') },
    { slug:'hidden',title:'Hidden',isActive:true,robots:'noindex,follow' },
    { slug:'draft',title:'Draft',isActive:false },
    { slug:'alias',title:'Alias',isActive:true,canonicalUrl:url('/idp-greece-complete-guide') },
  ];
  const prisma = {
    setting: { findMany: async () => Object.entries(settings).map(([key,value])=>({key,value})) },
    page: { findMany: async () => { if(failPages) throw new Error('Policy DB failure'); return pages; } },
    blog: { findMany: async () => [
      {slug:'published',status:'PUBLISHED',updatedAt:new Date('2026-07-10')},
      {slug:'hidden',status:'PUBLISHED',robots:'noindex'}, {slug:'draft',status:'DRAFT'},
    ] },
    country: { findMany: async () => [{slug:'greece',name:'Greece',updatedAt:new Date('2026-07-11')}] },
  };
  return loadSource('src/lib/sitemapData.ts', {
    '@/lib/prisma':{prisma}, '@/lib/sitemapPolicy':policy, '@/lib/countryGuideMatching':matching,
  });
}

test('dynamic sitemap resolves legacy countries once and excludes non-indexable CMS/blog pages', async () => {
  const result = await sitemapHarness().buildSitemap();
  const urls = result.entries.map(e=>e.url);
  assert.equal(urls.filter(u=>u===url('/idp-greece-complete-guide')).length,1);
  for(const path of ['/countries/greece','/hidden','/draft','/alias','/blog/hidden','/blog/draft','/apply']) assert.ok(!urls.includes(url(path)),path);
  assert.ok(urls.includes(url('/blog/published')));
  assert.ok(urls.includes(url('/know-more')));
  assert.ok(urls.includes(url('/author-daniel-carter')));
  assert.equal(result.entries.find(e=>e.url===url('/')).lastModified, undefined);
});

test('manual XML override uses the same publication, redirect and canonical safeguards', async () => {
  const xml='<urlset>'+['/apply','/draft','/hidden','/alias','/countries/greece','/idp-greece-complete-guide','/apply-now.php','/blog/draft'].map(path=>`<url><loc>${url(path)}</loc></url>`).join('')+'</urlset>';
  const module = sitemapHarness({sitemap_use_raw_override:'true',sitemap_raw_xml_override:xml});
  const result = await module.buildSitemap();
  assert.equal(result.usedRawOverride,true);
  assert.deepEqual(result.entries.map(e=>e.url),[url('/idp-greece-complete-guide'),url('/apply-now')]);
  assert.ok(result.entries.every(e=>e.lastModified===undefined));
  assert.equal((await module.buildSitemap({ignoreRawOverride:true})).usedRawOverride,false);
});

test('sitemap exclusions apply after redirect resolution and include flags stay effective', async () => {
  const module = sitemapHarness();
  const result = await module.buildSitemap({draft:{
    excludedUrls:['/idp-greece-complete-guide'],includePages:false,includeBlogs:false,
  }});
  assert.ok(!result.entries.some(e=>e.url.includes('greece') || e.url.includes('/blog/')));
});

test('sitemap policy database failure returns a non-cached 503 instead of a partial sitemap', async t => {
  t.mock.method(console, 'error', () => {});
  const module = sitemapHarness({},true);
  const route = loadSource('src/app/sitemap.xml/route.ts', {'@/lib/sitemapData':module});
  const response = await route.GET();
  assert.equal(response.status,503);
  assert.equal(response.headers.get('cache-control'),'no-store');
});

test('XML emits real modification dates only and escapes text', () => {
  const module=sitemapHarness();
  const xml=module.sitemapEntriesToXml([{url:url('/a&b')},{url:url('/invalid'),lastModified:new Date('invalid')},
    {url:url('/dated'),lastModified:new Date('2026-07-11')}]);
  assert.equal((xml.match(/<lastmod>/g)||[]).length,1);
  assert.ok(xml.includes('2026-07-11T00:00:00.000Z'));
  assert.ok(xml.includes('/a&amp;b'));
});

test('legacy aliases redirect permanently and issued-document/application URLs receive noindex headers', async () => {
  const config=loadSource('next.config.ts').default;
  const redirects=await config.redirects();
  assert.ok(redirects.some(r=>r.source==='/apply-now.php'&&r.destination==='/apply-now'&&r.permanent));
  assert.ok(redirects.some(r=>r.source==='/idp/idp-greece'&&r.destination==='/idp-greece-complete-guide'&&r.permanent));
  assert.ok(!redirects.some(r=>r.source==='/idp/:path*'));
  const headers=await config.headers();
  for(const source of ['/apply','/apply/:path*','/verify/:path*','/card/:path*','/booklet/:path*','/dashboard/:path*']) {
    assert.ok(headers.some(r=>r.source===source&&r.headers.some(h=>h.key==='X-Robots-Tag'&&h.value.includes('noindex'))),source);
  }
});

test('application form is noindex while the application landing page remains indexable', () => {
  const mocks=routeMocks(fixture());
  mocks['@/components/application/ApplicationForm']={ApplicationForm:()=>null};
  const form=loadSource('src/app/apply/page.tsx',mocks);
  assert.deepEqual(form.metadata.robots,{index:false,follow:true});
  const landing=loadSource('src/app/apply-now/page.tsx',{'./ApplyNowClient':{ApplyNowClient:()=>null}});
  assert.deepEqual(landing.metadata.robots,{index:true,follow:true});
});

test('legacy country metadata redirects before rendering and missing country metadata throws 404', async () => {
  const mocks=routeMocks(fixture());
  const country={slug:'greece',name:'Greece',isActive:true};
  mocks['@/lib/prisma'].prisma.country.findUnique=async()=>country;
  mocks['@/lib/countryGuideRedirect']={getTravelGuideRedirectUrlForCountry:async()=>'/idp-greece-complete-guide'};
  mocks['@/components/SafeImage']={SafeImage:()=>null};
  mocks['next/navigation']={notFound:()=>{throw new Error('404');},permanentRedirect:target=>{throw new Error(`308:${target}`);}};
  const route=loadSource('src/app/countries/[slug]/page.tsx',mocks);
  const props={params:Promise.resolve({slug:'greece'})};
  await assert.rejects(route.generateMetadata(props), /308:\/idp-greece-complete-guide/);
  await assert.rejects(route.default(props), /308:\/idp-greece-complete-guide/);
  mocks['@/lib/prisma'].prisma.country.findUnique=async()=>null;
  const missing=loadSource('src/app/countries/[slug]/page.tsx',mocks);
  await assert.rejects(missing.generateMetadata(props),/404/);
});

test('blog listing sends card fields and reading times instead of full article bodies', async () => {
  const record=fixture({content:'<p>PRIVATE_PAYLOAD_MARKER '.repeat(5000)+'</p>'});
  const mocks=routeMocks(record);let captured;
  mocks['@/lib/prisma'].prisma.blog.findMany=async()=>[record];
  mocks['@/components/BlogClientPage']={BlogClientPage:props=>{captured=props.initialBlogs;return null;}};
  mocks['@/components/JsonLd']={WebPageJsonLd:()=>null};
  const route=loadSource('src/app/blog/page.tsx',mocks);
  renderToStaticMarkup(await route.default());
  assert.equal(captured.length,1);
  assert.equal(captured[0].title,record.title);
  assert.equal(captured[0].slug,record.slug);
  assert.match(captured[0].readTime,/\d+ min read/);
  assert.ok(!Object.hasOwn(captured[0],'content'));
  assert.ok(!JSON.stringify(captured).includes('PRIVATE_PAYLOAD_MARKER'));
  assert.ok(JSON.stringify(captured).length < JSON.stringify([record]).length/10);
});
