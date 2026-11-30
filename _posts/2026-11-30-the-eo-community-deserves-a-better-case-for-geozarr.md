---
title: The EO community deserves a better case for GeoZarr
image: /assets/geozarr-formats-centered.png
---

<figure class="hero"><img src="/assets/geozarr-formats-centered.webp" width="1200" height="630" alt="The same aerial landscape fills a single file on the left and a folder of square image tiles on the right."></figure>

This week I read [Anatomy of a tile request: COG vs GeoZarr](https://cogeotiff.github.io/rio-tiler/latest/blog/2026/11/19/anatomy-of-a-tile-request-cog-vs-geozarr/#updates), Vincent Sarago's post on the rio-tiler blog. I have followed Vincent's work since [RemotePixel](https://github.com/RemotePixel/remotepixel.ca). That was more than ten years ago 👴. I have deep respect for his work on [TiTiler](https://github.com/developmentseed/titiler) and for everything [Development Seed](https://developmentseed.org/) builds for COGs, but I don't think that comparison is fair to either format.

Here I go back over its results for the job it tested, <span class="hl">serving web-map tiles</span> from Sentinel-2. Their two files use different block sizes, 1024×1024 in the COG and 244×244 in the EOPF GeoZarr. For my own numbers I wrote the same pixels into every format with one block size, 256×256, and read each with its own library.

I wrote this post watching the sunset near [Celendín](https://en.wikipedia.org/wiki/Celend%C3%ADn). I am not a robot! 🤖

## 1. What is GeoZarr?

GeoZarr is a confusing word, and I don't blame anyone who is not sure what it means. <span class="hl">It has meant three different things in four years.</span>

**An extension to Zarr (2022).** Christophe Noël started a [specification](https://github.com/christophenoel/geozarr-spec) to add geography to Zarr, so that a Zarr store could carry a CRS, coordinates and overviews and be read as a map.

**A unified data model (2023 to 2025).** A year later it had become an OGC working group with a much bigger ambition, one data model to reconcile two worlds that have never agreed, CF/netCDF and GDAL/GeoTIFF. Two years went into that model. In December 2025 the group [stopped and started over](https://github.com/zarr-developers/geozarr-spec/issues/101), writing that "the approach followed over the past two years has shown limited effectiveness".

**A name for a few conventions (since December 2025).** What came out of the reset is much smaller. GeoZarr is now the name for a handful of [Zarr conventions](https://github.com/zarr-conventions), `proj`, `spatial` and `multiscales`, whose first release, v0.1, came out in June 2026. That same month a [discussion](https://github.com/zarr-developers/geozarr-spec/issues/141) showed that the group still does not agree on what the name should mean.

So today there is no finished GeoZarr specification and no OGC standard. The EOPF store in the rio-tiler benchmark [declares those conventions](https://titiler-benchmark-public.s3.us-east-1.amazonaws.com/geozarrs/S2C_MSIL2A_20260928T095031_N0513_R079_T33TVF_20260928T130916.zarr/measurements/reflectance/zarr.json) at v0.1, two of them ([`spatial`](https://github.com/zarr-conventions/spatial/blob/54d81b7ced0376e63ee10f34db31db7d08dcc28d/README.md) and [`proj`](https://github.com/zarr-conventions/proj/blob/5ca5b2f92e5c7245f957d9128b289ee535f0720d/README.md)) pinned to a commit instead of a release. LOL.

None of this is about the people behind it, who work in the open and often as volunteers. It is about a decision, and it leaves one question.

<div class="callout">
<p class="question">Why would ESA move petabytes of Sentinel data onto something this early?</p>
<details class="answer"><summary>Answer</summary><p>I don't know either. If you do, tell me.</p></details>
</div>

## 2. The format is just a way to get compressed bytes

I belong to the church of "a COG tile and a Zarr chunk with the same codec are the same bytes". [Jarrett Keifer](https://element84.com/author/jkeifer/) and [Julia Signell](https://element84.com/author/jsignell/) (Element 84) showed it [byte for byte](https://element84.com/software-engineering/is-zarr-the-new-cog/). Same deflate, same predictor and same tile produce the same sha256. What a format adds is <span class="hl">where the index lives and how the metadata is written</span>. Size comes from the encoding, the codec with its filters and block size. Speed comes from that encoding and from the library that reads it.

<figure class="viz-b04">
<svg viewBox="0 0 640 446" role="img" aria-labelledby="b04-title b04-desc">
<title id="b04-title">Size vs decode time, Sentinel-2 B04 at 10 m, same pixels, lossless</title>
<desc id="b04-desc">All tiles 256 by 256. GeoTIFF and the Zarr with the EOPF settings sit at 150 to 163 MB and 0.6 to 0.8 s. Rumi is 129 to 136 MB at 0.3 to 0.5 s. JPEG XL is 117 to 127 MB at 1.3 to 4.6 s. JPEG 2000 is 123 to 129 MB and takes 15 to 37 s.</desc>
<line class="grid" x1="64" x2="624" y1="386.0" y2="386.0"/>
<text class="tick" x="56" y="390.0" text-anchor="end">110</text>
<line class="grid" x1="64" x2="624" y1="331.7" y2="331.7"/>
<text class="tick" x="56" y="335.7" text-anchor="end">120</text>
<line class="grid" x1="64" x2="624" y1="277.3" y2="277.3"/>
<text class="tick" x="56" y="281.3" text-anchor="end">130</text>
<line class="grid" x1="64" x2="624" y1="223.0" y2="223.0"/>
<text class="tick" x="56" y="227.0" text-anchor="end">140</text>
<line class="grid" x1="64" x2="624" y1="168.7" y2="168.7"/>
<text class="tick" x="56" y="172.7" text-anchor="end">150</text>
<line class="grid" x1="64" x2="624" y1="114.3" y2="114.3"/>
<text class="tick" x="56" y="118.3" text-anchor="end">160</text>
<line class="grid" x1="64" x2="624" y1="60.0" y2="60.0"/>
<text class="tick" x="56" y="64.0" text-anchor="end">170</text>
<line class="grid" x1="64.0" x2="64.0" y1="60" y2="386"/>
<text class="tick" x="64.0" y="404" text-anchor="middle">0.2</text>
<line class="grid" x1="156.9" x2="156.9" y1="60" y2="386"/>
<text class="tick" x="156.9" y="404" text-anchor="middle">0.5</text>
<line class="grid" x1="227.2" x2="227.2" y1="60" y2="386"/>
<text class="tick" x="227.2" y="404" text-anchor="middle">1</text>
<line class="grid" x1="297.5" x2="297.5" y1="60" y2="386"/>
<text class="tick" x="297.5" y="404" text-anchor="middle">2</text>
<line class="grid" x1="390.5" x2="390.5" y1="60" y2="386"/>
<text class="tick" x="390.5" y="404" text-anchor="middle">5</text>
<line class="grid" x1="460.8" x2="460.8" y1="60" y2="386"/>
<text class="tick" x="460.8" y="404" text-anchor="middle">10</text>
<line class="grid" x1="531.1" x2="531.1" y1="60" y2="386"/>
<text class="tick" x="531.1" y="404" text-anchor="middle">20</text>
<line class="grid" x1="624.0" x2="624.0" y1="60" y2="386"/>
<text class="tick" x="624.0" y="404" text-anchor="middle">50 s</text>
<text class="axis" x="344" y="430" text-anchor="middle">Time to read the whole band on one core, each format with its own reader (log scale)</text>
<text class="axis" x="20" y="46" text-anchor="start">Size (MB)</text>
<circle class="dot zarr" cx="25" cy="16" r="5"/>
<text class="legend" x="35" y="20">EOPF GeoZarr</text>
<circle class="dot rumi" cx="144.0" cy="16" r="5"/>
<text class="legend" x="154.0" y="20">Rumi (GeoZL)</text>
<circle class="dot img" cx="263.0" cy="16" r="5"/>
<text class="legend" x="273.0" y="20">JPEG 2000</text>
<circle class="dot tif" cx="366.0" cy="16" r="5"/>
<text class="legend" x="376.0" y="20">GeoTIFF</text>
<text class="note" x="72" y="376">&#8601; smaller and faster · all tiles 256×256</text>
<polyline class="front" points="108.4,244.2 111.7,275.7 156.9,284.4 250.7,296.4 382.2,348.0"/>
<text class="front-label" x="316.5" y="352.2" text-anchor="middle">Pareto front</text>
<g class="pt"><title>GeoTIFF, DEFLATE + predictor: 163.2 MB (1.48:1), decode 0.84 s</title>
<circle class="hit" cx="209.5" cy="96.9" r="12"/>
<circle class="dot tif" cx="209.5" cy="96.9" r="5"/>
<text class="label" x="219.5" y="100.9">GeoTIFF, DEFLATE + predictor</text>
</g>
<g class="pt"><title>GeoTIFF, zstd 3 + predictor: 159.5 MB (1.51:1), decode 0.56 s</title>
<circle class="hit" cx="168.4" cy="117.1" r="12"/>
<circle class="dot tif" cx="168.4" cy="117.1" r="5"/>
<text class="label" x="178.4" y="121.1">GeoTIFF, zstd 3 + predictor</text>
</g>
<g class="pt"><title>GeoTIFF, zstd 9 + predictor: 157.9 MB (1.53:1), decode 0.58 s</title>
<circle class="hit" cx="172.0" cy="125.7" r="12"/>
<circle class="dot tif" cx="172.0" cy="125.7" r="5"/>
<text class="label" x="182.0" y="138.7">GeoTIFF, zstd 9 + predictor</text>
</g>
<g class="pt"><title>EOPF GeoZarr (new ESA): 149.9 MB (1.61:1), decode 0.622 s</title>
<circle class="hit" cx="179.1" cy="169.2" r="12"/>
<circle class="dot zarr" cx="179.1" cy="169.2" r="5"/>
<text class="label" x="189.1" y="163.2">EOPF GeoZarr (new ESA)</text>
</g>
<g class="pt"><title>Rumi, pfor: 136.1 MB (1.77:1), decode 0.31 s</title>
<circle class="hit" cx="108.4" cy="244.2" r="12"/>
<circle class="dot rumi" cx="108.4" cy="244.2" r="5"/>
<text class="label" x="118.4" y="248.2">Rumi, pfor</text>
</g>
<g class="pt"><title>Rumi, lanes: 130.3 MB (1.85:1), decode 0.32 s</title>
<circle class="hit" cx="111.7" cy="275.7" r="12"/>
<circle class="dot rumi" cx="111.7" cy="275.7" r="5"/>
<text class="label" x="121.7" y="271.7">Rumi, lanes</text>
</g>
<g class="pt"><title>Rumi, entropy: 128.7 MB (1.87:1), decode 0.5 s</title>
<circle class="hit" cx="156.9" cy="284.4" r="12"/>
<circle class="dot rumi" cx="156.9" cy="284.4" r="5"/>
<text class="label" x="139.9" y="310.4">Rumi, entropy</text>
</g>
<g class="pt"><title>GeoTIFF, JPEG XL effort 1: 126.5 MB (1.91:1), decode 1.26 s</title>
<circle class="hit" cx="250.7" cy="296.4" r="12"/>
<circle class="dot tif" cx="250.7" cy="296.4" r="5"/>
<text class="label" x="260.7" y="290.4">GeoTIFF, JPEG XL effort 1</text>
</g>
<g class="pt"><title>GeoTIFF, JPEG XL effort 3: 117.0 MB (2.06:1), decode 4.61 s</title>
<circle class="hit" cx="382.2" cy="348.0" r="12"/>
<circle class="dot tif" cx="382.2" cy="348.0" r="5"/>
<text class="label" x="392.2" y="352.0">GeoTIFF, JPEG XL effort 3</text>
</g>
<g class="pt"><title>JPEG 2000, HTJ2K: 128.7 MB (1.87:1), decode 14.93 s</title>
<circle class="hit" cx="501.4" cy="284.4" r="12"/>
<circle class="dot img" cx="501.4" cy="284.4" r="5"/>
<text class="label" x="501.4" y="274.4" text-anchor="middle">JPEG 2000, HTJ2K</text>
</g>
<g class="pt"><title>JPEG 2000 Part 1 (old ESA): 123.1 MB (1.96:1), decode 37.06 s</title>
<circle class="hit" cx="593.6" cy="314.8" r="12"/>
<circle class="dot img" cx="593.6" cy="314.8" r="5"/>
<text class="label" x="583.6" y="336.8" text-anchor="end">JPEG 2000 Part 1 (old ESA)</text>
</g>
</svg>
</figure>

The chart uses the same data as the rio-tiler post, band B04 of the EOPF GeoZarr for tile 33TVF from 28 September 2026, with every format cut into the same 256×256 tiles, and times how long each format takes to read the whole band on one core with its own reader. Full disclosure, [Rumi](https://github.com/asterisk-labs/rumi) and [GeoZL](https://github.com/asterisk-labs/geozl) are part of my work for [Asterisk Labs](https://asterisk.coop).

## 3. What "[Anatomy of a tile request](https://cogeotiff.github.io/rio-tiler/latest/blog/2026/11/19/anatomy-of-a-tile-request-cog-vs-geozarr/)" post gets wrong

The rio-tiler post compares two files, and almost every difference it measures comes from how those two files were made, not from TIFF or Zarr.

<span class="hl">They do not hold the same pixels.</span> The EOPF GeoZarr stores ESA's digital numbers, which carry a +1000 offset. The COG has it removed and the darkest 6.7% of the band clipped to 1, which alone makes it about 3% smaller. It looks like an oversight rather than a choice (at least I want to believe so).

<span class="hl">They do not use the same codec.</span> The COG uses DEFLATE with a horizontal predictor, the EOPF GeoZarr uses Blosc with zstd and byte shuffle. The [first version](https://github.com/cogeotiff/rio-tiler/blob/c186366eb799ba654fac185a489e3be99b1ec09a/docs/src/blog/posts/cog-vs-geozarr.md#the-two-datasets) of the post compared the whole COG, overviews included (212 MB), with only the base of the EOPF GeoZarr pyramid (150 MB). It was [fixed](https://github.com/cogeotiff/rio-tiler/commit/e81749ab4c88103fd082acf3fb0d6bb9734d20b8), and now the two are within about 5% (158 vs 150 MB). That is the encoding, not the container.

<span class="hl">They do not read the same unit.</span>

<blockquote class="quote">
<p>From z14 to z10, Zarr downloads about half the bytes of the COG.</p>
<cite><a href="https://cogeotiff.github.io/rio-tiler/latest/blog/2026/11/19/anatomy-of-a-tile-request-cog-vs-geozarr/#requests-and-bytes">Requests and bytes</a> in the rio-tiler post</cite>
</blockquote>

That is true, but it is not about Zarr. A reader always downloads whole blocks, and the two files were cut into blocks of very different sizes, 1024×1024 pixels at full resolution and 512×512 in the overviews of the COG, against 244×244 and 183×183 in the EOPF GeoZarr. The post asks for web-map tiles of 256×256 pixels ([`tilesize=256`](https://github.com/cogeotiff/rio-tiler/blob/main/docs/scripts/cog_vs_geozarr/measure.py) in its script), the usual size in the Web Mercator grid. At zoom 14 it covers about 1.8 km at this latitude and shows the band close to full resolution, so it needs only a corner of a 1024 block, about 3% by the post's own count, and the reader still downloads all of it. That explains much of the gap for that tile, where the COG reads 1.6 MB and the EOPF GeoZarr 0.83 MB. Write the same COG with 256×256 blocks and the post's own tracing code reports 0.22 MB, about a quarter of what the EOPF GeoZarr reads.

<span class="hl">The times are mostly the network.</span>

<blockquote class="quote">
<p>Zarr is 14% faster at z12 (half the bytes).</p>
<cite><a href="https://cogeotiff.github.io/rio-tiler/latest/blog/2026/11/19/anatomy-of-a-tile-request-cog-vs-geozarr/#time">Time</a> in the rio-tiler post</cite>
</blockquote>

Look at how it got there. Each tile was timed 10 times from a laptop, over the public internet, against a bucket in `us-east-1`, with a fresh process every run. At z12, just opening the data takes 556 ms for the COG and 796 ms for the EOPF GeoZarr, out of totals of 1.41 and 1.21 s. Every run starts from nothing, opens a new connection and downloads the 32 KB header or the 215 KB `zarr.json` again. A tile server can keep those in memory and spread that cost over many tiles. The rest is the whole `tile()` call, reading, decoding and reprojecting. At z12 both readers use a 20 m level (the COG byte count matches its ×2 overview, so the table's "full resolution" label seems a mistake). The COG downloads nearly twice as much data, largely because its blocks at that level, 512×512, are much larger than the EOPF GeoZarr's 183×183 chunks. Those tables measure a cold read from a laptop, not how fast a web map would feel with TIFF or Zarr.

None of this makes COG or Zarr the better container. **It makes the post a comparison of two production choices**, which is exactly what section 2 says.

## 4. You do not need to migrate

<span class="hl">People are not skeptical of EOPF GeoZarr because of Zarr.</span> They are skeptical because of how the move is being made, with little transparency and benchmarks that do not hold, like the one this post critiques.

<span class="hl">Any format can be made fast.</span> It depends on the codec, on how the data is cut into blocks, and on what the reader keeps in memory.

<blockquote class="quote">
<p>JPEG2000 [...] isn't faster than COGs for visualization, it usually need more GET requests (even with TLM enabled).</p>
<cite>Vincent Sarago, in the LinkedIn thread under the <a href="https://cogeotiff.github.io/rio-tiler/latest/blog/2026/11/19/anatomy-of-a-tile-request-cog-vs-geozarr/">rio-tiler post</a></cite>
</blockquote>

JPEG 2000 can be fast too, with the right care. ESA's B04 already decodes bit-identical to the EOPF GeoZarr, weighs 122.9 MB against the EOPF GeoZarr's 149.6 MB, carries a ×2 to ×16 pyramid inside the wavelet, and has [TLM](https://gdal.org/en/stable/drivers/raster/jp2openjpeg.html#drivers/raster/jp2openjpeg-co-TLM) and [PLT](https://gdal.org/en/stable/drivers/raster/jp2openjpeg.html#drivers/raster/jp2openjpeg-co-PLT) markers. Four changes make it fast.

<span class="hl">Use HTJ2K.</span> [High-Throughput JPEG 2000](https://jpeg.org/jpeg2000/htj2k.html) (Part 15) replaces only the block coder with a much faster one. Re-encoded losslessly with [OpenJPH](https://github.com/aous72/OpenJPH), B04 decodes in 4.1 s instead of 16.6 s, for 4% more bytes.

<span class="hl">One tile-part per resolution.</span> Each band in its own file, as ESA does, and every tile split by resolution, so each zoom level is its own byte range.

```bash
ojph_compress -i B04.tif -o S2_T33TVF_B04_10m.j2c \
  -reversible true -num_decomps 5 \
  -tile_size "{256,256}" \
  -prog_order RPCL -tileparts R -tlm_marker true
```

<span class="hl">Reorder the file.</span> Resolution first, and the tiles of each level along a Hilbert curve, so every zoom level is one contiguous block, much like one Zarr array per level, with nothing stored twice.

<span class="hl">Keep the index outside.</span> The offsets go in a small blob next to the files, like a Kerchunk manifest. That is the index a reader keeps in memory.

I have not measured it tile by tile against the EOPF GeoZarr, so I am not saying this would work as it is, but it is the kind of analysis you would expect before choosing a format or a codec for petabytes of data. None of it has been done, or at least **none of it has been shared with the community**.

## 5. How fast is fast enough for web mapping

How fast does a codec have to be for a web map to feel fluid? Take a full HD screen showing the band at zoom 14, the post's sharpest case. In the worst case that view touches 35 stored tiles of 256×256 Sentinel-2 pixels, so 4.6 MB of raw pixels per band and 13.8 MB in RGB. A view that loads within 0.1 s feels instant, and one within 1 s keeps the flow ([Nielsen Norman Group](https://www.nngroup.com/articles/response-times-3-important-limits/)). <span class="hl-long">As a rough budget, on one core that means about 140 MB/s of decompression to feel instant and 14 MB/s to feel fluid.</span> That budget is for decoding alone, with the network on top.

<figure class="viz-bars">
<svg viewBox="0 0 640 402" role="img" aria-labelledby="bars-title bars-desc">
<title id="bars-title">Decompression speed per format against what a fluid web map needs</title>
<desc id="bars-desc">A full HD RGB view at zoom 14 needs about 138 MB/s on one core to feel instant and 14 MB/s to stay fluid. Rumi, GeoTIFF, the Zarr and GeoTIFF with JPEG XL effort 1 clear the instant line. GeoTIFF with JPEG XL effort 3 and HTJ2K are fluid but not instant. JPEG 2000 Part 1 is below both.</desc>
<line class="grid" x1="200.0" x2="200.0" y1="58" y2="350"/>
<text class="tick" x="200.0" y="368" text-anchor="middle">1</text>
<line class="grid" x1="333.3" x2="333.3" y1="58" y2="350"/>
<text class="tick" x="333.3" y="368" text-anchor="middle">10</text>
<line class="grid" x1="466.7" x2="466.7" y1="58" y2="350"/>
<text class="tick" x="466.7" y="368" text-anchor="middle">100</text>
<line class="grid" x1="600.0" x2="600.0" y1="58" y2="350"/>
<text class="tick" x="600.0" y="368" text-anchor="middle">1000</text>
<text class="axis" x="400" y="392" text-anchor="middle">Decompression speed on one core, MB/s (log scale)</text>
<g class="bar"><title>Rumi, pfor: 778 MB/s, the band in 0.31 s</title>
<text class="label" x="190" y="76" text-anchor="end">Rumi, pfor</text>
<rect class="rumi" x="200" y="64" width="385.4" height="16" rx="3"/>
<text class="value" x="591.4" y="76">778</text>
</g>
<g class="bar"><title>Rumi, lanes: 754 MB/s, the band in 0.32 s</title>
<text class="label" x="190" y="102" text-anchor="end">Rumi, lanes</text>
<rect class="rumi" x="200" y="90" width="383.6" height="16" rx="3"/>
<text class="value" x="589.6" y="102">754</text>
</g>
<g class="bar"><title>Rumi, entropy: 482 MB/s, the band in 0.5 s</title>
<text class="label" x="190" y="128" text-anchor="end">Rumi, entropy</text>
<rect class="rumi" x="200" y="116" width="357.8" height="16" rx="3"/>
<text class="value" x="563.8" y="128">482</text>
</g>
<g class="bar"><title>GeoTIFF, zstd 3: 431 MB/s, the band in 0.56 s</title>
<text class="label" x="190" y="154" text-anchor="end">GeoTIFF, zstd 3</text>
<rect class="tif" x="200" y="142" width="351.2" height="16" rx="3"/>
<text class="value" x="557.2" y="154">431</text>
</g>
<g class="bar"><title>GeoTIFF, zstd 9: 416 MB/s, the band in 0.58 s</title>
<text class="label" x="190" y="180" text-anchor="end">GeoTIFF, zstd 9</text>
<rect class="tif" x="200" y="168" width="349.2" height="16" rx="3"/>
<text class="value" x="555.2" y="180">416</text>
</g>
<g class="bar"><title>EOPF GeoZarr (new ESA): 388 MB/s, the band in 0.622 s</title>
<text class="label" x="190" y="206" text-anchor="end">EOPF GeoZarr (new ESA)</text>
<rect class="zarr" x="200" y="194" width="345.1" height="16" rx="3"/>
<text class="value" x="551.1" y="206">388</text>
</g>
<g class="bar"><title>GeoTIFF, DEFLATE: 287 MB/s, the band in 0.84 s</title>
<text class="label" x="190" y="232" text-anchor="end">GeoTIFF, DEFLATE</text>
<rect class="tif" x="200" y="220" width="327.7" height="16" rx="3"/>
<text class="value" x="533.7" y="232">287</text>
</g>
<g class="bar"><title>GeoTIFF, JPEG XL effort 1: 191 MB/s, the band in 1.26 s</title>
<text class="label" x="190" y="258" text-anchor="end">GeoTIFF, JPEG XL effort 1</text>
<rect class="tif" x="200" y="246" width="304.2" height="16" rx="3"/>
<text class="value" x="510.2" y="258">191</text>
</g>
<g class="bar"><title>GeoTIFF, JPEG XL effort 3: 52 MB/s, the band in 4.61 s</title>
<text class="label" x="190" y="284" text-anchor="end">GeoTIFF, JPEG XL effort 3</text>
<rect class="tif" x="200" y="272" width="229.1" height="16" rx="3"/>
<text class="value" x="435.1" y="284">52</text>
</g>
<g class="bar"><title>JPEG 2000, HTJ2K: 16 MB/s, the band in 14.93 s</title>
<text class="label" x="190" y="310" text-anchor="end">JPEG 2000, HTJ2K</text>
<rect class="img" x="200" y="298" width="161.1" height="16" rx="3"/>
<text class="value" x="367.1" y="310">16</text>
</g>
<g class="bar"><title>JPEG 2000 Part 1 (old ESA): 7 MB/s, the band in 37.06 s</title>
<text class="label" x="190" y="336" text-anchor="end">JPEG 2000 Part 1 (old ESA)</text>
<rect class="img" x="200" y="324" width="108.4" height="16" rx="3"/>
<text class="value" x="314.4" y="336">6.5</text>
</g>
<line class="need" x1="485.2" x2="485.2" y1="48" y2="350"/>
<text class="need-label" x="485.2" y="28" text-anchor="middle">instant, view in 0.1 s</text>
<text class="need-value" x="485.2" y="43" text-anchor="middle">138 MB/s</text>
<line class="need" x1="351.8" x2="351.8" y1="48" y2="350"/>
<text class="need-label" x="351.8" y="28" text-anchor="middle">fluid, view in 1 s</text>
<text class="need-value" x="351.8" y="43" text-anchor="middle">14 MB/s</text>
</svg>
</figure>

By this rough budget, almost every codec here is fast enough. The EOPF GeoZarr's 388 MB/s probably buys little a user would notice, while its extra bytes are paid on every tile and every year in storage. Read the next section 👇

## 6. Price

A format costs money twice, to keep the data and to read it. The [Copernicus Data Space Ecosystem 2025 report](https://documentation.dataspace.copernicus.eu/AnnualReports.html) gives the real scale for Sentinel-2. It has published 42,874 TB of Sentinel-2 since 2014, and in 2025 it had a bit over 23,000 active users a month and 12.35 billion download events. Published is not the same as stored, since reprocessed products replace older ones ([6,409 TB of Sentinel-2](https://sentiwiki.copernicus.eu/__attachments/a_2bc28220834bddfb7938652cb7bcdd9e95abd57e1d50da06fbce4a2defaf33cd/CDSE-Annual-Report-2025.pdf) were deleted in 2025 alone), and the size ratios of one product do not hold for every level, band and auxiliary file. The charts below are rough scenarios built on those numbers, not a bill. The first one scales the published volume by this product's sizes, at the 0.017 EUR per GB and month [used on the EOPF forum](https://discourse.eopf.copernicus.eu/t/about-sentinel-2-file-size/420).

<figure class="viz-bars">
<svg viewBox="0 0 640 180" role="img" aria-labelledby="price-storage-t">
<title id="price-storage-t">Keeping the Sentinel-2 archive, per format</title>
<g class="bar"><title>EOPF GeoZarr: 10.7 M€ a year, 53 PB</title>
<text class="label" x="180" y="34" text-anchor="end">EOPF GeoZarr</text>
<rect class="zarr" x="190" y="20" width="240.7" height="18" rx="3"/>
<text class="value" x="436.7" y="34">10.7 M€ a year, 53 PB</text>
</g>
<g class="bar"><title>JPEG 2000, HTJ2K: 9.4 M€ a year, 46 PB</title>
<text class="label" x="180" y="64" text-anchor="end">JPEG 2000, HTJ2K</text>
<rect class="img" x="190" y="50" width="209.9" height="18" rx="3"/>
<text class="value" x="405.9" y="64">9.4 M€ a year, 46 PB</text>
</g>
<g class="bar"><title>GeoTIFF, JPEG XL effort 1: 9.2 M€ a year, 45 PB</title>
<text class="label" x="180" y="94" text-anchor="end">GeoTIFF, JPEG XL effort 1</text>
<rect class="tif" x="190" y="80" width="206.1" height="18" rx="3"/>
<text class="value" x="402.1" y="94">9.2 M€ a year, 45 PB</text>
</g>
<g class="bar"><title>SAFE, JPEG 2000 today: 8.7 M€ a year, 43 PB</title>
<text class="label" x="180" y="124" text-anchor="end">SAFE, JPEG 2000 today</text>
<rect class="img" x="190" y="110" width="195.9" height="18" rx="3"/>
<text class="value" x="391.9" y="124">8.7 M€ a year, 43 PB</text>
</g>
<text class="axis" x="330" y="164" text-anchor="middle">Keeping the archive, million EUR per year</text>
</svg>
</figure>

It is important to mention that <span class="hl">nothing stops a Zarr from using JPEG XL</span>. With the same codec, filters and tiling the chunks would be close to the GeoTIFF's tiles (section 2), so it should land near the GeoTIFF bar, roughly 1.5 M€ a year less. That is an estimate, not a measurement. EOPF chose Blosc, and the only reason given is a [reply on the EOPF forum](https://discourse.eopf.copernicus.eu/t/about-sentinel-2-file-size/420/3). That is the kind of thing that makes the whole process feel opaque.

Reading the data costs too. In 2025 users downloaded 73,987 TB of Sentinel-2. The second chart asks what that volume would cost if it grew with each format's size, at 0.05 USD per GB, the S3 egress rate above 150 TB a month.

<figure class="viz-bars">
<svg viewBox="0 0 640 180" role="img" aria-labelledby="price-egress-t">
<title id="price-egress-t">Sending it out, egress for one year of Sentinel-2 downloads, per format</title>
<g class="bar"><title>EOPF GeoZarr: 4.5 M$ a year, 91 PB out</title>
<text class="label" x="180" y="34" text-anchor="end">EOPF GeoZarr</text>
<rect class="zarr" x="190" y="20" width="231.4" height="18" rx="3"/>
<text class="value" x="427.4" y="34">4.5 M$ a year, 91 PB out</text>
</g>
<g class="bar"><title>JPEG 2000, HTJ2K: 4.0 M$ a year, 79 PB out</title>
<text class="label" x="180" y="64" text-anchor="end">JPEG 2000, HTJ2K</text>
<rect class="img" x="190" y="50" width="201.8" height="18" rx="3"/>
<text class="value" x="397.8" y="64">4.0 M$ a year, 79 PB out</text>
</g>
<g class="bar"><title>GeoTIFF, JPEG XL effort 1: 3.9 M$ a year, 78 PB out</title>
<text class="label" x="180" y="94" text-anchor="end">GeoTIFF, JPEG XL effort 1</text>
<rect class="tif" x="190" y="80" width="198.1" height="18" rx="3"/>
<text class="value" x="394.1" y="94">3.9 M$ a year, 78 PB out</text>
</g>
<g class="bar"><title>SAFE, JPEG 2000 today: 3.7 M$ a year, 74 PB out</title>
<text class="label" x="180" y="124" text-anchor="end">SAFE, JPEG 2000 today</text>
<rect class="img" x="190" y="110" width="188.3" height="18" rx="3"/>
<text class="value" x="384.3" y="124">3.7 M$ a year, 74 PB out</text>
</g>
<text class="axis" x="330" y="164" text-anchor="middle">Sending it out, million USD per year in egress</text>
</svg>
</figure>

The report counts single files and parts of files as download events, so those events are not web tiles. The third chart simply treats each of the 12.35 billion events as one z14 web tile read cold, at 0.0004 USD per 1,000 GETs on S3. For a z14 tile the EOPF GeoZarr needs 3 GETs and the GeoTIFF 2. From z12 to z9 the GeoTIFF took 4 or 5 in my measurement with GDAL, since every block range is its own GET on S3, so at those zooms the order flips. Take the chart as the z14 case.

<figure class="viz-bars">
<svg viewBox="0 0 640 120" role="img" aria-labelledby="price-requests-t">
<title id="price-requests-t">Reading it, GET requests if each 2025 download event were one z14 web tile, per format</title>
<g class="bar"><title>EOPF GeoZarr (3 GETs): 37.1 billion GETs, 14,800 USD a year</title>
<text class="label" x="180" y="34" text-anchor="end">EOPF GeoZarr (3 GETs)</text>
<rect class="zarr" x="190" y="20" width="172.9" height="18" rx="3"/>
<text class="value" x="368.9" y="34">37.1 billion GETs, 14,800 USD a year</text>
</g>
<g class="bar"><title>GeoTIFF, JPEG XL (2 GETs): 24.7 billion GETs, 9,900 USD a year</title>
<text class="label" x="180" y="64" text-anchor="end">GeoTIFF, JPEG XL (2 GETs)</text>
<rect class="tif" x="190" y="50" width="115.3" height="18" rx="3"/>
<text class="value" x="311.3" y="64">24.7 billion GETs, 9,900 USD a year</text>
</g>
<text class="axis" x="330" y="104" text-anchor="middle">Reading it, USD per year in GET requests</text>
</svg>
</figure>

In these scenarios, keeping the data and sending it out cost millions a year, and the requests thousands.

## 7. Conclusions

This post only looked at EOPF GeoZarr where it is supposed to shine, serving tiles to a web map, the game the rio-tiler post chose. Even there, nothing shows that it wins because it is Zarr.

- <span class="hl">It is bigger.</span> Size comes from the encoding, and with the one EOPF picked the 12 bands at full resolution take 23% more than ESA's own JPEG 2000, about 2 M€ a year in storage in the scenario of section 6.
- <span class="hl">It is not shown to be faster.</span> Nothing here or in the rio-tiler post shows a speed advantage that comes from the container. Speed comes from the encoding, the layout and what the reader caches (sections 2, 4 and 5).
- <span class="hl">There is no finished GeoZarr spec.</span> Zarr v3 has a specification, but GeoZarr has no finished one and no OGC standard. GeoZarr today is three conventions at version 0.1, and the EOPF store pins two of them to a [commit](https://github.com/zarr-conventions/spatial/blob/54d81b7ced0376e63ee10f34db31db7d08dcc28d/README.md) (section 1).

But web mapping is not what most Sentinel-2 users do. Outside the bubble of ESA and its contractors, a product has to be packaged, portable and complete. A SAFE product is a folder too, but it comes from CDSE as one zip, and every band inside is a JPEG 2000 that any GIS opens on its own. You download it, copy it to a disk, send it to a colleague and open it in QGIS, GDAL or R. An EOPF GeoZarr product is a folder of objects that only make sense together, 205 for the reflectance bands of this product alone, and none of its bands opens without the rest of the store. Changing what a product looks like for more than <span class="hl">half a million registered users</span> needs a very good reason.

None of this makes Zarr a bad format. It means the case for moving Sentinel-2 to EOPF GeoZarr has not been made yet. **The EO community deserves a better case, with measurements on the same pixels, the trade-offs written down and the analysis shared before the petabytes move.** But it seems that will never happen.

## Reproduce

TODO
