"""GymPulse club rules. Each public mutation runs inside one database transaction."""
import calendar
import re
from datetime import date, timedelta
from random import Random

from member import Member

MONTHS = {"Monthly": 1, "Quarterly": 3, "Yearly": 12}
STATIONS = ["Treadmill 1", "Treadmill 2", "Spin bike 1", "Spin bike 2",
            "Bench press", "Squat rack", "Mat 1", "Mat 2"]


def required(value, limit=60):
    if not isinstance(value, str) or not value.strip() or len(value.strip()) > limit:
        raise ValueError(f"Enter a value between 1 and {limit} characters.")
    return value.strip()


def valid_plan(plan):
    if plan not in MONTHS:
        raise ValueError("Choose a membership plan.")
    return plan


def extend(start, plan):
    """Keep the same day where possible, even across leap years."""
    year, month = divmod(start.month - 1 + MONTHS[valid_plan(plan)], 12)
    year += start.year
    month += 1
    day = min(start.day, calendar.monthrange(year, month)[1])
    return date(year, month, day)


class Membership(Member):
    """Reuse the team's original Member constructor and add a dated membership."""
    def __init__(self, member_id, name, plan, joined):
        key = required(member_id, 24).upper()
        if not re.fullmatch(r"[A-Z0-9_-]+", key):
            raise ValueError("Use letters, digits, underscores or hyphens in the ID.")
        super().__init__(key, required(name), valid_plan(plan))
        self.joined = joined.isoformat()
        self.expires = extend(joined, plan).isoformat()

    def display(self):
        return vars(self).copy()


