"""Run python3 -m unittest -v test_club. All records are temporary."""
from datetime import date, datetime, timedelta
from pathlib import Path
from tempfile import TemporaryDirectory
import http.client
import json
import threading
import unittest
from unittest.mock import patch

from club import extend
import gympulse


class TestClub(unittest.TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        self.now = datetime(2026, 1, 31, 9)
        self.row = dict(member_id=" gp-01 ", name=" Sara ", plan="Monthly")

    def call(self, action="state", **data):
        return gympulse.request("live", action, data, self.root, self.now)

    def test_register_persist_and_edit(self):
        self.call("register", **self.row)
        member = self.call()["members"][0]
        self.assertEqual((member["member_id"], member["name"]), ("GP-01", "Sara"))
        self.call("edit", member_id="GP-01", name="Sara Noor", plan="Quarterly")
        self.assertEqual(self.call()["members"][0]["plan"], "Quarterly")

    def test_bad_data_and_duplicates(self):
        for bad in [dict(name=" "), dict(plan="Weekly"), dict(member_id="a/b")]:
            with self.assertRaises(ValueError):
                self.call("register", **{**self.row, **bad})
        self.call("register", **self.row)
        with self.assertRaises(ValueError):
            self.call("register", **{**self.row, "member_id": "GP-01"})

    def test_import_rolls_back_on_duplicate(self):
        with self.assertRaises(ValueError):
            self.call("import", records=[self.row, self.row])
        self.assertFalse(self.call()["members"])
        self.call("import", records=[self.row])
        self.assertEqual(len(self.call()["members"]), 1)

    def test_calendar(self):
        self.assertEqual(extend(date(2024, 2, 29), "Yearly"), date(2025, 2, 28))
        self.assertEqual(extend(date(2027, 11, 30), "Quarterly"), date(2028, 2, 29))

    def test_expiration_and_renewal(self):
        self.call("register", **self.row)
        self.now += timedelta(days=28)
        with self.assertRaises(ValueError):
            self.call("checkin", member_id="GP-01")
        self.call("renew", member_id="GP-01", plan="Quarterly")
        self.call("renew", member_id="GP-01", plan="Monthly")
        self.assertEqual(self.call()["members"][0]["expires"], "2026-06-28")

    def test_occupancy(self):
        self.call("register", **self.row)
        self.call("register", member_id="M2", name="Ali", plan="Yearly")
        self.call("checkin", member_id="GP-01", station="Mat 1")
        for key in ("GP-01", "M2"):
            with self.assertRaises(ValueError):
                self.call("checkin", member_id=key, station="Mat 1")
        self.call("move", member_id="GP-01", station="Treadmill 1")
        self.call("checkin", member_id="M2", station="Mat 1")
        with self.assertRaises(ValueError):
            self.call("move", member_id="M2", station="Treadmill 1")
        self.call("checkout", member_id="GP-01")
        self.call("move", member_id="M2", station="Treadmill 1")
        self.assertEqual(sum(not v["departure"] for v in self.call()["visits"]), 1)

    def test_archive_and_restore(self):
        self.call("register", **self.row)
        self.call("checkin", member_id="GP-01")
        with self.assertRaises(ValueError):
            self.call("archive", member_id="GP-01")
        self.call("checkout", member_id="GP-01")
        self.call("archive", member_id="GP-01")
        with self.assertRaises(ValueError):
            self.call("checkin", member_id="GP-01")
        self.call("restore", member_id="GP-01")
        self.assertEqual(len(self.call()["visits"]), 1)

    def test_demo_is_separate(self):
        demo = gympulse.request("demo", directory=self.root, now=self.now)
        self.assertEqual(len(demo["members"]), 84)
        self.assertFalse(self.call()["members"])
        self.assertEqual(sum(not v["departure"] for v in demo["visits"]), 6)

    def test_local_server(self):
        real_request = gympulse.request
        with patch("gympulse.request", side_effect=lambda m, a, d: real_request(m, a, d, self.root)):
            with gympulse.ThreadingHTTPServer(("127.0.0.1", 0), gympulse.Handler) as httpd:
                worker = threading.Thread(target=httpd.serve_forever, daemon=True)
                worker.start()
                try:
                    conn = http.client.HTTPConnection(*httpd.server_address, timeout=4)
                    for path in gympulse.ASSETS:
                        conn.request("GET", path)
                        response = conn.getresponse()
                        self.assertEqual(response.status, 200)
                        response.read()
                    conn.request("GET", "/data/live.sqlite3")
                    self.assertEqual(conn.getresponse().status, 404)
                    body = json.dumps(dict(mode="live", action="register", data=self.row))
                    conn.request("POST", "/api", body)
                    self.assertEqual(conn.getresponse().status, 403)
                    conn.request("POST", "/api", body, {"X-GymPulse": "1"})
                    response = conn.getresponse()
                    self.assertEqual(response.status, 200)
                    self.assertEqual(json.loads(response.read())["members"][0]["name"], "Sara")
                    conn.close()
                finally:
                    httpd.shutdown()
                    worker.join()


if __name__ == "__main__":
    unittest.main()
