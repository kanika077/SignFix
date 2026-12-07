const canvas = document.getElementById("signCanvas");
const ctx = canvas.getContext("2d");

const strokeColorEl = document.getElementById("strokeColor");
const strokeWidthEl = document.getElementById("strokeWidth");
const blurAmountEl = document.getElementById("blurAmount");
const canvasThemeEl = document.getElementById("canvasTheme");

const strokeWidthVal = document.getElementById("strokeWidthVal");
const blurAmountVal = document.getElementById("blurAmountVal");
const statusText = document.getElementById("statusText");

const clearBtn = document.getElementById("clearBtn");
const downloadBtn = document.getElementById("downloadBtn");

let drawing = false;
let lastX = 0;
let lastY = 0;

function getSurfaceColor() {
  return canvasThemeEl.value === "dark" ? "#161B26" : "#FFFFFF";
}

function paintBackground() {
  ctx.save();
  ctx.filter = "none";
  ctx.fillStyle = getSurfaceColor();
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.restore();
}

function applyBrushSettings() {
  const width = Number(strokeWidthEl.value);
  const blur = Number(blurAmountEl.value);

  strokeWidthVal.textContent = `${width}px`;
  blurAmountVal.textContent = `${blur}px`;

  ctx.strokeStyle = strokeColorEl.value;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.filter = blur > 0 ? `blur(${blur}px)` : "none";
}

function getCanvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;

  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY
  };
}

canvas.addEventListener("pointerdown", (event) => {
  drawing = true;
  canvas.setPointerCapture(event.pointerId);
  const pt = getCanvasPoint(event);
  lastX = pt.x;
  lastY = pt.y;
  applyBrushSettings();

  ctx.beginPath();
  ctx.moveTo(lastX, lastY);
  ctx.lineTo(lastX + 0.1, lastY + 0.1);
  ctx.stroke();
  statusText.textContent = "Editing";
});

canvas.addEventListener("pointermove", (event) => {
  if (!drawing) return;
  const pt = getCanvasPoint(event);
  applyBrushSettings();

  ctx.beginPath();
  ctx.moveTo(lastX, lastY);
  ctx.lineTo(pt.x, pt.y);
  ctx.stroke();

  lastX = pt.x;
  lastY = pt.y;
});

function stopDrawing(event) {
  if (!drawing) return;
  drawing = false;
  if (event && canvas.hasPointerCapture(event.pointerId)) {
    canvas.releasePointerCapture(event.pointerId);
  }
  statusText.textContent = "Saved in Canvas";
}

canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);

strokeWidthEl.addEventListener("input", applyBrushSettings);
blurAmountEl.addEventListener("input", applyBrushSettings);
strokeColorEl.addEventListener("change", applyBrushSettings);

canvasThemeEl.addEventListener("change", () => {
  paintBackground();
  statusText.textContent = "Surface Updated";
});

clearBtn.addEventListener("click", () => {
  paintBackground();
  statusText.textContent = "Cleared";
});

downloadBtn.addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "signfix-signature.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
  statusText.textContent = "Exported PNG";
});

// Initialize default canvas
paintBackground();
applyBrushSettings();
