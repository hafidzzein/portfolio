"""Certificates and tools on the home page."""

ORDER = ["hero", "stats", "about", "doors", "certs", "tools", "story", "gallery", "contact"]


def ready(page, site, wait=900):
    page.goto(site("index.html"))
    page.wait_for_timeout(wait)


def show(page, selector):
    page.evaluate("s => document.querySelector(s).scrollIntoView({block: 'center'})", selector)
    page.wait_for_timeout(1300)


def pills(page, section):
    return [" ".join(t.split()) for t in page.locator(section + " .pill").all_text_contents()]


def test_section_order_and_numbers(page, site):
    ready(page, site)
    assert page.eval_on_selector_all("main section[id]", "els => els.map(e => e.id)") == ORDER
    nums = page.eval_on_selector_all(".sec-label span", "els => els.map(e => e.textContent)")
    assert nums == ["01", "02", "03", "04", "05", "06", "07", "08", "09"]


def test_certificate_filters_count_the_data(page, site):
    ready(page, site)
    assert pills(page, "#certs") == ["All 32", "Finance 6", "Data 13", "Audit & AI 13"]


def test_six_newest_certificates_then_filtering(page, site):
    ready(page, site)
    show(page, "#certs .cert-grid")
    assert page.locator("#certs .cert-card").count() == 6
    times = page.evaluate("""[...document.querySelectorAll('#certs .cert-card')]
        .map(c => PF.lib.itemTime({kind: 'cert', date: c.dataset.date}))""")
    assert times == sorted(times, reverse=True)
    assert times[0] == page.evaluate("PF.lib.allCerts(window.PORTFOLIO).map(x => PF.lib.itemTime(x.item))[0]")
    page.locator('#certs .pill[data-room="finance"]').click()
    page.wait_for_timeout(700)
    assert page.locator('#certs .pill[data-room="finance"]').get_attribute("aria-pressed") == "true"
    assert set(page.eval_on_selector_all("#certs .cert-card", "els => els.map(e => e.dataset.field)")) == {"finance"}
    more = page.locator("#certs .cert-more a")
    assert more.count() == 1 and more.get_attribute("href") == "finance.html"
    assert "6" in more.inner_text()
    page.locator('#certs .pill[data-room="all"]').click()
    assert page.locator("#certs .cert-more a").count() == 3


def test_certificate_columns_zigzag_on_desktop_and_mobile(page, mobile_page, site):
    ready(page, site)
    show(page, "#certs .cert-grid")
    a, b = [page.locator("#certs .cert-card").nth(i).bounding_box() for i in (0, 1)]
    assert b["x"] > a["x"] + a["width"] and b["y"] - a["y"] >= 30
    ready(mobile_page, site)
    show(mobile_page, "#certs .cert-grid")
    a, b = [mobile_page.locator("#certs .cert-card").nth(i).bounding_box() for i in (0, 1)]
    assert b["x"] > a["x"] + a["width"] and 16 <= b["y"] - a["y"] <= 40  # the desktop positions, smaller
    assert a["height"] < 290, a  # compact: certificates are a side note
    assert mobile_page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def test_certificate_opens_detail_and_verify_stays_a_link(page, site):
    ready(page, site)
    show(page, "#certs .cert-grid")
    card = page.locator("#certs .cert-card").first
    title = card.locator("h3").inner_text()
    link = card.locator("a.cred-link")
    if link.count():
        assert link.get_attribute("href").startswith("https://")
    card.locator("button.cert-open").click()
    dialog = page.locator("dialog.room-detail")
    assert dialog.is_visible() and title in dialog.inner_text()
    page.keyboard.press("Escape")
    assert not dialog.is_visible()


def test_certificate_without_picture_has_no_empty_box(page, site):
    page.add_init_script("""window.addEventListener('DOMContentLoaded', () => {
        const f = window.PORTFOLIO.fields.find(f => f.id === 'data');
        f.items.unshift({kind: 'cert', title: 'No picture', org: 'X', date: 'Dec 2026', desc: 'd', tags: [], link: null, image: null});
    })""")
    ready(page, site)
    card = page.locator("#certs .cert-card").first
    assert card.locator("h3").inner_text() == "No picture"
    assert card.locator(".cert-media").count() == 0


def test_tools_count_real_usage(page, site):
    ready(page, site)
    names = page.locator("#tools .tool-card h3").all_inner_texts()
    assert names == ["Python", "SQL", "PostgreSQL", "R", "Excel", "Excel VBA", "Bloomberg Terminal",
                     "Claude Code", "DataCamp", "Coursera"]
    count = lambda n: " ".join(page.locator('#tools .tool-card[data-tool="%s"] .tool-count' % n).text_content().split())
    assert count("Python") == "7 certificates · 1 role"
    assert count("SQL") == "3 certificates · 1 project"
    assert count("Claude Code") == "1 certificate"
    assert pills(page, "#tools")[0] == "All 10"


def test_tool_filter_and_inspect(page, site):
    ready(page, site)
    show(page, "#tools .tool-grid")
    page.locator('#tools .pill[data-room="audit-ai"]').click()
    visible = page.locator("#tools .tool-card:visible h3").all_inner_texts()
    assert "Claude Code" in visible and "PostgreSQL" not in visible
    page.locator('#tools .pill[data-room="all"]').click()
    page.locator('#tools .tool-card[data-tool="SQL"]').click()
    dialog = page.locator("dialog.room-detail")
    assert dialog.is_visible() and dialog.locator(".use-list li").count() == 4
    assert "Student Mental Health Analysis" in dialog.inner_text()


def test_tool_belt_keeps_running_and_logos_load(page, site):
    ready(page, site)
    show(page, "#tools .belt")
    x = "getComputedStyle(document.querySelector('#tools .belt-track')).transform"
    first = page.evaluate(x)
    box = page.locator("#tools .belt").bounding_box()
    page.mouse.move(box["x"] + 600, box["y"] + box["height"] / 2)
    page.wait_for_timeout(600)
    assert page.evaluate(x) != first
    assert page.locator("#tools .belt").get_attribute("aria-hidden") == "true"
    assert page.evaluate("""[...document.querySelectorAll('#tools img')].every(i => i.complete && i.naturalWidth > 0)""")
    assert page.console_errors == []


def test_tool_belt_still_under_reduced_motion(reduced_page, site):
    ready(reduced_page, site)
    assert reduced_page.evaluate("getComputedStyle(document.querySelector('#tools .belt-track')).animationName") == "none"


def test_showcase_shows_without_gsap(offline_page, site):
    ready(offline_page, site, 1500)
    assert offline_page.locator("#certs .cert-card").first.is_visible()
    assert offline_page.locator("#tools .tool-card").first.is_visible()
