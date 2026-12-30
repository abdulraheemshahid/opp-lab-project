"""Optional GymPulse module for front desk billing and coaching."""
from datetime import datetime, timedelta

from club import required, valid_plan


def number(value, maximum):
    if not str(value).isascii() or not str(value).isdigit() or not 1 <= int(value) <= maximum:
        raise ValueError(f"Enter a whole number from 1 to {maximum}.")
    return int(value)


class Payment:
    methods = ("Cash", "Card", "Bank transfer")

    def __init__(self, data):
        self.amount = number(data["amount"], 10000000)
        self.method = data["method"]
        self.plan = valid_plan(data["plan"])
        if self.method not in self.methods:
            raise ValueError("Select a payment method.")

    def record(self, club, key, renew):
        member = club.member(key)
        if renew:
            club.renew(key, self.plan)
        elif self.plan != member["plan"]:
            raise ValueError("Choose the current plan or select renewal.")
        club.db.execute("""INSERT INTO payments(member_id,amount,method,plan,paid,renewed)
            VALUES (?,?,?,?,?,?)""", (key, self.amount, self.method,
                                       self.plan, club.now.isoformat(), int(renew)))


class Studio:
    def __init__(self, club):
        self.club = club
        self.db = club.db

    def setup(self, demo):
        new = not self.db.execute("SELECT 1 FROM sqlite_master WHERE name='trainers'").fetchone()
        for sql in (
            """trainers(id INTEGER PRIMARY KEY, name TEXT UNIQUE COLLATE NOCASE,
                       specialty TEXT)""",
            """payments(id INTEGER PRIMARY KEY, member_id TEXT REFERENCES members,
                       amount INTEGER, method TEXT, plan TEXT, paid TEXT, renewed INTEGER)""",
            """classes(id INTEGER PRIMARY KEY, title TEXT, trainer INTEGER REFERENCES trainers,
                       starts TEXT, ends TEXT, capacity INTEGER, cancelled INTEGER DEFAULT 0)""",
            """bookings(class_id INTEGER REFERENCES classes, member_id TEXT REFERENCES members,
                        PRIMARY KEY(class_id,member_id))""",
            """workouts(id INTEGER PRIMARY KEY, member_id TEXT REFERENCES members,
                        trainer INTEGER REFERENCES trainers, title TEXT, exercises TEXT,
                        created TEXT, done TEXT)"""):
            self.db.execute("CREATE TABLE IF NOT EXISTS " + sql)
        if demo and new:
            self.examples()

    def trainer(self, value):
        if not self.db.execute("SELECT 1 FROM trainers WHERE id=?", (value,)).fetchone():
            raise ValueError("Pick a trainer.")
        return value

    def schedule(self, data):
        trainer = self.trainer(data["trainer"])
        start = datetime.fromisoformat(data["starts"])
        if start.tzinfo or start <= self.club.now:
            raise ValueError("Choose a future time in your local timezone.")
        end = start + timedelta(minutes=number(data["minutes"], 240))
        if self.db.execute("""SELECT 1 FROM classes WHERE trainer=? AND cancelled=0
                AND starts < ? AND ends > ?""",
                           (trainer, end.isoformat(), start.isoformat())).fetchone():
            raise ValueError("This trainer already has a class at that time.")
        self.db.execute("""INSERT INTO classes(title,trainer,starts,ends,capacity)
            VALUES (?,?,?,?,?)""", (required(data["title"]), trainer, start.isoformat(),
                                    end.isoformat(), number(data["capacity"], 100)))

    def booking(self, key, class_id, removing=False):
        event = self.db.execute("SELECT * FROM classes WHERE id=? AND cancelled=0",
                                (class_id,)).fetchone()
        if not event or event["starts"] <= self.club.now.isoformat():
            raise ValueError("This class is closed.")
        if removing:
            self.db.execute("DELETE FROM bookings WHERE class_id=? AND member_id=?",
                            (class_id, key))
            return
        member = self.club.member(key, active=True)
        if member["expires"] <= event["starts"][:10]:
            raise ValueError("Membership expires before this class. Renew first.")
        count = self.db.execute("SELECT COUNT(*) FROM bookings WHERE class_id=?",
                                (class_id,)).fetchone()[0]
        if count >= event["capacity"]:
            raise ValueError("All seats have been booked.")
        if self.db.execute("""SELECT 1 FROM bookings JOIN classes ON class_id=classes.id
                WHERE member_id=? AND cancelled=0 AND starts < ? AND ends > ?""",
                           (key, event["ends"], event["starts"])).fetchone():
            raise ValueError("This member is already booked at that time.")
        self.db.execute("INSERT INTO bookings VALUES (?,?)", (class_id, key))

    def before_archive(self, key):
        if self.db.execute("""SELECT 1 FROM bookings JOIN classes ON class_id=classes.id
                WHERE member_id=? AND cancelled=0 AND starts>?""",
                           (key, self.club.now.isoformat())).fetchone():
            raise ValueError("Remove upcoming class bookings before archiving.")

    def apply(self, action, data):
        key = data.get("member_id")
        if action == "pay":
            Payment(data).record(self.club, key, data.get("renew") == "yes")
        elif action == "trainer":
            self.db.execute("INSERT INTO trainers(name,specialty) VALUES (?,?)",
                            (required(data["name"]), required(data["specialty"])))
        elif action == "schedule":
            self.schedule(data)
        elif action == "cancel":
            result = self.db.execute("""UPDATE classes SET cancelled=1
                        WHERE id=? AND starts>? AND cancelled=0""",
                                     (data["id"], self.club.now.isoformat()))
            if not result.rowcount:
                raise ValueError("Cannot cancel this class.")
        elif action in ("book", "remove"):
            self.booking(key, data["id"], action == "remove")
        elif action == "workout":
            self.club.member(key, active=True)
            self.db.execute("""INSERT INTO workouts(member_id,trainer,title,exercises,created)
                VALUES (?,?,?,?,?)""", (key, self.trainer(data["trainer"]),
                                         required(data["title"]), required(data["exercises"], 500),
                                         self.club.today.isoformat()))
        elif action == "complete":
            changed = self.db.execute("UPDATE workouts SET done=? WHERE id=? AND done IS NULL",
                                      (self.club.today.isoformat(), data["id"]))
            if not changed.rowcount:
                raise ValueError("This workout is no longer pending.")
        else:
            raise ValueError("Unknown studio action.")

    def snapshot(self):
        return {table: self.club.rows(f"SELECT * FROM {table} ORDER BY {order}")
                for table, order in (("trainers", "name"), ("classes", "starts"),
                                     ("bookings", "class_id"), ("payments", "id DESC"),
                                     ("workouts", "id DESC"))}

    def examples(self):
        for name, specialty in (("Amina Tariq", "Pilates"), ("Hamza Ahmad", "Strength"),
                                ("Sami Noor", "Cycling")):
            self.apply("trainer", dict(name=name, specialty=specialty))
        people = self.club.rows("""SELECT * FROM members WHERE archived=0 AND expires>?
                                ORDER BY member_id LIMIT 20""",
                                ((self.club.today + timedelta(days=3)).isoformat(),))
        for i, name in enumerate(["Mobility flow", "Strength basics", "Power ride"]):
            start = (self.club.now + timedelta(hours=i * 4 + 2)).replace(minute=0, second=0)
            self.schedule(dict(trainer=i + 1, starts=start.isoformat(), title=name,
                               capacity=10, minutes=50))
            for person in people[:i + 3]:
                self.booking(person["member_id"], i + 1)
        for person in people:
            fees = {"Monthly": 3000, "Quarterly": 8000, "Yearly": 28000}
            self.apply("pay", dict(member_id=person["member_id"], plan=person["plan"],
                                   amount=fees[person["plan"]], method="Cash"))
        if people:
            self.apply("workout", dict(member_id=people[0]["member_id"], trainer=2,
                       title="Strength • Session A",
                       exercises="Warm-up • 5 min\nGoblet squat • 3 × 8\nDumbbell row • 3 × 10"))
