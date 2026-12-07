const canvas = document.getElementById("signCanvas");
const ctx = canvas.getContext("2d");

const strokeWidthEl = document.getElementById("strokeWidth");
const smoothLevelEl = document.getElementById("smoothLevel");
const strokeWidthVal = document.getElementById("strokeWidthVal");
const smoothLevelVal = document.getElementById("smoothLevelVal");
const transparentBgEl = document.getElementById("transparentBg");
const signHint = document.getElementById("signHint");

const inkButtons = document.querySelectorAll(".ink-btn");
const undoBtn = document.getElementById("undoBtn");
const clearBtn = document.getElementById("clearBtn");
const downloadBtn = document.getElementById("downloadBtn");

let currentColor = "#0F172A";
let isDrawing = false;
let strokes = [];
let currentStroke = [];

function getPoint(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (canvas.width / rect.width),
    y: (e.clientY - rect.top) * (canvas.height / rect.height)
  };
}

function redrawAll() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (const stroke of strokes) {
    if (stroke.points.length === 0) continue;
    ctx.save();
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = stroke.width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.filter = stroke.blur > 0 ? `blur(${stroke.blur}px)` : "none";

    ctx.beginPath();
    ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
    for (let i = 1; i < stroke.points.length; i++) {
      ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
    }
    if (stroke.points.length === 1) {
      ctx.lineTo(stroke.points[0].x + 0.1, stroke.points[0].y + 0.1);
    }
    ctx.stroke();
    ctx.restore();
  }

  signHint.style.display = strokes.length > 0 ? "none" : "block";
}

canvas.addEventListener("pointerdown", (e) => {
  isDrawing = true;
  canvas.setPointerCapture(e.pointerId);
  const pt = getPoint(e);
  currentStroke = {
    color: currentColor,
    width: Number(strokeWidthEl.value),
    blur: Number(smoothLevelEl.value),
    points: [pt]
  };
  strokes.push(currentStroke);
  redrawAll();
});

canvas.addEventListener("pointermove", (e) => {
  if (!isDrawing) return;
  currentStroke.points.push(getPoint(e));
  redrawAll();
});

function stopDraw(e) {
  if (!isDrawing) return;
  isDrawing = false;
  if (e && canvas.hasPointerCapture(e.pointerId)) {
    canvas.releasePointerCapture(e.pointerId);
  }
}

canvas.addEventListener("pointerup", stopDraw);
canvas.addEventListener("pointercancel", stopDraw);

inkButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    inkButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentColor = btn.dataset.color;
  });
});

strokeWidthEl.addEventListener("input", () => {
  strokeWidthVal.textContent = `${strokeWidthEl.value}px`;
});

smoothLevelEl.addEventListener("input", () => {
  smoothLevelVal.textContent = `${smoothLevelEl.value}px`;
});

undoBtn.addEventListener("click", () => {
  strokes.pop();
  redrawAll();
});

clearBtn.addEventListener("click", () => {
  strokes = [];
  redrawAll();
});

downloadBtn.addEventListener("click", () => {
  const exportCanvas = document.createElement("canvas");
  exportCanvas.width = canvas.width;
  exportCanvas.height = canvas.height;
  const eCtx = exportCanvas.getContext("2d");

  if (!transparentBgEl.checked) {
    eCtx.fillStyle = "#FFFFFF";
    eCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
  }

  eCtx.drawImage(canvas, 0, 0);

  const link = document.createElement("a");
  link.download = "SignFix-Signature.png";
  link.href = exportCanvas.toDataURL("image/png");
  link.click();
});
