"""Search reviewed observations offline. Reads one delegated packet from stdin."""
import hashlib
import json
import re
import sys
from pathlib import Path

INDEX = Path(__file__).resolve().parents[1] / "references" / "pilot.json"
PIN = "7f9ab3729c8f21889fdaa8a37123ac1582aa81f7b0b953072828474ab2a2cf69"
FIELDS = {"owner", "decision", "product_user", "surface", "existing_system",
          "need", "arm", "constraints", "query"}


def search(packet):
    if not isinstance(packet, dict) or set(packet) != FIELDS or any(
            not isinstance(v, str) or not v.strip() for v in packet.values()):
        raise ValueError("Supply exactly " + ", ".join(sorted(FIELDS)))
    if packet["owner"] not in ("krish-design", "build-apps-with-krish"):
        raise ValueError("Requires explicit design owner delegation")
    if not re.fullmatch(r"[A-Za-z0-9_-]{1,48}", packet["arm"]) or packet["arm"].lower() in ("all", "every"):
        raise ValueError("Name one arm")
    if packet["need"] != "reference":
        raise ValueError("Only reference retrieval is supported")
    raw = INDEX.read_bytes()
    if hashlib.sha256(raw).hexdigest() != PIN:
        raise ValueError("Pilot index differs from reviewed pin")
    index = json.loads(raw)
    terms = set(re.findall("[a-z0-9]+", packet["query"].lower()))
    hits = []
    for row in index["references"]:
        matched = sorted(terms.intersection(row["tags"].split() + row["slug"].split(".")))
        if matched:
            url = f'{index["source"]}/blob/{index["commit"]}/{row["path"]}'
            hits.append(dict(row, matched=matched, url=url))
    hits.sort(key=lambda hit: (-len(hit["matched"]), hit["slug"]))
    return dict(packet, authority="Advisory interpretations only", commit=index["commit"],
                candidates=hits[:3])


if __name__ == "__main__":
    try:
        print(json.dumps(search(json.load(sys.stdin)), indent=2))
    except (ValueError, OSError) as exc:
        sys.exit(str(exc))
