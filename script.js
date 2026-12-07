const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const drawTab = document.getElementById("drawTab");
const imageInput = document.getElementById("imageInput");
const drawControls = document.getElementById("drawControls");
const photoControls = document.getElementById("photoControls");

const inkColor = document.getElementById("inkColor");
const penSize = document.getElementById("penSize");
const thresholdSlider = document.getElementById("thresholdSlider");
const clearBtn = document.getElementById("clearBtn");
const downloadBtn = document.getElementById("downloadBtn");

let mode = "draw";
let isDrawing = false;
let uploadedImg = null;

function resetCanvasSize() {
  canvas.width = 760;
  canvas.height = 300;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function getCoords(e) {
  const rect = canvas.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  return {
    x: (clientX - rect.left) * (canvas.width / rect.width),
    y: (clientY - rect.top) * (canvas.height / rect.height),
  };
}

function startDraw(e) {
  if (mode !== "draw") return;
  isDrawing = true;
  const { x, y } = getCoords(e);
  ctx.beginPath();
  ctx.moveTo(x, y);
}

function draw(e) {
  if (!isDrawing || mode !== "draw") return;
  e.preventDefault();
  const { x, y } = getCoords(e);
  ctx.lineWidth = penSize.value;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = inkColor.value;
  ctx.lineTo(x, y);
  ctx.stroke();
}

function stopDraw() {
  isDrawing = false;
}

canvas.addEventListener("mousedown", startDraw);
canvas.addEventListener("mousemove", draw);
canvas.addEventListener("mouseup", stopDraw);
canvas.addEventListener("mouseleave", stopDraw);

canvas.addEventListener("touchstart", startDraw, { passive: false });
canvas.addEventListener("touchmove", draw, { passive: false });
canvas.addEventListener("touchend", stopDraw);

function processSignaturePhoto() {
  if (!uploadedImg) return;

  const maxWidth = 760;
  const scale = uploadedImg.width > maxWidth ? maxWidth / uploadedImg.width : 1;
  canvas.width = Math.round(uploadedImg.width * scale);
  canvas.height = Math.round(uploadedImg.height * scale);

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(uploadedImg, 0, 0, canvas.width, canvas.height);

  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imgData.data;
  const threshold = Number(thresholdSlider.value);

  for (let i = 0; i < data.length; i += 4) {
    const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
    if (brightness > threshold) {
      data[i + 3] = 0;
    } else {
      data[i] = Math.max(0, data[i] - 30);
      data[i + 1] = Math.max(0, data[i + 1] - 30);
      data[i + 2] = Math.max(0, data[i + 2] - 30);
    }
  }

  ctx.putImageData(imgData, 0, 0);
}

imageInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file || !file.type.startsWith("image/")) return;

  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      uploadedImg = img;
      mode = "photo";
      drawTab.classList.remove("active");
      drawControls.classList.add("hidden");
      photoControls.classList.remove("hidden");
      processSignaturePhoto();
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
});

thresholdSlider.addEventListener("input", processSignaturePhoto);

drawTab.addEventListener("click", () => {
  mode = "draw";
  uploadedImg = null;
  drawTab.classList.add("active");
  drawControls.classList.remove("hidden");
  photoControls.classList.add("hidden");
  resetCanvasSize();
});

clearBtn.addEventListener("click", () => {
  if (mode === "draw") {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  } else {
    uploadedImg = null;
    imageInput.value = "";
    resetCanvasSize();
  }
});

downloadBtn.addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "signfix-transparent.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
});
