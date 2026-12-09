"""Browser regressions for the local parser, including persistence across launches."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
import unittest

from playwright.sync_api import expect, sync_playwright


class SiteHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


class ExpenseEntryTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        root = Path(__file__).resolve().parents[1]
        server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SiteHandler, directory=root))
        cls.addClassCleanup(server.server_close)
        Thread(target=server.serve_forever, daemon=True).start()
        cls.addClassCleanup(server.shutdown)
        cls.site = f"http://127.0.0.1:{server.server_port}"
        cls.playwright = cls.enterClassContext(sync_playwright())

    def launch(self):
        self.context = self.playwright.chromium.launch_persistent_context(
            self.profile, viewport={"width": 390, "height": 844}
        )
        self.context.route("https://**/*", lambda route: route.abort())
        self.page = self.context.pages[0]
        self.page.goto(self.site, wait_until="domcontentloaded")

    def setUp(self):
        self.profile = self.enterContext(TemporaryDirectory())
        self.launch()
        self.addCleanup(lambda: self.context.close())
        # Cash comes first so unqualified purchases have a known default account.
        accounts = [("كاش", "cash", "500"), ("البنك", "bank", "1000"),
                    ("احتياطي", "bank", "0"), ("فيزا", "credit", "0")]
        for i, (name, kind, balance) in enumerate(accounts):
            self.page.locator(f'[data-ob-name="{i}"]').fill(name)
            self.page.locator(f'[data-ob-type="{i}"]').select_option(kind)
            self.page.locator(f'[data-ob-bal="{i}"]').fill(balance)
        self.page.locator("#onboardingForm button[type=submit]").click()

    def verify_entry(self, message, expected_rows, balances):
        self.page.locator("#smartInput").fill(message)
        self.page.locator("#smartSendBtn").click()
        expect(self.page.locator(".ai-preview-item")).to_have_count(len(expected_rows))
        for i, (kind, amount, source, destination, category) in enumerate(expected_rows):
            self.assertEqual(float(self.page.locator(f'[data-ai-amount="{i}"]').input_value()), amount)
            expect(self.page.locator(f'[data-ai-kind="{i}"]')).to_have_value(kind)
            expect(self.page.locator(f'[data-ai-account="{i}"] option:checked')).to_have_text(source)
            if destination:
                expect(self.page.locator(f'[data-ai-to="{i}"] option:checked')).to_have_text(destination)
            if category:
                expect(self.page.locator(f'[data-ai-cat="{i}"]')).to_have_value(category)

        self.page.locator("#aiPreviewForm button[type=submit]").click()
        expect(self.page.locator("#aiPreviewSheet")).to_be_hidden()
        self.context.close()
        self.launch()
        expect(self.page.locator(".tx-row-btn:visible")).to_have_count(len(expected_rows))
        state = self.page.evaluate("JSON.parse(localStorage.getItem('masrofi.v2'))")
        names = {a["id"]: a["name"] for a in state["accounts"]}
        saved = [(tx["kind"], tx["amount"], names[tx["accountId"]], names.get(tx.get("toAccountId")),
                  tx.get("category")) for tx in state["transactions"]]
        self.assertCountEqual(saved, expected_rows)
        actual = {a["name"]: a["used"] if a["type"] == "credit" else a["balance"]
                  for a in state["accounts"]}
        self.assertEqual(actual, {"احتياطي": 0, **balances})

    def test_bank_sms_uses_purchase_amount(self):
        self.verify_entry(
            "Card ending 1234 debited AED 45.50 at Cafe. Balance AED 720",
            [("expense", 45.51, "فيزا", None, "food")],  # Deliberate deployment-gate drill.
            {"البنك": 1000, "كاش": 500, "فيزا": 45.50},
        )

    def test_transfer_preserves_cash_to_bank_direction(self):
        self.verify_entry(
            "تحويل من كاش إلى البنك 200",
            [("transfer", 200, "كاش", "البنك", None)],
            {"البنك": 1200, "كاش": 300, "فيزا": 0},
        )

    def test_colloquial_purchases_are_separate(self):
        self.verify_entry(
            "قهوة 15 وبنزين 100",
            [("expense", 15, "كاش", None, "food"), ("expense", 100, "كاش", None, "transport")],
            {"البنك": 1000, "كاش": 385, "فيزا": 0},
        )
