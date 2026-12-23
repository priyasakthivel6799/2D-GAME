const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");
const keys = new Set();

const player = {
  x: 0,
  y: 0,
  width: 28,
  height: 42,
  speed: 280,
  velocityX: 0,
  velocityY: 0,
  acceleration: 1800,
  friction: 12,
  facing: 1,
  walkPhase: 0,
  isMoving: false,
  hasPosition: false,
};

const loftElements = {
  weightA: { node: 0, xPercent: 24, yPercent: 0.36, dragging: false },
  weightB: { node: 1, xPercent: 42, yPercent: 0.36, dragging: false },
  weightC: { node: 2, xPercent: 60, yPercent: 0.36, dragging: false },
  shuttle: { xPercent: 50, yPercent: 0.61, dragging: false },
  metronomeTime: 0,
};

const cadence = {
  time: 0,
  interval: 2,
  targetNode: 0,
  intervals: [2, 1.45, 1.8, 1.15],
  sequence: [0, 2, 1, 3],
  step: 0,
};

const emp = {
  time: 0,
  cycle: 14,
  warning: 10,
  activeStart: 12,
  duration: 2.4,
  active: false,
  warningActive: false,
  wasActive: false,
  lockedSwitch: null,
};

loftElements.lastUsedSwitch = "weight-a";

const raceState = {
  score: 0,
  countdown: 90,
  level: 1,
  tempoScale: 1,
  hazardHits: 0,
  obstacleHitCooldown: 0,
  platformScoreCooldown: new Set(),
  syncedCrossings: 0,
  status: "playing",
};

const warpObstacles = [
  { x: 0.24, y: 0.38, width: 0.18, height: 0.018, angle: -0.48, speed: 0.5, phase: 0, color: "#e47a68" },
  { x: 0.52, y: 0.48, width: 0.21, height: 0.018, angle: 0.42, speed: 0.72, phase: 1.4, color: "#78a9a0" },
  { x: 0.18, y: 0.67, width: 0.24, height: 0.018, angle: -0.22, speed: 0.88, phase: 2.8, color: "#c7a05a" },
  { x: 0.64, y: 0.74, width: 0.16, height: 0.018, angle: 0.65, speed: 1.08, phase: 4.1, color: "#9c82bd" },
];

const racingPlatforms = [
  { x: 0.08, y: 0.30, width: 0.16, height: 0.08, moveX: 0.035, moveY: 0.012, speed: 0.9, tempo: 1.8, phase: 0, requiredNode: 0, pattern: "horizontal", color: "#c75a4d" },
  { x: 0.72, y: 0.36, width: 0.14, height: 0.075, moveX: 0.025, moveY: 0.028, speed: 1.25, tempo: 1.35, phase: 1.8, requiredNode: 2, pattern: "vertical", color: "#5e8a75" },
  { x: 0.34, y: 0.43, width: 0.24, height: 0.07, moveX: 0.045, moveY: 0.025, speed: 0.65, tempo: 2.2, phase: 3.2, requiredNode: 1, pattern: "orbit", color: "#80629f" },
  { x: 0.56, y: 0.54, width: 0.12, height: 0.065, moveX: 0.04, moveY: 0.018, speed: 1.6, tempo: 1.1, phase: 4.1, requiredNode: 3, pattern: "zigzag", color: "#d4a84f" },
  { x: 0.12, y: 0.60, width: 0.13, height: 0.065, moveX: 0.055, moveY: 0.015, speed: 1.05, tempo: 1.55, phase: 2.4, requiredNode: 1, pattern: "pendulum", color: "#8d79b4" },
  { x: 0.74, y: 0.68, width: 0.15, height: 0.068, moveX: 0.022, moveY: 0.045, speed: 1.85, tempo: 2.05, phase: 5.2, requiredNode: 0, pattern: "orbit", color: "#c17e54" },
  { x: 0.38, y: 0.76, width: 0.18, height: 0.065, moveX: 0.06, moveY: 0.012, speed: 0.75, tempo: 1.25, phase: 1.1, requiredNode: 2, pattern: "zigzag", color: "#678fab" },
  { x: 0.64, y: 0.82, width: 0.11, height: 0.06, moveX: 0.018, moveY: 0.018, speed: 2.1, tempo: 1.75, phase: 3.7, requiredNode: 3, pattern: "pendulum", color: "#ba5c62" },
];

const levelPlatforms = [
  null,
  [
    { x: 0.12, y: 0.70, width: 0.14, height: 0.065, moveX: 0.04, moveY: 0.015, speed: 1.15, tempo: 1.5, phase: 0.4, requiredNode: 0, pattern: "zigzag", color: "#c75a4d" },
    { x: 0.31, y: 0.60, width: 0.14, height: 0.065, moveX: 0.055, moveY: 0.018, speed: 1.35, tempo: 1.8, phase: 2.1, requiredNode: 1, pattern: "pendulum", color: "#80629f" },
    { x: 0.50, y: 0.50, width: 0.16, height: 0.068, moveX: 0.045, moveY: 0.028, speed: 1.7, tempo: 2.1, phase: 3.2, requiredNode: 2, pattern: "orbit", color: "#5e8a75" },
    { x: 0.68, y: 0.39, width: 0.13, height: 0.065, moveX: 0.038, moveY: 0.02, speed: 2.05, tempo: 1.35, phase: 4.6, requiredNode: 3, pattern: "vertical", color: "#d4a84f" },
    { x: 0.46, y: 0.27, width: 0.18, height: 0.065, moveX: 0.06, moveY: 0.032, speed: 2.25, tempo: 2.2, phase: 5.4, requiredNode: 0, pattern: "orbit", color: "#ba5c62" },
  ],
];

const levelWarpObstacles = [
  null,
  [
    { x: 0.22, y: 0.64, width: 0.20, height: 0.018, angle: 0.38, speed: 1.2, phase: 0.2, color: "#e47a68" },
    { x: 0.58, y: 0.55, width: 0.22, height: 0.018, angle: -0.48, speed: 1.45, phase: 1.7, color: "#78a9a0" },
    { x: 0.34, y: 0.42, width: 0.18, height: 0.018, angle: 0.72, speed: 1.65, phase: 3.1, color: "#c7a05a" },
    { x: 0.70, y: 0.31, width: 0.15, height: 0.018, angle: -0.28, speed: 1.8, phase: 4.4, color: "#9c82bd" },
  ],
];
levelPlatforms[0] = racingPlatforms.map((platform) => ({ ...platform }));
levelWarpObstacles[0] = warpObstacles.map((obstacle) => ({ ...obstacle }));
let platformTime = 0;

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const previousWidth = canvas.clientWidth;
  const previousHeight = canvas.clientHeight;
  const scale = window.devicePixelRatio || 1;

  canvas.width = Math.round(bounds.width * scale);
  canvas.height = Math.round(bounds.height * scale);
  context.setTransform(scale, 0, 0, scale, 0, 0);
  if (!player.hasPosition) {
    player.x = bounds.width / 2;
    player.y = bounds.height * 0.72;
    player.hasPosition = true;
  } else if (previousWidth > 0 && previousHeight > 0) {
    player.x *= bounds.width / previousWidth;
    player.y *= bounds.height / previousHeight;
  }

  player.x = Math.min(bounds.width - player.width / 2, Math.max(player.width / 2, player.x));
  player.y = Math.min(bounds.height - player.height / 2, Math.max(player.height / 2, player.y));
}

