const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { loadSource } = require('./cms-test-helpers.cjs');
const profiles = loadSource('src/components/country-explorer/profiles.ts');
const explorer = loadSource('src/components/country-explorer/CountryExplorer.tsx', { './profiles': profiles });

test('Philippines and Estonia use their own official issuing bodies and primary references', () => {
  for (const [key, code, issuer, source] of [
    ['philippines', 'PH', 'Automobile Association Philippines (AAP)', 'https://www.aap.org.ph/services/international-driving-permit/'],
    ['estonia', 'EE', 'Estonian Transport Administration (Transpordiamet)', 'https://www.transpordiamet.ee/en/international-driving-permit'],
  ]) {
    const profile = profiles.getCountryProfile(`idp-${key}-complete-guide`);
    assert.equal(profile.code, code);
    assert.deepEqual(profile.issuingBodies, [issuer]);
    assert.equal(profiles.authorityName(profile), issuer);
    assert.ok(profile.sources.some(item => item.url === source));
  }
});

test('directory cards and country detail pages render corrected issuers without foreign-country data', () => {
  for (const [key, issuer, forbidden] of [
    ['philippines', 'Automobile Association Philippines (AAP)', /Pakistan|ICT Administration/],
    ['estonia', 'Estonian Transport Administration (Transpordiamet)', /Viceministerio|VMT|General de Tr/],
  ]) {
    const profile = profiles.getCountryProfile(key);
    const card = renderToStaticMarkup(React.createElement(explorer.CountryDirectory, {
      guides: [{slug:profile.slug,name:profile.name,description:`Driving in ${profile.name}.`}],
    }));
    const detail = renderToStaticMarkup(React.createElement(explorer.CountryDetailEnhancements, {profile}));
    for (const html of [card, detail]) {
      assert.ok(html.includes(issuer));
      assert.doesNotMatch(html, forbidden);
    }
    assert.ok(detail.includes(profile.sources[0].url));
  }
  assert.doesNotMatch(profiles.authorityName(profiles.getCountryProfile('pakistan')), /Philippines/);
});

test('all 113 profiles retain unique identities and non-duplicated issuing-body entries', () => {
  const entries = profiles.COUNTRY_PROFILES;
  assert.equal(entries.length, 113);
  for (const field of ['key', 'code', 'slug']) assert.equal(new Set(entries.map(p => p[field])).size, entries.length, field);
  for (const profile of entries) {
    assert.equal(profiles.getCountryProfile(profile.slug), profile, profile.slug);
    const issuers = profile.issuingBodies.map(name => name.trim().toLowerCase());
    assert.equal(new Set(issuers).size, issuers.length, profile.name);
    assert.ok(fs.existsSync(path.join(__dirname, '..', 'public/images/country-flags', `${profile.code.toLowerCase()}.svg`)), `${profile.name} flag`);
    // Foreign-country names in an authority are a review signal, not a claim
    // that matching names alone validate every authority's legal status.
    for (const other of entries) {
      if (other.key === profile.key) continue;
      const name = other.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      assert.doesNotMatch(profile.issuingBodies.join(' / '), new RegExp(`\\b${name}\\b`, 'i'), `${profile.name}: ${other.name}`);
    }
  }
  assert.equal(profiles.getCountryProfile('hong-kong').code, 'HK');
  assert.equal(profiles.getCountryProfile('macau').code, 'MO');
  assert.equal(profiles.getCountryProfile('china').code, 'CN');
});
