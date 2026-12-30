# GymPulse

A local gym management system for an OOP lab. The overview shows today's attendance, renewal alerts and an interactive 3D gym. A check-in can put a member on a treadmill, bike, bench, squat rack or mat. Moving and checking out update the model.

## Run the project

Install Python 3.10 or newer, open this project folder in VS Code and run the following command in its terminal. The current version uses the Python standard library and local web assets.

```bash
python3 gympulse.py
```

On Windows, use `py gympulse.py`. The app opens at [127.0.0.1:8765](http://127.0.0.1:8765/). Keep the terminal open. Press Ctrl+C to stop. Use `python3 gympulse.py --port 8766` if another program uses the default port. With the VS Code Python Debugger extension installed, F5 also launches the app.

**Mac par pehli dafa** — GitHub se Code → Download ZIP karo. ZIP extract karke VS Code mein woh folder kholo jis mein `gympulse.py` hai. Terminal mein upar wali command chalao. Demo mode mein sample records hain. Apna data rakhne ke liye **Live** select karo.

## Two-minute demo

1. Start in **Demo**. Select **3D gym floor**. Drag to rotate, use the plus and minus controls to zoom and select a station to focus on an exercise. The pause button stops the animation.
2. Choose **Mat 2 → Assign member** and pick someone currently outside. Watch the exercise begin. Release the station to move them to the open floor. **Attendance** keeps their visit open until check-out.
3. Switch to **Live** for an empty, separate database. Add a fictional member. Try the same ID again with different capitalization. The database keeps one record.
4. Search by ID or name in **Members**. Use **Manage** to change the name or plan, extend the term or archive a record. Editing the plan keeps the current renewal date. Extending adds one term from the later of today and that date.
5. Check in, move the member to another machine, then check out. Review **Reports** and export a CSV. The member and attendance pages export the filtered list.

The model visualizes manual assignments. It does not track people through cameras or sensors. Only one member can occupy a machine at a time. Any number can use the open floor. The app uses the computer's local clock. Refresh to pick up changes made in a different tab or after midnight.

## Team integration

| Area | Entry points | Responsibilities |
| --- | --- | --- |
| Core and interface | `gympulse.py`, `club.py`, `web/` | Local server, membership lifecycle, attendance, reporting and 3D simulation |
| Original member model | `member.py` | The Week 3 class and JSON helpers remain available |
| Optional Studio module | `studio/__init__.py`, `studio/studio.js` | Payment records, trainers, class booking and individual workouts |

The core runs independently. To combine both team parts, stop the server, copy the other repository's entire `studio` folder next to `gympulse.py` and restart. Confirm **Payments**, **Trainers**, **Classes** and **Workouts** appear. Avoid a nested `studio/studio` directory. Keep the two source repositories separate if the lab requires separate submissions.

## OOP walkthrough

- **Inheritance** — `Membership` extends the original `Member`, calls its constructor and adds join and renewal dates.
- **Method overriding** — `Membership.display()` returns a dictionary for inserting one complete member into SQLite. The original `Member.display()` prints its fields.
- **Encapsulation** — `Club` centralizes validation, check-in, station movement and renewal. Database indexes enforce one open visit per person and one occupant per station.
- **Composition** — When installed, `Studio` receives the existing `Club` and shares its transaction. A failed payment also rolls back any membership extension in that request.
- **Rendering** — `web/floor.js` builds geometry in three dimensions. A camera projects the model onto a canvas. WebGL draws triangles with a depth buffer, with a software renderer available on devices without WebGL.

## Storage and tests

Demo and Live use separate local SQLite files under `data/`. Sample data is created once on first use. Close the server before backing up the folder. To start a fresh demo, move only `data/demo.sqlite3` to a backup location while the app is stopped. Keep databases, member files and CSV exports private. This single-computer class project has no login or online sync. Use fictional examples and keep the server local.

To bring in old records, open **Live → Members → Import JSON** and select the original `members.json`. A valid list contains objects with `member_id`, `name` and `plan`. Plans are Monthly, Quarterly or Yearly. Imported terms start today because Week 3 did not store dates. An invalid or duplicate entry cancels the entire import. The original file stays unchanged.

```bash
python3 -m unittest -v test_club
# After installing Studio
python3 -m unittest -v test_club studio.test_studio
```

The tests use temporary databases. The original Week 3 Streamlit interface is still in `app.py` and `dashboard.py`. Only that older interface needs `python3 -m pip install -r requirements.txt` and `python3 -m streamlit run app.py`. Its JSON records are independent of the current app.
