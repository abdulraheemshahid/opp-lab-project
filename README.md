# GymPulse • OOP Lab

A local Streamlit app for managing gym memberships. The team can share code through GitHub. Each computer keeps its own member records in data/members.json, created on first registration and excluded from Git. Use fictional data for class.

## Run on macOS
From the project folder in VS Code, run

```bash
python3 -m pip install -r requirements.txt
python3 -m streamlit run app.py
```

## Work through Week 3

| Week | Implementation | Demo |
| --- | --- | --- |
| 1 | Member class with ID, name, plan and display method | Explain how one object represents one member. |
| 2 | Registration form, JSON file handling and dashboard | Register M001 Sara Khan on Monthly and M002 Ali Noor on Quarterly. Restart and check that both records remain. |
| 3 | Member list, ID search, validation and plan updates | Search m001, switch to Yearly and verify the dashboard counts. Try registering M001 again and submitting a blank name. |

## Team walkthrough

- Dashboard and forms are in app.py and dashboard.py.
- Member objects, validation and file handling are in member.py.
- Run `python3 -m unittest -v` to test the interface and validation with temporary data.

Attendance and payments are outside this milestone. Run a single app instance per data folder. This classroom demo has no login or shared online database.
