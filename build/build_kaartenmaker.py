#!/usr/bin/env python3
"""
build_kaartenmaker.py — de Kaartenmaker samenvoegen tot een enkel HTML-bestand.

    python3 build/build_kaartenmaker.py   ->   kaartenmaker/index.html
                                               dist/kaartenmaker-overijssel.html

Zelfde afspraak als bij build_app.py: twee bestanden met byte voor byte dezelfde
inhoud. `kaartenmaker/index.html` is wat Vercel serveert op /kaartenmaker/, het
bestand in `dist/` is om te downloaden en lokaal te openen.

Het lettertype Roobert zit er bewust niet in: deze repo is openbaar en het
lettertype wordt niet meegeleverd. Dit script stopt als het er toch in belandt.
"""

import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "src", "kaartenmaker")
DATA = os.path.join(ROOT, "data", "kaartenmaker")
UIT = (os.path.join(ROOT, "kaartenmaker", "index.html"),
       os.path.join(ROOT, "dist", "kaartenmaker-overijssel.html"))

# In src/ staan de twee scripts los, zodat je ze apart kunt lezen en controleren.
# In het eindbestand worden ze ingebed, met id: de app leest zijn eigen code terug
# om een kaart als los HTML-bestand te kunnen exporteren.
LOS = '<script src="rt.js"></script>\n<script src="street.js"></script>'


def lees(*pad):
    with open(os.path.join(*pad), encoding="utf-8", newline="") as f:
        return f.read()


def json_blok(*pad):
    """JSON compact inbedden; `</` mag niet letterlijk in een <script>-blok staan."""
    tekst = json.dumps(json.loads(lees(*pad)), ensure_ascii=False, separators=(",", ":"))
    return tekst.replace("</", "<\\/").replace("<!--", "<\\!--")


def main():
    html, rt, straat = (lees(SRC, n) for n in ("index.html", "rt.js", "street.js"))
    geo, logo = json_blok(DATA, "geo.json"), json_blok(DATA, "logo.json")

    if html.count(LOS) != 1:
        sys.exit("De scriptregels voor rt.js en street.js staan niet in src/kaartenmaker/index.html")
    for naam, code in (("rt.js", rt), ("street.js", straat)):
        if "</script" in code:
            sys.exit("%s bevat </script> en kan zo niet worden ingebed" % naam)

    uit = html.replace(LOS,
                       "<script>window.__BUNDLE={geo:" + geo + ",assets:" + logo + "};</script>\n"
                       '<script id="src-rt">' + rt + "</script>\n"
                       '<script id="src-street">' + straat + "</script>")

    if re.search(r"font/(woff2?|otf|ttf);base64,[A-Za-z0-9+/]{200}", uit) or '"fonts":' in uit:
        sys.exit("Er zit een lettertype in de uitvoer; Roobert wordt niet meegeleverd.")

    for pad in UIT:
        os.makedirs(os.path.dirname(pad), exist_ok=True)
        with open(pad, "w", encoding="utf-8", newline="") as f:
            f.write(uit)
        print("Geschreven: %s (%.0f KB)" % (os.path.relpath(pad, ROOT), os.path.getsize(pad) / 1024))


if __name__ == "__main__":
    main()