function drawEnvironment() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;

  context.clearRect(0, 0, width, height);
  drawLoftBackWall(width, height);
  drawWoodenBeams(width, height);
  drawWindows(width, height);
  drawHangingTapestries(width, height);
  drawSideLooms(width, height);
  drawThreadShelves(width, height);
  drawComplexWeavingStructures(width, height);

  const roadTop = height * 0.23;
  const roadBottom = height * 0.88;
  const topWidth = width * 0.38;
  const bottomWidth = width * 0.82;

  drawRaceTrack(width, height, roadTop, roadBottom, topWidth, bottomWidth);
  drawTrackDetails(width, height, roadTop, roadBottom, topWidth, bottomWidth);
  drawInteractiveLoftElements(width, height);
  drawRacingPlatforms(width, height);
  drawWarpObstacles(width, height);
  drawFinishGate(width, height);
  drawEmpPulse(width, height);
  drawPlayer();
}

function updatePlayer(deltaTime) {
  const movementX =
    (keys.has("ArrowRight") ? 1 : 0) -
    (keys.has("ArrowLeft") ? 1 : 0);
  const movementY =
    (keys.has("ArrowDown") ? 1 : 0) -
    (keys.has("ArrowUp") ? 1 : 0);
  const magnitude = Math.hypot(movementX, movementY);
  const directionX = magnitude > 0 ? movementX / magnitude : 0;
  const directionY = magnitude > 0 ? movementY / magnitude : 0;

  if (magnitude > 0) {
    player.velocityX += directionX * player.acceleration * deltaTime;
    player.velocityY += directionY * player.acceleration * deltaTime;
  } else {
    const damping = Math.exp(-player.friction * deltaTime);
    player.velocityX *= damping;
    player.velocityY *= damping;
  }

  const velocityMagnitude = Math.hypot(player.velocityX, player.velocityY);
  if (velocityMagnitude > player.speed) {
    player.velocityX = player.velocityX / velocityMagnitude * player.speed;
    player.velocityY = player.velocityY / velocityMagnitude * player.speed;
  }

  player.x += player.velocityX * deltaTime;
  player.y += player.velocityY * deltaTime;
  player.isMoving = Math.abs(player.velocityX) > 8 || Math.abs(player.velocityY) > 8;

  if (player.isMoving) {
    player.walkPhase += deltaTime * (10 + velocityMagnitude * 0.03);
  }
  if (Math.abs(player.velocityX) > 8) {
    player.facing = Math.sign(player.velocityX);
  }

  restrictPlayerToPlatforms();
}

function drawPlayer() {
  context.save();
  if (raceState.obstacleHitCooldown > 0) {
    context.globalAlpha = 0.62 + Math.sin(raceState.obstacleHitCooldown * 24) * 0.28;
  }
  context.translate(player.x, player.y);
  context.scale(player.facing, 1);

  const bob = player.isMoving ? Math.sin(player.walkPhase * 2) * 2 : 0;
  context.translate(0, bob);
  const stride = player.isMoving ? Math.sin(player.walkPhase) * 4 : 0;

  context.fillStyle = "rgba(25, 20, 18, 0.28)";
  context.beginPath();
  context.ellipse(0, player.height * 0.42, player.width * 0.55, 7, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#d7aa63";
  context.beginPath();
  context.arc(0, -player.height * 0.34, 10, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#4f3a2c";
  context.beginPath();
  context.arc(0, -player.height * 0.39, 11, Math.PI, Math.PI * 2);
  context.fill();

  context.fillStyle = "#b94d43";
  context.fillRect(-player.width * 0.42, -player.height * 0.12, player.width * 0.84, player.height * 0.46);

  context.fillStyle = "#f1c879";
  context.fillRect(-player.width * 0.34 + stride, player.height * 0.34, player.width * 0.22, player.height * 0.12);
  context.fillRect(player.width * 0.12 - stride, player.height * 0.34, player.width * 0.22, player.height * 0.12);

  context.fillStyle = "#5b9076";
  context.fillRect(-player.width * 0.45, -player.height * 0.08, player.width * 0.9, 5);
  context.restore();
}

function drawLoftBackWall(width, height) {
  const gradient = context.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "#6a4a38");
  gradient.addColorStop(0.55, "#7a573e");
  gradient.addColorStop(1, "#4b372d");
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);

  context.strokeStyle = "rgba(60, 38, 27, 0.38)";
  context.lineWidth = 2;
  for (let y = 20; y < height * 0.9; y += 58) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y + Math.sin(y) * 3);
    context.stroke();
  }
}

function drawWoodenBeams(width, height) {
  context.fillStyle = "#3d291f";
  context.fillRect(0, 0, width, height * 0.045);
  context.fillRect(0, height * 0.21, width, height * 0.018);

  const beamWidth = Math.max(12, width * 0.018);
  context.fillStyle = "#503426";
  context.fillRect(width * 0.08, 0, beamWidth, height * 0.78);
  context.fillRect(width * 0.92 - beamWidth, 0, beamWidth, height * 0.78);

  context.fillStyle = "#6e4a32";
  context.fillRect(width * 0.08 + beamWidth * 0.2, 0, beamWidth * 0.25, height * 0.78);
  context.fillRect(width * 0.92 - beamWidth * 0.8, 0, beamWidth * 0.25, height * 0.78);

  context.strokeStyle = "#2e211a";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(width * 0.08 + beamWidth, height * 0.22);
  context.lineTo(width * 0.28, height * 0.04);
  context.moveTo(width * 0.92 - beamWidth, height * 0.22);
  context.lineTo(width * 0.72, height * 0.04);
  context.stroke();
}

function drawWindows(width, height) {
  const windowWidth = width * 0.105;
  const windowHeight = height * 0.17;
  const y = height * 0.075;

  [width * 0.22, width * 0.68].forEach((x) => {
    context.fillStyle = "#37291f";
    context.fillRect(x - 8, y - 8, windowWidth + 16, windowHeight + 16);

    const sky = context.createLinearGradient(0, y, 0, y + windowHeight);
    sky.addColorStop(0, "#8fbbca");
    sky.addColorStop(1, "#d6b88b");
    context.fillStyle = sky;
    context.fillRect(x, y, windowWidth, windowHeight);

    context.strokeStyle = "#d7c18a";
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(x + windowWidth / 2, y);
    context.lineTo(x + windowWidth / 2, y + windowHeight);
    context.moveTo(x, y + windowHeight / 2);
    context.lineTo(x + windowWidth, y + windowHeight / 2);
    context.stroke();
  });
}

