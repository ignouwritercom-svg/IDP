const { test } = require('node:test');
const assert = require('node:assert/strict');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { cms, loadSource, fixture, routeMocks } = require('./cms-test-helpers.cjs');
const homeFaqs = loadSource('src/lib/homeFaqs.ts');

const linkMock = ({ href, children, ...props }) => React.createElement('a', { href, ...props }, children);

test('root tracking preserves Ads independently of GTM configuration and keeps the consent queue working', async () => {
  const saved = {NODE_ENV:process.env.NODE_ENV,NEXT_PUBLIC_GTM_ID:process.env.NEXT_PUBLIC_GTM_ID,NEXT_PUBLIC_GOOGLE_ADS_ID:process.env.NEXT_PUBLIC_GOOGLE_ADS_ID};
  const empty = () => null;
  const passthrough = ({children}) => children;
  let clientCmsData;
  const mocks = {
    'next/font/local': () => ({variable:'fixture-font'}),
    'next/script': ({strategy,children,...props}) => React.createElement('script', {'data-strategy':strategy,...props},children),
    './globals.css':{}, '@/components/country-explorer/country-explorer.css':{},
    '@/components/GeoProvider':{GeoProvider:passthrough},
    '@/components/JsonLd':{OrganizationJsonLd:empty},
    '@/components/LanguageTranslator':{LanguageTranslator:empty},
    '@/components/CMSProvider':{CMSProvider:({children,initialData})=>{clientCmsData=initialData;return children;}},
    '@/lib/cmsData':{getCmsDataSafe:async()=>({[homeFaqs.HOME_FAQS_KEY]:'Heavy homepage-only FAQ data','site_edit:home:title':'Public title'})},
    '@/lib/homeFaqs':homeFaqs,
    '@/components/CookieConsent':{CookieConsent:empty},
    '@/components/FloatingWhatsApp':{FloatingWhatsApp:empty},
  };
  try {
    process.env.NODE_ENV='production';
    process.env.NEXT_PUBLIC_GOOGLE_ADS_ID='AW-18268535877';
    for (const gtm of ['GTM-MKGSBD37','']) {
      process.env.NEXT_PUBLIC_GTM_ID=gtm;
      const {default:Root}=loadSource('src/app/layout.tsx',mocks);
      const html=renderToStaticMarkup(await Root({children:React.createElement('h1',null,'Public content')}));
      assert.match(html, /id="google-consent-mode"/);
      assert.match(html, /beforeInteractive/);
      assert.match(html, /<h1>Public content<\/h1>/);
      assert.equal(clientCmsData[homeFaqs.HOME_FAQS_KEY],undefined);
      assert.equal(clientCmsData['site_edit:home:title'],'Public title');
      assert.match(html,/gtag\/js\?id=AW-18268535877/);
      assert.match(html,/id="google-gtag"/);
      if (gtm) {
        assert.match(html,/id="gtm-core"/);
      } else {
        assert.doesNotMatch(html,/id="gtm-core"/);
      }
      const consent=html.match(/<script[^>]*id="google-consent-mode"[^>]*>([\s\S]*?)<\/script>/)[1];
      const context={dataLayer:[]};context.window=context;
      require('node:vm').runInNewContext(consent,context);
      assert.equal(context.dataLayer[0][0],'consent');
      assert.equal(context.dataLayer[0][2].ad_storage,'denied');
      require('node:vm').runInNewContext("gtag('event','conversion',{send_to:'AW-18268535877/test'})",context);
      assert.equal(context.dataLayer[1][1],'conversion');
      assert.equal(context.dataLayer[1][2].send_to,'AW-18268535877/test');
    }
  } finally {
    for (const [key,value] of Object.entries(saved)) {
      if(value===undefined)delete process.env[key];else process.env[key]=value;
    }
  }
});

