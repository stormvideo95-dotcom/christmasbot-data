"""Fetch all bpost pick-up points in Belgium from OpenStreetMap (Overpass) -> data/bpost_points.json
Format per point: [lat, lon, type, name, address]  type 0=postkantoor 1=PostPunt 2=pakjesautomaat"""
import json, time, urllib.request, urllib.parse, sys, os
Q = '''[out:json][timeout:240];area["ISO3166-1"="BE"][admin_level=2]->.be;
(nwr["amenity"="post_office"](area.be);nwr["amenity"="post_partner"](area.be);
 nwr["amenity"="parcel_locker"]["brand"~"bpost",i](area.be);nwr["amenity"="parcel_locker"]["operator"~"bpost",i](area.be);
 nwr["amenity"="parcel_locker"]["name"~"bpost|pakjesautomaat|distributeur",i](area.be);
 nwr["post_office"~"post_partner|parcel_pickup",i](area.be);nwr["post_office:brand"~"bpost",i](area.be);
 nwr["parcel_pickup"]["brand"~"bpost",i](area.be););out center tags;'''
HOSTS = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter", "https://overpass.private.coffee/api/interpreter"]
def get():
    for attempt in range(6):
        for h in HOSTS:
            try:
                req = urllib.request.Request(h, data=urllib.parse.urlencode({"data": Q}).encode(), headers={"User-Agent": "ChristmasBOT-shop/1.0 (github action)"})
                with urllib.request.urlopen(req, timeout=300) as r: return json.load(r)
            except Exception as e: print("fail", h, e, file=sys.stderr)
        time.sleep(30 * (attempt + 1))
    sys.exit("overpass unavailable")
Z = json.load(open("postcodes.json")); N = json.load(open("postcode_names.json"))
zl = list(Z.items())
def nearest_pc(la, lo): return min(zl, key=lambda kv: (kv[1][0]-la)**2 + ((kv[1][1]-lo)*.63)**2)[0]
d = get(); out = []; seen = set()
for e in d["elements"]:
    t = e.get("tags", {}); la = e.get("lat") or e.get("center", {}).get("lat"); lo = e.get("lon") or e.get("center", {}).get("lon")
    if la is None: continue
    am = t.get("amenity"); op = (t.get("operator", "") + " " + t.get("brand", "") + " " + t.get("name", "")).lower()
    if am not in ("post_office", "post_partner", "parcel_locker") and "bpost" not in (t.get("post_office:brand", "") + op).lower() and t.get("post_office") != "post_partner": continue
    if am == "post_office" and op.strip() and "bpost" not in op and "post" not in op: continue  # other carriers
    typ = {"post_office": 0, "post_partner": 1, "parcel_locker": 2}.get(am, 1)
    if am == "post_office" and t.get("post_office") == "post_partner": typ = 1
    nm = t.get("name", "").strip()
    if typ == 2: label = "Pakjesautomaat"
    elif typ == 1: label = ("PostPunt " + nm) if nm and "postpunt" not in nm.lower() and "point poste" not in nm.lower() else (nm or "PostPunt")
    else: label = nm if nm and nm.lower() not in ("bpost", "postkantoor", "bureau de poste") else "Postkantoor"
    pc = t.get("addr:postcode") or nearest_pc(la, lo)
    addr = " ".join(x for x in [t.get("addr:street", ""), t.get("addr:housenumber", "")] if x)
    city = t.get("addr:city", "") or N.get(pc, "")
    full = (addr + ", " if addr else "") + (pc + " " + city).strip()
    k = (round(la, 4), round(lo, 4))
    if k in seen: continue
    seen.add(k); out.append([round(la, 5), round(lo, 5), typ, label, full])
os.makedirs("data", exist_ok=True)
json.dump(out, open("data/bpost_points.json", "w"), ensure_ascii=False, separators=(",", ":"))
print(len(out), "points", {i: sum(1 for p in out if p[2] == i) for i in range(3)})
