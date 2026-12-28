// Where a brand's real files are. Every byte comes from a named commit, a pinned package, a pinned address or a pinned
// file handed over by the person building; nothing is read from a working tree, which another session may be editing.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { gunzipSync } from 'node:zlib'
import { lengthOf, resolveVars, rulesOf, scopeOf } from './css.mjs'

export const sha256 = (b) => createHash('sha256').update(b).digest('hex')

/** The words of a line without its markup, so a quote can be found whatever wraps it. */
export const plain = (s) => s.replace(/\{["'](?:\\u00a0| )["']\}/g, ' ').replace(/\n\s*(>|\/\/|\*(?!\*)|#(?=\s))\s?/g, ' ').replace(/&(amp|quot|apos|nbsp|rsquo|lsquo|ldquo|rdquo|#39|#x27);/g, (_, e) => ({ amp: '&', quot: '"', ldquo: '"', rdquo: '"', nbsp: ' ' }[e] ?? "'"))
  .replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\\(['"])/g, '$1').replace(/[*`]/g, '').replace(/<\/?[a-z][^<>]*>/gi, ' ').replace(/\s+/g, ' ').trim()

/** One file out of an npm package's .tgz. */
function untar(tgz, path) {
  const tar = gunzipSync(tgz)
  for (let at = 0; at + 512 <= tar.length;) {
    const text = (from, len) => tar.toString('utf8', at + from, at + from + len).replace(/\0.*$/s, '')
    const name = [text(345, 155), text(0, 100)].filter(Boolean).join('/')
    if (!name) break
    const size = parseInt(text(124, 12).trim() || '0', 8)
    if (name.replace(/^[^/]+\//, '') === path) return tar.subarray(at + 512, at + 512 + size)
    at += 512 + Math.ceil(size / 512) * 512
  }
  return null
}

export class Sources {
  /** repos: { '': {name, commit}, other: {name, commit} }; roots: folders that hold checkouts; drop: folders of handed-over files, looked in one after another. */
  constructor({ repos, roots, drop, cache }) {
    Object.assign(this, { repos, roots, drop: [drop ?? []].flat().filter(Boolean), cache, used: new Map(), sheets: new Map(), dirs: new Map() })
  }

  dir(key) {
    if (this.dirs.has(key)) return this.dirs.get(key)
    const repo = this.repos[key]
    if (!repo) throw new Error(`the recipe names no repository "${key}"`)
    if (!/^[0-9a-f]{40}$/.test(repo.commit ?? '')) throw new Error(`${repo.name}: "commit" must be the full 40-letter commit, not "${repo.commit}"`)
    const short = repo.name.split('/').at(-1)
    for (const root of this.roots) {
      const dir = join(root, short)
      if (!existsSync(join(dir, '.git'))) continue
      let origin = ''
      try { origin = this.git(dir, ['remote', 'get-url', 'origin']).toString().trim() } catch { /* a checkout with no remote */ }
      if (origin && !origin.replace(/\.git$/, '').endsWith(repo.name)) continue
      try { this.git(dir, ['cat-file', '-e', `${repo.commit}^{commit}`]) } catch { throw new Error(`${repo.name}: commit ${repo.commit} is not in ${dir}; fetch it first`) }
      this.dirs.set(key, dir)
      return dir
    }
    throw new Error(`no checkout of ${repo.name} in ${this.roots.join(' or ')}`)
  }

  git(dir, args) { return execFileSync('git', ['-C', dir, ...args], { maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] }) }

  async fetched(url) {
    const kept = join(this.cache, sha256(url))
    if (existsSync(kept)) return readFileSync(kept)
    const res = await fetch(url)
    if (!res.ok) throw new Error(`${url} answered ${res.status}`)
    const body = Buffer.from(await res.arrayBuffer())
    mkdirSync(this.cache, { recursive: true })
    writeFileSync(kept, body)
    return body
  }

  /** The bytes of a file and the line that says where they came from. */
  async file(ref) {
    const s = typeof ref === 'string' ? { path: ref } : ref ?? {}
    let bytes, from
    if (s.npm) {
      const m = /^((?:@[\w.-]+\/)?[\w.-]+)@(\d+\.\d+\.\d+)$/.exec(s.npm)
      if (!m) throw new Error(`"${s.npm}" must be a package at one exact version`)
      bytes = untar(await this.fetched(`https://registry.npmjs.org/${m[1]}/-/${m[1].split('/').at(-1)}-${m[2]}.tgz`), s.path)
      if (!bytes) throw new Error(`${s.npm} has no file ${s.path}`)
      from = { package: s.npm, path: s.path }
    } else if (s.url) { bytes = await this.fetched(s.url); from = { url: s.url } }
    else if (s.drop) {
      const at = this.drop.map((d) => join(d, s.drop)).find((p) => existsSync(p))
      if (!at) throw new Error(`${s.drop} is not in brand-kits/files, and was not handed over with --drop`)
      bytes = readFileSync(at); from = { handedOver: s.drop, ...(s.origin ? { origin: s.origin } : {}) }
    } else if (s.path) {
      const key = s.repo ?? ''
      const dir = this.dir(key), { name, commit } = this.repos[key]
      try { bytes = this.git(dir, ['show', `${commit}:${s.path}`]) } catch { throw new Error(`${name} has no file ${s.path} at ${commit.slice(0, 7)}`) }
      from = { repo: name, commit, path: s.path }
      this.used.set(`${key}\n${s.path}`, { key, path: s.path })
    } else throw new Error(`${JSON.stringify(ref)} does not say where the file is`)
    const sum = sha256(bytes)
    if (!s.path || s.npm) {
      if (!s.sha256) throw new Error(`${s.npm ?? s.url ?? s.drop} needs its sha256 in the recipe: today it is ${sum}`)
    }
    if (s.sha256 && s.sha256 !== sum) throw new Error(`${s.path ?? s.url ?? s.drop} is not the file the recipe names: sha256 is ${sum}`)
    return { bytes, from }
  }

  async text(ref) { return (await this.file(ref)).bytes.toString('utf8') }

  async scope(ref, scope) {
    const found = scopeOf(await this.rules(ref), scope)
    if (!found) throw new Error(`${ref.path ?? ref} has no rule "${scope}"`)
    return found
  }

  /** The whole sheet a scope was read from, rule by rule. */
  async rules(ref) {
    const key = JSON.stringify(ref)
    if (!this.sheets.has(key)) this.sheets.set(key, rulesOf(await this.text(ref)))
    return this.sheets.get(key)
  }

  /**
   * One value, read from the place the recipe names and never typed into the recipe:
   *   { css, scope, var | prop, with? }   a stylesheet; "with" lists further scopes for var()
   *   { code, match, times?, .. }        the same, a bare number in steps of so many pixels: Tailwind's mt-10 is 10 with times 4
   *   { code, match, within?, all? }      the one capture of a pattern that matches exactly once (or every one, with all)
   *   { json, key }                       "a.b.0" in a JSON file
   *   { stated, in, text }                a value a document states; the document must hold those exact words
   * "at": [width, height] works out a length that depends on the screen.
   */
  async value(ref) {
    if (ref === null || typeof ref !== 'object') throw new Error(`"${ref}" is typed into the recipe: say where it is read from`)
    const at = (path) => (ref.repo ? { repo: ref.repo, path } : path)
    let out
    if (ref.css) {
      const own = await this.scope(at(ref.css), ref.scope ?? ':root')
      const more = []
      for (const s of ref.with ?? []) more.push(await this.scope(at(ref.css), s))
      const name = ref.var ?? ref.prop
      const part = { 'font-weight': 1, 'font-size': 2, 'line-height': 3 }[name], first = [own, ...more].find((x) => x.has(name) || (part && x.has('font')))
      // "font: 700 17rem/.8 X" says a weight, a size and a line height in one.
      const short = first && !first.has(name) ? /^(\d{3}|normal|bold) ([\d.]+(?:px|r?em)|(?:clamp|var)\([^/]*\))\/([\d.]+(?:px|r?em|%)?) /.exec(first.get('font'))?.[part] : null
      if (!first || (!first.has(name) && !short)) throw new Error(`${ref.css} sets no ${name} in ${[ref.scope ?? ':root', ...(ref.with ?? [])].join(' or ')}`)
      out = resolveVars(short ?? first.get(name), [own, ...more])
    } else if (ref.code) {
      let text = await this.text(at(ref.code))
      if (ref.within) {
        const block = [...text.matchAll(new RegExp(ref.within, 'g'))]
        if (block.length !== 1) throw new Error(`${ref.code}: /${ref.within}/ matched ${block.length} times and must match once`)
        text = block[0][1] ?? block[0][0]
      }
      const hits = [...text.matchAll(new RegExp(ref.match, 'g'))].map((m) => m[1])
      if (!hits.length || (hits.length > 1 && !ref.all) || hits.includes(undefined)) throw new Error(`${ref.code}: /${ref.match}/ matched ${hits.length} times and must match once, with one capture`)
      if (ref.times) { if (hits.length !== 1 || !/^[\d.]+$/.test(hits[0])) throw new Error(`${ref.code}: "times" needs one bare number, and /${ref.match}/ gave ${hits}`); return `${Number(hits[0]) * ref.times}px` }
      out = ref.all ? hits : hits[0]
      // A rule in one file can point at names another file sets: "where" says where each of them is read from.
      if (ref.where) out = resolveVars(out, [new Map(await Promise.all(Object.entries(ref.where).map(async ([n, r]) => [n, await this.value(r)])))])
    } else if (ref.json) {
      out = ref.key.split('.').reduce((o, k) => o?.[k], JSON.parse(await this.text(at(ref.json))))
      if (out === undefined || typeof out === 'object') throw new Error(`${ref.json} has no value at ${ref.key}`)
    } else if (ref.stated !== undefined) {
      if (!plain(ref.text ?? '').includes(plain(String(ref.stated)))) throw new Error(`"${ref.stated}" is not in the words quoted for it`)
      await this.proves(ref)
      out = ref.stated
    } else throw new Error(`${JSON.stringify(ref)} does not say where the value is read from`)
    return ref.at ? lengthOf(out, ref.at) : out
  }

  /** Fails unless the named document holds these exact words at the named commit. */
  async proves({ in: path, text, repo }) {
    if (!path || !text) throw new Error('a quote needs "in" (the document) and "text" (its exact words)')
    if (!plain(await this.text(repo ? { repo, path } : path)).includes(plain(text))) throw new Error(`${path} does not say "${text}"`)
  }

  /** Files this kit read that are different on origin/main today. */
  drift() {
    const out = []
    for (const { key, path } of this.used.values()) {
      const dir = this.dir(key), { name, commit } = this.repos[key]
      const at = (ref) => { try { return this.git(dir, ['rev-parse', `${ref}:${path}`]).toString().trim() } catch { return 'gone' } }
      if (at(commit) !== at('origin/main')) out.push(`${name} ${path}`)
    }
    return out.sort()
  }
}
