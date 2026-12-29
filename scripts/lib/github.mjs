/**
 * The smallest GitHub client the harness needs.
 *
 * Dependency-free: fetch is built in on Node 18 and later. It exists so the
 * reconciler can read and write ten repositories from one cloud job without a
 * machine, a checkout of every repo, or a package tree that can break the
 * schedule.
 *
 * Every call is explicit about which token it uses. There is exactly one
 * cross-repository credential (FLEET_TOKEN) and it is never printed, never
 * logged, and never written anywhere.
 */

const API = 'https://api.github.com'

export class Gh {
  constructor(token, { owner = 'krishanraja', dryRun = false, retryReads = false, readWaitMs = 120_000, sleep = ms => new Promise(resolve => setTimeout(resolve, ms)) } = {}) {
    if (!token) throw new Error('Gh: no token')
    this.token = token
    this.owner = owner
    this.dryRun = dryRun
    this.sleep = sleep
    // A single shared allowance across all reads in this client, including pagination.
    this.boundedReads = retryReads
    this.readRetries = retryReads ? 2 : 0
    this.waitLeft = Math.min(readWaitMs, 480_000)
    this.limited = null
  }

  retryRead(path, body, delay) {
    if (this.readRetries <= 0 || !Number.isFinite(delay) || delay > this.waitLeft) return null
    this.readRetries--
    this.waitLeft -= delay
    console.warn('GitHub read interrupted. Retrying in ' + delay + 'ms.')
    return Promise.resolve(this.sleep(delay)).then(() => this.req('GET', path, body))
  }

