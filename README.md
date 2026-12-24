# Games

The front page and the site of each game, published at https://towfiq-ul.github.io/games/.

## Add a game

Put its site in a folder here with an `index.html`, and push to `master`. It is then online at
`https://towfiq-ul.github.io/games/<folder>/` and has a card on the front page. There is no list to edit:
`tools/build_index.py` fills the card from the page itself.

| On the card | Comes from the game's `index.html` |
|---|---|
| Name | `og:title`, else `<title>`, up to the first `: ` |
| Line | `og:description`, else `description` |
| Picture | `og:image`, a file in the folder, best at 1200 x 600 or so |
| Colour | `theme-color`, as `#RRGGBB` |
| Status | A Google Play link, or the words "Coming to Android", in the page |

The newest game comes first. Use relative links inside a game's site, and no `.git` folder of its own:
git does not push the files of a repo inside a repo.

## See it on this computer

```bash
python3 tools/build_index.py    # only to refresh the list; GitHub does this on every push
python3 -m http.server 8000     # then open http://localhost:8000/
```

## Once, before the first push

Repo Settings > Pages > Source: choose "GitHub Actions".
