const entrySection = document.querySelector("#enter");
const sky = document.querySelector("#sky");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
document.querySelector(".sphere").addEventListener("click", () => {
  if (!reduced.matches)
    document
      .querySelector("#eyes")
      .animate(
        [
          { opacity: 0 },
          { opacity: 1, offset: 0.35 },
          { opacity: 1, offset: 0.65 },
          { opacity: 0 },
        ],
        650,
      );
});
if (linkedinUrl.startsWith("https://")) {
  const link = document.createElement("a");
  link.href = linkedinUrl;
  link.className = "button";
  link.textContent = "My LinkedIn ↗";
  document.querySelector("#linkedin").replaceWith(link);
}
async function showCertificate(link) {
  try {
    const response = await fetch(link.dataset.certificate, {
      headers: { Range: "bytes=0-4" },
    });
    if (response.ok && (await response.blob()).size) {
      const type = response.headers.get("Content-Type") || "";
      if (type.includes("pdf")) {
        link.href = link.dataset.certificate;
        link.removeAttribute("aria-disabled");
        link.nextElementSibling.hidden = true;
      }
    }
  } catch {
    /* Certificate previews become available on the hosted site. */
  }
}
document.querySelectorAll("[data-certificate]").forEach(showCertificate);
const ctx = sky.getContext("2d");
const stars = Array.from({ length: 210 }, () => [
  Math.random(),
  Math.random(),
  Math.random(),
]);
let dust = [],
  frame = 0;
function paint() {
  ctx.clearRect(0, 0, sky.width, sky.height);
  for (const [x, y, r] of stars) {
    ctx.fillStyle = "rgba(236,217,253," + (0.2 + r * 0.65) + ")";
    ctx.fillRect(x * sky.width, y * sky.height, 1 + r, 1 + r);
  }
  dust = dust.filter((p) => p.life > 0);
  for (const p of dust) {
    ctx.fillStyle = "rgba(240,198,255," + p.life + ")";
    ctx.fillRect(p.x, p.y, 2, 2);
    p.y += 0.5;
    p.x += p.dx;
    p.life -= 0.025;
  }
  frame = dust.length ? requestAnimationFrame(paint) : 0;
}
function resize() {
  sky.width = innerWidth;
  sky.height = innerHeight;
  cancelAnimationFrame(frame);
  paint();
}
addEventListener("resize", resize);
resize();
addEventListener("pointermove", (e) => {
  if (
    entrySection.getBoundingClientRect().bottom < 0 ||
    reduced.matches ||
    e.pointerType === "touch"
  )
    return;
  dust.push({ x: e.clientX, y: e.clientY, dx: Math.random() - 0.5, life: 1 });
  if (!frame) paint();
});
