const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const scale = window.devicePixelRatio || 1;

  canvas.width = Math.round(bounds.width * scale);
  canvas.height = Math.round(bounds.height * scale);
  context.setTransform(scale, 0, 0, scale, 0, 0);

  drawEnvironment();
}

function drawEnvironment() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;

  context.clearRect(0, 0, width, height);

  context.fillStyle = "#4a4f42";
  context.fillRect(0, 0, width, height);

  const roadTop = height * 0.18;
  const roadBottom = height * 0.82;
  const topWidth = width * 0.34;
  const bottomWidth = width * 0.78;

  context.beginPath();
  context.moveTo(width / 2 - topWidth / 2, roadTop);
  context.lineTo(width / 2 + topWidth / 2, roadTop);
  context.lineTo(width / 2 + bottomWidth / 2, roadBottom);
  context.lineTo(width / 2 - bottomWidth / 2, roadBottom);
  context.closePath();
  context.fillStyle = "#373943";
  context.fill();
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
