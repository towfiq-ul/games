# Balance Bazaar: website

The site for the Android game Balance Bazaar, in English and Bangla. Plain HTML, CSS and JavaScript: no build step.

```bash
python3 tools/serve.py        # then open http://localhost:8090/
```

| File | What it is |
|---|---|
| `index.html`, `contact/index.html`, `privacy-policy/index.html` | The pages, with the English text. The contact form itself comes from the `app-contact-page` project, which must allow this site (`framedBy`) |
| `js/words.js` | The Bangla text, and words that only the scripts use |
| `js/tray.js` | The vendor at the top, who balances by himself with the rules of the app |
| `js/page.js` | Language switch, streets, sounds |
| `js/street.js` | The map that opens from a street sign |
| `js/streets.js` | The streets of the game, copied by `python3 tools/streets.py <the game's repository>` |
| `css/style.css` | The look |
| `assets/` | Pictures and video taken in the game, its sounds (as mp3) and fonts |

- `?lang=bn` or `?lang=en` in the address chooses the language.
- To try it on a phone connected with adb: `adb reverse tcp:8090 tcp:8090`, then open http://localhost:8090/ on the phone.
- When the game's rules change (`data/tuning.json`), change `RULES` in `js/tray.js` too. Prices and traits (`data/goods.json`) are written in `index.html` and `js/words.js`.
- When the game's streets change, run `tools/streets.py` again. What each trouble does is told in `js/words.js` (`r_...`), its picture is in `assets/img/road`.
- The pictures of 38 goods in `assets/img/goods` come from `scripts/make_goods_pictures.py` in the game's folder.
- The game links to this folder (`game/src/links.gd`). Until build 20 it used the old spelling, `balance-bazzar`. The pages in `../balance-bazzar` send those players on to here: keep them.
- **Privacy policy:** it describes version 1.0.0, without ads. If ads are turned on in the game, change it first. Its address goes into the Play Console, so it must be online before the game is.
- Sources and licences are under "Credits" on the page; the font licences are in `assets/fonts/`.
