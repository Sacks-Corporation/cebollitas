"""One-off migration: group monthly_assignments by year.

    {"1": name, ..., "12": name}  ->  {"2026": {"1": name, ..., "12": name}}

Run from the `api/` directory, after deploying the API version that reads both
shapes. It only prints what it would do unless --apply is given:

    python scripts/migrate_monthly_assignments_by_year.py --db <database>
    python scripts/migrate_monthly_assignments_by_year.py --db <database> --apply

The backend is picked like the API does (Mongo when MONGODB_URI is set, else
local JSON in DATA_DIR). On Mongo, --db must equal MONGODB_DB. Already migrated
data is left untouched. A backup of the previous value is written to
api/data/backups/ before applying.

`repositories.data_store` is deliberately not imported: importing it seeds the
target backend.
"""

import argparse
import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path

API_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))

from dotenv import load_dotenv  # noqa: E402

COLLECTION = "monthly_assignments"
# Year the flat (not yet migrated) assignments belong to.
LEGACY_YEAR = "2026"
BACKUP_DIR = API_DIR / "data" / "backups"
MONTHS = {str(month) for month in range(1, 13)}


def _is_month_map(value) -> bool:
    return (
        isinstance(value, dict)
        and bool(value)
        and all(key in MONTHS and isinstance(name, str) for key, name in value.items())
    )


def classify(data) -> str:
    """Return "flat", "nested", "empty" or "unknown"."""
    if not data:
        return "empty"
    if _is_month_map(data):
        return "flat"
    if isinstance(data, dict) and all(
        len(key) == 4 and key.isdigit() and _is_month_map(months) for key, months in data.items()
    ):
        return "nested"
    return "unknown"


def describe(data) -> str:
    shape = classify(data)
    if shape == "flat":
        return f"flat, {len(data)} months"
    if shape == "nested":
        return "by year, " + ", ".join(f"{year}: {len(months)} months" for year, months in sorted(data.items()))
    return shape


class JsonTarget:
    def __init__(self) -> None:
        from repositories.json_repository import JsonRepository

        data_dir = Path(os.getenv("DATA_DIR") or str(API_DIR / "data")).resolve()
        path = data_dir / f"{COLLECTION}.json"
        # JsonRepository would create a missing file, so check first.
        if not path.exists():
            raise SystemExit(f"{path} does not exist. Aborting.")
        self.repo = JsonRepository(path)
        self.label = f"JSON files in {data_dir}"

    def read(self):
        return self.repo.read()

    def write(self, data) -> None:
        self.repo.write(data)


class MongoTarget:
    def __init__(self, db_name: str) -> None:
        effective = os.getenv("MONGODB_DB", "cebollitas")
        if db_name != effective:
            raise SystemExit(f"--db '{db_name}' does not match MONGODB_DB '{effective}'. Aborting.")
        from repositories.mongo_repository import get_db

        self.collection = get_db()[COLLECTION]
        self.doc_id = None
        self.label = f"MongoDB, database '{effective}'"

    def read(self):
        docs = list(self.collection.find({"_singleton": True}))
        if len(docs) > 1:
            raise SystemExit(f"Found {len(docs)} singleton documents, expected one. Aborting.")
        if not docs:
            return {}
        self.doc_id = docs[0]["_id"]
        return docs[0].get("data")

    def write(self, data) -> None:
        # A single atomic update, unlike MongoRepository.write (delete + insert).
        result = self.collection.update_one({"_id": self.doc_id}, {"$set": {"data": data}})
        if result.matched_count != 1:
            raise SystemExit("The document disappeared before the update. Nothing was written.")


def backup(data) -> Path:
    BACKUP_DIR.mkdir(parents=True, exist_ok=True)
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    path = BACKUP_DIR / f"{COLLECTION}-{stamp}.json"
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    return path


def main(argv=None) -> None:
    parser = argparse.ArgumentParser(description="Group monthly_assignments by year.")
    parser.add_argument("--db", required=True, help="target database name; must match MONGODB_DB on Mongo")
    parser.add_argument("--apply", action="store_true", help="write the changes (default is a dry run)")
    args = parser.parse_args(argv)

    load_dotenv(API_DIR / ".env")
    if os.getenv("MONGODB_URI"):
        target = MongoTarget(args.db)
    else:
        target = JsonTarget()
        print("MONGODB_URI is not set: using local JSON, --db is ignored.")

    print(f"Backend: {target.label}")
    current = target.read()
    shape = classify(current)
    print(f"Before:  {describe(current)}")

    if shape == "nested":
        print("Already migrated. Nothing to do.")
        return
    if shape == "empty":
        raise SystemExit("There are no assignments to migrate. Aborting.")
    if shape != "flat":
        raise SystemExit("Unrecognised or mixed shape. Aborting without writing.")

    migrated = {LEGACY_YEAR: current}
    print(f"After:   {describe(migrated)}")

    if not args.apply:
        print("Dry run: nothing was written. Re-run with --apply to migrate.")
        return

    print(f"Backup:  {backup(current)}")
    target.write(migrated)
    print("Migrated.")


if __name__ == "__main__":
    main()
