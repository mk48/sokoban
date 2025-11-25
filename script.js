const tileSize = 32;
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

function waitForImageLoad(img) {
  return new Promise((resolve, reject) => {
    if (img.complete) {
      // Already loaded
      resolve(img);
      return;
    }

    // Wait for load
    img.addEventListener("load", () => resolve(img));

    // Handle errors (e.g., broken image URL)
    img.addEventListener("error", (err) => reject(err));
  });
}

// images
const wallImage = new Image(tileSize, tileSize);
wallImage.src = "img/wall.png";

const boxImage = new Image(tileSize, tileSize);
boxImage.src = "img/box.png";

const playerImage = new Image(tileSize, tileSize);
playerImage.src = "img/player.png";

const targetImage = new Image(tileSize, tileSize);
targetImage.src = "img/flower.png";

function tile(v) {
  return { isWall: false, isGoal: false, hasBox: false, isPlayer: false, ...v };
}

/*
" " (space)--An empty space (floor)
"#"--Walls
"."--Target or goal square
"$"--Box
"*"--Box on a goal area
"@"--You (the player)
"+"--You standing on a goal square.
*/

let levelCollection = [
  [
    "########",
    "#   @  #",
    "# $    #",
    "#    $##",
    "###    #",
    "# .   .#",
    "#      #",
    "########",
  ],
  [
    "    ####",
    "### #  #",
    "#.###$ #",
    "# $  $ #",
    "# ..$ .#",
    "#  #+$ #",
    "####  ##",
    "   ####",
  ],
  [
    "#######",
    "#  #  #",
    "#  # .##",
    "#  $$  #",
    "##$* * #",
    "#  @# ##",
    "# ..  #",
    "#######",
  ],
  [
    "########",
    "#.  #  #",
    "# #$   #",
    "#.$@*#.#",
    "# #$$  #",
    "# #   ##",
    "#   .##",
    "######",
  ],
  [
    "#######",
    "#  #@ ####",
    "#  $$$   #",
    "#     .$ #",
    "#  ### *##",
    "#### # ..#",
    "     ##. #",
    "      ####",
  ],
];

let currentLevelIdx = 0;
const savedLevel = localStorage.getItem("level");
if (savedLevel) {
  currentLevelIdx = parseInt(savedLevel) - 1;
}
document.getElementById("levelHeading").textContent =
  `Level ${currentLevelIdx + 1}`;
let levelDesign = levelCollection[currentLevelIdx];

function parseLevelDesign(ld) {
  return ld.map((row) =>
    row.split("").map((ch) => {
      if (ch === "#") return tile({ isWall: true });
      if (ch === "@") return tile({ isPlayer: true });
      if (ch === ".") return tile({ isGoal: true });
      if (ch === "$") return tile({ hasBox: true });
      if (ch === "*") return tile({ hasBox: true, isGoal: true });
      if (ch === "+") return tile({ isPlayer: true, isGoal: true });
      return tile({}); // floor / empty
    }),
  );
}

// Convert character map into level array of tile() objects
let level = parseLevelDesign(levelDesign);

// starting position
// Find Y (row) containing the player
let playerY = level.findIndex((row) => row.some((cell) => cell.isPlayer));
// Find X (column) in that row
let playerX = level[playerY].findIndex((cell) => cell.isPlayer);

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < level.length; y++) {
    for (let x = 0; x < level[y].length; x++) {
      const t = level[y][x];

      // floor
      // ctx.fillStyle = "#cccccc";
      // ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
      // ctx.strokeRect(x * tileSize, y * tileSize, tileSize, tileSize);

      // wall
      if (t.isWall) {
        // ctx.fillStyle = "#444";
        // ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
        ctx.drawImage(
          wallImage,
          x * tileSize,
          y * tileSize,
          tileSize,
          tileSize,
        );
      }

      // player
      if (t.isPlayer) {
        // ctx.fillStyle = "blue";
        // ctx.beginPath();
        // ctx.arc(x * tileSize + 20, y * tileSize + 20, 12, 0, Math.PI * 2);
        // ctx.fill();
        ctx.drawImage(
          playerImage,
          x * tileSize,
          y * tileSize,
          tileSize,
          tileSize,
        );
      }

      // box
      if (t.hasBox) {
        // ctx.fillStyle = "brown";
        // ctx.fillRect(x * tileSize + 5, y * tileSize + 5, 30, 30);
        ctx.drawImage(boxImage, x * tileSize, y * tileSize, tileSize, tileSize);
      }

      // goal
      if (t.isGoal) {
        // ctx.fillStyle = "gold";
        // ctx.beginPath();
        // ctx.arc(x * tileSize + 20, y * tileSize + 20, 8, 0, Math.PI * 2);
        // ctx.fill();
        ctx.drawImage(
          targetImage,
          x * tileSize + 5,
          y * tileSize + 5,
          tileSize - 10,
          tileSize - 10,
        );
      }
    }
  }
}

// is win or not
function checkWin() {
  for (let y = 0; y < level.length; y++) {
    for (let x = 0; x < level[y].length; x++) {
      if (level[y][x].isGoal && !level[y][x].hasBox) return false;
    }
  }
  return true;
}

function move(dx, dy) {
  let nx = playerX + dx;
  let ny = playerY + dy;

  let next = level[ny][nx];

  if (next.isWall) return; // cannot move into wall

  if (next.hasBox) {
    // tile beyond the box
    let bx = nx + dx;
    let by = ny + dy;
    let beyond = level[by][bx];

    // cannot push into wall or another box
    if (beyond.isWall || beyond.hasBox) return;

    // push box
    beyond.hasBox = true;
    next.hasBox = false;
  }

  // move player
  level[playerY][playerX].isPlayer = false;
  next.isPlayer = true;
  playerX = nx;
  playerY = ny;

  draw();

  if (checkWin()) {
    setTimeout(() => moveNextLevel(), 50);
  }
}

function resetGame() {
  document.getElementById("levelHeading").textContent =
    `Level ${currentLevelIdx + 1}`;

  level = parseLevelDesign(levelDesign);
  playerY = level.findIndex((row) => row.some((cell) => cell.isPlayer));
  playerX = level[playerY].findIndex((cell) => cell.isPlayer);
  draw();
}

function moveNextLevel() {
  const currentLevel = currentLevelIdx + 1;

  alert("Level " + currentLevel + " completed!");

  if (levelCollection.length <= currentLevelIdx) {
    alert("Finished all levels!");
    return;
  }

  localStorage.setItem("level", (currentLevel + 1).toString());

  currentLevelIdx++;
  levelDesign = levelCollection[currentLevelIdx];
  resetGame();
}

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") move(-1, 0);
  if (e.key === "ArrowRight") move(1, 0);
  if (e.key === "ArrowUp") move(0, -1);
  if (e.key === "ArrowDown") move(0, 1);
});

document.getElementById("upBtn").onclick = () => move(0, -1);
document.getElementById("downBtn").onclick = () => move(0, 1);
document.getElementById("leftBtn").onclick = () => move(-1, 0);
document.getElementById("rightBtn").onclick = () => move(1, 0);

async function start() {
  try {
    await waitForImageLoad(wallImage);
    await waitForImageLoad(boxImage);
    await waitForImageLoad(playerImage);
    await waitForImageLoad(targetImage);
    draw();
  } catch (err) {
    console.error("Image failed to load:", err);
  }
}
start();
