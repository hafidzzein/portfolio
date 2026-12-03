"""Runs the in-browser unit suite (tests/unit/unit.html) and requires zero failures."""


def test_unit_suite(page, site):
    page.goto(site("tests/unit/unit.html"))
    page.wait_for_function("window.__results !== undefined", timeout=10000)
    res = page.evaluate("window.__results")
    failures = "\n".join(f"{f['name']}: {f['message']}" for f in res["failures"])
    assert res["failed"] == 0, failures
    assert res["passed"] > 0
