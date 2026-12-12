# Readable Street Art — project website

Team website for the CS180/280A final project. Code: https://github.com/ttr-d/cvpj

Plain HTML + CSS, served by GitHub Pages from `main`. No build step: edit `index.html`, commit, push.

```
index.html     the page
style.css      its styling
media/         figures, style thumbnails, phone clips
baselines.css  styling for section 02 (baseline model testing), scoped to #baselines
baselines.js   section 02's slider, charts and video switch
media/baselines/  section 02's sign crops, comparison videos and scores (data.js)
```

Section 02's scores come from the benchmark in the code repo (`bench/eval/summary_*.csv`, turned into
`data.js` by `report/make_figures.py`). Don't edit `media/baselines/data.js` by hand.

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
