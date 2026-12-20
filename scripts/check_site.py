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
PRICE_QUOTE = re.compile(r"\$400|\$25\s*/\s*mo", re.I)


def fail(message: str) -> None:
    print(message, file=sys.stderr)
    raise SystemExit(1)


def assert_clean_page(name: str, html: str) -> None:
    if "Naser LLC" not in html:
        fail(f"{name} is missing Naser LLC branding")
    if EMAIL.search(html) or PHONE.search(html) or re.search(r"\bRose\b", html):
        fail(f"{name} contains personal contact details")
    if PRICE_QUOTE.search(html):
        fail(f"{name} quotes a website price that must stay off the public pages")


def main() -> None:
    home = (PUBLIC / "index.html").read_text(encoding="utf-8")
    if "naser.trade — Newport News Post Card Studio by Naser LLC" not in home:
        fail("homepage title is missing the studio identity")
    if 'rel="canonical" href="https://naser.trade/"' not in home:
        fail("homepage canonical URL is missing")
    if "Free promo graphics" not in home or "custom websites for Newport News businesses" not in home:
        fail("homepage hero must say what Naser LLC offers in plain English")
    if "Make a Free Promo Card" not in home or "Get Your Own Website" not in home:
        fail("homepage hero must offer both Naser LLC services")
    if "This week’s post, ready in a minute." in home or 'id="why"' in home:
        fail("homepage must not keep the vague hero or the three intro boxes")
    if "Step 1" not in home or "Step 2" not in home or "Step 3" not in home:
        fail("studio must be organized into numbered steps")
    if "Not a brokerage or trading platform" not in home:
        fail("homepage footer must say this is not a brokerage")
    if "Newport News" not in home:
        fail("homepage must say the studio is for Newport News posts")
    if "Hilton Village Bakery" in home or "Saturday cinnamon rolls" in home:
        fail("homepage must not prefill another business as the example")
    if 'placeholder="Your business here"' not in home:
        fail("studio form must ask visitors to type their own business")
    if "Get Your Own Website" not in home or 'href="/website"' not in home:
        fail("homepage must offer the Naser LLC website service")
    assert_clean_page("index.html", home)

    for name in ("directory.html", "directory-list.html", "directory-promote.html", "directory-featured.html"):
        html = (PUBLIC / name).read_text(encoding="utf-8")
        assert_clean_page(name, html)
        if "$19" in html or "$400" in html:
            fail(f"{name} shows a directory price that is not the owner's current choice")
    directory = (PUBLIC / "directory.html").read_text(encoding="utf-8")
    if "Google Maps" not in directory or "Sponsored" not in directory:
        fail("directory home must credit Google Maps and label the Sponsored section")
    if "Places API key is configured" in directory:
        fail("directory home must not show visitor-facing Places setup text")
    if "Featured spot price: $20" not in directory:
        fail("directory home must show the $20 featured-spot price")
    if "not yet decided" in directory or "undecided" in directory:
        fail("directory home must not say the featured-spot price is undecided")
    featured_page = (PUBLIC / "directory-featured.html").read_text(encoding="utf-8")
    if "Featured spot price: $20" not in featured_page or "Featured spots cost $20" not in featured_page:
        fail("featured page must show the $20 featured-spot price")
    if "not yet decided" in featured_page or "undecided" in featured_page:
        fail("featured page must not say the featured-spot price is undecided")
    if "https://square.link/u/hsOKReMq" not in featured_page:
        fail("featured page must link the $20 featured Square checkout")
    if "dwC6BUDt" in featured_page or "4cZonNXb" in featured_page or "hWmeOSsZ" in featured_page:
        fail("featured page must not reuse the promo or $12 payment links")
    if "not set" in featured_page or "nothing is charged" in featured_page:
        fail("featured page must not say the payment link is unset or that nothing is charged")
    if "week" in featured_page.lower() or "month" in featured_page.lower():
        fail("featured page must not state a duration Rose did not choose")
    if "Added from public listings" not in directory:
        fail("directory home must label listings added from public information")
    promote = (PUBLIC / "directory-promote.html").read_text(encoding="utf-8")
    if "https://square.link/u/dwC6BUDt" not in promote or "https://square.link/u/4cZonNXb" not in promote:
        fail("promo page must link the $10 and $20 Square checkouts")
    if "not set yet" in promote or "does not charge a card" in promote or "hWmeOSsZ" in promote:
        fail("promo page must not say payment links are unset or reuse the $12 link")
    script = (PUBLIC / "js" / "directory.js").read_text(encoding="utf-8")
    if "Added from public listings" not in script or "powercabtaxi" in script.lower():
        fail("directory cards must label public listings and must not link the Powercab demo site")
    if "httpsHref" not in script:
        fail("directory cards must only open https links")
    studio = (PUBLIC / "js" / "studio.js").read_text(encoding="utf-8")
    share = (PUBLIC / "js" / "share.js").read_text(encoding="utf-8")
    if "location.origin" in studio or "https://naser.trade" not in share:
        fail("share links must use https://naser.trade")
    for name in ("directory.html", "directory-list.html", "directory-promote.html", "directory-featured.html", "index.html"):
        html = (PUBLIC / name).read_text(encoding="utf-8")
        if "workers.dev" in html or "preview.web.dev" in html or "https.trade" in html or "this preview" in html:
            fail(f"{name} still shows a preview or unfinished link")
        if "Sample data. This is not a paid placement." in html:
            fail(f"{name} still contains sample sponsored copy")

    website = (PUBLIC / "website.html").read_text(encoding="utf-8")
    if "Get Your Own Website" not in website:
        fail("website page is missing the service title")
    if "Request a Custom Website Quote" not in website:
        fail("website page is missing the quote form")
    if "Send Quote Request" not in website:
        fail("website page must send the quote request to Naser LLC")
    if "Copy Quote Request" in website or "Prepare quote request" in website:
        fail("website page must not keep the copyable quote-request flow")
    if 'rel="canonical" href="https://naser.trade/website"' not in website:
        fail("website canonical URL is missing")
    assert_clean_page("website.html", website)

    for name in ("terms.html", "privacy.html", "disclaimer.html"):
        html = (PUBLIC / name).read_text(encoding="utf-8")
        assert_clean_page(name, html)
        if name == "disclaimer.html" and "Not a brokerage or trading platform" not in html:
            fail("disclaimer must say this is not a brokerage")

    robots = (PUBLIC / "robots.txt").read_text(encoding="utf-8")
    sitemap = (PUBLIC / "sitemap.xml").read_text(encoding="utf-8")
    if "https://naser.trade/sitemap.xml" not in robots:
        fail("robots.txt is missing the canonical sitemap")
    if "Disallow: /admin/" not in robots:
        fail("robots.txt must keep owner pages out of search indexes")
    if "https://naser.trade/" not in sitemap or "www.naser.trade" in sitemap:
        fail("sitemap.xml must list the apex host only")
    if "https://naser.trade/website" not in sitemap:
        fail("sitemap.xml must list the website service page")
    if "https://naser.trade/directory" not in sitemap:
        fail("sitemap.xml must list the directory page")
    if "/admin" in sitemap:
        fail("sitemap.xml must not list owner pages")

    monetization = json.loads((PUBLIC / "config" / "monetization.json").read_text(encoding="utf-8"))
    if monetization["pro"]["checkoutUrl"] != "https://square.link/u/hWmeOSsZ":
        fail("Pro checkout URL is not the live Square link")
    if monetization["pro"]["enabled"] is not True:
        fail("Pro checkout is not enabled")
    if any(slot.get("enabled") or slot.get("url") for slot in monetization["partners"]):
        fail("affiliate slots must stay disabled placeholders")
    if monetization["sponsor"].get("enabled") or monetization["sponsor"].get("url"):
        fail("sponsor slot must stay disabled")
    inquiry = monetization.get("websiteInquiry") or {}
    if inquiry.get("contactEmail"):
        fail("website inquiry must not publish a personal contact email")

    print("site check passed")


if __name__ == "__main__":
    main()
