"""Exercise the built site at its real project subpath without sending metrics."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os
import shutil
import tempfile
import threading
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def fits(page):
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert page.evaluate("""[...document.querySelectorAll('.window,.readout,.pick,.section,.page')].every(el=>el.scrollWidth<=el.clientWidth+1)""")


def check(browser, url, width, screenshots):
    page = browser.new_page(viewport={"width": width, "height": 930}, reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.route("**/assets/*", lambda route: route.fulfill(status=200, body=""))
    page.set_default_timeout(5000)
    page.goto(url)
    page.wait_for_selector("#workspace")
    assert page.locator("#left .state").inner_text() == "Prefixed"
    assert page.locator("#right .state").inner_text() == "No support"
    assert page.locator("#left .sticker").evaluate("e=>e.style.borderRadius") == "25px"
    page.screenshot(path=screenshots / f"release-{width}.png", full_page=True)
    fits(page)
    page.locator("#prefix").uncheck()
    assert page.locator("#left .state").inner_text() == "Prefix off"
    assert page.locator("#left .sticker").evaluate("e=>e.style.borderRadius") == ""
    page.locator("#right .version").select_option("ie-9")
    assert page.locator("#right .state").inner_text() == "Standard"
    page.locator("#swap").click()
    assert "#left=ie-9&right=firefox-3&feature=border-radius&prefix=0" in page.url
    page.reload()
    page.wait_for_selector("#workspace")
    assert page.locator("#left .version").input_value() == "ie-9"
    page.locator("#examples button").nth(2).click()
    assert page.locator("#left .state").inner_text() == "No support"
    assert page.locator("#right code").inner_text().startswith("-ms-transform")
    page.locator("#left .family").select_option("opera")
    page.locator("#effect").select_option("border-radius")
    page.locator("button.race-line").first.click()
    assert page.locator("#right .version").input_value() == "firefox-1"
    page.locator(".property").last.click()
    assert page.locator("#effect").input_value() == page.locator(".property").last.locator("span").first.inner_text()
    assert page.locator("#verdict a").get_attribute("href").startswith("https://github.com/mdn/browser-compat-data/")
    with page.expect_download() as result:
        page.locator("#export").click()
    assert "browser-wars" in result.value.suggested_filename
    assert len(result.value.path().read_text().splitlines()) == 1 + 2 * page.locator(".property").count()
    fits(page)
    assert not errors, errors
    page.close()


def main():
    screenshots = ROOT / "browser-checks"
    screenshots.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        shutil.copytree(ROOT / "dist", Path(tmp) / "browserwars")
        server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=tmp))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
                for width in [1280, 320, 390, 720]:
                    check(browser, f"http://127.0.0.1:{server.server_port}/browserwars/", width, screenshots)
                    print(width, "passed", flush=True)
                browser.close()
        finally:
            server.shutdown()


if __name__ == "__main__":
    main()
