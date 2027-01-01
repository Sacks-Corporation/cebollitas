"""Load a year's monthly organizers from the previous year's final ranking.

The 1st place organizes January, the 2nd February, and so on. Ties in points go to
whoever organized more events that year (the count shown on the profile page), and
a remaining tie is drawn at random. Points are given explicitly, as shown on the
Rankings page, because scoring (with its encrypted votes) lives in the API.

Run from the `api/` directory; it only prints what it would do unless --apply is
given. When there was a draw, --apply needs the --seed printed by the dry run, so
that what was reviewed is what gets written:

    python scripts/load_monthly_assignments.py --year 2027 --db <database> --ranking "Name 1=900, Name 2=850, ..."
    python scripts/load_monthly_assignments.py --year 2027 --db <database> --ranking "..." --apply [--seed N]

It never replaces a year that is already loaded. `monthly_assignments` must be
grouped by year first (migrate_monthly_assignments_by_year.py). A backup is
written to api/data/backups/ before applying.

`repositories.data_store` is deliberately not imported: importing it seeds the
target backend.
"""

import argparse
import json
import os
import random
import sys
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path

API_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))

from dotenv import load_dotenv  # noqa: E402

BACKUP_DIR = API_DIR / "data" / "backups"


def parse_ranking(raw: str, known_names: set[str]) -> dict[str, int]:
    points: dict[str, int] = {}
    for entry in raw.split(","):
        name, separator, value = (part.strip() for part in entry.partition("="))
        if not separator or not value.isdigit():
            raise SystemExit(f"Expected 'Name=points', got {entry.strip()!r}. Aborting.")
        if name in points:
            raise SystemExit(f"{name} is repeated. Aborting.")
        points[name] = int(value)
    if len(points) != 12:
        raise SystemExit(f"Expected 12 names, got {len(points)}. Aborting.")
    unknown = [name for name in points if name not in known_names]
    if unknown:
        raise SystemExit(f"Users not found: {', '.join(unknown)}. Aborting.")
    return points


def order_names(points: dict[str, int], organized: dict[str, int], seed: int) -> tuple[list[str], list[list[str]]]:
    """Return the names in order and the groups whose order was drawn at random."""
    groups: dict[tuple[int, int], list[str]] = {}
    for name in sorted(points):  # sorted, so the draw does not depend on the input order
        groups.setdefault((points[name], organized.get(name, 0)), []).append(name)
    rng = random.Random(seed)
    order: list[str] = []
    drawn: list[list[str]] = []
    for key in sorted(groups, reverse=True):
        group = groups[key]
        if len(group) > 1:
            rng.shuffle(group)
            drawn.append(group)
        order.extend(group)
    return order, drawn


def main(argv=None) -> None:
    parser = argparse.ArgumentParser(description="Load a year's monthly organizers.")
    parser.add_argument("--year", required=True, type=int, choices=range(2027, 2101), metavar="YEAR")
    parser.add_argument("--db", required=True, help="target database name; must match MONGODB_DB")
    parser.add_argument("--ranking", required=True, help="previous year's final ranking: 12 comma-separated Name=points")
    parser.add_argument("--seed", type=int, help="seed of the random draw, as printed by the dry run")
    parser.add_argument("--apply", action="store_true", help="write the changes (default is a dry run)")
    args = parser.parse_args(argv)
    sys.stdout.reconfigure(encoding="utf-8")

    load_dotenv(API_DIR / ".env")
    if not os.getenv("MONGODB_URI"):
        raise SystemExit("MONGODB_URI is not set. Aborting.")
    effective = os.getenv("MONGODB_DB", "cebollitas")
    if args.db != effective:
        raise SystemExit(f"--db '{args.db}' does not match MONGODB_DB '{effective}'. Aborting.")

    from repositories.mongo_repository import get_db

    db = get_db()
    print(f"Target: MongoDB, database '{db.name}'")
    year = str(args.year)
    name_by_id = {user["_id"]: user["name"] for user in db.allowed_users.find({}, {"name": 1})}
    points = parse_ranking(args.ranking, set(name_by_id.values()))
    organized = Counter(
        name_by_id.get(organizer_id)
        for event in db.events.find({}, {"date": 1, "organizerId": 1, "organizerIds": 1})
        if str(event.get("date", "")).startswith(str(args.year - 1))
        # Events saved before `organizerIds` only have `organizerId`.
        for organizer_id in (
            event["organizerIds"] if isinstance(event.get("organizerIds"), list) else [event.get("organizerId")]
        )
    )
    seed = args.seed if args.seed is not None else random.SystemRandom().randrange(1_000_000)
    order, drawn = order_names(points, organized, seed)
    wanted = {str(month): name for month, name in enumerate(order, start=1)}

    docs = list(db.monthly_assignments.find({"_singleton": True}))
    if len(docs) != 1:
        raise SystemExit(f"Found {len(docs)} monthly_assignments documents, expected one. Aborting.")
    current = docs[0].get("data") or {}
    if not all(isinstance(months, dict) for months in current.values()):
        raise SystemExit("monthly_assignments is not grouped by year; migrate it first. Aborting.")
    if year in current:
        if current[year] == wanted:
            print("Already loaded. Nothing to do.")
            return
        raise SystemExit(f"{year} already has different organizers. Aborting.")

    for month, name in wanted.items():
        print(f"  {year}-{int(month):02d} | {name:<22} | {points[name]:>4} pts | {organized[name]:>2} organized")
    for group in drawn:
        print(f"Drawn at random (seed {seed}): {', '.join(group)}")
    if not args.apply:
        print("Dry run: nothing was written. Re-run with --apply to load."
              + (f" Add --seed {seed} to keep this draw." if drawn else ""))
        return
    if drawn and args.seed is None:
        raise SystemExit("There was a random draw: pass the --seed printed by the dry run. Aborting.")

    BACKUP_DIR.mkdir(parents=True, exist_ok=True)
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    path = BACKUP_DIR / f"monthly_assignments-{stamp}.json"
    path.write_text(json.dumps(current, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Backup: {path}")
    result = db.monthly_assignments.update_one(
        {"_id": docs[0]["_id"], f"data.{year}": {"$exists": False}},
        {"$set": {f"data.{year}": wanted}},
    )
    if result.matched_count != 1:
        raise SystemExit("monthly_assignments changed meanwhile. Nothing was written.")
    print("Loaded.")


if __name__ == "__main__":
    main()
