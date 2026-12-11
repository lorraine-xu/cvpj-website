# Readable Street Art — project website

Team website for the CS180/280A final project. Code: https://github.com/ttr-d/cvpj

Plain HTML + CSS, served by GitHub Pages from `main`. No build step: edit `index.html`, commit, push.

```
index.html     the page
style.css      its styling
media/         figures, style thumbnails, phone clips
```

## Adding phone clips

Make the comparison on the Mac (see `ios/LidarStylize/README.md` in the code repo):

```bash
python ios/tools/stack_exports.py <recording folder> --start 2 --end 10 --crf 26 --out media/<name>.mp4
```

Keep each clip a few MB (H.264, 5–10 s). GitHub rejects files over 100 MB. Then replace one of the
`<div class="slot">` placeholders in the "Live on iPhone" section with:

```html
<figure>
  <video src="media/<name>.mp4" autoplay muted loop playsinline controls></video>
  <figcaption>What it shows.</figcaption>
</figure>
```