class Club:
    def __init__(self, db, now):
        self.db = db
        self.now = now.replace(microsecond=0)
        self.today = now.date()

    def setup(self):
        self.db.execute("""CREATE TABLE IF NOT EXISTS members (
            member_id TEXT PRIMARY KEY, name TEXT, plan TEXT, joined TEXT,
            expires TEXT, archived INTEGER DEFAULT 0)""")
        self.db.execute("""CREATE TABLE IF NOT EXISTS visits (
            id INTEGER PRIMARY KEY, member_id TEXT REFERENCES members,
            arrival TEXT, departure TEXT, station TEXT)""")
        self.db.execute("""CREATE UNIQUE INDEX IF NOT EXISTS one_visit
                         ON visits(member_id) WHERE departure IS NULL""")
        self.db.execute("""CREATE UNIQUE INDEX IF NOT EXISTS one_station
                         ON visits(station) WHERE departure IS NULL""")

    def rows(self, sql, args=()):
        return [dict(row) for row in self.db.execute(sql, args)]

    def member(self, key, active=False):
        row = self.db.execute("SELECT * FROM members WHERE member_id=?", (key,)).fetchone()
        if not row or row["archived"]:
            raise ValueError("Choose a current member.")
        if active and row["expires"] <= self.today.isoformat():
            raise ValueError("Renew this membership first.")
        return row

    def register(self, data, joined=None):
        m = Membership(data["member_id"], data["name"], data["plan"], joined or self.today)
        if self.db.execute("SELECT 1 FROM members WHERE member_id=?", (m.member_id,)).fetchone():
            raise ValueError(f"ID {m.member_id} is already in use.")
        self.db.execute("""INSERT INTO members(member_id,name,plan,joined,expires)
                           VALUES (:member_id,:name,:plan,:joined,:expires)""", m.display())

    def renew(self, key, plan):
        row = self.member(key)
        start = max(self.today, date.fromisoformat(row["expires"]))
        end = extend(start, plan)
        if end.year > self.today.year + 10:
            raise ValueError("Renewals are limited to ten years ahead.")
        self.db.execute("UPDATE members SET plan=?, expires=? WHERE member_id=?",
                        (plan, end.isoformat(), key))

    def move(self, key, station, entering):
        self.member(key, active=entering)
        inside = self.db.execute("SELECT id FROM visits WHERE member_id=? AND departure IS NULL",
                                 (key,)).fetchone()
        if entering and inside:
            raise ValueError("Already checked in.")
        if not entering and not inside:
            raise ValueError("Check in first.")
        if station and station not in STATIONS:
            raise ValueError("Unknown station.")
        if station and self.db.execute("""SELECT id FROM visits WHERE station=? AND
                departure IS NULL AND member_id<>?""", (station, key)).fetchone():
            raise ValueError("That station is busy. Choose a different one.")
        if entering:
            self.db.execute("INSERT INTO visits(member_id,arrival,station) VALUES (?,?,?)",
                            (key, self.now.isoformat(), station or None))
        else:
            self.db.execute("UPDATE visits SET station=? WHERE id=?", (station or None, inside[0]))

    def apply(self, action, data):
        key = data.get("member_id")
        if action == "register":
            self.register(data)
        elif action == "import":
            records = data["records"]
            if not isinstance(records, list) or not 1 <= len(records) <= 2000:
                raise ValueError("Select a Week 3 JSON list with 1 to 2,000 members.")
            for item in records:
                self.register(item)
        elif action == "edit":
            self.member(key)
            self.db.execute("UPDATE members SET name=?,plan=? WHERE member_id=?",
                            (required(data["name"]), valid_plan(data["plan"]), key))
        elif action == "renew":
            self.renew(key, data["plan"])
        elif action == "archive":
            self.member(key)
            if self.db.execute("SELECT 1 FROM visits WHERE member_id=? AND departure IS NULL",
                               (key,)).fetchone():
                raise ValueError("Check this member out before archiving.")
            self.db.execute("UPDATE members SET archived=1 WHERE member_id=?", (key,))
        elif action == "restore":
            self.db.execute("UPDATE members SET archived=0 WHERE member_id=?", (key,))
        elif action in ("checkin", "move"):
            self.move(key, data.get("station"), action == "checkin")
        elif action == "checkout":
            changed = self.db.execute("""UPDATE visits SET departure=?
                WHERE member_id=? AND departure IS NULL""", (self.now.isoformat(), key))
            if not changed.rowcount:
                raise ValueError("This member is already out.")
        else:
            raise ValueError("Unknown action.")

    def snapshot(self):
        return dict(now=self.now.isoformat(), plans=list(MONTHS), stations=STATIONS,
                    members=self.rows("SELECT * FROM members ORDER BY rowid DESC"),
                    visits=self.rows("SELECT * FROM visits ORDER BY arrival DESC, id DESC"))

    def demo(self):
        """Fictional, repeatable examples in a separate database."""
        first = "Sara Ali Maham Dania Zain Hassan Sana Faraz Ayesha Bilal Iman Rayyan".split()
        last = "Malik Iqbal Noor Sheikh Khan Raza Shah Mir Ali Farooq".split()
        random = Random(41)
        for i in range(1, 85):
            plan = list(MONTHS)[i % 3]
            name = first[(i-1) % 12] + " " + last[(i // 12 + i) % 10]
            age = random.randint(15, 26) if plan == "Monthly" else random.randint(20, 78)
            if i > 76:
                age, plan = 39, "Monthly"
            elif i > 65:
                age = 76 - i
            self.register(dict(member_id=f"M{i:03}", name=name, plan=plan),
                          self.today - timedelta(days=age))
        counts = [19, 32, 22, 38, 33, 27, 40, 24, 36, 29, 43, 34, 48, 42]
        for day, count in enumerate(reversed(counts)):
            for i in range(count):
                moment = self.now.replace(hour=7, minute=0) - timedelta(days=day)
                moment += timedelta(minutes=i * 15)
                end = moment + timedelta(minutes=random.randint(35, 82))
                station = STATIONS[i % len(STATIONS)]
                if day == 0:
                    moment = self.now.replace(hour=0, minute=0, second=0)
                    moment += (self.now - moment) * ((i + 1) / (count + 1))
                    moment = moment.replace(microsecond=0)
                    end = min(moment + timedelta(minutes=40), self.now)
                    if i >= count - 6:
                        station = STATIONS[[0, 1, 2, 4, 5, 6][i - count + 6]]
                        end = None
                self.db.execute("""INSERT INTO visits(member_id,arrival,departure,station)
                    VALUES (?,?,?,?)""", (f"M{(i+day)%60+1:03}", moment.isoformat(),
                                          end.isoformat() if end else None, station))
