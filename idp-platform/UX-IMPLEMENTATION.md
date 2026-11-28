# Country guide upgrade

This revision builds on the original working GitHub website. Earlier unrelated
redesign edits were backed up and restored to the GitHub baseline. The original
homepage controller, navigation, footer, pricing, application, dashboard, API,
payment and document-generation code is preserved.

## Additions

- Modern country cards in the existing homepage section and country-guide hub.
- All 113 existing guide paths retained; current published CMS guides remain the
  source of the production directory. Existing article bodies and application CTAs
  remain in place beneath the added information panels.
- Local issuing body, locally issued formats, visiting-driver accepted formats,
  local issuing eligibility, driving side, convention reference and review date.
- Compare up to three destinations, download a comparison, save a shortlist and
  filter by country/authority, region or accepted convention format.
- Country-specific checklist with saved progress, car/motorcycle guidance, a
  downloadable trip card, share action and a format explainer.

## Data and integration

`src/components/country-explorer/profiles.ts` contains 113 reference profiles.
105 have named issuing bodies. Eight profiles explicitly show that an issuer is
not listed, issuance is not established, or confirmation is needed. Missing data
is never inferred from a neighbouring country. Issued and accepted formats remain
separate, and local issuing eligibility is labelled separately from visitor rules.

Country-reference facts were researched against the competitor directory; direct
government or issuing-service references are included for 14 jurisdictions. This
is not a claim that every field was independently government-verified. Driving-side gaps were separately checked against RAC motoring references and Hong Kong Transport Department guidance. The private
research trail is in `research/country-profile-provenance.json` and
`research/country-reference-records.json`. Competitor branding, images and referral
CTAs are not used in the product. Flags are self-hosted public country flags.

No database migration, payment changes, API changes or PDF generator changes are
needed. The added stylesheet is scoped to the country components. The shared
components are inserted into existing CMS guide pages and the legacy country
route, and the original homepage country section uses the same cards.

## Review and verification

The Sites review copy uses the same country components. It pre-renders 116 routes:
the directory, its root alias, the homepage country-card section and all 113
country guides. Thirteen public DIA article snapshots demonstrate the additions
alongside existing content. Other review pages link to the full existing article.
The production integration always renders its original CMS article. The review
URL is private/noindex; publishing this review does not redeploy the main domain.

Validation: original-project TypeScript check; four country-data/saved-state tests;
initial-HTML checks across 113 pages; browser interaction tests for search, filters,
shortlists, comparisons, downloads, persistence, format guidance, original content,
mobile layout and hydration. Protected working files match GitHub HEAD.

Preview commands: `npm run build`, `npm test`, `node tests/seo.mjs`, and
`python tests/country-browser.py` with the built site served on local port 4173.
