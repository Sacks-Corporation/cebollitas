"""One-off import of the 2025 football matches ("Partiditos de la gente", tab 2025).

Run from the `api/` directory with the sheet exported as .xlsx. It only prints
what it would do unless --apply is given:

    python scripts/load_matches_2025.py --xlsx <file.xlsx> --db cebollitas_dev
    python scripts/load_matches_2025.py --xlsx <file.xlsx> --db cebollitas_dev --apply

It only adds matches to MongoDB: it never replaces or deletes records, and ids
are deterministic, so running it again adds nothing. A backup is written to
api/data/backups/ before applying.

`repositories.data_store` is deliberately not imported: importing it seeds the
target backend.
"""

import argparse
import json
import os
import sys
import uuid
from datetime import datetime, timezone
from pathlib import Path

API_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))

from dotenv import load_dotenv  # noqa: E402

YEAR = "2025"
ALLOWED_DBS = {"cebollitas_dev", "cebollitas"}
BACKUP_DIR = API_DIR / "data" / "backups"
EXPECTED_MATCHES = 145

RESULTS = {"victoria": "win", "empate": "draw", "derrota": "loss"}

NAMES = {
    "nacho": "Ignacio Calvo",
    "cala": "Santiago Cala",
    "mateo": "Mateo Lozano",
    "luqui": "Lucas Mateo Sacks",
    "renzo": "Renzo Tamburella",
    "pela": "Nicolas Escobar",
}

# Dates mistyped in the sheet: row -> (player, date)
DATE_FIXES = {
    10: ("cala", "2025-01-31"),  # typed as 2012
    37: ("cala", "2025-04-04"),  # stored as the bare serial number 45751
}


def parse_sheet(path: Path, ids: dict) -> tuple[list[dict], dict]:
    from openpyxl import load_workbook

    sheet = load_workbook(str(path), data_only=True)[YEAR]
    matches: list[dict] = []
    stats: dict[str, list[int]] = {}
    for row in range(3, sheet.max_row + 1):
        name, raw_date, raw_result, goals = (sheet.cell(row, col).value for col in range(1, 5))
        if name is None and raw_date is None and raw_result is None:
            continue
        nick = str(name).strip().lower()
        result = RESULTS.get(str(raw_result).strip().lower())
        if nick not in NAMES or result is None or not isinstance(goals, (int, float)):
            raise SystemExit(f"Row {row}: unexpected {(name, raw_result, goals)}. Aborting.")
        if row in DATE_FIXES:
            fixed_nick, date = DATE_FIXES[row]
            if nick != fixed_nick:
                raise SystemExit(f"Row {row}: the sheet changed, date fix does not apply. Aborting.")
        elif isinstance(raw_date, datetime):
            date = raw_date.date().isoformat()
        else:
            raise SystemExit(f"Row {row}: unexpected date {raw_date!r}. Aborting.")
        if not date.startswith(YEAR):
            raise SystemExit(f"Row {row}: date {date} is not in {YEAR}. Aborting.")

        matches.append({
            "id": str(uuid.uuid5(uuid.NAMESPACE_DNS, f"cebollitas:match:{YEAR}:{row}:{nick}:{date}")),
            "userId": ids[nick],
            "date": date,
            "result": result,
            "goals": int(goals),
            "stadium": None,
        })
        row_stats = stats.setdefault(nick, [0, 0, 0, 0, 0])
        row_stats[0] += 1
        row_stats[["win", "draw", "loss"].index(result) + 1] += 1
        row_stats[4] += int(goals)

    if len(matches) != EXPECTED_MATCHES:
        raise SystemExit(f"Read {len(matches)} matches, expected {EXPECTED_MATCHES}. Aborting.")

    # Cross-check with the sheet's own table: H = name, I..M = played/won/drawn/lost/goals.
    table = {}
    for row in range(2, 20):
        label = sheet.cell(row, 8).value
        if label and sheet.cell(row, 9).value:
            table[str(label).strip().lower()] = [int(sheet.cell(row, col).value) for col in range(9, 14)]
    if table != stats:
        raise SystemExit(f"Stats do not match the sheet's table.\n  read:  {stats}\n  table: {table}\nAborting.")
    return matches, stats


def main(argv=None) -> None:
    parser = argparse.ArgumentParser(description="Import the 2025 football matches.")
    parser.add_argument("--xlsx", required=True, type=Path, help="xlsx export of the sheet")
    parser.add_argument("--db", required=True, help="target database name; must match MONGODB_DB")
    parser.add_argument("--apply", action="store_true", help="write the changes (default is a dry run)")
    args = parser.parse_args(argv)
    sys.stdout.reconfigure(encoding="utf-8")

    load_dotenv(API_DIR / ".env")
    if not os.getenv("MONGODB_URI"):
        raise SystemExit("MONGODB_URI is not set. Aborting.")
    effective = os.getenv("MONGODB_DB", "cebollitas")
    if args.db != effective:
        raise SystemExit(f"--db '{args.db}' does not match MONGODB_DB '{effective}'. Aborting.")
    if args.db not in ALLOWED_DBS:
        raise SystemExit(f"'{args.db}' is not an allowed target ({', '.join(sorted(ALLOWED_DBS))}). Aborting.")

    from repositories.mongo_repository import get_db

    db = get_db()
    print(f"Target: MongoDB, database '{db.name}'")

    ids_by_name = {user["name"]: user["_id"] for user in db.allowed_users.find({}, {"name": 1})}
    missing = [name for name in NAMES.values() if name not in ids_by_name]
    if missing:
        raise SystemExit(f"Users not found: {', '.join(missing)}. Aborting.")
    matches, stats = parse_sheet(args.xlsx, {nick: ids_by_name[name] for nick, name in NAMES.items()})

    current = list(db.matches.find({}))
    ours = {match["id"] for match in matches}
    foreign = [doc for doc in current if str(doc.get("date", "")).startswith(YEAR) and doc["_id"] not in ours]
    if foreign:
        raise SystemExit(f"There are already {len(foreign)} other {YEAR} matches. Aborting.")
    existing = {doc["_id"] for doc in current}
    pending = [match for match in matches if match["id"] not in existing]

    for nick, (played, won, drawn, lost, goals) in stats.items():
        print(f"  {NAMES[nick]:<18} played {played:>3} | {won:>2}W {drawn:>2}D {lost:>2}L | {goals:>2} goals")
    print(f"To add: {len(pending)} of {len(matches)} matches. Existing left untouched: {len(current)}")

    if not args.apply:
        print("Dry run: nothing was written. Re-run with --apply to import.")
        return
    if not pending:
        print("Already imported. Nothing to do.")
        return

    BACKUP_DIR.mkdir(parents=True, exist_ok=True)
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    path = BACKUP_DIR / f"before-matches-{YEAR}-{stamp}.json"
    path.write_text(json.dumps(current, ensure_ascii=False, indent=2, default=str), encoding="utf-8")
    print(f"Backup: {path}")
    db.matches.insert_many([{"_id": m["id"], **{k: v for k, v in m.items() if k != "id"}} for m in pending])
    print("Imported.")


if __name__ == "__main__":
    main()
