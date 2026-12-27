// Makes a brand's maker page: one file that opens in a browser with no internet, asks for a few facts and draws the finished picture with the
// product's own code. brand-kits/makers/<brand>/ holds maker.mjs, which says what the page needs, and page.mjs, which runs in the browser.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { basename, dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url)), SHELL = join(HERE, '../maker')
/** The folder that holds a brand's maker, or null. */
export const makerOf = (brand) => { const dir = resolve(HERE, '../../../brand-kits/makers', brand); return existsSync(join(dir, 'maker.mjs')) ? dir : null }

/** A package from BRAND_KIT_MODULES (a node_modules folder) or from a checkout beside this one that has it. */
export const needs = (folders) => (name) => {
  const has = [process.env.BRAND_KIT_MODULES, ...folders.map((d) => join(d, 'node_modules'))].filter(Boolean).find((d) => existsSync(join(d, name, 'package.json')))
  if (!has) throw new Error(`no ${name} found: set BRAND_KIT_MODULES to a node_modules folder that has it`)
  return createRequire(join(has, 'x.js'))(name)
}

/** The product's files the page runs, bundled with its own part. An import nobody listed is an error, so nothing comes along unseen. */
async function bundle({ dir, files, stand, need, data }) {
  const work = mkdtempSync(join(tmpdir(), 'brand-kit-maker-')), at = new Map()
  const put = (f, text) => { const to = join(work, f); mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, text); return to }
  try {
    for (const [f, text] of Object.entries(files)) at.set(`site/${f}`.replace(/\.(tsx?|jsx?|mjs)$/, ''), put(`site/${f}`, text))
    for (const [f, text] of Object.entries(stand)) at.set(f, put(`stand-ins/${f.replace(/\W/g, '-')}.js`, text))
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.mjs') && x !== 'maker.mjs')) at.set(`kit/${f.slice(0, -4)}`, put(`kit/${f}`, readFileSync(join(dir, f), 'utf8')))
    at.set('kit/data', put('kit/data.json', JSON.stringify(data ?? {})))
    for (const [from, list] of [[SHELL, ['jsx', 'frame']], [HERE, ['boxes', 'curly']]]) for (const f of list) at.set(`shell/${f}`, put(`shell/${f}.mjs`, readFileSync(join(from, `${f}.mjs`), 'utf8')))
    if (!at.has('react')) at.set('react', at.get('shell/jsx'))
    const jsx = Object.keys(files).some((f) => f.endsWith('x'))
    const built = await need('esbuild').build({
      entryPoints: [at.get('kit/page')], absWorkingDir: work, bundle: true, write: false, format: 'iife', globalName: 'MAKER', minifySyntax: true, minifyWhitespace: true, legalComments: 'none', charset: 'utf8', target: 'es2021',
      jsx: 'transform', jsxFactory: 'React.createElement', jsxFragment: 'React.Fragment', tsconfigRaw: '{}', ...(jsx ? { inject: [put('shell/react.mjs', 'import React from "react"\nexport { React }\n')] } : {}),
      plugins: [{ name: 'site', setup(b) {
        b.onResolve({ filter: /.*/ }, (a) => {
          if (a.kind === 'entry-point' || a.path.endsWith('shell/react.mjs')) return
          const near = (a.path.startsWith('.') ? join(dirname(a.importer), a.path).slice(work.length + 1) : a.path.replace(/^@\//, 'site/src/')).replace(/\.(tsx?|jsx?|mjs|json)$/, '')
          return at.has(near) ? { path: at.get(near), sideEffects: false } : { errors: [{ text: `${a.path} is not one of the files this maker takes` }] }
        })
      } }],
    })
    return built.outputFiles[0].text
  } finally { rmSync(work, { recursive: true, force: true }) }
}

/** tokens.css with each font inside it, so the page needs nothing beside it. */
export const inside = (css, fonts) => css.replace(/url\(["']?([^"')]+)["']?\)/g, (all, u) => { if (u.startsWith('data:')) return all; const f = fonts.find((x) => x.name === basename(u)); if (!f) throw new Error(`the maker page cannot find the font ${basename(u)}`); return `url(data:font/${extname(f.name).slice(1)};base64,${f.bytes.toString('base64')})` })

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
/** Text inside a script must not be able to end that script. */
const held = (s) => s.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--')

/**
 * recipe: the brand's recipe. source: where the product's files are read. css: the kit's tokens.css. fonts: [{ name, bytes }]. hex and picture: as a layout has them.
 * Returns { file, title, html, pieces }.
 */
export async function maker({ dir, recipe, source, css, fonts, hex, picture, need, curly }) {
  const own = (f) => readFileSync(join(dir, f), 'utf8'), { default: define } = await import(pathToFileURL(join(dir, 'maker.mjs')).href)
  const d = await define({ source, hex, picture, own, recipe }), js = { minifySyntax: true, minifyWhitespace: true, legalComments: 'none', charset: 'utf8', target: 'es2022' }
  const code = await bundle({ dir, files: d.files ?? {}, stand: d.stand ?? {}, need, data: d.data })
  const shell = (await need('esbuild').transform(`${readFileSync(join(SHELL, 'shell.mjs'), 'utf8').replace('export async function start', 'async function start')}\nstart()\n`, js)).code
  const kit = held(JSON.stringify({ css: `${inside(css, fonts)}\n${d.css ?? ''}`.replace(/\/\*[\s\S]*?\*\//g, '') }))
  const html = `<!doctype html>
<html lang="${recipe.spelling === 'US' ? 'en-US' : 'en-GB'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(curly(d.title))}</title>
<style>:root{${Object.entries(d.theme).map(([n, v]) => `--m-${n}:${v}`).join(';')}}
${readFileSync(join(SHELL, 'shell.css'), 'utf8').trim()}</style></head><body>
<header><h1>${esc(curly(d.title))}</h1><p>${esc(curly(d.says))}</p></header><main></main><footer><p>${esc(curly(d.foot))}</p></footer>
<noscript><p>This page needs JavaScript, which is switched off in this browser.</p></noscript>
<script type="application/json" id="kit">${kit}</script>
<script type="text/plain" id="brand">${held(`${code}\nwindow.MAKER=MAKER.default`)}</script>
<script type="module">${held(shell)}</script></body></html>
`
  return { file: `${recipe.brand}-maker.html`, title: d.title, html, pieces: d.pieces, draws: d.draws }
}