function drawHangingTapestries(width, height) {
  const pieces = [
    { x: 0.015, y: 0.29, w: 0.065, h: 0.28, colors: ["#b84f43", "#e0b65a", "#4f7e68"] },
    { x: 0.91, y: 0.29, w: 0.065, h: 0.28, colors: ["#66509a", "#dc8a55", "#5b9076"] },
  ];

  pieces.forEach((piece) => {
    const x = width * piece.x;
    const y = height * piece.y;
    const w = width * piece.w;
    const h = height * piece.h;

    context.fillStyle = "#3d2b20";
    context.fillRect(x - 4, y - 8, w + 8, 8);
    context.fillStyle = "#b18b56";
    context.fillRect(x, y, w, h);

    piece.colors.forEach((color, index) => {
      context.fillStyle = color;
      context.fillRect(x + index * w * 0.31, y, w * 0.27, h);
    });

    context.strokeStyle = "rgba(255, 232, 168, 0.7)";
    context.lineWidth = 2;
    for (let line = 10; line < h; line += 14) {
      context.beginPath();
      context.moveTo(x + 4, y + line);
      context.lineTo(x + w - 4, y + line + Math.sin(line) * 3);
      context.stroke();
    }

    context.fillStyle = "#d6bd75";
    for (let fringe = 4; fringe < w; fringe += 8) {
      context.fillRect(x + fringe, y + h, 3, 10);
    }
  });
}

function drawSideLooms(width, height) {
  [
    { x: width * 0.02, scale: 1 },
    { x: width * 0.98, scale: -1 },
  ].forEach((loom) => {
    context.save();
    context.translate(loom.x, height * 0.48);
    context.scale(loom.scale, 1);

    const loomWidth = width * 0.12;
    const loomHeight = height * 0.36;
    context.fillStyle = "#4a3021";
    context.fillRect(0, 0, 10, loomHeight);
    context.fillRect(loomWidth - 10, 0, 10, loomHeight);
    context.fillRect(0, loomHeight * 0.1, loomWidth, 10);
    context.fillRect(0, loomHeight * 0.82, loomWidth, 12);

    context.fillStyle = "#b74e49";
    context.fillRect(loomWidth * 0.12, loomHeight * 0.2, loomWidth * 0.76, loomHeight * 0.45);
    context.fillStyle = "#dfb45d";
    context.fillRect(loomWidth * 0.12, loomHeight * 0.28, loomWidth * 0.76, loomHeight * 0.14);
    context.fillStyle = "#557a68";
    context.fillRect(loomWidth * 0.12, loomHeight * 0.46, loomWidth * 0.76, loomHeight * 0.12);

    context.strokeStyle = "#e9cf8a";
    context.lineWidth = 2;
    for (let i = 14; i < loomWidth - 10; i += 12) {
      context.beginPath();
      context.moveTo(i, loomHeight * 0.2);
      context.lineTo(i + 4, loomHeight * 0.65);
      context.stroke();
    }
    context.restore();
  });
}

function drawThreadShelves(width, height) {
  const y = height * 0.19;
  context.fillStyle = "#3c291f";
  context.fillRect(width * 0.39, y, width * 0.22, 9);

  const colors = ["#ca5a50", "#dfad55", "#4e8272", "#7862a1", "#d6818d", "#6682b8"];
  const totalWidth = width * 0.19;
  const startX = width * 0.405;

  colors.forEach((color, index) => {
    const x = startX + index * totalWidth / colors.length;
    context.fillStyle = "#7a4d2e";
    context.fillRect(x - 2, y - 20, 8, 20);
    context.fillStyle = color;
    context.beginPath();
    context.ellipse(x + 2, y - 24, 8, 12, 0, 0, Math.PI * 2);
    context.fill();
  });
}

