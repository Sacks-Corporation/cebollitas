"""One-off import of the 2025 events from the Google Sheet (first tab, as CSV).

Run from the `api/` directory. It only prints what it would do unless --apply
is given:

    python scripts/load_events_2025.py --csv <file.csv> --db cebollitas_dev
    python scripts/load_events_2025.py --csv <file.csv> --db cebollitas_dev --apply

It adds the events, the trip and the 2025 monthly assignments to MongoDB. It
never replaces or deletes records, and ids are deterministic, so running it
again adds nothing. A backup is written to api/data/backups/ before applying.

The 2025 contract gave 5 extra points to whoever stayed when a plan was
extended. Those attendees are stored in `extendedAttendeeIds`, which rankings
read. Monthly events store only `voteAverage`: no individual votes are made up.

`repositories.data_store` is deliberately not imported: importing it seeds the
target backend.
"""

import argparse
import csv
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
EXPECTED_ROWS = 24

REGULAR_POINTS = 30
ORGANIZER_POINTS = 40
MONTHLY_POINTS = 40
TRIP_POINTS = 70
EXTENSION_POINTS = 5

# Sheet column header -> user name in allowed_users
NAMES = {
    "Axel": "Axel Reynoso",
    "Cala": "Santiago Cala",
    "Nacho": "Ignacio Calvo",
    "Carlos": "Carlos Martinez Devesa",
    "Fer": "Fernando Suarez",
    "Lucky": "Lucas Mateo Sacks",
    "Winnie": "Mateo Lozano",
    "Pela": "Nicolas Escobar",
    "Petro": "Martin Petrone",
    "Renzo": "Renzo Tamburella",
    "Seba": "Sebastian Arias",
    "Risitos": "Ignacio Taricco",
}

# Title -> trip data the sheet does not have in a parseable form
TRIPS = {
    "Vacaciones San Bernardo": {
        "startDate": "2025-01-18",
        "endDate": "2025-01-26",
        "destinations": ["San Bernardo"],
    },
}

# Monthly events held outside the month they count for (title -> month)
ASSIGNED_MONTHS = {
    "Evento del mes: Canton Cala": 1,
}

ASSIGNMENTS = {
    "1": "Santiago Cala",
    "2": "Lucas Mateo Sacks",
    "3": "Renzo Tamburella",
    "4": "Axel Reynoso",
    "6": "Martin Petrone",
    "7": "Mateo Lozano",
    "10": "Ignacio Taricco",
}


def stable_id(kind: str, date: str, title: str) -> str:
    return str(uuid.uuid5(uuid.NAMESPACE_DNS, f"cebollitas:{kind}:{date}:{title}"))


def parse_date(raw: str) -> str:
    for fmt in ("%d/%m/%Y", "%d/%m/%y"):
        try:
            return datetime.strptime(raw.strip(), fmt).date().isoformat()
        except ValueError:
            continue
    raise SystemExit(f"Unparseable date {raw!r}. Aborting.")


def timestamps(date: str) -> dict:
    # The event's own date, so the 30-day voting window is already closed.
    stamp = f"{date}T12:00:00+00:00"
    return {"createdAt": stamp, "updatedAt": stamp}


def build_event(title: str, description: str, raw_date: str, points: dict, ids: dict) -> dict:
    date = parse_date(raw_date)
    monthly = title.startswith("Evento del mes")
    top = max(points.values())
    organizers = [nick for nick, value in points.items() if value == top]
    if len(organizers) != 1:
        raise SystemExit(f"'{title}': cannot tell the organizer from the points. Aborting.")
    organizer = organizers[0]

    extended = []
    for nick, value in points.items():
        if monthly:
            valid = nick == organizer or value == MONTHLY_POINTS
        else:
            base = ORGANIZER_POINTS if nick == organizer else REGULAR_POINTS
            valid = value in (base, base + EXTENSION_POINTS)
            if value == base + EXTENSION_POINTS:
                extended.append(nick)
        if not valid:
            raise SystemExit(f"'{title}': unexpected {value} points for {nick}. Aborting.")

    event = {
        "id": stable_id("event", date, title),
        "title": title,
        "description": description,
        "date": date,
        "eventType": "monthly_event" if monthly else "regular",
        "attendeeIds": [ids[nick] for nick in points],
        "organizerId": ids[organizer],
        "creatorId": ids[organizer],
        **timestamps(date),
    }
    if monthly:
        event["voteAverage"] = top / 10
        if title in ASSIGNED_MONTHS:
            event["assignedMonth"] = ASSIGNED_MONTHS[title]
    if extended:
        event["extendedAttendeeIds"] = [ids[nick] for nick in extended]
    return event


def build_trip(title: str, description: str, points: dict, ids: dict) -> dict:
    if any(value != TRIP_POINTS for value in points.values()):
        raise SystemExit(f"'{title}': unexpected trip points. Aborting.")
    trip = TRIPS[title]
    return {
        "id": stable_id("trip", trip["startDate"], title),
        "title": title,
        "description": description,
        **trip,
        "attendeeIds": [ids[nick] for nick in points],
        **timestamps(trip["startDate"]),
    }


