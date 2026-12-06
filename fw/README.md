# BOT firmware-updates

De familie-BOTs (bv. THE_J-BOT, MAMA-BOT) kijken op de thuis-WiFi bij het aanzetten en elke 6 uur naar:

- `fw/<naam in kleine letters>.json` (bv. `fw/the_j-bot.json`)
- anders `fw/alle.json`

Inhoud: `{"versie":"2.5","url":".../BOT_2.5.bin","md5":"..."}`. Is de versie nieuwer dan op de BOT, dan installeert hij de .bin (gecontroleerd met md5) en herstart.

De .bin-bestanden bevatten geen WiFi-gegevens: die staan alleen in het geheugen van elke BOT.
