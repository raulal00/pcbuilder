# PC Builder 3D

Configurador de PC en 3D amb mides reals: compatibilitat, temperatures, soroll, pressupost i documents.
En català i castellà.

**Obre'l:** https://raulal00.github.io/pcbuilder/

## Actualitzar peces i preus sense tocar codi

Obre `cataleg.json`, prem el llapis, canvia el que calgui i prem «Commit changes».
La web s'actualitza sola en un o dos minuts.

- `versio`: posa-hi la data d'avui, p. ex. `2027.1.15`. Ha de ser igual o més alta que la que hi havia.
- `preus`: `"cpu:AMD Ryzen 7 9700X": [274.9, "Amazon.es"]`
- `botiga.preus`: enllaç a un full de Google públic amb les columnes `nom`, `pvp` i, si vols, `ref` i `estoc` (mira `exemple-preus.csv`). No hi posis preus de cost.

La guia completa és dins del programa, a Ajuda.

## Fitxers

| Fitxer | Què és |
|---|---|
| `index.html` | El programa sencer |
| `cataleg.json` | Peces i preus que es poden canviar |
| `codi/` | El codi font, per blocs. Amb `python3 build.py` i `node test.mjs` es refà i es comprova `index.html`; després cal copiar `out/index.html` aquí a dalt |
| `sw.js`, `manifest.webmanifest`, `icona-*.png` | Permeten instal·lar-lo i obrir-lo sense connexió |

## Dades i llicències

Part del catàleg ve de [BuildCores OpenDB](https://github.com/buildcores/buildcores-open-db), versió 2b806629, filtrada i adaptada, amb llicència [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). L'ús comercial necessita el [permís de BuildCores](https://github.com/buildcores/buildcores-open-db/blob/main/docs/licensing/README.md).
Three.js té llicència MIT. La lletra Barlow, OFL.
