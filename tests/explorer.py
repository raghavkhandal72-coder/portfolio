"""Browser smoke test. Run with Python Playwright and Chromium installed."""
import os
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright


def exercise(page, url, width):
    page.set_viewport_size({"width": width, "height": 900})
    page.goto(url)
    panel = page.locator("#explorer")
    output = panel.locator("output")
    assert "-32004" in output.inner_text()
    panel.locator("select").select_option("lookup")
    panel.locator("input").check()
    assert "replayed" in output.inner_text()

    projects = ["mcp-keepalive", "mangi-shanti", "agent-security-suite", "muse-agent"]
    for i, repo in enumerate(projects):
        panel.locator(".explorer-menu button").nth(i).click()
        assert panel.locator("#tool-source").get_attribute("href").endswith(repo)
        assert panel.evaluate("el => el.scrollWidth <= el.clientWidth + 1")
        if repo == "mangi-shanti":
            assert "MS-CWE" in output.inner_text()
            panel.locator("select").select_option(index=1)
            assert "Verified" in output.inner_text()
        if repo == "agent-security-suite":
            assert "60 / 100" in output.inner_text()
            panel.locator("input").first.press("End")
            assert "0 / 100" in output.inner_text()
        if repo == "muse-agent":
            panel.locator("select").select_option("hi")
            assert "नमस्ते" in panel.inner_text()
            panel.locator("#tool-refresh").click()
            page.wait_for_function("document.querySelector('#tool-stats').textContent.includes('5 stars')")
    assert page.locator("#projects-list .proj-card").count() >= 4


if __name__ == "__main__":
    handler = partial(SimpleHTTPRequestHandler, directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        page = browser.new_page()
        page.route("https://**", lambda route: route.abort())
        page.route("https://api.github.com/**", lambda route: route.fulfill(
            json={"stargazers_count": 5, "forks_count": 2, "pushed_at": "2026-01-08T18:00:00Z"},
            headers={"Access-Control-Allow-Origin": "*"}))
        for width in (1280, 360):
            exercise(page, f"http://127.0.0.1:{server.server_port}/", width)
        browser.close()
        server.shutdown()
