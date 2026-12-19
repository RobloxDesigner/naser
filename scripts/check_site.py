#!/usr/bin/env python3
"""Sanity-check the built naser.trade studio before deploy."""

from __future__ import annotations

import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "dist" / "public"
EMAIL = re.compile(r"[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}", re.I)
PHONE = re.compile(r"\b(?:\+?1[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)\d{3}[-.\s]?\d{4}\b")


def fail(message: str) -> None:
    print(message, file=sys.stderr)
    raise SystemExit(1)


def main() -> None:
    home = (PUBLIC / "index.html").read_text(encoding="utf-8")
    if "naser.trade — Newport News Post Card Studio by Naser LLC" not in home:
        fail("homepage title is missing the studio identity")
    if 'rel="canonical" href="https://naser.trade/"' not in home:
        fail("homepage canonical URL is missing")
    if "Not a brokerage or trading platform" not in home:
        fail("homepage description must say this is not a brokerage")
    if "Newport News" not in home:
        fail("homepage must say the studio is for Newport News posts")
    if "Hilton Village Bakery" in home or "Saturday cinnamon rolls" in home:
        fail("homepage must not prefill another business as the example")
    if 'placeholder="Your business name"' not in home:
        fail("studio form must ask visitors to type their own business")

    for name in ("terms.html", "privacy.html", "disclaimer.html"):
        html = (PUBLIC / name).read_text(encoding="utf-8")
        if "Naser LLC" not in html:
            fail(f"{name} is missing Naser LLC branding")
        if EMAIL.search(html) or PHONE.search(html) or re.search(r"\bRose\b", html):
            fail(f"{name} contains personal contact details")

    robots = (PUBLIC / "robots.txt").read_text(encoding="utf-8")
    sitemap = (PUBLIC / "sitemap.xml").read_text(encoding="utf-8")
    if "https://naser.trade/sitemap.xml" not in robots:
        fail("robots.txt is missing the canonical sitemap")
    if "https://naser.trade/" not in sitemap or "www.naser.trade" in sitemap:
        fail("sitemap.xml must list the apex host only")

    monetization = json.loads((PUBLIC / "config" / "monetization.json").read_text(encoding="utf-8"))
    if monetization["pro"]["checkoutUrl"] != "https://square.link/u/hWmeOSsZ":
        fail("Pro checkout URL is not the live Square link")
    if monetization["pro"]["enabled"] is not True:
        fail("Pro checkout is not enabled")
    if any(slot.get("enabled") or slot.get("url") for slot in monetization["partners"]):
        fail("affiliate slots must stay disabled placeholders")
    if monetization["sponsor"].get("enabled") or monetization["sponsor"].get("url"):
        fail("sponsor slot must stay disabled")

    print("site check passed")


if __name__ == "__main__":
    main()
