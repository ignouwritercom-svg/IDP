const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const esbuild = createRequire(require.resolve('tsx'))('esbuild');
const root = path.resolve(__dirname, '../..');
const output = process.argv[2];
if (!output) throw new Error('Pass a temporary output folder');
fs.mkdirSync(output, { recursive: true });
esbuild.buildSync({
  entryPoints: [path.join(__dirname, 'fixture.jsx')],
  bundle: true, platform: 'browser', format: 'iife', jsx: 'automatic',
  outfile: path.join(output, 'fixture.js'),
  alias: {
    '@': path.join(root, 'src'),
    '@checkout': process.env.CHECKOUT_BASELINE || path.join(root, 'src/components/application/ApplicationForm.tsx'),
    '@stripe/stripe-js': path.join(__dirname, 'stripe-loader.js'),
    'next/navigation': path.join(__dirname, 'navigation.js'),
  },
  nodePaths: [path.join(root, 'node_modules')],
  define: { 'process.env.NODE_ENV': '"production"', 'process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY': '"pk_test_fixture"' },
});
fs.writeFileSync(path.join(output, 'index.html'), '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><div id="root"></div><script src="/fixture.js"></script>');
console.log('Built checkout fixture with the actual React Stripe.js adapter');
