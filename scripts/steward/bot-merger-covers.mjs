#!/usr/bin/env node
/**
 * Whether the harness's bot merger works in a repository: exit 0 when it does.
 *
 * A docs steward run that cannot land puts its work on `steward/YYYY-MM-DD`,
 * and its own token often cannot open the pull request. merge-bot-prs.mjs
 * opens it then, but only where the canon sync goes. Anywhere else nobody saw
 * the branch: from 10 to 23 December 2026 mindmake's documentation missed main
 * on 11 of 14 nights, and every run was green. The publish job asks here, and
 * fails a run whose work nobody would see.
 *
 *   node scripts/steward/bot-merger-covers.mjs <repository name>
 *
 * The answer comes from state/fleet.yaml, as the merger's own does. A name the
 * fleet does not hold is not covered.
 */

import { readFileSync } from 'node:fs'
import { parseYaml } from '../lib/yaml.mjs'
import { canonSyncRepos } from '../lib/fleet.mjs'

const name = process.argv[2]
const fleet = parseYaml(readFileSync(new URL('../../state/fleet.yaml', import.meta.url), 'utf8'))
process.exit(canonSyncRepos(fleet).some((r) => r.name === name || (r.aliases || []).includes(name)) ? 0 : 1)
