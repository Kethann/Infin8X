import { build } from 'esbuild';
import { writeFile } from 'node:fs/promises';
await build({entryPoints:['scripts/work-demo/index.tsx'],bundle:true,minify:true,jsx:'automatic',outfile:'public/work/demo/sample.js',define:{'process.env.NODE_ENV':'"production"'},legalComments:'none'});
await writeFile('public/work/demo/index.html','<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Kaaya staff dashboard · Sample</title><meta name="robots" content="noindex"><link rel="stylesheet" href="/work/demo/sample.css"></head><body><div id="root"></div><script type="module" src="/work/demo/sample.js"></script></body></html>');
console.log('Built source-based Kaaya sample dashboard.');
