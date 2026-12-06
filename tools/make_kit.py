import json, sys
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle

D = json.load(open(sys.argv[1], encoding="utf-8"))
OUT = sys.argv[2]
W, H = letter
INK = HexColor("#14121f"); ACC = HexColor("#6a58f0"); TILE = HexColor("#f4f3fa")
BODY = HexColor("#1b1926"); MUTE = HexColor("#6b6a73"); LINE = HexColor("#d9d8e2")
M = 40

c = canvas.Canvas(OUT, pagesize=letter)
c.setTitle("NASER HQ Media Kit"); c.setAuthor("NASER HQ"); c.setSubject("Brand deals and sponsorships")

# header
c.setFillColor(INK); c.rect(0, H - 120, W, 120, stroke=0, fill=1)
c.setFillColor(ACC); c.rect(0, H - 124, W, 4, stroke=0, fill=1)
c.setFillColor(HexColor("#ffffff")); c.setFont("Helvetica-Bold", 30); c.drawString(M, H - 55, "NASER HQ")
c.setFillColor(HexColor("#c9c2ff")); c.setFont("Helvetica", 12); c.drawString(M, H - 76, "Independent digital development  |  Newport News, VA")
c.setFillColor(HexColor("#ffffff")); c.setFont("Helvetica-Bold", 11); c.drawString(M, H - 103, "Media kit for brand deals & sponsorships")
c.setFont("Helvetica", 10); c.setFillColor(HexColor("#c9c2ff")); c.drawRightString(W - M, H - 103, "www.naser.trade")

def heading(y, text):
    c.setFillColor(ACC); c.setFont("Helvetica-Bold", 9); c.drawString(M, y, text)
    c.setStrokeColor(LINE); c.setLineWidth(.6); c.line(M, y - 5, W - M, y - 5)

def para(text, x, y, w, size=9.5, lead=13, color=BODY, bold=False):
    st = ParagraphStyle("p", fontName="Helvetica-Bold" if bold else "Helvetica", fontSize=size, leading=lead, textColor=color)
    p = Paragraph(text, st); _, h = p.wrap(w, 1000); p.drawOn(c, x, y - h); return h

# audience tiles
y = H - 152
heading(y, "AUDIENCE SNAPSHOT (FROM PLATFORM ANALYTICS)")
tiles = [(D["followers"]["total"], "Total followers", D["followers"]["note"]),
         (D["impressions"]["value"], D["impressions"]["label"], D["impressions"]["note"]),
         (D["visitors"]["value"], D["visitors"]["label"], D["visitors"]["note"])]
tw = (W - 2 * M - 20) / 3; ty = y - 18 - 62
for i, (big, lab, sub) in enumerate(tiles):
    x = M + i * (tw + 10)
    c.setFillColor(TILE); c.roundRect(x, ty, tw, 62, 6, stroke=0, fill=1)
    c.setFillColor(BODY); c.setFont("Helvetica-Bold", 22); c.drawString(x + 10, ty + 36, big)
    c.setFont("Helvetica-Bold", 8.5); c.drawString(x + 10, ty + 22, lab)
    c.setFont("Helvetica", 7); c.setFillColor(MUTE); c.drawString(x + 10, ty + 11, sub)
yy = ty - 14
yy -= para(D["line1"], M, yy, W - 2 * M, 8, 11, MUTE) + 3
yy -= para(D["line2"], M, yy, W - 2 * M, 8, 11, MUTE)

# what we do
yy -= 22; heading(yy, "WHAT NASER HQ DOES"); yy -= 14
yy -= para("I share software experiments, Roblox builds and practical lessons from creating in public. I run <b>naser.trade</b>: the NASER Hub "
           "(every official link in one place), free member pages (your own page, one link), live Solana panels, a PnL card builder with "
           "<b>Verified PnL</b> cards that track a real wallet the member proved they own, and a Discord community with a command bot. "
           "Market content is for information only and is not financial advice.", M, yy, W - 2 * M)

# ways
yy -= 20; heading(yy, "WAYS TO WORK TOGETHER"); yy -= 14
for b, t in [("Premium Ad placement on naser.trade.", " $8.99 per month. Paid checkout is still pending, so ask on Discord to be first in line."),
             ("Sponsored shoutouts and collaborations.", " Custom, by request. Tell me your product and goals."),
             ("Pro interview.", " $100 per year (planned).")]:
    c.setFillColor(ACC); c.circle(M + 4, yy - 7, 2.4, stroke=0, fill=1)
    yy -= para(f"<b>{b}</b>{t}", M + 16, yy, W - 2 * M - 16) + 5

# channels
yy -= 12; heading(yy, "OFFICIAL CHANNELS (ONLY THESE ARE US)"); yy -= 17
left = [("Website", "www.naser.trade"), ("Discord", "discord.gg/6q2w4ks72c"), ("TikTok", "@naser.him"), ("X", "@devnaserhim"),
        ("Facebook", "Naser Fa"), ("Telegram channel", "t.me/memecoingc")]
right = [("Profile", "www.naser.trade/u/naser"), ("Root", "Naser Services (ask on Discord)"), ("Instagram", "@757MeeladFazlee"),
         ("Telegram", "t.me/naserhim"), ("Twitch", "twitch.tv/naserhim"), ("Verify", "www.naser.trade/verify")]
for i, ((a, b), (a2, b2)) in enumerate(zip(left, right)):
    ry = yy - i * 16
    c.setFont("Helvetica", 8.5); c.setFillColor(MUTE); c.drawString(M, ry, a); c.drawString(W / 2 + 6, ry, a2)
    c.setFont("Helvetica-Bold", 8.5); c.setFillColor(ACC); c.drawString(M + 78, ry, b); c.drawString(W / 2 + 6 + 62, ry, b2)
yy -= 6 * 16 + 10
para("Every figure above is dated, and the self-reported ones are labeled. Check what is real, and see the proof screenshot, at www.naser.trade/verify.",
     M, yy, W - 2 * M, 8, 11, MUTE)

# CTA
by = 86
c.setFillColor(INK); c.roundRect(M, by, W - 2 * M, 48, 6, stroke=0, fill=1)
c.setFillColor(HexColor("#ffffff")); c.setFont("Helvetica-Bold", 11); c.drawString(M + 14, by + 30, "Start a deal")
c.setFont("Helvetica", 9); c.drawString(M + 14, by + 14, "Join the NASER HQ Discord and open a ticket: discord.gg/6q2w4ks72c. Business inquiries are welcome.")

c.setFillColor(MUTE); c.setFont("Helvetica", 7)
c.drawString(M, 62, "Figures come from Metricool, Cloudflare and platform analytics and are dated; not a promise of future results. Prices may change. Use the channels above only.")
c.drawString(M, 52, "Updated " + D["updated"] + "  |  (c) 2026 NASER  |  Independent Digital Development")
c.save()
