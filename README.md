# Christmas BOT – data

- `data/bpost_points.json` – all bpost pick-up points in Belgium (post offices, PostPunten, parcel lockers): `[lat, lon, type, name, address]`, type 0 = postkantoor, 1 = PostPunt, 2 = pakjesautomaat. Updated every Monday by a GitHub Action from OpenStreetMap.
- `postcodes.json` – Belgian postcode → [lat, lon] (from jief/zipcode-belgium).

Data © OpenStreetMap contributors, ODbL.
