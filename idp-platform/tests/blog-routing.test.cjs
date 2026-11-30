const { test } = require('node:test');
const assert = require('node:assert/strict');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { fixture, routeMocks, loadSource } = require('./cms-test-helpers.cjs');

test('missing and draft public blogs return not-found without reading request auth during ISR', async () => {
  for (const record of [null, fixture({ status: 'DRAFT' })]) {
    const mocks = routeMocks(record);
    let authCalls = 0;
    let query;
    mocks['@clerk/nextjs/server'] = { auth: () => {
      authCalls++;
      throw new Error('Page changed from static to dynamic: headers');
    } };
    mocks['@/lib/prisma'].prisma.blog.findFirst = async args => {
      query = args;
      return record;
    };
    const route = loadSource('src/app/blog/[slug]/page.tsx', mocks);
    const props = { params: Promise.resolve({ slug: 'unpublished-or-unknown' }) };
    await assert.rejects(route.default(props), /Unexpected 404/);
    await assert.rejects(route.generateMetadata(props), /Unexpected 404/);
    assert.deepEqual(query.where, { slug: 'unpublished-or-unknown', status: 'PUBLISHED' });
    assert.equal(authCalls, 0);
    assert.equal(route.revalidate, 3600);
  }
});

test('admin preview checks the role before reading draft content', async () => {
  let reads = 0;
  const mocks = routeMocks(fixture({ status: 'DRAFT' }));
  mocks['@/lib/auth'] = { requireRole: async role => {
    assert.equal(role, 'ADMIN');
    throw new Error('Not an administrator');
  } };
  mocks['@/lib/prisma'].prisma.blog.findUnique = async () => { reads++; return fixture(); };
  const route = loadSource('src/app/(admin)/admin/blogs/[id]/preview/page.tsx', mocks);
  await assert.rejects(route.default({ params: Promise.resolve({ id: 'fixture' }) }), /Not an administrator/);
  assert.equal(reads, 0);
  assert.equal(route.dynamic, 'force-dynamic');
  assert.deepEqual(route.metadata.robots, { index: false, follow: false });
});

test('authorized preview renders saved HTML and TipTap drafts using the public rich-text renderer', async () => {
  for (const content of [fixture().content, '<h2>Saved draft</h2><p>Original content &amp; links.</p>']) {
    const mocks = routeMocks(fixture({ status: 'DRAFT', content }));
    mocks['@/lib/auth'] = { requireRole: async role => assert.equal(role, 'ADMIN') };
    const route = loadSource('src/app/(admin)/admin/blogs/[id]/preview/page.tsx', mocks);
    const html = renderToStaticMarkup(await route.default({ params: Promise.resolve({ id: 'fixture' }) }));
    assert.match(html, /Draft preview/);
    assert.match(html, /Back to editor/);
    assert.doesNotMatch(html, /View public article/);
    assert.ok(html.includes(mocks['@/lib/blogContent'].renderTiptapJsonToHtml(content)));
    assert.doesNotMatch(html, /&amp;amp;/);
  }
});

test('a missing admin preview returns not-found after authorization', async () => {
  const mocks = routeMocks(null);
  mocks['@/lib/auth'] = { requireRole: async () => {} };
  const route = loadSource('src/app/(admin)/admin/blogs/[id]/preview/page.tsx', mocks);
  await assert.rejects(route.default({ params: Promise.resolve({ id: 'missing' }) }), /Unexpected 404/);
});

test('the blog manager opens drafts through the protected preview and published posts through their public URL', () => {
  const { BlogsClient } = loadSource('src/components/admin/BlogsClient.tsx', {
    'next/navigation': { useRouter: () => ({ refresh() {} }) },
    'next/link': ({ href, children }) => React.createElement('a', { href }, children),
    '@/components/admin/BulkUploadModal': { BulkUploadModal: () => null },
  });
  const html = renderToStaticMarkup(React.createElement(BlogsClient, { blogs: [
    fixture({ id: 'draft-id', slug: 'private-draft', status: 'DRAFT' }),
    fixture({ id: 'published-id', slug: 'published-post' }),
  ] }));
  assert.match(html, /href="\/admin\/blogs\/draft-id\/preview"/);
  assert.match(html, /Preview saved draft/);
  assert.match(html, /href="\/blog\/published-post"/);
  assert.doesNotMatch(html, /href="\/blog\/private-draft"/);
});
