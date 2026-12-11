"""Builds deliverables/PromptShield.pptx from the web slides (same visuals) plus speaker notes.
Needs a running server (make run or make replay) and python-pptx + playwright, which are NOT part of
the normal setup. Usage: python scripts/build_pptx.py [http://127.0.0.1:8000]"""
import os
import pathlib
import sys
import tempfile

from playwright.sync_api import sync_playwright
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.util import Emu, Pt

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from notes import NOTES  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8000"
LAB = {7: "Same model, with and without PromptShield"}

tmp = pathlib.Path(tempfile.mkdtemp())
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("PS_CHROME") or None)
    pg = b.new_page(viewport={"width": 1920, "height": 1080})
    pg.goto(URL + "/#/1")
    pg.wait_for_timeout(1500)
    pg.add_style_tag(content=".sidebar,.controls{display:none!important}")
    pg.evaluate("document.getElementById('app').classList.add('is-fullscreen','is-sidebar-closed'); window.dispatchEvent(new Event('resize'))")
    for i in range(1, len(NOTES) + 1):
        if i in LAB:
            continue
        pg.goto(f"{URL}/#/{i}")
        pg.wait_for_timeout(600)
        pg.screenshot(path=str(tmp / f"{i}.png"))
    b.close()

prs = Presentation()
prs.slide_width, prs.slide_height = Emu(12192000), Emu(6858000)
blank = prs.slide_layouts[6]
for i, (title, t, text) in enumerate(NOTES, 1):
    s = prs.slides.add_slide(blank)
    if i in LAB:
        s.background.fill.solid()
        s.background.fill.fore_color.rgb = RGBColor(0xF6, 0xF8, 0xFB)
        tb = s.shapes.add_textbox(Emu(609600), Emu(2286000), Emu(10972800), Emu(2286000)).text_frame
        tb.word_wrap = True
        tb.text = "Live demo: " + LAB[i]
        tb.paragraphs[0].runs[0].font.size = Pt(48)
        tb.paragraphs[0].runs[0].font.bold = True
        tb.paragraphs[0].runs[0].font.color.rgb = RGBColor(0x0B, 0x14, 0x24)
        para = tb.add_paragraph()
        para.text = "Switch to the browser (make run, then press L). Backup without internet: make replay."
        para.runs[0].font.size = Pt(24)
        para.runs[0].font.color.rgb = RGBColor(0x33, 0x41, 0x55)
    else:
        s.shapes.add_picture(str(tmp / f"{i}.png"), 0, 0, prs.slide_width, prs.slide_height)
    s.notes_slide.notes_text_frame.text = f"({t}) {text}"
out = ROOT / "deliverables" / "PromptShield.pptx"
out.parent.mkdir(exist_ok=True)
prs.save(out)
print("Saved", out)