  async req(method, path, body) {
    // Shared across every repository in this pass. Once quota is spent, do
    // not keep calling GitHub for the other targets before the reset.
    if (this.limited && Date.now() < this.limited.until) throw this.limited.error
    const read = method === 'GET' && this.readRetries > 0
    const request = {
      method,
      headers: {
        authorization: `Bearer ${this.token}`,
        accept: 'application/vnd.github+json',
        'x-github-api-version': '2022-11-28',
        'user-agent': 'krish-harness-steward',
        ...(body ? { 'content-type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      ...(this.boundedReads && method === 'GET' ? { signal: AbortSignal.timeout(20_000) } : {}),
    }
    let res, text
    try {
      res = await fetch(path.startsWith('http') ? path : `${API}${path}`, request)
      text = await res.text()
    } catch (error) {
      // Broken sockets during the body are failed reads too. Never replay
      // a mutation, a permission error or a caller cancellation.
      if (read && (!res || res.ok) && (error instanceof TypeError || error?.name === 'TimeoutError')) {
        const retry = this.retryRead(path, body, 1000 * (3 - this.readRetries))
        if (retry) return retry
      }
      throw error
    }
    let json = null
    try { json = text ? JSON.parse(text) : null } catch { /* not json */ }
    if (!res.ok) {
      // A permission denial is final. Never replay writes, or retry before the reset.
      if (this.boundedReads) {
        const header = name => res.headers?.get(name)
        const limited = res.status === 429 || (res.status === 403 &&
          (header('x-ratelimit-remaining') === '0' || header('retry-after') != null || /rate limit exceeded/i.test(json?.message || '')))
        const transient = [500, 502, 503, 504].includes(res.status)
        if (limited || transient) {
          const after = header('retry-after')
          const reset = header('x-ratelimit-remaining') === '0' ? header('x-ratelimit-reset') : null
          const delay = Math.max(1000 * (3 - this.readRetries),
            after == null ? 0 : /^\d+$/.test(after) ? Number(after) * 1000 : Date.parse(after) - Date.now(),
            reset == null ? 0 : Number(reset) * 1000 - Date.now() + 1000,
            limited && !after && !reset ? 60_000 : 0)
          const retry = read && this.retryRead(path, body, delay)
          if (retry) return retry
          if (limited) {
            const error = Object.assign(new Error('github-rate-limit'), { status: res.status })
            this.limited = { until: Date.now() + (Number.isFinite(delay) ? delay : 60_000), error }
          }
        }
      }
      const err = new Error(`${method} ${path} -> ${res.status} ${json?.message || text.slice(0, 200)}`)
      err.status = res.status
      throw err
    }
    return json
  }

  /** File content at a ref, or null when it does not exist. Never throws on 404. */
  async getFile(repo, path, ref) {
    try {
      const r = await this.req('GET', `/repos/${this.owner}/${repo}/contents/${encodeURI(path)}?ref=${encodeURIComponent(ref)}`)
      if (Array.isArray(r) || r.type !== 'file') return null
      return { sha: r.sha, text: Buffer.from(r.content, 'base64').toString('utf8') }
    } catch (e) {
      if (e.status === 404) return null
      throw e
    }
  }

  async defaultBranch(repo) {
    const r = await this.req('GET', `/repos/${this.owner}/${repo}`)
    return { branch: r.default_branch, fullName: r.full_name, isPrivate: r.private !== false }
  }

  async headSha(repo, branch) {
    const r = await this.req('GET', `/repos/${this.owner}/${repo}/git/ref/heads/${encodeURIComponent(branch)}`)
    return r.object.sha
  }

  async branchExists(repo, branch) {
    try { await this.headSha(repo, branch); return true } catch (e) { if (e.status === 404) return false; throw e }
  }

  async createBranch(repo, branch, fromSha) {
    if (this.dryRun) return { dryRun: true }
    return this.req('POST', `/repos/${this.owner}/${repo}/git/refs`, { ref: `refs/heads/${branch}`, sha: fromSha })
  }

  /** Move a branch to a commit, discarding what was on it. */
  async resetBranch(repo, branch, sha) {
    if (this.dryRun) return { dryRun: true }
    return this.req('PATCH', `/repos/${this.owner}/${repo}/git/refs/heads/${encodeURIComponent(branch)}`, { sha, force: true })
  }

  async putFile(repo, path, text, { branch, message, sha }) {
    if (this.dryRun) return { dryRun: true }
    return this.req('PUT', `/repos/${this.owner}/${repo}/contents/${encodeURI(path)}`, {
      message, branch, content: Buffer.from(text, 'utf8').toString('base64'), ...(sha ? { sha } : {}),
    })
  }

  /** One multi-file commit, with a non-forced ref update. A moved head fails instead of losing work. */
  async commitFiles(repo, branch, parent, files, message) {
    if (this.dryRun) return { sha: parent, dryRun: true }
    if (await this.headSha(repo, branch) !== parent) throw new Error('write_head_moved')
    const commit = await this.req('GET', `/repos/${this.owner}/${repo}/git/commits/${parent}`)
    const tree = []
    for (const [path, text] of Object.entries(files)) {
      if (text === null) { tree.push({ path, mode: '100644', type: 'blob', sha: null }); continue }
      const blob = await this.req('POST', `/repos/${this.owner}/${repo}/git/blobs`, { content: text, encoding: 'utf-8' })
      tree.push({ path, mode: '100644', type: 'blob', sha: blob.sha })
    }
    const nextTree = await this.req('POST', `/repos/${this.owner}/${repo}/git/trees`, { base_tree: commit.tree.sha, tree })
    const next = await this.req('POST', `/repos/${this.owner}/${repo}/git/commits`, { message, tree: nextTree.sha, parents: [parent] })
    await this.req('PATCH', `/repos/${this.owner}/${repo}/git/refs/heads/${encodeURIComponent(branch)}`, { sha: next.sha, force: false })
    return next
  }

  /**
   * Pull requests, including merged and closed ones.
   *
   * findPull below asks for state=open only, which is right for "is there
   * already a branch open for this", and useless for "what happened to the
   * proposal we opened last week". A merged pull request is invisible to it.
   */
  async listPulls(repo, { state = 'all', head = null, base = null, per_page = 100 } = {}) {
    const q = [`state=${state}`, `per_page=${per_page}`]
    if (head) q.push(`head=${this.owner}:${head}`)
    if (base) q.push(`base=${base}`)
    return this.req('GET', `/repos/${this.owner}/${repo}/pulls?${q.join('&')}`)
  }

  async findPull(repo, head, base) {
    const r = await this.req('GET', `/repos/${this.owner}/${repo}/pulls?state=open&head=${this.owner}:${head}&base=${base}`)
    return r[0] || null
  }

  /** Open issues whose title starts with a marker, so proposals dedupe by target. */
  async findIssue(repo, titlePrefix) {
    const r = await this.req('GET', `/repos/${this.owner}/${repo}/issues?state=open&per_page=100`)
    return r.find((i) => !i.pull_request && i.title.startsWith(titlePrefix)) || null
  }

  async openIssue(repo, { title, body, labels }) {
    if (this.dryRun) return { dryRun: true, html_url: '(dry run)', number: 0 }
    return this.req('POST', `/repos/${this.owner}/${repo}/issues`, { title, body, ...(labels ? { labels } : {}) })
  }

  async comment(repo, number, body) {
    if (this.dryRun) return { dryRun: true }
    return this.req('POST', `/repos/${this.owner}/${repo}/issues/${number}/comments`, { body })
  }

  async closeIssue(repo, number, reason = 'completed') {
    if (this.dryRun) return { dryRun: true }
    return this.req('PATCH', `/repos/${this.owner}/${repo}/issues/${number}`, { state: 'closed', state_reason: reason })
  }

  async openPull(repo, { title, head, base, body, draft = false }) {
    if (this.dryRun) return { dryRun: true, html_url: '(dry run)' }
    return this.req('POST', `/repos/${this.owner}/${repo}/pulls`, { title, head, base, body, ...(draft ? { draft: true } : {}) })
  }

  /** Every open pull request, paged. */
  async openPulls(repo) {
    const out = []
    for (let page = 1; page <= 10; page++) {
      const r = await this.req('GET', `/repos/${this.owner}/${repo}/pulls?state=open&per_page=100&page=${page}`)
      out.push(...r)
      if (r.length < 100) break
    }
    return out
  }

  async closePull(repo, number) {
    if (this.dryRun) return { dryRun: true }
    return this.req('PATCH', `/repos/${this.owner}/${repo}/pulls/${number}`, { state: 'closed' })
  }

  async addLabels(repo, number, labels) {
    if (this.dryRun) return { dryRun: true }
    return this.req('POST', `/repos/${this.owner}/${repo}/issues/${number}/labels`, { labels })
  }

  /** Commit statuses (context -> state) and check runs for one sha. */
  async checksFor(repo, sha) {
    const status = await this.req('GET', `/repos/${this.owner}/${repo}/commits/${sha}/status`)
    const runs = await this.req('GET', `/repos/${this.owner}/${repo}/commits/${sha}/check-runs?per_page=100`)
    const statuses = Object.fromEntries((status.statuses || []).map((s) => [s.context, s.state]))
    return { statuses, runs: (runs.check_runs || []).map((r) => ({ name: r.name, status: r.status, conclusion: r.conclusion })) }
  }

  async getPull(repo, number) {
    return this.req('GET', `/repos/${this.owner}/${repo}/pulls/${number}`)
  }

  /** The files a pull request changes, paged, as GitHub returns them: name, old name, status and patch. */
  async pullChanges(repo, number) {
    const out = []
    for (let page = 1; page <= 30; page++) {
      const r = await this.req('GET', `/repos/${this.owner}/${repo}/pulls/${number}/files?per_page=100&page=${page}`)
      out.push(...r)
      if (r.length < 100) break
    }
    return out
  }

  /** Every path at one commit with its git mode, which tells a file from a link. Null when GitHub cut the list short. */
  async fileModes(repo, sha) {
    const tree = await this.req('GET', `/repos/${this.owner}/${repo}/git/trees/${sha}?recursive=1`)
    return tree.truncated !== false ? null : new Map(tree.tree.map((e) => [e.path, e.mode]))
  }

  /** The paths a pull request changes. */
  async pullFiles(repo, number) {
    return (await this.pullChanges(repo, number)).map((f) => f.filename)
  }

  /** The full message of a branch's head commit. */
  async headMessage(repo, branch) {
    const r = await this.req('GET', `/repos/${this.owner}/${repo}/commits/${encodeURIComponent(branch)}`)
    return r.commit?.message || ''
  }

  /** Branch names under a prefix, e.g. "steward/". */
  async branchesWithPrefix(repo, prefix) {
    const r = await this.req('GET', `/repos/${this.owner}/${repo}/git/matching-refs/heads/${prefix.split('/').map(encodeURIComponent).join('/')}`)
    return r.map((ref) => ref.ref.replace(/^refs\/heads\//, ''))
  }

  /** The newest commits on a branch: [{ sha, subject, date }]. */
  async recentCommits(repo, branch, count = 30, path = null) {
    const r = await this.req('GET', `/repos/${this.owner}/${repo}/commits?sha=${encodeURIComponent(branch)}&per_page=${count}${path ? `&path=${encodeURIComponent(path)}` : ''}`)
    return r.map((c) => ({ sha: c.sha, subject: String(c.commit?.message || '').split('\n')[0], date: String(c.commit?.committer?.date || '').slice(0, 10) }))
  }

  /**
   * Point a branch at one fresh commit on top of `base` carrying `files`, creating
   * the branch when it is missing. Only for branches the harness alone writes:
   * whatever was on the branch before is replaced, and a pull request open on it
   * stays open with the new head.
   */
  async rebuildBranch(repo, branch, base, files, message) {
    if (this.dryRun) return { sha: base, dryRun: true }
    const commit = await this.req('GET', `/repos/${this.owner}/${repo}/git/commits/${base}`)
    const tree = []
    for (const [path, text] of Object.entries(files)) {
      const blob = await this.req('POST', `/repos/${this.owner}/${repo}/git/blobs`, { content: text, encoding: 'utf-8' })
      tree.push({ path, mode: '100644', type: 'blob', sha: blob.sha })
    }
    const nextTree = await this.req('POST', `/repos/${this.owner}/${repo}/git/trees`, { base_tree: commit.tree.sha, tree })
    const next = await this.req('POST', `/repos/${this.owner}/${repo}/git/commits`, { message, tree: nextTree.sha, parents: [base] })
    if (await this.branchExists(repo, branch)) await this.req('PATCH', `/repos/${this.owner}/${repo}/git/refs/heads/${encodeURIComponent(branch)}`, { sha: next.sha, force: true })
    else await this.createBranch(repo, branch, next.sha)
    return next
  }

  /** Merge base into a pull request's head (GitHub's "Update branch"); never rewrites it. */
  async updateBranch(repo, number, expectedHead) {
    if (this.dryRun) return { dryRun: true }
    return this.req('PUT', `/repos/${this.owner}/${repo}/pulls/${number}/update-branch`, { expected_head_sha: expectedHead })
  }

  /**
   * Merge a pull request at exactly `sha`, squashing where the repository allows
   * it and merging where it only allows that. Returns GitHub's answer.
   */
  async mergePull(repo, number, { sha, title, message = '' }) {
    if (this.dryRun) return { merged: true, sha: null, dryRun: true }
    // message null leaves the body to GitHub: for a squash, every commit's message, so their Ruling lines survive.
    const body = (method) => ({ sha, merge_method: method, commit_title: title, ...(message === null ? {} : { commit_message: message }) })
    try {
      return await this.req('PUT', `/repos/${this.owner}/${repo}/pulls/${number}/merge`, body('squash'))
    } catch (e) {
      if (e.status !== 405 || !/squash/i.test(e.message)) throw e
      return this.req('PUT', `/repos/${this.owner}/${repo}/pulls/${number}/merge`, body('merge'))
    }
  }

  /** Reviews on a pull request: [{ user, state, commit_id }], oldest first. */
  async pullReviews(repo, number) {
    const r = await this.req('GET', `/repos/${this.owner}/${repo}/pulls/${number}/reviews?per_page=100`)
    return r.map((v) => ({ user: v.user?.login || '', state: v.state, commit_id: v.commit_id }))
  }

  /** A draft pull request becomes ready for review. REST has no endpoint for it. */
  async markReady(nodeId) {
    if (this.dryRun) return { dryRun: true }
    return this.req('POST', 'https://api.github.com/graphql', {
      query: 'mutation($id: ID!) { markPullRequestReadyForReview(input: { pullRequestId: $id }) { pullRequest { number isDraft } } }',
      variables: { id: nodeId },
    })
  }
}
