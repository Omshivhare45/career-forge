// Run from client with both projects installed. No development DB or Google credentials are used.
import 'fake-indexeddb/auto';
import { createRequire, registerHooks } from 'node:module';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { build, preview } from 'vite';
import { openDB } from 'idb';
import { setTimeout as sleep } from 'node:timers/promises';

const require = createRequire(
  new URL('../server/package.json', import.meta.url),
);
const mongoose = require('mongoose');
const express = require('express');
const { MongoMemoryServer } = require('mongodb-memory-server');
process.env.JWT_SECRET = randomUUID();
const db = await MongoMemoryServer.create();
let server, site, dom;
try {
  await mongoose.connect(db.getUri());
  const User = require('./models/User');
  const domain = await require('./models/Domain').collection.insertOne({
    name: 'Test domain',
    slug: 'test',
  });
  const student = await User.collection.insertOne({
    fullName: 'Test student',
    role: 'user',
    email: 'student@example.test',
    activeDomain: domain.insertedId,
    profile: { isProfileComplete: true },
  });
  const token = require('jsonwebtoken').sign(
    { id: student.insertedId },
    process.env.JWT_SECRET,
    { expiresIn: '10m' },
  );
  const calls = []; let bytes=0;
  const app = express()
    .use(require('cors')({ origin: 'http://127.0.0.1:4173' }))
    .use(express.json());
  app.use((req, res, next) => {
    res.on('finish', () => {
      calls.push([req.originalUrl,res.statusCode]); bytes+=Number(res.get('Content-Length')||0);
      console.log(
        req.method,
        req.path,
        res.statusCode,
        res.get('Content-Length'),
      );
    });
    next();
  });
  app.use('/api/auth', require('./routes/auth'));
  app.use('/api/placement', require('./routes/placement'));
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  process.env.VITE_API_URL = 'http://127.0.0.1:' + server.address().port;
  const config = {
    logLevel: 'error',
    build: { outDir: 'dist-ssr/rollback-check' },
  };
  await build(config);
  site = await preview({
    ...config,
    preview: { host: '127.0.0.1', port: 4173, strictPort: true },
  });
  const origin = 'http://127.0.0.1:4173';
  const html = await (await fetch(origin + '/placement/aptitude')).text();
  const entry = html.match(/type="module"[^>]*src="([^"]+\.js)"/)[1];
  const sw = await (await fetch(origin + '/sw.js')).text();
  assert.ok(
    sw.includes(entry.slice(1)) &&

      sw.includes('assets/Placement-'),
  );
  // Execute JS served from preview in JSDOM. The service worker itself needs a browser.
  const modules = new Map();
  for (const [, file] of sw.matchAll(/"url":\s*"(assets\/[^"]+\.js)"/g)) {
    const response = await fetch(origin + '/' + file);
    assert.equal(response.status, 200);
    modules.set(response.url, await response.text());
  }
  assert.ok(modules.has(origin + entry));
  registerHooks({
    resolve(spec, ctx, next) {
      if (spec.startsWith(origin) || ctx.parentURL?.startsWith(origin))
        return { url: new URL(spec, ctx.parentURL).href, shortCircuit: true };
      return next(spec, ctx);
    },
    load(url, ctx, next) {
      if (modules.has(url))
        return {
          source: modules.get(url),
          format: 'module',
          shortCircuit: true,
        };
      return next(url, ctx);
    },
  });
  function newWindow() {
    dom = new JSDOM(html, {
      url: origin + '/placement/aptitude',
      pretendToBeVisual: true,
    });
    const { window } = dom;
    for (const key of [
      'window',
      'document',
      'navigator',
      'location',
      'history',
      'HTMLElement',
      'HTMLLinkElement',
      'MutationObserver',
      'Event',
      'CustomEvent',
      'XMLHttpRequest',
      'localStorage',
      'sessionStorage',
      'requestAnimationFrame',
      'cancelAnimationFrame',
      'getComputedStyle',
      'self',
      'Node',
      'Element',
    ])
      Object.defineProperty(globalThis, key, {
        value: window[key],
        configurable: true,
      });
    window.matchMedia = () =>
      Object.assign(new window.EventTarget(), { matches: false });
    window.HTMLElement.prototype.scrollTo = () => {};
    window.HTMLDialogElement.prototype.close = () => {};
    // JSDOM does not load stylesheet preloads.
    new MutationObserver((records) => {
      for (const r of records)
        for (const el of r.addedNodes)
          if (el.tagName === 'LINK') el.dispatchEvent(new Event('load'));
    }).observe(document.head, { childList: true });
    localStorage.setItem('cf_token', token);
  }
  newWindow();
  await import(origin + entry);

  await sleep(3500);
  console.log('INITIAL',calls.length,bytes,JSON.stringify(calls));
  assert.equal(document.querySelectorAll('.chapter-toggle').length,28);
  if(process.argv.includes('--online')){
    assert.ok(calls.every(([path,status])=>!path.includes('/offline')&&status===200));
    const button=t=>[...document.querySelectorAll('button')].find(b=>!b.disabled&&b.textContent.trim()===t);
    document.querySelector('.chapter-toggle').click();await sleep(100);
    button('Practice').click();await sleep(350);
    assert.equal(document.querySelectorAll('input[type=radio]').length,4);
    document.querySelectorAll('input[type=radio]')[1].click();await sleep(100);
    button('Submit answer').click();await sleep(400);
    const {Attempt}=require('./models/Placement');
    assert.equal((await Attempt.findOne()).answers[0],1);
    assert.equal((await indexedDB.databases()).length,0);
    console.log('Online solver verified');
  }
} finally {
  dom?.window.close();
  await site?.close();
  server?.close();
  await mongoose.disconnect();
  await db.stop();
}
process.exit(0);
