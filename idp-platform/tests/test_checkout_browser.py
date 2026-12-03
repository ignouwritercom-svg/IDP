"""Run with: python -m unittest discover -s tests -p test_checkout_browser.py.

Requires Python Playwright with Chromium installed. All SDK/payment traffic is mocked.
"""
import functools
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import subprocess
import tempfile
import threading
import unittest
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
RAZORPAY = """
window.Razorpay = class {
  constructor(options) { window.checkoutProbe.razorpayOptions = options; }
  open() { window.checkoutProbe.modalOpens = (window.checkoutProbe.modalOpens || 0) + 1; }
};
"""


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class CheckoutBrowserTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.output = tempfile.TemporaryDirectory(prefix="idp-checkout-tests-")
        subprocess.run(["node", "tests/checkout/build.cjs", cls.output.name], cwd=ROOT, check=True)
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(QuietHandler, directory=cls.output.name))
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()
        cls.playwright = sync_playwright().start()
        cls.browser = cls.playwright.chromium.launch(headless=True)
        cls.base = f"http://127.0.0.1:{cls.server.server_port}"

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.playwright.stop()
        cls.server.shutdown()
        cls.server.server_close()
        cls.output.cleanup()

    def setUp(self):
        self.context = self.browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        self.page = self.context.new_page()
        self.page.set_default_timeout(10000)
        self.errors = []
        self.page.on("pageerror", lambda error: self.errors.append(str(error)))
        self.page.route("https://checkout.razorpay.com/**", lambda route: route.fulfill(body=RAZORPAY, content_type="application/javascript"))

    def tearDown(self):
        self.context.close()
        self.assertEqual(self.errors, [])

    def open_checkout(self, query=""):
        self.page.goto(self.base + "/" + query)
        self.page.get_by_text("Complete Payment", exact=True).wait_for()

    def ready_stripe(self):
        self.page.wait_for_function("window.checkoutProbe.groups.length > 0")
        self.page.evaluate("window.checkoutProbe.groups.at(-1).emitReady()")
        self.page.get_by_role("button", name="Pay $21.00 via Stripe (Apple Pay / Card)", exact=True).wait_for()

    def test_form_cannot_submit_before_ready_and_stays_mounted_during_double_tap(self):
        self.open_checkout()
        self.page.wait_for_function("window.checkoutProbe.groups.length > 0")
        button = self.page.get_by_role("button", name="Loading secure card form...")
        self.assertTrue(button.is_disabled())
        self.page.locator("form").evaluate("form => form.requestSubmit()")
        self.assertEqual(self.page.evaluate("window.checkoutProbe.submits"), 0)
        self.ready_stripe()
        self.page.locator("form").evaluate("form => { form.requestSubmit(); form.requestSubmit(); }")
        self.page.wait_for_function("window.checkoutProbe.redirects.length === 1")
        self.assertEqual(self.page.evaluate("[checkoutProbe.submits, checkoutProbe.confirmations, checkoutProbe.stripeVerifications, checkoutProbe.destroys]"), [1, 1, 1, 0])

    def test_paid_stripe_confirmation_retries_do_not_charge_again(self):
        self.open_checkout("?confirmFail=1")
        self.ready_stripe()
        self.page.get_by_role("button", name="Pay $21.00 via Stripe (Apple Pay / Card)", exact=True).click()
        finish = self.page.get_by_role("button", name="Complete order")
        finish.wait_for()
        self.assertTrue(self.page.get_by_role("button", name="Pay $21.00 via Razorpay").is_disabled())
        finish.click()
        self.page.wait_for_function("window.checkoutProbe.redirects.length === 1")
        self.assertEqual(self.page.evaluate("[checkoutProbe.confirmations, checkoutProbe.stripeVerifications]"), [1, 2])

    def test_two_gateway_clicks_in_the_same_frame_start_only_one_payment(self):
        self.open_checkout()
        self.ready_stripe()
        self.page.evaluate("""() => {
          document.querySelector('form').requestSubmit();
          [...document.querySelectorAll('button')].find(button => button.textContent.includes('via Razorpay')).click();
        }""")
        self.page.wait_for_function("checkoutProbe.redirects.length === 1")
        self.assertEqual(self.page.evaluate("[checkoutProbe.confirmations, checkoutProbe.orders]"), [1, 0])

    def test_intent_failure_has_recovery_and_element_load_failure_leaves_razorpay_available(self):
        self.open_checkout("?intentFail=1")
        self.page.get_by_role("button", name="Retry card checkout").click()
        self.page.wait_for_function("window.checkoutProbe.groups.length > 0")
        self.page.evaluate("window.checkoutProbe.groups.at(-1).emitError()")
        self.assertTrue(self.page.get_by_role("button", name="Loading secure card form...").is_disabled())
        self.assertFalse(self.page.get_by_role("button", name="Pay $21.00 via Razorpay").is_disabled())
        self.assertEqual(self.page.evaluate("checkoutProbe.intents"), 2)

    def test_new_amount_replaces_the_element_and_waits_for_its_ready_event(self):
        self.open_checkout()
        self.ready_stripe()
        self.page.evaluate("window.setCheckoutAmount(20)")
        self.page.wait_for_function("checkoutProbe.groups.length === 2")
        self.assertTrue(self.page.get_by_role("button", name="Loading secure card form...").is_disabled())
        self.assertEqual(self.page.evaluate("checkoutProbe.destroys"), 1)
        self.page.evaluate("checkoutProbe.groups.at(-1).emitReady()")
        self.page.get_by_role("button", name="Pay $20.00 via Stripe (Apple Pay / Card)", exact=True).wait_for()

    def test_razorpay_waits_for_sdk_and_cannot_create_duplicate_orders(self):
        self.page.unroute("https://checkout.razorpay.com/**")
        held = []
        self.page.route("https://checkout.razorpay.com/**", lambda route: held.append(route))
        self.open_checkout("?inr=1")
        self.assertIn("₹19.99 INR", self.page.locator("body").inner_text())
        self.assertNotIn("19.990000", self.page.locator("body").inner_text())
        self.page.get_by_role("button", name="Pay ₹19.99 via Razorpay").evaluate("button => { button.click(); button.click(); }")
        self.assertEqual(self.page.evaluate("checkoutProbe.orders"), 0)
        self.page.wait_for_function("document.querySelector('script[src*=razorpay]') !== null")
        self.page.wait_for_timeout(100)
        self.assertEqual(len(held), 1)
        held[0].fulfill(body=RAZORPAY, content_type="application/javascript")
        self.page.wait_for_function("checkoutProbe.modalOpens === 1")
        self.assertEqual(self.page.evaluate("[checkoutProbe.orders, checkoutProbe.razorpayOptions.amount]"), [1, 1999])
        self.assertTrue(self.page.get_by_role("button", name="Processing...", exact=True).is_disabled())
        self.assertEqual(self.page.evaluate("checkoutProbe.intents"), 0)
        self.page.evaluate("checkoutProbe.razorpayOptions.modal.ondismiss()")
        self.assertFalse(self.page.get_by_role("button", name="Pay ₹19.99 via Razorpay").is_disabled())

    def test_razorpay_confirmation_retry_reuses_the_paid_order(self):
        self.open_checkout("?inr=1&confirmFail=1")
        self.page.get_by_role("button", name="Pay ₹19.99 via Razorpay").click()
        self.page.wait_for_function("checkoutProbe.modalOpens === 1")
        self.page.evaluate("checkoutProbe.razorpayOptions.handler({razorpay_payment_id:'pay_fixture',razorpay_order_id:'order_fixture',razorpay_signature:'signature_fixture'})")
        self.page.get_by_role("button", name="Complete order").click()
        self.page.wait_for_function("checkoutProbe.redirects.length === 1")
        self.assertEqual(self.page.evaluate("[checkoutProbe.orders, checkoutProbe.modalOpens, checkoutProbe.razorpayVerifications]"), [1, 1, 2])

    def test_failed_razorpay_script_can_be_loaded_again_before_creating_an_order(self):
        self.page.unroute("https://checkout.razorpay.com/**")
        attempts = []

        def sdk(route):
            attempts.append(True)
            if len(attempts) == 1:
                route.abort()
            else:
                route.fulfill(body=RAZORPAY, content_type="application/javascript")

        self.page.route("https://checkout.razorpay.com/**", sdk)
        self.open_checkout("?inr=1")
        self.page.wait_for_function("document.querySelector('script[src*=razorpay]') === null")
        self.page.get_by_role("button", name="Pay ₹19.99 via Razorpay").click()
        self.page.wait_for_function("checkoutProbe.modalOpens === 1")
        self.assertEqual(len(attempts), 2)
        self.assertEqual(self.page.evaluate("checkoutProbe.orders"), 1)


if __name__ == "__main__":
    unittest.main()
