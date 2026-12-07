const canvas = document.getElementById("signCanvas");
const ctx = canvas.getContext("2d");

const strokeWidthEl = document.getElementById("strokeWidth");
const blurAmountEl = document.getElementById("blurAmount");
const inkColorEl = document.getElementById("inkColor");

const strokeWidthVal = document.getElementById("strokeWidthVal");
const blurAmountVal = document.getElementById("blurAmountVal");

const clearBtn = document.getElementById("clearBtn");
const downloadBtn = document.getElementById("downloadBtn");

let drawing = false;
let lastX = 0;
let lastY = 0;

function syncLabelsAndBrush() {
  const width = Number(strokeWidthEl.value);
  const blur = Number(blurAmountEl.value);

  strokeWidthVal.textContent = `${width}px`;
  blurAmountVal.textContent = `${blur}px`;

  ctx.strokeStyle = inkColorEl.value;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.filter = blur > 0 ? `blur(${blur}px)` : "none";
}

function getCoords(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (canvas.width / rect.width),
    y: (e.clientY - rect.top) * (canvas.height / rect.height)
  };
}

canvas.addEventListener("pointerdown", (e) => {
  drawing = true;
  canvas.setPointerCapture(e.pointerId);
  const pt = getCoords(e);
  lastX = pt.x;
  lastY = pt.y;
  syncLabelsAndBrush();

  ctx.beginPath();
  ctx.moveTo(lastX, lastY);
  ctx.lineTo(lastX + 0.1, lastY + 0.1);
  ctx.stroke();
});

canvas.addEventListener("pointermove", (e) => {
  if (!drawing) return;
  const pt = getCoords(e);
  syncLabelsAndBrush();

  ctx.beginPath();
  ctx.moveTo(lastX, lastY);
  ctx.lineTo(pt.x, pt.y);
  ctx.stroke();

  lastX = pt.x;
  lastY = pt.y;
});

function stopDrawing(e) {
  if (!drawing) return;
  drawing = false;
  if (e && canvas.hasPointerCapture(e.pointerId)) {
    canvas.releasePointerCapture(e.pointerId);
  }
}

canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);

strokeWidthEl.addEventListener("input", syncLabelsAndBrush);
blurAmountEl.addEventListener("input", syncLabelsAndBrush);
inkColorEl.addEventListener("change", syncLabelsAndBrush);

clearBtn.addEventListener("click", () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
});

downloadBtn.addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "signfix.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
});

syncLabelsAndBrush();
