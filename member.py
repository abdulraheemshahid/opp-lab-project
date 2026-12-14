import json
from dataclasses import asdict, dataclass
from pathlib import Path

PLANS = ("Monthly", "Quarterly", "Yearly")
FILE = Path(__file__).resolve().parent / "data" / "members.json"


@dataclass
class Member:
    member_id: str
    name: str
    plan: str

    def display(self):
        return {"Member ID": self.member_id, "Name": self.name, "Plan": self.plan}


def load_members():
    if not FILE.exists():
        return []
    with FILE.open(encoding="utf-8") as file:
        return [Member(**row) for row in json.load(file)]


def save_members(members):
    FILE.parent.mkdir(exist_ok=True)
    temporary = FILE.with_suffix(".tmp")
    with temporary.open("w", encoding="utf-8") as file:
        json.dump([asdict(m) for m in members], file, indent=2, ensure_ascii=False)
    temporary.replace(FILE)


def find_member(members, member_id):
    key = member_id.strip().upper()
    for member in members:
        if member.member_id == key:
            return member
    return None


def register_member(member_id, name, plan):
    member_id = member_id.strip().upper()
    name = name.strip()
    if not member_id or not name:
        raise ValueError("Enter both a member ID and a name.")
    if plan not in PLANS:
        raise ValueError("Choose a valid membership plan.")
    members = load_members()
    if find_member(members, member_id):
        raise ValueError("This member ID already exists.")
    members.append(Member(member_id, name, plan))
    save_members(members)


def update_plan(member_id, plan):
    members = load_members()
    member = find_member(members, member_id)
    if not member:
        raise ValueError("Member ID not found.")
    if plan not in PLANS:
        raise ValueError("Choose a valid membership plan.")
    member.plan = plan
    save_members(members)
