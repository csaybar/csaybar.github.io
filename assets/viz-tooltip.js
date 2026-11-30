// Hover card for the size vs read-time chart.
// Reads each point's <title> ("Label: 163.2 MB (1.48:1), decode 0.84 s") and shows
// tile size, file size, read time and decompression speed (raw band size / read time).
(function () {
  const RAW_MB = (10980 * 10980 * 2) / 1e6; // one Sentinel-2 10 m band, uint16
  const PATTERN = /^(.*?):\s*([\d.]+)\s*MB\s*\(([\d.]+:1)\),\s*decode\s*([\d.]+)\s*s/;

  document.querySelectorAll("figure.viz-b04").forEach((fig) => {
    const tile = fig.dataset.tile || "256 × 256";
    const tip = document.createElement("div");
    tip.className = "viz-tip";
    tip.hidden = true;
    fig.style.position = "relative";
    fig.appendChild(tip);

    fig.querySelectorAll(".pt").forEach((pt) => {
      const title = pt.querySelector("title");
      const m = title && title.textContent.match(PATTERN);
      if (!m) return;
      const [, label, mb, ratio, secs] = m;
      const speed = RAW_MB / parseFloat(secs);
      pt.setAttribute("aria-label", title.textContent);
      title.remove(); // the card replaces the native tooltip
      const html =
        `<strong>${label}</strong>` +
        `<dl><dt>Tiles</dt><dd>${pt.dataset.tile || tile} px</dd>` +
        `<dt>File size</dt><dd>${mb} MB <span>(${ratio})</span></dd>` +
        `<dt>Read time</dt><dd>${secs} s</dd>` +
        `<dt>Decompression</dt><dd>${speed >= 100 ? speed.toFixed(0) : speed.toFixed(1)} MB/s</dd></dl>`;

      const show = (ev) => {
        tip.innerHTML = html;
        tip.hidden = false;
        const box = fig.getBoundingClientRect();
        const x = ev.clientX - box.left;
        const y = ev.clientY - box.top;
        const left = Math.min(x + 14, box.width - tip.offsetWidth - 4);
        const top = y - tip.offsetHeight - 12 < 0 ? y + 16 : y - tip.offsetHeight - 12;
        tip.style.left = `${Math.max(4, left)}px`;
        tip.style.top = `${top}px`;
      };
      pt.addEventListener("mouseenter", show);
      pt.addEventListener("mousemove", show);
      pt.addEventListener("mouseleave", () => { tip.hidden = true; });
      pt.addEventListener("click", show); // touch screens
    });
  });
})();
