"""Browser regression test using a temporary, anonymous browser profile."""
import sys
from playwright.sync_api import sync_playwright

NOTES = """Water evaporates from the oceans when sunlight warms the surface.
The rising water vapor cools and condenses into clouds.
Heavy droplets fall as precipitation.
Rivers carry water back to the oceans.
Plants release water vapor through transpiration.
Groundwater collects beneath the soil."""


def test_notebook(origin, live):
    with sync_playwright() as driver:
        browser = driver.chromium.launch()
        page = browser.new_page()
        page.set_default_timeout(12000)
        if not live:
            page.route("**/generate", lambda route: route.abort())
            page.route("**/api/notebook/retrieve", lambda route: route.abort())

        def click(name):
            page.get_by_role("button", name=name, exact=True).click()

        def ask(text):
            page.locator(".composer textarea").fill(text)
            click("Send question")

        page.goto(origin)
        click("Add sources")
        page.locator("input[name=title]").fill("Water cycle")
        page.locator("textarea[name=body]").fill(NOTES)
        click("Add note")
        assert not page.locator("label.source input").is_checked()
        ask("What causes the water to evaporate?")
        page.wait_for_selector(".chips button", timeout=110000)
        assert "sunlight" in page.locator(".prose").inner_text().lower()
        if live:
            assert "AI answer" in page.locator(".by").inner_text()
        page.locator(".chips button").first.click()
        assert "condenses" in page.locator("dialog").inner_text()
        click("Close")
        click("Save note")
        ask("Create 3 flowcharts")
        assert page.locator(".setup select").input_value() == "3"
        click("Create flowcharts")
        page.wait_for_selector(".node", timeout=95000)
        with page.expect_download() as download:
            click("Download")
        assert download.value.path().read_bytes().startswith(b"\x89PNG")
        click("Test series")
        page.locator(".setup select").first.select_option("3")
        click("Create test series")
        click("Start test")
        for i in range(3):
            page.locator(".option").first.click()
            click("Submit" if i == 2 else "Next")
        page.wait_for_selector(".review")
        assert page.locator(".review").count() == 3
        page.reload()
        page.wait_for_selector(".studio .source")
        assert page.locator(".studio .source").count() == 3
        if not live:
            for label in ("MCQ practice", "Flashcards", "Study guide", "Mind map"):
                click(label)
                click("Create " + label.lower())
                page.wait_for_selector(".result")
        click("My notebook")
        click("New notebook")
        assert page.locator(".studio .source").count() == 0
        assert page.locator(".sources .name").count() == 0
        browser.close()


if __name__ == "__main__":
    test_notebook(sys.argv[1], "--live" in sys.argv)
    print("Notebook smoke test passed")
