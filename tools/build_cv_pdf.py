"""Rebuild cv.pdf from the CV page, so the PDF matches the page exactly.

Run from the repository root after editing cv/index.html:
    python3 -m http.server 8000 &          # serve the site locally
    python3 tools/build_cv_pdf.py          # writes cv.pdf
Needs: pip install playwright pymupdf && playwright install chromium
Run it with internet access so the page loads Inter from Google Fonts; the PDF then embeds Inter.
"""
import sys
from playwright.sync_api import sync_playwright
import pymupdf

URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8000/cv/"
OUT = "cv.pdf"

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    page.goto(URL, wait_until="networkidle")
    page.pdf(path=OUT, format="Letter", prefer_css_page_size=True, display_header_footer=False)
    browser.close()

doc = pymupdf.open(OUT)
doc.set_metadata({
    "title": "Musa Ibne Mannan - Curriculum Vitae",
    "author": "Musa Ibne Mannan",
    "subject": "Curriculum Vitae",
    "keywords": "Musa Ibne Mannan, mechanical engineering, CVD, MoS2, 2D materials, biosensors, machine learning, Raman spectroscopy",
    "creator": "musamannan.com/cv",
})
doc.save(OUT + ".tmp", garbage=3, deflate=True)
doc.close()
import os
os.replace(OUT + ".tmp", OUT)
print("wrote", OUT)