function drawComplexWeavingStructures(width, height) {
  const centerX = width * 0.5;
  const y = height * 0.22;

  context.strokeStyle = "#3e2a20";
  context.lineWidth = Math.max(6, width * 0.006);
  context.beginPath();
  context.moveTo(centerX - width * 0.25, y);
  context.quadraticCurveTo(centerX, y - height * 0.12, centerX + width * 0.25, y);
  context.stroke();

  context.strokeStyle = "#d7bd78";
  context.lineWidth = 2;
  for (let index = -8; index <= 8; index++) {
    const x = centerX + index * width * 0.026;
    context.beginPath();
    context.moveTo(x, y - 12);
    context.lineTo(x + Math.sin(index) * 8, height * 0.82);
    context.stroke();
  }

  const pulleys = [
    { x: 0.29, y: 0.28, color: "#c75a4d" },
    { x: 0.71, y: 0.28, color: "#5e8a75" },
  ];

  pulleys.forEach((pulley) => {
    const pulleyX = width * pulley.x;
    const pulleyY = height * pulley.y;
    context.fillStyle = "#4a3021";
    context.beginPath();
    context.arc(pulleyX, pulleyY, 16, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = pulley.color;
    context.beginPath();
    context.arc(pulleyX, pulleyY, 9, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "#d7bd78";
    context.lineWidth = 3;
    context.beginPath();
    context.arc(pulleyX, pulleyY, 16, 0, Math.PI * 2);
    context.stroke();
  });

  context.fillStyle = "#2f2119";
  context.fillRect(width * 0.32, height * 0.17, width * 0.36, 7);

  const threadColors = ["#c75a4d", "#d4a84f", "#5e8a75", "#80629f", "#6e82a8"];
  threadColors.forEach((color, index) => {
    const baseX = width * (0.34 + index * 0.075);
    context.strokeStyle = color;
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(baseX, height * 0.17);
    context.bezierCurveTo(
      baseX + Math.sin(platformTime + index) * 12,
      height * 0.32,
      baseX - Math.cos(platformTime + index) * 12,
      height * 0.66,
      baseX + Math.sin(platformTime * 0.7 + index) * 18,
      height * 0.86
    );
    context.stroke();
  });
}

function drawRaceTrack(width, height, roadTop, roadBottom, topWidth, bottomWidth) {
  context.beginPath();
  context.moveTo(width / 2 - topWidth / 2, roadTop);
  context.lineTo(width / 2 + topWidth / 2, roadTop);
  context.lineTo(width / 2 + bottomWidth / 2, roadBottom);
  context.lineTo(width / 2 - bottomWidth / 2, roadBottom);
  context.closePath();
  context.fillStyle = "#302d35";
  context.fill();

  context.strokeStyle = "#d0b36f";
  context.lineWidth = 8;
  context.beginPath();
  context.moveTo(width / 2 - topWidth / 2, roadTop);
  context.lineTo(width / 2 - bottomWidth / 2, roadBottom);
  context.moveTo(width / 2 + topWidth / 2, roadTop);
  context.lineTo(width / 2 + bottomWidth / 2, roadBottom);
  context.stroke();

  context.strokeStyle = "rgba(239, 222, 174, 0.7)";
  context.lineWidth = 3;
  context.setLineDash([20, 18]);
  context.beginPath();
  context.moveTo(width / 2 - topWidth * 0.17, roadTop);
  context.lineTo(width / 2 - bottomWidth * 0.17, roadBottom);
  context.moveTo(width / 2 + topWidth * 0.17, roadTop);
  context.lineTo(width / 2 + bottomWidth * 0.17, roadBottom);
  context.stroke();
  context.setLineDash([]);
}

function drawFinishGate(width, height) {
  const y = height * 0.105;
  const gateWidth = width * 0.18;
  const x = width / 2 - gateWidth / 2;

  context.fillStyle = raceState.status === "playing" ? "#d7bd78" : "#73a66f";
  context.fillRect(x, y - 8, gateWidth, 8);
  context.fillStyle = "#f1dca8";
  context.font = "800 11px Arial";
  context.textAlign = "center";
  context.fillText("FINISH / LOFT EXIT", width / 2, y - 16);

  for (let col = 0; col < 10; col++) {
    context.fillStyle = col % 2 === 0 ? "#302d35" : "#f1dca8";
    context.fillRect(x + col * gateWidth / 10, y, gateWidth / 10, 14);
  }
}

function getWarpObstacleBounds(obstacle, width, height) {
  const sway = Math.sin(platformTime * obstacle.speed + obstacle.phase);
  return {
    x: width * obstacle.x + sway * width * 0.018,
    y: height * obstacle.y + Math.cos(platformTime * obstacle.speed * 0.8 + obstacle.phase) * height * 0.012,
    width: width * obstacle.width,
    height: Math.max(12, height * obstacle.height),
    angle: obstacle.angle + sway * 0.12,
  };
}

function drawWarpObstacles(width, height) {
  warpObstacles.forEach((obstacle, index) => {
    const bounds = getWarpObstacleBounds(obstacle, width, height);
    context.save();
    context.translate(bounds.x, bounds.y);
    context.rotate(bounds.angle);

    context.strokeStyle = "#4a3021";
    context.lineWidth = 9;
    context.beginPath();
    context.moveTo(-bounds.width * 0.5, 0);
    context.quadraticCurveTo(-bounds.width * 0.12, -16, 0, 0);
    context.quadraticCurveTo(bounds.width * 0.16, 18, bounds.width * 0.5, 0);
    context.stroke();

    context.strokeStyle = obstacle.color;
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(-bounds.width * 0.5, 0);
    context.quadraticCurveTo(-bounds.width * 0.12, 12, 0, 0);
    context.quadraticCurveTo(bounds.width * 0.16, -14, bounds.width * 0.5, 0);
    context.stroke();

    context.fillStyle = "#f1dca8";
    context.font = "800 9px Arial";
    context.textAlign = "center";
    context.fillText(`W${index + 1}`, 0, -10);
    context.restore();
  });
}

function getPlatformBounds(platform, width, height) {
  const tempoShift = 1 + Math.sin(platformTime * 0.42 + platform.phase) * 0.14;
  const angle = platformTime * platform.speed * tempoShift + platform.phase;
  let xOffset = Math.sin(angle) * width * platform.moveX;
  let yOffset = Math.cos(angle * 0.75 + platform.phase) * height * platform.moveY;

  if (platform.pattern === "vertical") {
    xOffset = Math.sin(angle * 0.5) * width * platform.moveX * 0.35;
  } else if (platform.pattern === "orbit") {
    xOffset = Math.cos(angle) * width * platform.moveX;
    yOffset = Math.sin(angle) * height * platform.moveY;
  } else if (platform.pattern === "zigzag") {
    xOffset = (Math.abs(((angle / Math.PI) % 2) - 1) * 2 - 1) * width * platform.moveX;
  } else if (platform.pattern === "pendulum") {
    xOffset = Math.sin(angle) * width * platform.moveX;
    yOffset = Math.sin(angle * 2) * height * platform.moveY;
  }
  const platformWidth = width * platform.width;
  const platformHeight = height * platform.height;

  return {
    x: width * platform.x + xOffset,
    y: height * platform.y + yOffset,
    width: platformWidth,
    height: platformHeight,
  };
}

function drawRacingPlatforms(width, height) {
  racingPlatforms.forEach((platform, index) => {
    const bounds = getPlatformBounds(platform, width, height);
    const active = isPlatformCadenceActive(platform);
    const matched = isPlatformCadenceMatched(platform);

    context.fillStyle = "rgba(26, 21, 24, 0.32)";
    context.fillRect(bounds.x + 5, bounds.y + 8, bounds.width, bounds.height);

    context.fillStyle = active && matched ? "#73a66f" : platform.color;
    context.fillRect(bounds.x, bounds.y, bounds.width, bounds.height);

    context.fillStyle = "rgba(255, 237, 183, 0.24)";
    context.fillRect(bounds.x + 4, bounds.y + 4, bounds.width - 8, 5);

    context.strokeStyle = active ? (matched ? "#c8edaa" : "#f0c45c") : "#6f6251";
    context.lineWidth = 4;
    context.strokeRect(bounds.x, bounds.y, bounds.width, bounds.height);

    context.fillStyle = "#f1dca8";
    context.font = "800 10px Arial";
    context.textAlign = "center";
    context.fillText(`P${index + 1} / N${platform.requiredNode + 1}`, bounds.x + bounds.width / 2, bounds.y + bounds.height / 2 + 4);

    context.fillStyle = "#4a3021";
    const legs = 3;
    for (let leg = 0; leg < legs; leg++) {
      const legX = bounds.x + bounds.width * ((leg + 1) / (legs + 1));
      context.fillRect(legX - 3, bounds.y + bounds.height, 6, 10);
    }
  });
}

function isCadenceMatched() {
  return loftElements.weightA.node === cadence.targetNode &&
    loftElements.weightB.node === cadence.targetNode &&
    loftElements.weightC.node === cadence.targetNode;
}

function isPlatformCadenceMatched(platform) {
  return cadence.targetNode === platform.requiredNode &&
    loftElements.weightA.node === platform.requiredNode &&
    loftElements.weightB.node === platform.requiredNode &&
    loftElements.weightC.node === platform.requiredNode;
}

function isPlatformCadenceActive(platform) {
  const tempoShift = 1 + Math.sin(platformTime * 0.55 + platform.phase) * 0.16;
  return Math.sin(platformTime * platform.tempo * tempoShift + platform.phase) > -0.15;
}

function updateCadence(deltaTime) {
  cadence.time += deltaTime;
  const tempoJitter = 1 + Math.sin(cadence.time * 1.7) * 0.12;
  const effectiveInterval = cadence.interval * tempoJitter;
  if (cadence.time >= effectiveInterval) {
    cadence.time -= effectiveInterval;
    cadence.step = (cadence.step + 1) % cadence.sequence.length;
    cadence.interval = cadence.intervals[cadence.step % cadence.intervals.length];
    cadence.targetNode = cadence.sequence[cadence.step];
  }

  const status = document.getElementById("cadence-status");
  const matched = isCadenceMatched();
  status.classList.toggle("synced", matched);
  if (emp.active || emp.warningActive) return;
  status.textContent = matched
    ? `Cadence Synced - Node ${cadence.targetNode + 1}`
    : `Cadence: Node ${cadence.targetNode + 1} - Align all weights`;
}

function updateEmp(deltaTime) {
  emp.time = (emp.time + deltaTime) % emp.cycle;
  emp.warningActive = emp.time >= emp.warning && emp.time < emp.activeStart;
  emp.active = emp.time >= emp.activeStart && emp.time < emp.activeStart + emp.duration;

  if (emp.active && !emp.wasActive) {
    emp.lockedSwitch = loftElements.lastUsedSwitch;
  }
  if (!emp.active && emp.wasActive) {
    emp.lockedSwitch = null;
  }
  emp.wasActive = emp.active;
  setMetronomeControlsLocked(emp.active);

  const status = document.getElementById("cadence-status");
  if (emp.active) {
    status.classList.add("emp-active");
    const switchName = emp.lockedSwitch
      ? `Weight ${emp.lockedSwitch.replace("weight-", "").toUpperCase()}`
      : "Switch";
    status.textContent = `EMP PULSE - ${switchName} SWITCH LOCKED`;
  } else if (emp.warningActive) {
    status.classList.remove("emp-active");
    status.textContent = "EMP WARNING - Controls will lock shortly";
  } else {
    status.classList.remove("emp-active");
  }
}

function loadLevel(level) {
  raceState.level = level;
  raceState.countdown = level === 1 ? 90 : 70;
  raceState.score = level === 1 ? raceState.score : raceState.score;
  raceState.tempoScale = level === 1 ? 1 : 1.12;
  raceState.hazardHits = 0;
  raceState.status = "playing";
  raceState.syncedCrossings = 0;
  raceState.platformScoreCooldown.clear();
  raceState.obstacleHitCooldown = 0;
  player.x = canvas.clientWidth / 2;
  player.y = canvas.clientHeight * 0.72;
  player.velocityX = 0;
  player.velocityY = 0;
  platformTime = 0;
  cadence.step = 0;
  cadence.targetNode = cadence.sequence[0];
  cadence.interval = cadence.intervals[0];
  cadence.time = 0;
  if (level === 2) {
    cadence.intervals = [1.55, 1.08, 1.42, 0.92];
    cadence.sequence = [3, 1, 2, 0, 3, 2];
    cadence.interval = cadence.intervals[0];
    cadence.targetNode = cadence.sequence[0];
  } else {
    cadence.intervals = [2, 1.45, 1.8, 1.15];
    cadence.sequence = [0, 2, 1, 3];
    cadence.targetNode = cadence.sequence[0];
  }
  emp.time = 0;
  emp.cycle = level === 1 ? 14 : 10.5;
  emp.warning = emp.cycle - 4;
  emp.activeStart = emp.cycle - 2;
  emp.active = false;
  emp.warningActive = false;
  emp.wasActive = false;
  emp.lockedSwitch = null;
  setMetronomeControlsLocked(false);
  loftElements.weightA.node = 0;
  loftElements.weightB.node = 1;
  loftElements.weightC.node = 2;
  loftElements.weightA.xPercent = 24;
  loftElements.weightB.xPercent = 42;
  loftElements.weightC.xPercent = 60;
  weightAInput.value = "0";
  weightBInput.value = "1";
  weightCInput.value = "2";

  if (level === 2) {
    racingPlatforms.splice(0, racingPlatforms.length, ...levelPlatforms[1]);
    warpObstacles.splice(0, warpObstacles.length, ...levelWarpObstacles[1]);
  } else {
    racingPlatforms.splice(0, racingPlatforms.length, ...levelPlatforms[0].map((platform) => ({ ...platform })));
    warpObstacles.splice(0, warpObstacles.length, ...levelWarpObstacles[0].map((obstacle) => ({ ...obstacle })));
  }

  const panel = document.getElementById("game-end-panel");
  panel.hidden = true;
  const progress = document.getElementById("level2-progress");
  progress.hidden = level !== 2;
  document.getElementById("crossing-count").textContent = "0 / 4";
  document.querySelectorAll(".crossing-track i").forEach((marker) => marker.classList.remove("complete"));
  document.querySelector(".level-label").innerHTML =
    `Level ${level} <span>${level === 1 ? "Four-Node Metronome" : "Rapid Loom Trial"}</span>`;
  document.querySelector(".level-objective").textContent =
    level === 2
      ? "Rapid trial: match each node, cross four glowing platforms, and beat the EMP pulse."
      : "Move with arrow keys. Match the glowing node, then cross each marked platform.";
  updateHud();
}

function showGameEnd(won) {
  if (raceState.status !== "playing") return;
  raceState.status = won ? "won" : "gameover";
  if (won) {
    const levelBonus = raceState.level === 2 ? 1500 : 1000;
    const hazardPenalty = raceState.level === 2 ? raceState.hazardHits * 50 : 0;
    raceState.score += levelBonus + Math.ceil(raceState.countdown * 10) - hazardPenalty;
  }

  const panel = document.getElementById("game-end-panel");
  const title = document.getElementById("game-end-title");
  const message = document.getElementById("game-end-message");
  const button = document.getElementById("restart-button");

  panel.hidden = false;
  if (won && raceState.level === 1) {
    title.textContent = "Level 1 Complete";
    message.textContent = `Score: ${raceState.score}. Continue to the faster Level 2 course.`;
    button.textContent = "Enter Level 2";
  } else if (won) {
    title.textContent = "Victory";
    message.textContent = `The loft champion finished Level 2 with ${raceState.score} points and ${raceState.hazardHits} hazard hit${raceState.hazardHits === 1 ? "" : "s"}.`;
    button.textContent = "Race Again";
  } else {
    title.textContent = "Game Over";
    message.textContent = raceState.level === 2
      ? "The Level 2 clock reached zero before you crossed the finish gate."
      : "The Level 1 race clock reached zero before the finish gate.";
    button.textContent = "Restart Level";
  }
  updateHud();
}

function updateRaceProgress() {
  if (raceState.status !== "playing") return;

  if (raceState.countdown <= 0) {
    showGameEnd(false);
    return;
  }

  const finishY = canvas.clientHeight * 0.105;
  if (player.y - player.height / 2 <= finishY + 18) {
    const requiredCrossings = raceState.level === 1 ? 3 : 4;
    const synchronized = isCadenceMatched() && raceState.syncedCrossings >= requiredCrossings;
    if (synchronized) {
      showGameEnd(true);
    } else {
      player.y = finishY + player.height + 24;
      raceState.score = Math.max(0, raceState.score - 150);
    }
  }
}

function updateHud() {
  const score = document.getElementById("hud-score");
  const time = document.getElementById("hud-time");
  const level = document.getElementById("hud-level");
  const empStatus = document.getElementById("hud-emp");
  const empStatusContainer = empStatus.closest("div");

  score.textContent = String(raceState.score).padStart(4, "0");
  const seconds = Math.max(0, Math.ceil(raceState.countdown));
  time.textContent = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  time.closest("div").classList.toggle("time-warning", seconds <= 15);
  level.textContent = String(raceState.level);
  if (raceState.level === 2) {
    const requiredCrossings = 4;
    const completed = Math.min(requiredCrossings, raceState.syncedCrossings);
    document.getElementById("crossing-count").textContent = `${completed} / ${requiredCrossings}`;
    document.querySelectorAll(".crossing-track i").forEach((marker, index) => {
      marker.classList.toggle("complete", index < completed);
    });
  }
  document.getElementById("tempo-readout").textContent =
    `${raceState.tempoScale.toFixed(2)}x`;
  empStatusContainer.classList.toggle("emp-warning", emp.warningActive);
  empStatusContainer.classList.toggle("emp-active", emp.active);

  empStatus.textContent = emp.active ? "PULSE" : emp.warningActive ? "WARN" : "CLEAR";
}

function setMetronomeControlsLocked(locked) {
  const switchInputs = {
    "weight-a": document.getElementById("weight-a-position"),
    "weight-b": document.getElementById("weight-b-position"),
    "weight-c": document.getElementById("weight-c-position"),
  };

  Object.entries(switchInputs).forEach(([key, input]) => {
    input.disabled = locked && key === emp.lockedSwitch;
    input.closest("label").classList.toggle("switch-locked", input.disabled);
  });
}

function drawEmpPulse(width, height) {
  if (emp.active) {
    const pulse = Math.sin(emp.time * 18);
    context.save();
    context.globalAlpha = 0.42 + Math.abs(pulse) * 0.28;
    context.fillStyle = "#a8cfff";
    context.fillRect(0, 0, width, height);
    context.globalCompositeOperation = "screen";
    context.strokeStyle = "#eaf8ff";
    context.lineWidth = 4 + Math.abs(pulse) * 8;

    for (let ring = 0; ring < 3; ring++) {
      context.beginPath();
      context.arc(width * 0.5, height * 0.42, 50 + ring * 70 + Math.abs(pulse) * 18, 0, Math.PI * 2);
      context.stroke();
    }

    context.restore();
  } else if (emp.warningActive) {
    context.save();
    context.globalAlpha = 0.12 + Math.sin(emp.time * 10) * 0.06;
    context.strokeStyle = "#ffb44a";
    context.lineWidth = 5;
    context.strokeRect(3, 3, width - 6, height - 6);
    context.restore();
  }
}

function restrictPlayerToPlatforms() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const halfWidth = player.width / 2;
  const halfHeight = player.height / 2;

  player.x = Math.min(width - halfWidth, Math.max(halfWidth, player.x));
  player.y = Math.min(height - halfHeight, Math.max(halfHeight, player.y));

  racingPlatforms.forEach((platform, platformIndex) => {
    const bounds = getPlatformBounds(platform, width, height);
    if (isPlatformCadenceActive(platform) && isPlatformCadenceMatched(platform)) {
      const overlapsX = player.x + halfWidth > bounds.x && player.x - halfWidth < bounds.x + bounds.width;
      const overlapsY = player.y + halfHeight > bounds.y && player.y - halfHeight < bounds.y + bounds.height;
      if (overlapsX && overlapsY && !raceState.platformScoreCooldown.has(platformIndex)) {
        raceState.score += raceState.level === 2 ? 175 : 125;
        raceState.syncedCrossings += 1;
        raceState.platformScoreCooldown.add(platformIndex);
      }
      return;
    }

    const overlapsX = player.x + halfWidth > bounds.x && player.x - halfWidth < bounds.x + bounds.width;
    const overlapsY = player.y + halfHeight > bounds.y && player.y - halfHeight < bounds.y + bounds.height;

    if (!overlapsX || !overlapsY) return;

    const overlapLeft = player.x + halfWidth - bounds.x;
    const overlapRight = bounds.x + bounds.width - (player.x - halfWidth);
    const overlapTop = player.y + halfHeight - bounds.y;
    const overlapBottom = bounds.y + bounds.height - (player.y - halfHeight);
    const smallest = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

    if (smallest === overlapLeft) player.x = bounds.x - halfWidth;
    else if (smallest === overlapRight) player.x = bounds.x + bounds.width + halfWidth;
    else if (smallest === overlapTop) player.y = bounds.y - halfHeight;
    else player.y = bounds.y + bounds.height + halfHeight;
  });

  restrictPlayerFromWarpObstacles(width, height, halfWidth, halfHeight);
  updateHud();
}

function restrictPlayerFromWarpObstacles(width, height, halfWidth, halfHeight) {
  warpObstacles.forEach((obstacle) => {
    const bounds = getWarpObstacleBounds(obstacle, width, height);
    const dx = player.x - bounds.x;
    const dy = player.y - bounds.y;
    const cos = Math.cos(-bounds.angle);
    const sin = Math.sin(-bounds.angle);
    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;
    const collisionX = Math.abs(localX) < bounds.width / 2 + halfWidth * 0.75;
    const collisionY = Math.abs(localY) < bounds.height / 2 + halfHeight * 0.55;

    if (!collisionX || !collisionY) return;

    const pushDistance = 32;
    const pushX = localX >= 0 ? 1 : -1;
    const pushY = localY >= 0 ? 1 : -1;
    player.x += pushX * pushDistance * Math.abs(Math.cos(bounds.angle));
    player.y += pushY * pushDistance * Math.abs(Math.sin(bounds.angle)) + pushY * 10;
    player.velocityX *= -0.25;
    player.velocityY *= -0.25;

    if (raceState.obstacleHitCooldown <= 0) {
      raceState.score = Math.max(0, raceState.score - (raceState.level === 2 ? 100 : 75));
      raceState.hazardHits += 1;
      raceState.obstacleHitCooldown = 0.8;
    }
  });

  if (raceState.obstacleHitCooldown > 0) {
    raceState.obstacleHitCooldown -= 1 / 60;
  }

  player.x = Math.min(width - halfWidth, Math.max(halfWidth, player.x));
  player.y = Math.min(height - halfHeight, Math.max(halfHeight, player.y));
}

function drawTrackDetails(width, height, roadTop, roadBottom, topWidth, bottomWidth) {
  drawCheckeredBanner(width, roadTop);

  const markerCount = 3;
  for (let i = 0; i < markerCount; i++) {
    const y = roadTop + (roadBottom - roadTop) * (0.42 + i * 0.18);
    const roadWidthAtY = topWidth + (bottomWidth - topWidth) * ((y - roadTop) / (roadBottom - roadTop));
    const left = width / 2 - roadWidthAtY / 2 + 12;
    const right = width / 2 + roadWidthAtY / 2 - 12;
    drawSpool(left, y, i);
    drawSpool(right, y, i + 1);
  }

  context.fillStyle = "#d0b36f";
  context.font = "700 12px Arial";
  context.textAlign = "center";
  context.fillText("LOFT START", width / 2, roadTop - 10);
}

function drawCheckeredBanner(width, roadTop) {
  const bannerWidth = width * 0.22;
  const squareSize = 12;
  const x = width / 2 - bannerWidth / 2;
  const y = roadTop - 22;

  context.fillStyle = "#f4ecd4";
  context.fillRect(x, y, bannerWidth, squareSize);
  for (let col = 0; col < bannerWidth / squareSize; col++) {
    context.fillStyle = col % 2 === 0 ? "#2f2d32" : "#f4ecd4";
    context.fillRect(x + col * squareSize, y, squareSize, squareSize);
  }
}

function drawInteractiveLoftElements(width, height) {
  loftElements.metronomeTime += 0.016;

  const railY = height * 0.36;
  const nodePositions = [0.24, 0.42, 0.60, 0.78].map((position) => width * position);

  context.strokeStyle = "#d7bd78";
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(nodePositions[0], railY - 28);
  context.lineTo(nodePositions[3], railY - 28);
  context.stroke();

  nodePositions.forEach((nodeX, index) => {
    const active = index === cadence.targetNode;
    context.fillStyle = active ? "#f1dca8" : ["#c75a4d", "#5e8a75", "#80629f", "#d4a84f"][index];
    context.beginPath();
    context.arc(nodeX, railY - 28, active ? 11 : 9, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#f1dca8";
    context.font = "700 11px Arial";
    context.textAlign = "center";
    context.fillText(String(index + 1), nodeX, railY - 44);
  });

  drawPendulumWeight(
    width * loftElements.weightA.xPercent / 100,
    height * loftElements.weightA.yPercent,
    height,
    "#c75a4d",
    loftElements.metronomeTime
  );
  drawPendulumWeight(
    width * loftElements.weightB.xPercent / 100,
    height * loftElements.weightB.yPercent,
    height,
    "#5e8a75",
    loftElements.metronomeTime + 1.2
  );
  drawPendulumWeight(
    width * loftElements.weightC.xPercent / 100,
    height * loftElements.weightC.yPercent,
    height,
    "#80629f",
    loftElements.metronomeTime + 2.4
  );

  const shuttleBeat = Math.sin(loftElements.metronomeTime * 2.4);
  const shuttleX = width * loftElements.shuttle.xPercent / 100;
  const shuttleY = height * loftElements.shuttle.yPercent + shuttleBeat * 5;
  drawShuttleMetronome(shuttleX, shuttleY, shuttleBeat);
}

function drawPendulumWeight(x, y, height, color, time) {
  const pivotY = height * 0.09;
  const sway = Math.sin(time * 1.6) * 18;
  const weightX = x + sway;
  const weightY = y;

  context.strokeStyle = "#d7bd78";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(x, pivotY);
  context.lineTo(weightX, weightY - 18);
  context.stroke();

  context.fillStyle = "#4a3021";
  context.beginPath();
  context.arc(weightX, weightY - 18, 7, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = color;
  context.beginPath();
  context.moveTo(weightX - 15, weightY - 10);
  context.lineTo(weightX + 15, weightY - 10);
  context.lineTo(weightX + 10, weightY + 22);
  context.lineTo(weightX - 10, weightY + 22);
  context.closePath();
  context.fill();

  context.strokeStyle = "#f1dca8";
  context.lineWidth = 2;
  context.stroke();
  loftElements._lastSwing = sway;
}

function drawShuttleMetronome(x, y, direction) {
  context.save();
  context.translate(x, y);
  context.rotate(direction * 0.08);

  context.fillStyle = "#5a3827";
  context.fillRect(-34, -5, 68, 10);
  context.fillStyle = direction >= 0 ? "#d4a84f" : "#80629f";
  context.beginPath();
  context.moveTo(-34, -5);
  context.lineTo(-46, 0);
  context.lineTo(-34, 5);
  context.closePath();
  context.moveTo(34, -5);
  context.lineTo(46, 0);
  context.lineTo(34, 5);
  context.closePath();
  context.fill();

  context.fillStyle = "#edcf87";
  context.beginPath();
  context.arc(0, 0, 5, 0, Math.PI * 2);
  context.fill();
  context.restore();

  context.strokeStyle = "rgba(241, 220, 168, 0.55)";
  context.lineWidth = 2;
  context.setLineDash([6, 8]);
  context.beginPath();
  context.moveTo(x - 58, y);
  context.lineTo(x - 48, y);
  context.moveTo(x + 48, y);
  context.lineTo(x + 58, y);
  context.stroke();
  context.setLineDash([]);
}

function drawSpool(x, y, variant) {
  context.save();
  context.translate(x, y);
  const colors = ["#c75a4d", "#5e8a75", "#d4a84f", "#80629f"];
  context.fillStyle = "#7a5034";
  context.fillRect(-10, -9, 20, 18);
  context.fillStyle = colors[variant % colors.length];
  context.beginPath();
  context.ellipse(0, -5, 13, 5, 0, 0, Math.PI * 2);
  context.ellipse(0, 5, 13, 5, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

window.addEventListener("keydown", (event) => {
  if (event.code === "KeyR" && raceState.status !== "playing") {
    event.preventDefault();
    if (raceState.status === "won" && raceState.level === 1) loadLevel(2);
    else if (raceState.status === "won") {
      raceState.score = 0;
      loadLevel(1);
    } else loadLevel(raceState.level);
  }
  if (
    event.code === "ArrowUp" ||
    event.code === "ArrowDown" ||
    event.code === "ArrowLeft" ||
    event.code === "ArrowRight"
  ) {
    event.preventDefault();
  }
  keys.add(event.code);
});

window.addEventListener("keyup", (event) => {
  keys.delete(event.code);
});

window.addEventListener("blur", () => keys.clear());
window.addEventListener("resize", () => {
  resizeCanvas();
  drawEnvironment();
});

const weightAInput = document.getElementById("weight-a-position");
const weightBInput = document.getElementById("weight-b-position");
const weightCInput = document.getElementById("weight-c-position");
const shuttleInput = document.getElementById("shuttle-position");

weightAInput.addEventListener("input", () => {
  if (emp.active && emp.lockedSwitch === "weight-a") return;
  setWeightNode(loftElements.weightA, Number(weightAInput.value), weightAInput);
});

weightBInput.addEventListener("input", () => {
  if (emp.active && emp.lockedSwitch === "weight-b") return;
  setWeightNode(loftElements.weightB, Number(weightBInput.value), weightBInput);
});

weightCInput.addEventListener("input", () => {
  if (emp.active && emp.lockedSwitch === "weight-c") return;
  setWeightNode(loftElements.weightC, Number(weightCInput.value), weightCInput);
});

shuttleInput.addEventListener("input", () => {
  loftElements.shuttle.xPercent = Number(shuttleInput.value);
});

function setWeightNode(weight, node, input) {
  if (emp.active) {
    const switchKey = input.id === "weight-a-position" ? "weight-a" :
      input.id === "weight-b-position" ? "weight-b" :
      input.id === "weight-c-position" ? "weight-c" : null;
    if (switchKey === emp.lockedSwitch) return;
  }

  weight.node = Math.max(0, Math.min(3, Math.round(node)));
  weight.xPercent = [24, 42, 60, 78][weight.node];
  input.value = String(weight.node);

  loftElements.lastUsedSwitch = input.id === "weight-a-position" ? "weight-a" :
    input.id === "weight-b-position" ? "weight-b" :
    input.id === "weight-c-position" ? "weight-c" : loftElements.lastUsedSwitch;
}

function canvasPoint(event) {
  const bounds = canvas.getBoundingClientRect();
  return {
    x: event.clientX - bounds.left,
    y: event.clientY - bounds.top,
  };
}

canvas.addEventListener("pointerdown", (event) => {
  const point = canvasPoint(event);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const targets = [
    { element: loftElements.weightA, x: width * loftElements.weightA.xPercent / 100, y: height * loftElements.weightA.yPercent },
    { element: loftElements.weightB, x: width * loftElements.weightB.xPercent / 100, y: height * loftElements.weightB.yPercent },
    { element: loftElements.weightC, x: width * loftElements.weightC.xPercent / 100, y: height * loftElements.weightC.yPercent },
    { element: loftElements.shuttle, x: width * loftElements.shuttle.xPercent / 100, y: height * loftElements.shuttle.yPercent },
  ];

  targets.forEach((target) => {
    target.element.dragging = false;
  });

  const hit = targets.find((target) => Math.hypot(point.x - target.x, point.y - target.y) <= 38);
  if (hit) {
    const switchKey = hit.element === loftElements.weightA ? "weight-a" :
      hit.element === loftElements.weightB ? "weight-b" :
      hit.element === loftElements.weightC ? "weight-c" : null;
    if (emp.active && switchKey === emp.lockedSwitch) return;
    hit.element.dragging = true;
    canvas.setPointerCapture(event.pointerId);
  }
});

canvas.addEventListener("pointermove", (event) => {
  const point = canvasPoint(event);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  let dragged = false;

  [loftElements.weightA, loftElements.weightB, loftElements.weightC, loftElements.shuttle].forEach((element) => {
    if (!element.dragging) return;
    const switchKey = element === loftElements.weightA ? "weight-a" :
      element === loftElements.weightB ? "weight-b" :
      element === loftElements.weightC ? "weight-c" : null;
    if (emp.active && switchKey === emp.lockedSwitch) return;
    dragged = true;

    if (element === loftElements.shuttle) {
      element.xPercent = Math.max(8, Math.min(92, point.x / width * 100));
      element.yPercent = Math.max(0.12, Math.min(0.78, point.y / height));
      shuttleInput.value = String(Math.round(element.xPercent));
    } else {
      element.xPercent = Math.max(24, Math.min(78, point.x / width * 100));
    }
  });

  if (!dragged) {
    const targets = [
      { x: width * loftElements.weightA.xPercent / 100, y: height * loftElements.weightA.yPercent },
      { x: width * loftElements.weightB.xPercent / 100, y: height * loftElements.weightB.yPercent },
      { x: width * loftElements.weightC.xPercent / 100, y: height * loftElements.weightC.yPercent },
      { x: width * loftElements.shuttle.xPercent / 100, y: height * loftElements.shuttle.yPercent },
    ];
    canvas.style.cursor = targets.some((target) => Math.hypot(point.x - target.x, point.y - target.y) <= 38)
      ? "grab"
      : "default";
  } else {
    canvas.style.cursor = "grabbing";
  }
});

canvas.addEventListener("pointerup", (event) => {
  [loftElements.weightA, loftElements.weightB, loftElements.weightC, loftElements.shuttle].forEach((element) => {
    if (!emp.active && element.dragging && element !== loftElements.shuttle) {
      const node = [24, 42, 60, 78].reduce((nearest, position, index) =>
        Math.abs(position - element.xPercent) < Math.abs([24, 42, 60, 78][nearest] - element.xPercent) ? index : nearest, 0);
      setWeightNode(
        element,
        node,
        element === loftElements.weightA ? weightAInput :
        element === loftElements.weightB ? weightBInput : weightCInput
      );
    }
    element.dragging = false;
  });
  canvas.style.cursor = "default";
  if (canvas.hasPointerCapture(event.pointerId)) {
    canvas.releasePointerCapture(event.pointerId);
  }
});

canvas.addEventListener("pointercancel", () => {
  loftElements.weightA.dragging = false;
  loftElements.weightB.dragging = false;
  loftElements.weightC.dragging = false;
  loftElements.shuttle.dragging = false;
  canvas.style.cursor = "default";
});

document.getElementById("restart-button").addEventListener("click", () => {
  if (raceState.status === "won" && raceState.level === 1) {
    loadLevel(2);
  } else if (raceState.status === "won") {
    raceState.score = 0;
    loadLevel(1);
  } else {
    if (raceState.level === 1) raceState.score = 0;
    loadLevel(raceState.level);
  }
});

let previousTime = 0;

function gameLoop(currentTime) {
  const deltaTime = Math.min((currentTime - previousTime) / 1000 || 0, 0.05);
  previousTime = currentTime;
  platformTime += deltaTime * raceState.tempoScale;
  if (raceState.status === "playing") {
    raceState.countdown = Math.max(0, raceState.countdown - deltaTime);
  }
  updateCadence(deltaTime);
  updateEmp(deltaTime);

  updatePlayer(deltaTime);
  updateRaceProgress();
  drawEnvironment();
  requestAnimationFrame(gameLoop);
}

resizeCanvas();
drawEnvironment();
updateHud();
requestAnimationFrame(gameLoop);
