"""Phase 2 tests for the presentation shell.

Run from the PromptShield folder:
    python -m pytest tests -v

The page is opened straight from disk (file://), so no server is needed.
Set PS_CHROME to a Chrome/Chromium path to use an existing browser instead of Playwright's.
"""
import os
import pathlib

import pytest
from playwright.sync_api import sync_playwright, expect

INDEX = (pathlib.Path(__file__).resolve().parent.parent / "web" / "index.html").as_uri()
TOTAL = 12


@pytest.fixture(scope="module")
def browser():
    with sync_playwright() as p:
        exe = os.environ.get("PS_CHROME")
        b = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
        yield b
        b.close()


@pytest.fixture
def page(browser):
    pg = browser.new_page(viewport={"width": 1600, "height": 900})
    errors = []
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.goto(INDEX)
    yield pg
    assert errors == [], f"JavaScript errors: {errors}"
    pg.close()


def active_id(pg):
    return pg.locator(".slide.is-active").get_attribute("id")


def test_all_slides_render(page):
    expect(page.locator(".slide")).to_have_count(TOTAL)
    expect(page.locator(".slide.is-active")).to_have_count(1)
    expect(page.locator("#progress-count")).to_have_text(f"1 / {TOTAL}")
    expect(page.locator("#slide-title")).to_contain_text("Roberto Pollicino")


def test_next_and_previous_buttons(page):
    page.click("#btn-next")
    assert active_id(page) == "slide-what"
    page.click("#btn-prev")
    assert active_id(page) == "slide-title"
    expect(page.locator("#btn-prev")).to_be_disabled()


def test_arrow_keys_home_end_and_progress(page):
    page.keyboard.press("ArrowRight")
    page.keyboard.press("ArrowRight")
    expect(page.locator("#progress-count")).to_have_text(f"3 / {TOTAL}")
    page.keyboard.press("ArrowLeft")
    expect(page.locator("#progress-count")).to_have_text(f"2 / {TOTAL}")
    page.keyboard.press("End")
    expect(page.locator("#progress-count")).to_have_text(f"{TOTAL} / {TOTAL}")
    expect(page.locator("#btn-next")).to_be_disabled()
    width = page.locator("#progress-fill").evaluate("e => e.style.width")
    assert width == "100%"
    page.keyboard.press("Home")
    assert active_id(page) == "slide-title"


def test_hash_deep_link_and_url_update(page):
    page.goto(INDEX + "#/5")
    expect(page.locator("#progress-count")).to_have_text(f"5 / {TOTAL}")
    page.keyboard.press("ArrowRight")
    assert page.url.endswith("#/6")


def test_sidebar_collapses_and_navigates(page):
    expect(page.locator("#sidebar")).to_be_in_viewport()
    page.click("#btn-sidebar")
    expect(page.locator("#app")).to_have_class("app is-sidebar-closed")
    expect(page.locator("#btn-sidebar")).to_have_attribute("aria-expanded", "false")
    page.keyboard.press("s")
    expect(page.locator("#app")).not_to_have_class("app is-sidebar-closed")
    page.click(".sidebar__link[data-index='8']")
    expect(page.locator("#progress-count")).to_have_text(f"9 / {TOTAL}")
    expect(page.locator(".sidebar__link[data-index='8']")).to_have_attribute("aria-current", "step")


def test_stage_keeps_16_by_9(page):
    for size in ({"width": 1280, "height": 720}, {"width": 1600, "height": 1200}, {"width": 1920, "height": 1080}):
        page.set_viewport_size(size)
        page.wait_for_timeout(100)
        box = page.locator("#stage").bounding_box()
        assert abs(box["width"] / box["height"] - 16 / 9) < 0.01


def test_lab_shortcut_and_typing_does_not_change_slide(page):
    page.keyboard.press("l")
    assert active_id(page) == "slide-lab"
    page.fill("#prompt-demo", "")
    page.click("#prompt-demo")
    page.keyboard.type("hello")
    page.keyboard.press("ArrowLeft")
    page.keyboard.press("ArrowRight")
    assert active_id(page) == "slide-lab"
    expect(page.locator("#prompt-demo")).to_have_value("hello")
    page.keyboard.press("Escape")
    page.keyboard.press("ArrowRight")
    assert active_id(page) == "slide-layers"


def test_layer_toggles(page):
    page.keyboard.press("l")
    toggle = page.locator("#slide-lab .toggle[data-layer='L3']")
    expect(toggle).to_have_attribute("aria-pressed", "true")
    toggle.click()
    expect(toggle).to_have_attribute("aria-pressed", "false")
    expect(page.locator("#slide-lab .lab__run")).to_be_enabled()


def test_fullscreen_button(page):
    page.click("#btn-fullscreen")
    page.wait_for_timeout(300)
    in_fs = page.evaluate("!!document.fullscreenElement")
    if in_fs:  # headless browsers may refuse full screen; check the class only when it worked
        expect(page.locator("#app")).to_have_class("app is-fullscreen")
        page.keyboard.press("f")
        page.wait_for_timeout(300)
        assert page.evaluate("!document.fullscreenElement")
