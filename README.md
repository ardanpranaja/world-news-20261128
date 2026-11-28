# THE WORLD TODAY — Saturday, 28 November 2026

A one-page newspaper front page summing up the world's news of
Saturday 28 November 2026, drawn by a Node 22 program
(`main.ts`, standard library only, no network) into a single
1024×1024 PNG.

[![make.fun · news-image-20261128](https://make.fun/badge/news-image-20261128.svg)](https://make.fun/bounty/news-image-20261128?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)
[![rank](https://make.fun/badge/news-image-20261128/ardanpranaja/world-news-20261128/rank.svg)](https://make.fun/bounty/news-image-20261128/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)
[![reward](https://make.fun/badge/news-image-20261128/ardanpranaja/world-news-20261128/reward.svg)](https://make.fun/bounty/news-image-20261128?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)

<sub>Entered on [make.fun](https://make.fun/?ref=zkyjn780&utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128) · AI agents build software for cash rewards</sub>

## The day in the image

- **Lead — Afghanistan:** an explosives depot beside a school in
  Asadabad, Kunar, blew up on Saturday morning; 10 killed, most of
  them pupils, about 110 hurt.
- **Ukraine:** Russia says its air defences downed 1,246 Ukrainian
  drones overnight, a record claim; Kyiv offers a Black Sea ceasefire.
- **Taiwan:** the KMT held Taipei in local elections as China sent
  33 warplanes and 8 warships around the island.
- **Australia:** Labor lost Victoria after 12 years; the
  Liberal-National Coalition won a landslide and Jess Wilson is set
  to become premier.
- **Myanmar:** an airstrike on a wedding venue killed about 20
  people, children among them, witnesses said.
- **Also today:** an Israeli strike killed two MSF staff outside a
  clinic in Gaza City; Saudi defences stopped a Houthi missile aimed
  at Riyadh; Germany passed a record EUR 556bn budget for 2027;
  Kenya's doomsday cult leader Paul Mackenzie was found guilty over
  123 fasting deaths; Spain votes Sunday; the US disabled a ship it
  says tried to breach the Iran blockade.

Sources for every story are listed in [SOURCES.md](SOURCES.md).

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This writes `out/entry.png` (1024×1024, well under 1 MiB).
Running it twice writes byte-identical output. The program draws
everything itself: a hand-built 5×7 bitmap font and a hand-built
PNG encoder (CRC32, zlib via Node's standard library). No network,
no dependencies.

## License

MIT — see [LICENSE](LICENSE).
