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
