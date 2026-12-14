class Member:

    def __init__(self, member_id, name, plan):
        self.member_id = member_id
        self.name = name
        self.plan = plan

    def display(self):
        print("Member ID:", self.member_id)
        print("Name:", self.name)
        print("Plan:", self.plan)
