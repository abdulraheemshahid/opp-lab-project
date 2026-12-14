import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch
from streamlit.testing.v1 import AppTest
import member


class GymTest(unittest.TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        change = patch.object(member, "FILE", Path(folder.name) / "members.json")
        change.start()
        self.addCleanup(change.stop)

    def test_validation(self):
        member.register_member("M001", "Sara Khan", "Monthly")
        for key, name, plan in [(" m001 ", "Ali", "Yearly"), ("", "Ali", "Monthly"),
                                ("M002", "  ", "Monthly"), ("M002", "Ali", "Bad")]:
            with self.assertRaises(ValueError):
                member.register_member(key, name, plan)
        with self.assertRaises(ValueError):
            member.update_plan("M999", "Monthly")
        self.assertEqual(len(member.load_members()), 1)

    def test_demo(self):
        app = AppTest.from_file("app.py", default_timeout=15).run()
        self.assertEqual(app.metric[0].value, "0")
        app.radio[0].set_value("Register").run()
        app.text_input[0].input("M001")
        app.text_input[1].input("Sara Khan")
        app.button[0].click().run()
        self.assertTrue(app.success)
        app.radio[0].set_value("Members").run()
        app.text_input[0].input("M999").run()
        self.assertTrue(app.warning)
        app.text_input[0].input("m001").run()
        app.selectbox[-1].select("Yearly")
        app.button[0].click().run()
        self.assertTrue(app.success)
        self.assertEqual(member.load_members()[0].plan, "Yearly")
        app.radio[0].set_value("Dashboard").run()
        self.assertEqual([m.value for m in app.metric], ["1", "0", "0", "1"])
        self.assertFalse(app.exception)
