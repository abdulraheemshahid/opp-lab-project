# GymPulse Studio

This module adds payment records, coaching, class scheduling and workout assignments to [GymPulse](https://github.com/abdulraheemshahid/opp-lab-project). It shares the original member IDs and the local SQLite database.

## Hifza ka GitHub aur dono parts ka setup

1. ZIP extract karo. `studio` folder mein `__init__.py`, `studio.js`, `test_studio.py` aur yeh README honi chahiye.
2. Hifza apne GitHub account se apni project repository khole. **Add file → Upload files** par poora `studio` folder drag karo. Check karo ke file paths `studio/` se start hon. **Commit changes** karo. Nayi repository ke liye pehle **New repository** se project banao.
3. Abdul ki repository se **Code → Download ZIP** karo. Extract karke jis folder mein `gympulse.py` hai us mein `studio` folder copy karo. Pehle se project hai to uski latest copy use karo.
4. VS Code mein combined project folder kholo. Agar app chal rahi hai to Ctrl+C se roko. Mac par `python3 gympulse.py` aur Windows par `py gympulse.py` chalao.
5. Sidebar mein **Payments**, **Trainers**, **Classes** aur **Workouts** nazar aayen to dono parts connect ho gaye. Agar tabs missing hain to check karo ke `studio` folder do dafa nested na ho. App restart karo.
6. GitHub par apne apne source files rakho. `data` folder, payment receipts aur member records upload mat karo. Agar teacher ek combined repo chahein to Hifza apne account se sirf `studio` folder ki branch bana kar pull request bhej sakti hai.

## Demo sequence

Use Demo for sample records. Live starts separately and saves to the same local database as the core.

- **Payments** — Record a payment already received. Select a member, plan, positive whole amount in PKR and method. Tick **Extend membership** only when adding a new term. Open a receipt to print it or save it as a PDF. No money moves through this app.
- **Trainers** — Add a trainer and a specialty. Each card shows their scheduled classes and outstanding workouts.
- **Classes** — Schedule a future class, choose its duration and set a capacity. Use **Manage** to reserve or release a seat. The backend checks the member's renewal date and prevents overlapping trainer or member bookings. Cancelling keeps the roster.
- **Workouts** — Choose an active member and a trainer, enter the session title and exercises, then mark it complete when finished.
- **Reports** — Export payment and class records to CSV.

## Viva notes

| Question | Short answer |
| --- | --- |
| What does the Payment class do? | It validates amount, method and plan. Its record method saves the receipt and optionally extends membership. |
| Where is composition used? | Studio receives a Club object so both modules share member lookup, renewal rules and a single database transaction. |
| How do you prevent overbooking? | Read the class capacity, count reservations, check expiry and overlapping times, then insert the booking in the same transaction. |
| How do the modules communicate? | The browser sends a studio action to the local Python server. The server returns updated records to the dashboard. |
| What happens on a failed operation? | SQLite rolls back the request and the browser shows an error. |

Run the eight Studio tests from the combined project directory.

```bash
python3 -m unittest -v studio.test_studio
```

The extension needs the core project. Open the whole combined folder when running or testing it.