test('VPS builds pre-render every published guide and blog instead of only the first five', async () => {
  const slugs = Array.from({ length: 113 }, (_, i) => ({ slug: `public-record-${i}` }));
  const previous = { VERCEL: process.env.VERCEL, NETLIFY: process.env.NETLIFY };
  delete process.env.VERCEL;
  delete process.env.NETLIFY;
  try {
    for (const [route, table, where] of [
      ['src/app/[slug]/page.tsx', 'page', { isActive: true }],
      ['src/app/blog/[slug]/page.tsx', 'blog', { status: 'PUBLISHED' }],
    ]) {
      const mocks = routeMocks(fixture());
      mocks['@/lib/prisma'].prisma[table].findMany = async query => {
        assert.deepEqual(query.where, where);
        assert.deepEqual(query.select, { slug: true });
        return slugs;
      };
      const page = loadSource(route, mocks);
      assert.deepEqual(await page.generateStaticParams(), slugs);
      assert.equal(page.revalidate, 3600);
    }
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  }
});

test('shared CMS cache has a longer fallback while admin saves immediately expire its tag', async () => {
  let options;
  const cmsData = loadSource('src/lib/cmsData.ts', {
    'next/cache': { unstable_cache: (fn, _keys, config) => { options = config; return fn; } },
    '@/lib/prisma': { prisma: { setting: { findMany: async () => [{ key:'site_edit:home:title', value:'Edited title' }] } } },
  });
  assert.deepEqual(await cmsData.getCmsDataSafe(), { 'site_edit:home:title':'Edited title' });
  assert.equal(options.revalidate, 3600);
  assert.deepEqual(options.tags, ['cms']);
  const expired = [];
  let writes = 0;
  const api = loadSource('src/app/api/admin/settings/route.ts', {
    '@/lib/homeFaqs': homeFaqs,
    '@/lib/auth': { checkRoleApi: async () => true },
    '@/lib/prisma': { prisma: { setting: { upsert: async () => { writes++; } } } },
    'next/cache': { revalidateTag: (...args) => expired.push(args), revalidatePath: () => {} },
  });
  const response = await api.POST({ json: async () => [{key:'site_edit:home:title',value:'Updated title'}] });
  assert.equal(response.status, 200);
  assert.equal(writes, 1);
  assert.deepEqual(expired, [['cms', {expire:0}]]);
});

test('publishing, renaming and removing CMS pages refreshes their directory entries as well as articles', async () => {
  const invalidated = [];
  let allowed = true;
  const existing = { ...fixture(), slug:'old-guide' };
  const updated = { ...existing, slug:'new-guide' };
  const api = loadSource('src/app/api/admin/pages/route.ts', {
    '@/lib/auth': { checkRoleApi: async () => allowed },
    '@/lib/prisma': { prisma: { page: {
      findUnique: async query => query.where.id ? existing : null,
      create: async ({data}) => ({id:'new',...data}),
      update: async () => updated,
      delete: async () => existing,
    } } },
    'next/cache': { revalidatePath: path => invalidated.push(path) },
  });
  for (const [method, body, paths] of [
    ['POST', {title:'New guide',slug:'new-guide',content:'Article',status:'PUBLISHED'}, ['/new-guide']],
    ['PUT', {id:existing.id,title:existing.title,slug:'new-guide',status:'DRAFT'}, ['/old-guide','/new-guide']],
    ['DELETE', {id:existing.id}, ['/old-guide']],
  ]) {
    invalidated.length = 0;
    assert.equal((await api[method]({json:async()=>body})).status, 200);
    for (const path of [...paths, '/country-guides','/know-more','/sitemap.xml']) assert.ok(invalidated.includes(path), `${method}: ${path}`);
  }
  allowed = false;
  invalidated.length = 0;
  assert.equal((await api.POST({json:async()=>({})})).status, 401);
  assert.deepEqual(invalidated, []);
});