def parse_sheet(path: Path, ids: dict) -> tuple[list[dict], list[dict]]:
    with path.open(encoding="utf-8", newline="") as handle:
        rows = list(csv.reader(handle))
    nicks = rows[2][4:16]
    if nicks != list(NAMES):
        raise SystemExit(f"Unexpected columns {nicks}. Aborting.")

    events, trips = [], []
    totals = dict.fromkeys(nicks, 0)
    for row in rows[3:]:
        title = row[3].strip()
        if not title:
            continue
        points = {nick: int(value) for nick, value in zip(nicks, row[4:16]) if int(value) > 0}
        for nick, value in points.items():
            totals[nick] += value
        description = row[16].strip() or title
        if len(title) > 100 or len(description) > 1000:
            raise SystemExit(f"'{title}': title or description too long. Aborting.")
        if title in TRIPS:
            trips.append(build_trip(title, description, points, ids))
        else:
            events.append(build_event(title, description, row[2], points, ids))

    if len(events) + len(trips) != EXPECTED_ROWS:
        raise SystemExit(f"Read {len(events) + len(trips)} rows, expected {EXPECTED_ROWS}. Aborting.")
    sheet_totals = next(row for row in rows if row[1].strip() == "Sumatoria")[4:16]
    if list(totals.values()) != [int(value) for value in sheet_totals]:
        raise SystemExit("Points do not add up to the sheet's totals row. Aborting.")
    events.sort(key=lambda event: event["date"])
    return events, trips


def backup(collections: dict) -> Path:
    BACKUP_DIR.mkdir(parents=True, exist_ok=True)
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    path = BACKUP_DIR / f"before-events-2025-{stamp}.json"
    path.write_text(json.dumps(collections, ensure_ascii=False, indent=2, default=str), encoding="utf-8")
    return path


def main(argv=None) -> None:
    parser = argparse.ArgumentParser(description="Import the 2025 events from the sheet's CSV export.")
    parser.add_argument("--csv", required=True, type=Path, help="CSV export of the sheet's first tab")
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
    ids = {nick: ids_by_name[name] for nick, name in NAMES.items()}
    nick_by_id = {user_id: nick for nick, user_id in ids.items()}

    events, trips = parse_sheet(args.csv, ids)
    current = {name: list(db[name].find({})) for name in ("events", "trips", "monthly_assignments")}

    pending = {}
    for name, items, field in (("events", events, "date"), ("trips", trips, "startDate")):
        ours = {item["id"] for item in items}
        existing = {doc["_id"] for doc in current[name]}
        foreign = [
            doc for doc in current[name]
            if str(doc.get(field, "")).startswith(YEAR) and doc["_id"] not in ours
        ]
        if foreign:
            titles = ", ".join(str(doc.get("title")) for doc in foreign)
            raise SystemExit(f"{name} already has other {YEAR} records: {titles}. Aborting.")
        pending[name] = [item for item in items if item["id"] not in existing]

    singletons = [doc for doc in current["monthly_assignments"] if doc.get("_singleton")]
    if len(singletons) != 1:
        raise SystemExit(f"Found {len(singletons)} monthly_assignments documents, expected one. Aborting.")
    assignments = singletons[0].get("data") or {}
    if not all(isinstance(months, dict) for months in assignments.values()):
        raise SystemExit("monthly_assignments is not grouped by year; migrate it first. Aborting.")
    if YEAR in assignments and assignments[YEAR] != ASSIGNMENTS:
        raise SystemExit(f"monthly_assignments already has a different {YEAR}. Aborting.")
    add_assignments = YEAR not in assignments

    for event in events:
        extra = ""
        if "voteAverage" in event:
            extra += f" | average {event['voteAverage']}"
        if "assignedMonth" in event:
            extra += f" | counts for month {event['assignedMonth']}"
        if "extendedAttendeeIds" in event:
            extra += " | +5: " + ", ".join(nick_by_id[i] for i in event["extendedAttendeeIds"])
        print(f"  {event['date']} | {event['eventType']:<13} | {nick_by_id[event['organizerId']]:<7} "
              f"| {len(event['attendeeIds']):>2} | {event['title']}{extra}")
    for trip in trips:
        print(f"  {trip['startDate']} | trip          | {'-':<7} | {len(trip['attendeeIds']):>2} | {trip['title']}")

    print(f"To add: {len(pending['events'])} of {len(events)} events, {len(pending['trips'])} of {len(trips)} trips, "
          f"{len(ASSIGNMENTS) if add_assignments else 0} monthly assignments")
    print(f"Existing records left untouched: {len(current['events'])} events, {len(current['trips'])} trips")

    if not args.apply:
        print("Dry run: nothing was written. Re-run with --apply to import.")
        return
    if not (pending["events"] or pending["trips"] or add_assignments):
        print("Already imported. Nothing to do.")
        return

    print(f"Backup: {backup(current)}")
    for name, items in pending.items():
        if items:
            db[name].insert_many([{"_id": item["id"], **{k: v for k, v in item.items() if k != "id"}} for item in items])
    if add_assignments:
        result = db.monthly_assignments.update_one(
            {"_id": singletons[0]["_id"], f"data.{YEAR}": {"$exists": False}},
            {"$set": {f"data.{YEAR}": ASSIGNMENTS}},
        )
        if result.matched_count != 1:
            raise SystemExit("Events were imported, but monthly_assignments changed meanwhile. Run again.")
    print("Imported.")


if __name__ == "__main__":
    main()
