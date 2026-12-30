import os
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
try:
    from streamlit.testing.v1 import AppTest
except ModuleNotFoundError as error:
    if error.name != "streamlit":
        raise
    AppTest = None

APP = str(Path(__file__).resolve().with_name("app.py"))


@unittest.skipIf(AppTest is None, "Optional Week 3 Streamlit test")
class Demo(unittest.TestCase):
    def test_week_three(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.addCleanup(os.chdir, os.getcwd())
        os.chdir(folder.name)
        app = AppTest.from_file(APP, default_timeout=15).run()
        self.assertEqual(app.metric[0].value, "0")
        app.radio[0].set_value("Register Member").run()
        for key, name, valid in [("M001", "Ali", True), (" m001 ", "Ali", False),
                                 ("M002", " ", False), ("M002", "Sara", True)]:
            app.text_input[0].input(key)
            app.text_input[1].input(name)
            app.button[0].click().run()
            self.assertTrue(app.success if valid else app.error)
        app.radio[0].set_value("View Members").run()
        app.text_input[0].input("M999").run()
        self.assertTrue(app.warning)
        app.text_input[0].input("m001").run()
        self.assertEqual(app.selectbox[0].value, "M001")
        app.selectbox[1].select("Yearly")
        app.button[0].click().run()
        self.assertTrue(app.success)
        fresh = AppTest.from_file(APP, default_timeout=15).run()
        self.assertEqual([m.value for m in fresh.metric], ["2", "1", "0", "1"])
        self.assertFalse(fresh.exception)
