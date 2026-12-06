"""Shared Playwright fixtures. Every page is opened via file:// (Review Focus #1)."""
from pathlib import Path

import pytest
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent


@pytest.fixture(scope="session")
def site():
    def _site(name: str) -> str:
        rel, _, frag = name.partition("#")
        uri = (ROOT / rel).as_uri()
        return uri + ("#" + frag if frag else "")
    return _site


@pytest.fixture(scope="session")
def _browser():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        yield browser
        browser.close()


def _make_page(browser, block_cdn=False, **ctx_opts):
    ctx = browser.new_context(**ctx_opts)
    if block_cdn:
        ctx.route("**/cdn.jsdelivr.net/**", lambda route: route.abort())
    # Imported LinkedIn items change with every import, so the site tests run without them.
    ctx.add_init_script("window.PF_NO_LINKEDIN = true")
    # The opening screen plays once per tab session; every test but its own starts as if it already had.
    ctx.add_init_script("try { sessionStorage.setItem('pf-intro', '1') } catch (e) {}")
    page = ctx.new_page()
    page.set_default_timeout(5000)
    page.set_default_navigation_timeout(20000)  # fonts + GSAP come from CDNs; slow networks must not flake
    page.console_errors = []
    page.on("console", lambda m: m.type == "error" and page.console_errors.append(m.text))
    page.on("pageerror", lambda e: page.console_errors.append(str(e)))
    return ctx, page


@pytest.fixture
def page(_browser):
    ctx, pg = _make_page(_browser, viewport={"width": 1440, "height": 900})
    yield pg
    ctx.close()


@pytest.fixture
def mobile_page(_browser):
    ctx, pg = _make_page(_browser, viewport={"width": 390, "height": 844},
                         has_touch=True, is_mobile=True)
    yield pg
    ctx.close()


@pytest.fixture
def reduced_page(_browser):
    ctx, pg = _make_page(_browser, viewport={"width": 1440, "height": 900},
                         reduced_motion="reduce")
    yield pg
    ctx.close()


@pytest.fixture
def offline_page(_browser):
    ctx, pg = _make_page(_browser, block_cdn=True, viewport={"width": 1440, "height": 900})
    yield pg
    ctx.close()
