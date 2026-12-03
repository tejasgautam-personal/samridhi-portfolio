const entrySection = document.querySelector("#enter");
const sky = document.querySelector("#sky");
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

document.querySelector(".sphere").addEventListener("click", () => {
  if (reduced.matches) return;

  document.querySelector("#eyes").animate(
    [
      { opacity: 0 },
      { opacity: 1, offset: 0.35 },
      { opacity: 1, offset: 0.65 },
      { opacity: 0 },
    ],
    650,
  );
});

// config.js supplies Samridhi's LinkedIn profile URL.
if (typeof linkedinUrl === "string" && linkedinUrl.startsWith("https://")) {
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

    const contentType = response.headers.get("Content-Type") || "";

    if (!response.ok || !contentType.includes("pdf")) return;
    if (!(await response.blob()).size) return;

    link.href = link.dataset.certificate;
    link.removeAttribute("aria-disabled");
    link.nextElementSibling.hidden = true;
  } catch {
    // Keep the pending state when the certificate cannot be loaded.
  }
}

document.querySelectorAll("[data-certificate]").forEach(showCertificate);

const ctx = sky.getContext("2d");

const stars = Array.from({ length: 210 }, () => [
  Math.random(),
  Math.random(),
  Math.random(),
]);

let dust = [];
let frame = 0;

function paint() {
  ctx.clearRect(0, 0, sky.width, sky.height);

  for (const [x, y, radius] of stars) {
    ctx.fillStyle = `rgba(236, 217, 253, ${0.2 + radius * 0.65})`;
    ctx.fillRect(
      x * sky.width,
      y * sky.height,
      1 + radius,
      1 + radius,
    );
  }

  dust = dust.filter((particle) => particle.life > 0);

  for (const particle of dust) {
    ctx.fillStyle = `rgba(240, 198, 255, ${particle.life})`;
    ctx.fillRect(particle.x, particle.y, 2, 2);

    particle.y += 0.5;
    particle.x += particle.dx;
    particle.life -= 0.025;
  }

  frame = dust.length ? requestAnimationFrame(paint) : 0;
}

function resize() {
  sky.width = window.innerWidth;
  sky.height = window.innerHeight;

  cancelAnimationFrame(frame);
  paint();
}

if (ctx) {
  window.addEventListener("resize", resize);
  resize();

  window.addEventListener("pointermove", (event) => {
    if (
      reduced.matches ||
      event.pointerType === "touch" ||
      entrySection.getBoundingClientRect().bottom < 0
    ) {
      return;
    }

    dust.push({
      x: event.clientX,
      y: event.clientY,
      dx: Math.random() - 0.5,
      life: 1,
    });

    if (!frame) paint();
  });
}
