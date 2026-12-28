# Reproducible installation

Krish requested the hire-your-mck integration and approved the separate deck skill on 2026-12-28 (docs/proposals/2026-12-28-proposal-engine.md). This is a rendering dependency only. The upstream plugin and its prompts stay inactive.

Retrieved the pinned repository on 2026-12-28 at 22:05 UTC. Checked its schema, re-rendered the upstream example and compared its supplied slide titles on 2026-12-28. Recheck the pin and syntax before each upgrade.

The producing agent prepares the environment once per machine and checks the pinned blobs automatically on every build. The maintainer reviews changes only on an explicit dependency upgrade. Use Python 3.11 or newer in an isolated environment. From ai-harness run

    python -m venv /private/deck-env
    . /private/deck-env/bin/activate
    python -m pip install -r skills/strategy-decks/requirements.txt
    git clone --no-checkout https://github.com/brianlee0113/hire-your-mck.git /private/hire-your-mck
    git -C /private/hire-your-mck checkout --detach a246c09152489aaa2f24324f9332f97f16692600

Reuse this checkout offline. The adapter reads only committed renderer, theme, schema and checker files from this revision. MIT, Brian Lee, see THIRD_PARTY_NOTICES.md. Map geometry originates from public domain Natural Earth. No plugin installation, provider code, model key or automatic upgrade. Install LibreOffice for PDF output. Use Node 20 or newer and npm ci in Strategist for proposals.

To upgrade, review upstream diff and dependencies, licence, schema, fonts, map rights, filesystem access and rendering code. Change PIN and this record together. Recheck the upstream examples, all three cross-repository packs, workbook sources and rendered pages. Roll back both references on drift.
