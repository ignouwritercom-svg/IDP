const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const React=require('react');
const {renderToStaticMarkup}=require('react-dom/server');
const {NextRequest}=require('next/server');
const {loadSource}=require('./cms-test-helpers.cjs');
const homeFaqs=loadSource('src/lib/homeFaqs.ts');
const jsonLd=loadSource('src/components/JsonLd.tsx');
const {FaqAccordion}=loadSource('src/components/FaqAccordion.tsx',{'@/lib/homeFaqs':homeFaqs});

test('homepage FAQ storage preserves defaults, explicit empty lists, IDs and ordering',()=>{
  assert.equal(homeFaqs.readHomeFaqs(undefined).length,5);
  assert.deepEqual(homeFaqs.readHomeFaqs('[]'),[]);
  const source=[{id:'second',question:' Second? ',answer:' Second answer '},{id:'first',question:'First?',answer:'First answer'}];
  const read=homeFaqs.readHomeFaqs(JSON.stringify(source));
  assert.deepEqual(read.map(f=>f.id),['second','first']);
  assert.equal(read[0].question,'Second?');
  const defaults=homeFaqs.readHomeFaqs(undefined);defaults[0].answer='Changed';
  assert.notEqual(homeFaqs.readHomeFaqs(undefined)[0].answer,'Changed');
  for(const bad of ['invalid','{}','[{"id":"bad","question":"","answer":"x"}]'])assert.equal(homeFaqs.readHomeFaqs(bad).length,5);
});

test('homepage FAQ validation rejects malformed, duplicate and oversized entries',()=>{
  for(const input of [{},[{id:'x',question:'',answer:'a'}],[{id:'x',question:'q',answer:'a'},{id:'x',question:'other',answer:'a'}],[{id:'bad id',question:'q',answer:'a'}],[{id:'x',question:'q',answer:'a'.repeat(10001)}],Array(101).fill({id:'x',question:'q',answer:'a'})])assert.throws(()=>homeFaqs.validateHomeFaqs(input));
});

test('saved homepage FAQs render the same questions and answers in HTML and safe FAQ schema',async()=>{
  const faqs=[{id:'saved',question:'Can I ask </script><script>alert(1)</script>?',answer:'Saved answer & documents.'}];
  const render=async(show='true',value=JSON.stringify(faqs))=>{
    const route=loadSource('src/app/page.tsx',{
      '@/components/Header':{Header:()=>null},'@/components/Footer':{Footer:()=>null},
      '@/components/HomeClient':{HomeClient:({faqs})=>show==='false'?null:React.createElement(FaqAccordion,{faqs})},
      '@/lib/seo':{getSeoRecord:async()=>({title:'Home',description:'Description',structuredData:JSON.stringify({'@context':'https://schema.org','@graph':[{'@type':'WebSite',name:'DIA'},{'@type':'FAQPage',mainEntity:[{name:'Stale question'}]}]})}),getSeoMetadata:async()=>({}),DEFAULT_METADATA:{home:{}}},
      '@/components/JsonLd':jsonLd,'@/lib/homeFaqs':homeFaqs,
      '@/lib/cmsData':{getCmsDataSafe:async()=>({[homeFaqs.HOME_FAQS_KEY]:value,'site_edit:home:show_faqs':show})},
    });
    return renderToStaticMarkup(await route.default());
  };
  const html=await render();
  assert.match(html,/aria-expanded="false"/);
  assert.match(html,/Saved answer &amp; documents/);
  assert.doesNotMatch(html,/<script>alert\(1\)<\/script>|Stale question/);
  const blocks=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
  const schema=blocks.filter(x=>x['@type']==='FAQPage');
  assert.equal(schema.length,1);
  assert.equal(schema[0].mainEntity[0].name,faqs[0].question);
  assert.equal(schema[0].mainEntity[0].acceptedAnswer.text,faqs[0].answer);
  assert.ok(blocks.some(x=>x['@graph']?.some(n=>n['@type']==='WebSite')));
  assert.doesNotMatch(await render('false'),/"@type":"FAQPage"|Saved answer/);
  assert.doesNotMatch(await render('true','[]'),/"@type":"FAQPage"/);
});

test('homepage FAQ saves require admin, validate the whole batch before writes and expire the home cache',async()=>{
  const writes=[],tags=[],paths=[];let allowed=true;
  const api=loadSource('src/app/api/admin/settings/route.ts',{
    '@/lib/auth':{checkRoleApi:async()=>allowed},'@/lib/homeFaqs':homeFaqs,
    '@/lib/prisma':{prisma:{setting:{upsert:async args=>writes.push(args)}}},
    'next/cache':{revalidateTag:(...args)=>tags.push(args),revalidatePath:p=>paths.push(p)},
  });
  const request=value=>({json:async()=>value});
  const value=[{id:'new',question:'New question?',answer:'New answer.'}];
  const body=[{key:homeFaqs.HOME_FAQS_KEY,value:JSON.stringify(value)}];
  allowed=false;assert.equal((await api.POST(request(body))).status,401);assert.equal(writes.length,0);
  allowed=true;
  assert.equal((await api.POST(request([{key:'other',value:'valid'}, {key:homeFaqs.HOME_FAQS_KEY,value:'invalid JSON'}]))).status,400);
  assert.equal(writes.length,0);
  assert.equal((await api.POST(request(body))).status,200);
  assert.deepEqual(JSON.parse(writes[0].create.value),value);
  assert.deepEqual(tags,[['cms',{expire:0}]]);assert.ok(paths.includes('/'));
  assert.equal((await api.POST(request([{key:homeFaqs.HOME_FAQS_KEY,value:'[]'}]))).status,200);
  assert.equal(writes[1].create.value,'[]');
});

