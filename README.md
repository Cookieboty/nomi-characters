# Cookieboty/nomi-characters

Official standalone repository for Nomi desktop character plugins and starter templates.

## Layout

- `plugins/com.nomi.character.nomi/` — Official self-contained Nomi·诺米 character plugin (static SVG + Rive + Chinese voice clips + matching background).
- `sources/rive-nomi-complete/` — Rive source rig and artwork layers.
- `templates/` — Three starter character templates (`static`, `sprite`, `rive`).
- `scripts/gen-voice.py` — Voice clip generation script.
- `dist/` — Ready-to-publish `catalog.json`, `com.nomi.character.nomi.nomiplugin`, preview image, and template zip archives.

## Release

Push this directory to `https://github.com/Cookieboty/nomi-characters` and run the `publish-catalog` workflow (or upload `dist/*` to the `catalog` release).
