"""Opening screen, back-to-top ring and Quick Jump."""
import pytest


def _wait_anim(page):
    page.wait_for_function("document.documentElement.classList.contains('anim')")


def test_intro_plays_once_then_skips(page, site):
    page.add_init_script("sessionStorage.removeItem('pf-intro')")
    page.goto(site("index.html"))
    assert page.evaluate("document.documentElement.classList.contains('intro-on')")
    page.wait_for_selector(".intro", state="detached", timeout=9000)
    assert not page.evaluate("document.documentElement.classList.contains('intro-on')")
    assert page.locator("#hero h1").is_visible()
    assert page.evaluate("sessionStorage.getItem('pf-intro')") == "1"
    page.reload()
    page.wait_for_function("!document.querySelector('.intro')")  # same tab session: no second showing


def test_intro_can_be_skipped_by_click(page, site):
    page.add_init_script("sessionStorage.removeItem('pf-intro')")
    page.goto(site("index.html"))
    _wait_anim(page)
    page.wait_for_selector(".intro .intro-name:not(:empty)")
    page.mouse.click(700, 450)
    page.wait_for_selector(".intro", state="detached", timeout=3000)
    page.wait_for_function("getComputedStyle(document.querySelector('#hero h1')).opacity === '1'")


def test_intro_never_blocks_deep_links_or_reduced_motion(reduced_page, site):
    reduced_page.add_init_script("sessionStorage.removeItem('pf-intro')")
    reduced_page.goto(site("index.html"))
    assert not reduced_page.evaluate("document.documentElement.classList.contains('intro-on')")
    assert reduced_page.locator("#hero h1").is_visible()


def test_intro_skipped_for_hash_links(page, site):
    page.add_init_script("sessionStorage.removeItem('pf-intro')")
    page.goto(site("index.html#story"))
    assert not page.evaluate("document.documentElement.classList.contains('intro-on')")


def test_totop_ring_appears_and_fills(page, site):
    page.goto(site("index.html"))
    _wait_anim(page)
    btn = page.locator(".totop")
    assert not btn.is_visible()
    page.evaluate("window.scrollTo(0, 2400)")
    page.wait_for_function("document.querySelector('.totop').classList.contains('show')")
    off = float(page.evaluate("document.querySelector('.totop .ring-fill').style.strokeDashoffset"))
    assert 0 < off < 125.66
    box = btn.bounding_box()
    assert box["width"] >= 44 and box["height"] >= 44
    btn.click()
    page.wait_for_function("window.scrollY < 5", timeout=4000)


@pytest.mark.parametrize("name", ["index.html", "finance.html"])
def test_quick_jump_opens_filters_and_closes(page, site, name):
    page.goto(site(name))
    page.wait_for_selector(".jump-open")
    page.keyboard.press("Control+k")
    page.wait_for_selector("dialog.jump[open]")
    assert page.evaluate("document.activeElement.classList.contains('jump-input')")
    page.keyboard.type("audit")
    page.wait_for_function("document.querySelectorAll('.jump-item').length >= 1")
    labels = page.locator(".jump-label").all_inner_texts()
    assert any("Audit" in l for l in labels)
    page.keyboard.type("zzzz")
    assert page.locator(".jump-empty").count() == 1
    page.keyboard.press("Escape")
    page.wait_for_selector("dialog.jump[open]", state="detached")


def test_quick_jump_goes_to_a_section_and_a_room(page, site):
    page.goto(site("index.html"))
    _wait_anim(page)
    page.keyboard.press("/")
    page.wait_for_selector("dialog.jump[open]")
    page.keyboard.type("story")
    page.keyboard.press("Enter")
    page.wait_for_function("document.getElementById('story').getBoundingClientRect().top < 300", timeout=6000)
    page.keyboard.press("Control+k")
    page.wait_for_selector("dialog.jump[open]")
    page.keyboard.type("finance")
    page.keyboard.press("Enter")
    page.wait_for_url("**/finance.html")


def test_quick_jump_not_triggered_while_typing(page, site):
    page.goto(site("index.html"))
    page.wait_for_selector(".jump-open")
    page.evaluate("document.body.insertAdjacentHTML('beforeend','<input id=t>')")
    page.focus("#t")
    page.keyboard.type("a/b")
    assert page.locator("dialog.jump[open]").count() == 0
    assert page.input_value("#t") == "a/b"