test('bulk imports invalidate every changed article and its public listings', async () => {
  for (const table of ['pages','blogs']) {
    const paths = [];
    const record = {slug:'existing-guide',title:'Updated guide',content:'Article',status:'PUBLISHED'};
    const api = loadSource(`src/app/api/admin/${table}/bulk/route.ts`, {
      '@/lib/auth': { checkRoleApi: async () => true },
      '@clerk/nextjs/server': { auth: async () => ({userId:'editor'}) },
      '@/lib/prisma': { prisma: { [table === 'pages' ? 'page' : 'blog']: { upsert: async () => record } } },
      'next/cache': { revalidatePath: path => paths.push(path) },
    });
    assert.equal((await api.POST({json:async()=>[record]})).status, 200);
    for (const path of table === 'pages' ? ['/existing-guide','/country-guides','/know-more'] : ['/blog/existing-guide','/blog']) assert.ok(paths.includes(path), `${table}: ${path}`);
  }
});

test('public account links render on the server without loading the account SDK island', () => {
  const guests = loadSource('src/components/header/GuestActions.tsx', { 'next/link': linkMock });
  let accountLoads = 0;
  const actions = loadSource('src/components/header/AuthActions.tsx', {
    './GuestActions': guests,
    'next/dynamic': () => () => { accountLoads++; throw new Error('Account SDK loaded for a guest'); },
  });
  const html = renderToStaticMarkup(React.createElement(React.Fragment, null,
    React.createElement(actions.DesktopAuth),
    React.createElement(actions.MobileAuth, { onCloseMobile: () => {} }),
  ));
  assert.match(html, /Sign In/);
  assert.match(html, /href="\/sign-in"/);
  assert.match(html, /href="\/partner"/);
  assert.match(html, /href="\/apply-now"/);
  assert.equal(accountLoads, 0);
});

test('account loading hints distinguish a session from anonymous Clerk cookies', () => {
  const { hasAccountCookie } = loadSource('src/components/header/AuthActions.tsx', {
    './GuestActions': {}, 'next/dynamic': () => () => null,
  });
  for (const cookie of ['', 'foo=bar', '__session=', '__client_uat=0', '__client_uat=invalid', '__session_other=']) {
    assert.equal(hasAccountCookie(cookie), false, cookie);
  }
  for (const cookie of ['__session=token', 'foo=bar; __session_other=token', '__client_uat=1780000000', '__client_uat_other=1780000000', 'clerk-db-session=token']) {
    assert.equal(hasAccountCookie(cookie), true, cookie);
  }
});

test('account island keeps dashboard and user controls backed by SDK state', () => {
  const guests = loadSource('src/components/header/GuestActions.tsx', { 'next/link': linkMock });
  const state = { userId: 'traveller', user: { primaryEmailAddress: { emailAddress: 'traveller@example.test' } } };
  const { default: Account } = loadSource('src/components/header/AuthenticatedActions.tsx', {
    'next/link': linkMock, './GuestActions': guests,
    '@/lib/clerk': {
      ClerkProvider: ({ children }) => children,
      useAuth: () => state, useUser: () => state,
      UserButton: () => React.createElement('button', null, 'Account menu'),
    },
  });
  const signedIn = renderToStaticMarkup(React.createElement(Account));
  assert.match(signedIn, /href="\/dashboard"/);
  assert.match(signedIn, /Account menu/);
  state.user.primaryEmailAddress.emailAddress = 'diaofficial101@gmail.com';
  assert.match(renderToStaticMarkup(React.createElement(Account, { mobile: true })), /href="\/admin"/);
  state.userId = null;
  assert.doesNotMatch(renderToStaticMarkup(React.createElement(Account)), /Account menu/);
});

test('sign-in, sign-up and partner layouts always provide stable auth context', () => {
  for (const route of ['sign-in', 'sign-up', 'partner']) {
    let providers = 0;
    const { default: Layout } = loadSource(`src/app/${route}/layout.tsx`, {
      '@/lib/clerk': { ClerkProvider: ({ children }) => { providers++; return children; } },
    });
    const html = renderToStaticMarkup(React.createElement(Layout, null, React.createElement('form', null, 'Existing form')));
    assert.equal(providers, 1, route);
    assert.match(html, /Existing form/);
  }
});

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
