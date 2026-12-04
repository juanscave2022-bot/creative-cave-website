# Client work media

One folder per brand, named with the brand's slug from src/content/work. A brand's files only show
on the site when its brand file has permission: true and a permissionDate, and the piece has
released: true. Do not add a brand folder before that brand has said yes in writing.

Never put Frame.io or Instagram links in this repo. Source links stay in the HQ ledger.

## Export spec

- 9:16 clips: 720x1280, H.264 MP4, AAC audio, `-movflags +faststart`, under 8 MB.
- 16:9 episode excerpts: 1280x720, H.264 MP4, AAC audio, `-movflags +faststart`, under 12 MB, 2 to 4 minutes at most.
- Preview loop: 6 seconds, silent, one per piece, under 1 MB.
- Poster: WebP from a real frame of the clip, same aspect as the clip, under 120 KB. No text burned in.
- Captions: burned in, or a .vtt file next to the video. Every piece needs one or the other.

## Size limit

Keep all the media for the site under about 150 MB in total. If a new export would push it past
that, stop and say so. A video host costs money, and that decision goes to Teddy.

## In the brand file

Each piece lists file names only, relative to the brand's folder:

    file: episode-1.mp4
    preview: episode-1-loop.mp4
    poster: episode-1.webp
    captions: vtt
    vtt: episode-1.vtt

## Loading more work

`tools/work-import.mjs` does the whole job from the private ledger: pulls each clip, cuts the clip,
the loop and the poster, and fills in the brand file. Running it again skips what is already done.

1. Add a row to the ledger (a CSV kept off this repo, on the work drive): type, client, brand, url, hold.
   The brand has to match a name in src/content/work. Put yes in hold for anything waiting on a release.
2. `node tools/work-import.mjs` for two clips per brand and type, `--per 4` for more, `--brand <slug>` for one brand,
   `--dry` to see the list first.
3. `npm run dev` and check the reel.

Clips are cut to 45 seconds at most. Titles, holds and captions set by hand in a brand file are kept on the next run.

## Where the clips live

The clips are not in this repo. They are served from a Vercel Blob store named creative-cave-work, and the cut
files are kept on the work drive in creative-cave-work/web. The importer uploads anything new at the end of each
run, and `node tools/work-import.mjs --sync` uploads without pulling anything. The store address is in
src/data/work-media.json. The write token is on the drive in creative-cave-work/blob.env and never goes in this repo.
If the drive is not plugged in the importer falls back to this folder and stops at 150 MB.
