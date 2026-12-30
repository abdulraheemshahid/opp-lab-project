"""Test the Studio extension with GymPulse installed."""
import unittest
from datetime import datetime
from pathlib import Path
from tempfile import TemporaryDirectory
import gympulse


class TestStudio(unittest.TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        self.now = datetime(2026, 5, 20, 10)
        for name in ("Sara", "Ali"):
            self.call("register", member_id=name, name=name, plan="Monthly")
        self.call("studio.trainer", name="Sami", specialty="Cycling")
        self.event = dict(title="Cycle", trainer="1", starts="2026-05-22T10:00",
                          minutes=45, capacity=1)
        self.payment = dict(member_id="ALI", plan="Monthly", amount="3200", method="Cash")

    def call(self, action="state", **data):
        return gympulse.request("live", action, data, self.root, self.now)

    def test_fee_only(self):
        result = self.call("studio.pay", **self.payment)
        self.assertEqual(result["members"][0]["expires"], "2026-06-20")
        self.assertEqual(result["studio"]["payments"][0]["amount"], 3200)

    def test_paid_extension(self):
        result = self.call("studio.pay", **self.payment, renew="yes")
        self.assertEqual(result["members"][0]["expires"], "2026-07-20")
        self.assertEqual(result["studio"]["payments"][0]["renewed"], 1)

    def test_bad_payment(self):
        for bad in (dict(method="X"), dict(amount="-1"), dict(amount="10.5"), dict(plan="Yearly")):
            with self.assertRaises(ValueError):
                self.call("studio.pay", **{**self.payment, **bad})
        self.assertFalse(self.call()["studio"]["payments"])

    def test_trainer_overlap(self):
        self.call("studio.schedule", **self.event)
        with self.assertRaises(ValueError):
            self.call("studio.schedule", **{**self.event, "starts": "2026-05-22T10:30"})
        self.call("studio.schedule", **{**self.event, "starts": "2026-05-22T10:45"})

    def test_seats_and_cancel(self):
        self.call("studio.schedule", **self.event)
        self.call("studio.book", id="1", member_id="ALI")
        with self.assertRaises(ValueError):
            self.call("studio.book", id="1", member_id="SARA")
        with self.assertRaises(ValueError):
            self.call("archive", member_id="ALI")
        self.call("studio.remove", id="1", member_id="ALI")
        self.call("studio.book", id="1", member_id="SARA")
        self.call("studio.cancel", id="1")
        self.call("archive", member_id="SARA")
        self.assertEqual(self.call()["studio"]["classes"][0]["cancelled"], 1)

    def test_expired_at_start(self):
        self.call("studio.schedule", **{**self.event, "starts": "2026-06-20T10:00"})
        with self.assertRaises(ValueError):
            self.call("studio.book", id=1, member_id="ALI")

    def test_member_overlap(self):
        self.call("studio.trainer", name="Bilal", specialty="Boxing")
        self.call("studio.schedule", **self.event)
        self.call("studio.schedule", **{**self.event, "trainer": 2})
        self.call("studio.book", id="1", member_id="ALI")
        with self.assertRaises(ValueError):
            self.call("studio.book", id="2", member_id="ALI")

    def test_workout(self):
        self.call("studio.workout", member_id="ALI", trainer=1, title="Bike", exercises="Warm up")
        result = self.call("studio.complete", id=1)
        self.assertEqual(result["studio"]["workouts"][0]["done"], "2026-05-20")


if __name__ == "__main__":
    unittest.main()
