#!/usr/bin/env node
// Rewrites the list between <!-- POSTS:START --> and <!-- POSTS:END --> in
// README.md with the latest posts from the blog's RSS feed. No dependencies.
import { readFileSync, writeFileSync } from 'node:fs';

const FEED = process.env.FEED_URL ?? 'https://salilkayastha.com.np/rss.xml';
const MAX = Number(process.env.MAX_POSTS ?? 5);

const xml = await (await fetch(FEED)).text();
const decode = s => s
  .replace(/^<!\[CDATA\[|\]\]>$/g, '')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&apos;|&#39;/g, "'").replace(/&amp;/g, '&');
const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, MAX).map(([, item]) => ({
  title: decode(item.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '').trim(),
  link: decode(item.match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? '').trim(),
}));
if (!items.length) throw new Error(`No posts found in ${FEED}`);

const list = items.map(p => `- [${p.title.replace(/[[\]]/g, '\\$&')}](${p.link})`).join('\n');
const readme = readFileSync('README.md', 'utf8');
const updated = readme.replace(
  /(<!-- POSTS:START -->\n)[\s\S]*?(\n<!-- POSTS:END -->)/,
  `$1${list}$2`
);
if (updated === readme) console.log('Posts already up to date.');
else { writeFileSync('README.md', updated); console.log(`Updated README with ${items.length} posts.`); }
