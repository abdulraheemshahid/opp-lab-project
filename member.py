import json
import os


class Member:

    def __init__(self, member_id, name, plan):
        self.member_id = member_id
        self.name = name
        self.plan = plan

    def display(self):
        print("Member ID:", self.member_id)
        print("Name:", self.name)
        print("Plan:", self.plan)


def load_members():

    if not os.path.exists("members.json"):
        return []

    with open("members.json", "r") as file:
        return json.load(file)


def save_members(members):

    with open("members.json", "w") as file:
        json.dump(members, file, indent=4)


def add_member(member_id, name, plan):

    members = load_members()

    member_id = member_id.strip().upper()
    name = name.strip()

    if member_id == "" or name == "":
        return "Please fill all fields"

    for m in members:
        if m["member_id"] == member_id:
            return "Member ID already exists"

    member = Member(member_id, name, plan)

    members.append(vars(member))
    save_members(members)

    return "Member added successfully"


def search_member(member_id):

    members = load_members()

    for m in members:
        if m["member_id"] == member_id.strip().upper():
            return m

    return None


def update_plan(member_id, new_plan):

    members = load_members()

    for m in members:
        if m["member_id"] == member_id.strip().upper():
            m["plan"] = new_plan
            save_members(members)
            return "Plan updated successfully"

    return "Member not found"
