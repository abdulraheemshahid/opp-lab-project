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
