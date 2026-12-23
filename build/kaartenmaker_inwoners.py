#!/usr/bin/env python3
"""
Zet de inwonertallen van de Overijsselse plaatsen in de kaartdata van de Kaartenmaker.

    python3 build/kaartenmaker_inwoners.py   ->   data/kaartenmaker/geo.json

`geo.json` haalt zijn plaatsen uit GeoNames. Daar ontbreekt het inwonertal van onder
meer Deventer en Almelo, en bij Hardenberg staat het getal van de hele gemeente. Dit
script neemt daarom de cijfers per kern over uit data/plaatsen_overijssel.json
(Kadaster/PDOK, TOP10NL). Alleen woonkernen krijgen een getal; al het andere in
Overijssel wordt 0. Daarop berusten "de 10 grootste plaatsen" en de keuzelijst.
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GEO = os.path.join(ROOT, "data", "kaartenmaker", "geo.json")
KERNEN = os.path.join(ROOT, "data", "plaatsen_overijssel.json")
ANDERS = {"'t Stift": "Het Stift"}          # zelfde plaats, andere schrijfwijze


def sleutel(naam):
    return re.sub(r"[\s-]+", " ", ANDERS.get(naam, naam)).lower()


def main():
    geo = json.load(open(GEO, encoding="utf-8"))
    kernen = [p for p in json.load(open(KERNEN, encoding="utf-8"))["plaatsen"] if p["soort"] == "woonkern"]
    gemeente = {g["c"]: re.sub(r" \(.*\)$", "", g["n"]) for g in geo["gem"] if g["p"] == "PV23"}

    code = {n: c for c, n in gemeente.items()}
    plek, op_naam = {}, {}
    for p in geo["places"]:
        if p[4] in gemeente:
            p[3] = 0
            plek.setdefault((sleutel(p[0]), gemeente[p[4]]), p)
            op_naam.setdefault(sleutel(p[0]), []).append(p)

    kwijt = []
    for k in kernen:
        p = plek.get((sleutel(k["naam"]), k["gemeente"]))
        zelfde = op_naam.get(sleutel(k["naam"]), [])
        if p is None and len(zelfde) == 1:      # kern vlak bij een gemeentegrens, verkeerd ingedeeld
            p = zelfde[0]
        if p is None:
            kwijt.append("%s (%s, %d)" % (k["naam"], k["gemeente"], k["inwoners"]))
        else:
            p[0], p[3], p[4] = k["naam"], k["inwoners"], code[k["gemeente"]]

    geo["places"].sort(key=lambda p: -p[3])
    if any(int(re.search(r"(\d+)\)$", r).group(1)) >= 1000 for r in kwijt):
        sys.exit("Een kern van 1.000 inwoners of meer staat niet in geo.json: " + ", ".join(kwijt))
    with open(GEO, "w", encoding="utf-8") as f:
        json.dump(geo, f, ensure_ascii=False, separators=(",", ":"))

    top = [p for p in geo["places"] if p[4] in gemeente][:12]
    print("Kernen met inwonertal: %d van %d" % (len(kernen) - len(kwijt), len(kernen)))
    print("Niet gevonden: " + (", ".join(kwijt) or "geen"))
    print("Grootste: " + ", ".join("%s %d" % (p[0], p[3]) for p in top))


if __name__ == "__main__":
    main()