test('floating contact appears on visitor pages and stays out of checkout/printed/account/admin screens',()=>{
  for(const pathname of ['/','/country-guides','/idp-philippines-complete-guide','/apply','/apply/','/apply/success','/apply-now','/apply-now/','/apply-now.php','/verify/test','/contact','/about','/sign-in','/dashboard','/admin/faqs','/card/test','/booklet/test']){
    const {FloatingWhatsApp}=loadSource('src/components/FloatingWhatsApp.tsx',{'next/navigation':{usePathname:()=>pathname}});
    const html=renderToStaticMarkup(React.createElement(FloatingWhatsApp));
    if(/^\/(apply|apply-now|apply-now\.php|sign-in|dashboard|admin|card|booklet)(\/|$)/.test(pathname))assert.equal(html,'',pathname);
    else{
      const applyLink=html.match(/<a\b[^>]*href="(?:\/apply|#)"[^>]*>[\s\S]*?<\/a>/)?.[0];
      assert.ok(applyLink,pathname);assert.match(applyLink,/Apply Now/,pathname);assert.doesNotMatch(applyLink,/target="_blank"/);
      assert.ok(applyLink.includes(`href="${pathname==='/apply'?'#':'/apply'}"`),pathname);
      assert.match(html,/href="https:\/\/wa\.me\/\d+\?text=/);assert.match(html,/href="tel:\+\d+"/);assert.match(html,/data-floating-contact="bubble"/);assert.match(html,/safe-area-inset-bottom/);assert.doesNotMatch(html,/Ask on WhatsApp|India Yoga|918800919486/);
    }
  }
});

test('FAQ-page create, edit, reorder and delete invalidate the public FAQ cache',async()=>{
  const invalidations=[];
  const api=loadSource('src/app/api/admin/faqs/route.ts',{
    '@/lib/auth':{checkRoleApi:async()=>true},
    '@/lib/prisma':{prisma:{fAQ:{count:async()=>1,create:async()=>({id:'new'}),update:async()=>({id:'new'}),delete:async()=>({id:'new'})},$transaction:async values=>Promise.all(values)}},
    'next/cache':{revalidatePath:path=>invalidations.push(path)},
  });
  for(const [method,body] of [['POST',{question:'New?',answer:'Answer'}],['PUT',{id:'new',question:'Edited?',answer:'Edited answer'}],['PUT',[{id:'new',order:1}]],['DELETE',{id:'new'}]]){
    invalidations.length=0;
    assert.equal((await api[method]({json:async()=>body})).status,200);
    assert.deepEqual(invalidations,['/faq']);
  }
});

test('canonical browser variants redirect directly to HTTPS www and preserve paths and queries',()=>{
  const {canonicalRedirectTarget}=loadSource('src/lib/canonicalRedirect.ts');
  const suffix='/idp-philippines-complete-guide?utm_source=check&next=%2Fapply';
  for(const origin of ['http://drivinginternationalassociation.com','https://drivinginternationalassociation.com','http://www.drivinginternationalassociation.com'])assert.equal(canonicalRedirectTarget(new Request(origin+suffix)),'https://www.drivinginternationalassociation.com'+suffix);
  assert.equal(canonicalRedirectTarget(new Request('https://www.drivinginternationalassociation.com'+suffix)),null);
  assert.equal(canonicalRedirectTarget(new Request('http://localhost:3000'+suffix)),null);
  assert.equal(canonicalRedirectTarget(new Request('https://other.example'+suffix)),null);
  assert.equal(canonicalRedirectTarget(new Request('http://drivinginternationalassociation.com/api/payments/stripe/create-intent',{method:'POST'})),null);
  const proxied=new Request('http://www.drivinginternationalassociation.com'+suffix,{headers:{'cf-visitor':'{"scheme":"https"}','x-forwarded-proto':'http'}});
  assert.equal(canonicalRedirectTarget(proxied),null);
  const brokenVisitor=new Request('http://www.drivinginternationalassociation.com'+suffix,{headers:{'cf-visitor':'bad','x-forwarded-proto':'https'}});
  assert.equal(canonicalRedirectTarget(brokenVisitor),null);
});

test('middleware returns actual 301 responses before auth checks and retains protected-route auth',async()=>{
  const canonical=loadSource('src/lib/canonicalRedirect.ts');let protectedCalls=0;
  const middleware=loadSource('src/middleware.ts',{
    '@/lib/canonicalRedirect':canonical,
    '@clerk/nextjs/server':{clerkMiddleware:callback=>callback,createRouteMatcher:()=>request=>request.nextUrl.pathname.startsWith('/dashboard')},
  }).default;
  const auth={protect:async()=>protectedCalls++};
  const response=await middleware(auth,new NextRequest('http://drivinginternationalassociation.com/country-guides?q=india'));
  assert.equal(response.status,301);assert.equal(response.headers.get('location'),'https://www.drivinginternationalassociation.com/country-guides?q=india');assert.equal(protectedCalls,0);
  await middleware(auth,new NextRequest('https://www.drivinginternationalassociation.com/dashboard'));
  assert.equal(protectedCalls,1);
});

test('Cloudflare rule uses 301 with query preservation and leaves non-GET payment requests intact',()=>{
  const rule=JSON.parse(fs.readFileSync(path.join(__dirname,'../deployment/cloudflare-canonical-301.json'),'utf8'));
  assert.equal(rule.action_parameters.from_value.status_code,301);
  assert.equal(rule.action_parameters.from_value.preserve_query_string,true);
  assert.ok(rule.expression.includes('http.request.method in {"GET" "HEAD"}'));
  assert.equal(rule.action_parameters.from_value.target_url.expression,'concat("https://www.drivinginternationalassociation.com", http.request.uri.path)');
});
