const http = require('http');

function getNavHTML(activePage) {
  return `
    <style>
      .os-taskbar {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 48px;
        background: #252526;
        border-bottom: 1px solid #3c3c3c;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 20px;
        box-sizing: border-box;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.4);
        z-index: 1000;
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      }
      .os-brand {
        font-weight: 700;
        font-size: 1rem;
        color: #e0e0e0;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .os-apps {
        display: flex;
        gap: 8px;
      }
      .os-link {
        color: #cccccc;
        text-decoration: none;
        font-size: 0.9rem;
        font-weight: 600;
        padding: 6px 14px;
        border-radius: 6px;
        background: #333337;
        border: 1px solid transparent;
        transition: all 0.15s ease;
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .os-link:hover {
        background: #3e3e42;
        color: #ffffff;
      }
      .os-link.active {
        background: #007acc;
        color: #ffffff;
        border-color: #3794ff;
      }
      body {
        padding-top: 48px;
        box-sizing: border-box;
      }
    </style>
    <nav class="os-taskbar">
      <div class="os-brand">MiniOS Arcade & Tools</div>
      <div class="os-apps">
        <a href="/" class="os-link ${activePage === 'snake' ? 'active' : ''}">Snake</a>
        <a href="/minesweeper" class="os-link ${activePage === 'minesweeper' ? 'active' : ''}">Minesweeper</a>
      </div>
    </nav>
  `;
}

const snakeHTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Snake Game</title>
  <style>
    body {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100vh;
      margin: 0;
      background-color: #1a1a1a;
      color: #fff;
      font-family: sans-serif;
    }
    canvas {
      border: 2px solid #555;
      background-color: #000;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
    }
  </style>
</head>
<body>
  ${getNavHTML('snake')}
  <h2>Score: <span id="score">0</span> | Mode: Invincible</h2>
  <canvas id="game" width="400" height="400"></canvas>

  <script>
    const canvas = document.getElementById('game');
    const ctx = canvas.getContext('2d');
    const scoreEl = document.getElementById('score');

    const grid = 20;
    const tileCount = canvas.width / grid;
    const foodSpawnAmount = 2;

    let snake = [{ x: 10, y: 10 }];
    let foods = [];
    let dx = 0;
    let dy = 0;
    let score = 0;
    let changingDirection = false;
    let gameLoopTimeout;

    // Spawn initial food
    function spawnFood() {
      while (foods.length < foodSpawnAmount) {
        const newFood = {
          x: Math.floor(Math.random() * tileCount),
          y: Math.floor(Math.random() * tileCount)
        };
        foods.push(newFood);
      }
    }

    // 1. Fast, smooth movement and rendering loop
    function main() {
      changingDirection = false;

      gameLoopTimeout = setTimeout(() => {
        moveSnake();
        clearCanvas();
        drawFood();
        drawSnake();
        main();
      }, 120);
    }

    function moveSnake() {
      if (dx === 0 && dy === 0) return;

      // Wrap around walls seamlessly (Invincible to walls)
      let nextX = (snake[0].x + dx + tileCount) % tileCount;
      let nextY = (snake[0].y + dy + tileCount) % tileCount;

      const head = { x: nextX, y: nextY };
      snake.unshift(head);

      // Check if snake ate any food
      const eatenIndex = foods.findIndex(f => f.x === head.x && f.y === head.y);
      if (eatenIndex !== -1) {
        score += 10;
        scoreEl.textContent = score;
        foods.splice(eatenIndex, 1);
        spawnFood();
      } else {
        snake.pop();
      }
      // Self-collision check omitted so you are invincible to your own body too
    }

    function clearCanvas() {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    function drawFood() {
      ctx.fillStyle = '#ff4d4d';
      foods.forEach(food => {
        ctx.fillRect(food.x * grid, food.y * grid, grid - 2, grid - 2);
      });
    }

    function drawSnake() {
      snake.forEach((part, index) => {
        ctx.fillStyle = index === 0 ? '#4ade80' : '#22c55e';
        ctx.fillRect(part.x * grid, part.y * grid, grid - 2, grid - 2);
      });
    }

    document.addEventListener('keydown', (e) => {
      if (changingDirection) return;

      const key = e.key;
      const goingUp = dy === -1;
      const goingDown = dy === 1;
      const goingRight = dx === 1;
      const goingLeft = dx === -1;

      if ((key === 'ArrowLeft' || key === 'a') && !goingRight) {
        dx = -1; dy = 0; changingDirection = true;
      } else if ((key === 'ArrowUp' || key === 'w') && !goingDown) {
        dx = 0; dy = -1; changingDirection = true;
      } else if ((key === 'ArrowRight' || key === 'd') && !goingLeft) {
        dx = 1; dy = 0; changingDirection = true;
      } else if ((key === 'ArrowDown' || key === 's') && !goingUp) {
        dx = 0; dy = 1; changingDirection = true;
      }
    });

    spawnFood();
    main();
  </script>
</body>
</html>



`;

const minesweeperHTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Minesweeper</title>
  <style>
    body {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      margin: 0;
      padding: 20px;
      box-sizing: border-box;
      background-color: #1a1a1a;
      color: #fff;
      font-family: sans-serif;
    }
    .controls {
      display: flex;
      gap: 15px;
      align-items: center;
      margin-bottom: 15px;
      font-size: 1.1rem;
      flex-wrap: wrap;
      justify-content: center;
    }
    select, button {
      padding: 6px 12px;
      font-size: 1rem;
      cursor: pointer;
      background: #333;
      color: #fff;
      border: 1px solid #555;
      border-radius: 4px;
    }
    select:hover, button:hover {
      background: #444;
    }
    #board {
      display: grid;
      gap: 2px;
      background-color: #555;
      border: 2px solid #555;
      user-select: none;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
    }
    .cell {
      width: var(--cell-size, 36px);
      height: var(--cell-size, 36px);
      background-color: #2c2c2c;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
      font-size: var(--font-size, 1.1rem);
      cursor: pointer;
    }
    .cell:hover:not(.revealed) {
      background-color: #3a3a3a;
    }
    .cell.revealed {
      background-color: #121212;
      cursor: default;
    }
    .cell.mine {
      background-color: #d32f2f;
    }
    .n1 { color: #2196F3; }
    .n2 { color: #4CAF50; }
    .n3 { color: #FF5252; }
    .n4 { color: #9C27B0; }
    .n5 { color: #FF9800; }
    .n6 { color: #00BCD4; }
    .n7 { color: #E91E63; }
    .n8 { color: #9E9E9E; }
  </style>
</head>
<body>

  <div class="controls">
    <select id="difficulty" onchange="initGame()">
      <option value="beginner">Beginner (9×9)</option>
      <option value="intermediate" selected>Intermediate (16×16)</option>
      <option value="expert">Expert (16×30)</option>
    </select>
    <span>Mines: <strong id="mine-count">40</strong></span>
    <button onclick="initGame()">Reset</button>
  </div>

  <div id="board"></div>
  <p style="color: #888; font-size: 0.9rem; margin-top: 15px;">Left-click to reveal • Right-click to flag</p>

  <script>
    const LEVELS = {
      beginner: { rows: 9, cols: 9, mines: 10, cellSize: '36px', fontSize: '1.1rem', minOpen: 12 },
      intermediate: { rows: 16, cols: 16, mines: 40, cellSize: '30px', fontSize: '1rem', minOpen: 20 },
      expert: { rows: 16, cols: 30, mines: 99, cellSize: '26px', fontSize: '0.9rem', minOpen: 25 }
    };

    let rows = 16, cols = 16, totalMines = 40, minOpenArea = 20;
    let board = [], gameOver = false, flags = 0, firstClick = true;

    const boardEl = document.getElementById('board');
    const mineCountEl = document.getElementById('mine-count');
    const difficultyEl = document.getElementById('difficulty');

    function initGame() {
      const config = LEVELS[difficultyEl.value];
      rows = config.rows;
      cols = config.cols;
      totalMines = config.mines;
      minOpenArea = config.minOpen;

      
      boardEl.style.gridTemplateColumns = 'repeat(' + cols + ', ' + config.cellSize + ')';

      boardEl.style.setProperty('--cell-size', config.cellSize);
      boardEl.style.setProperty('--font-size', config.fontSize);

      board = [];
      gameOver = false;
      firstClick = true;
      flags = 0;
      mineCountEl.textContent = totalMines;
      boardEl.innerHTML = '';

      for (let r = 0; r < rows; r++) {
        board[r] = [];
        for (let c = 0; c < cols; c++) {
          const el = document.createElement('div');
          el.className = 'cell';
          el.addEventListener('click', () => revealCell(r, c));
          el.addEventListener('contextmenu', e => {
            e.preventDefault();
            toggleFlag(r, c);
          });
          boardEl.appendChild(el);
          board[r][c] = { mine: false, revealed: false, flagged: false, count: 0, el };
        }
      }
    }

    function generateMines(safeR, safeC) {
      let attempts = 0;
      while (attempts < 500) {
        attempts++;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            board[r][c].mine = false;
            board[r][c].count = 0;
          }
        }

        let placed = 0;
        while (placed < totalMines) {
          const r = Math.floor(Math.random() * rows);
          const c = Math.floor(Math.random() * cols);
          // Keep the 3x3 area around the first click completely mine-free
          if (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1) continue;
          if (!board[r][c].mine) {
            board[r][c].mine = true;
            placed++;
          }
        }

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if (board[r][c].mine) continue;
            let count = 0;
            for (let dr = -1; dr <= 1; dr++) {
              for (let dc = -1; dc <= 1; dc++) {
                const nr = r + dr, nc = c + dc;
                if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && board[nr][nc].mine) count++;
              }
            }
            board[r][c].count = count;
          }
        }

        // Verify the opening cascade meets the minimum size threshold
        if (simulateOpeningSize(safeR, safeC) >= minOpenArea) {
          break;
        }
      }
    }

    function simulateOpeningSize(startR, startC) {
      const visited = Array.from({ length: rows }, () => Array(cols).fill(false));
      const queue = [[startR, startC]];
      visited[startR][startC] = true;
      let count = 0;

      while (queue.length > 0) {
        const [r, c] = queue.shift();
        count++;
        if (board[r][c].count === 0) {
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = r + dr, nc = c + dc;
              if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !visited[nr][nc] && !board[nr][nc].mine) {
                visited[nr][nc] = true;
                queue.push([nr, nc]);
              }
            }
          }
        }
      }
      return count;
    }

    function toggleFlag(r, c) {
      if (gameOver || board[r][c].revealed) return;
      const cell = board[r][c];
      cell.flagged = !cell.flagged;
      cell.el.textContent = cell.flagged ? '🚩' : '';
      flags += cell.flagged ? 1 : -1;
      mineCountEl.textContent = totalMines - flags;
    }

    function revealCell(r, c) {
      if (gameOver || board[r][c].revealed || board[r][c].flagged) return;
      if (firstClick) {
        firstClick = false;
        generateMines(r, c);
      }

      const cell = board[r][c];
      cell.revealed = true;
      cell.el.classList.add('revealed');

      if (cell.mine) {
        cell.el.classList.add('mine');
        cell.el.textContent = '💣';
        endGame(false);
        return;
      }

      if (cell.count > 0) {
        cell.el.textContent = cell.count;
        cell.el.classList.add('n' + cell.count);
      } else {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) revealCell(nr, nc);
          }
        }
      }
      checkWin();
    }

    function checkWin() {
      let revealedCount = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (board[r][c].revealed) revealedCount++;
        }
      }
      if (revealedCount === rows * cols - totalMines) endGame(true);
    }

    function endGame(won) {
      gameOver = true;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (board[r][c].mine && !board[r][c].flagged) {
            board[r][c].el.textContent = '💣';
            board[r][c].el.classList.add('revealed');
          }
        }
      }
      setTimeout(() => {
        alert(won ? 'You Win! 🎉' : 'Game Over! You hit a mine. 💥');
        initGame();
      }, 50);
    }

    initGame();
  </script>
</body>
</html>

`;

const minesweeperGODMODEHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Minesweeper</title>
  <style>
    body {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      margin: 0;
      padding: 20px;
      box-sizing: border-box;
      background-color: #1a1a1a;
      color: #fff;
      font-family: sans-serif;
    }
    .controls {
      display: flex;
      gap: 15px;
      align-items: center;
      margin-bottom: 15px;
      font-size: 1.1rem;
      flex-wrap: wrap;
      justify-content: center;
    }
    select, button {
      padding: 6px 12px;
      font-size: 1rem;
      cursor: pointer;
      background: #333;
      color: #fff;
      border: 1px solid #555;
      border-radius: 4px;
    }
    select:hover, button:hover { background: #444; }
    button.active {
      background: #b71c1c;
      border-color: #ff5252;
      font-weight: bold;
    }
    #board {
      display: grid;
      gap: 2px;
      background-color: #555;
      border: 2px solid #555;
      user-select: none;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
    }
    .cell {
      width: var(--cell-size, 36px);
      height: var(--cell-size, 36px);
      background-color: #2c2c2c;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
      font-size: var(--font-size, 1.1rem);
      cursor: pointer;
    }
    .cell:hover:not(.revealed) { background-color: #3a3a3a; }
    .cell.revealed { background-color: #121212; cursor: default; }
    .cell.mine { background-color: #d32f2f; }
    /* Godmode X-Ray highlight */
    .godmode-active .cell.is-mine:not(.revealed) {
      background-color: rgba(211, 47, 47, 0.25);
      box-shadow: inset 0 0 0 1px rgba(255, 82, 82, 0.5);
    }
    .n1 { color: #2196F3; }
    .n2 { color: #4CAF50; }
    .n3 { color: #FF5252; }
    .n4 { color: #9C27B0; }
    .n5 { color: #FF9800; }
    .n6 { color: #00BCD4; }
    .n7 { color: #E91E63; }
    .n8 { color: #9E9E9E; }
  </style>
</head>
<body>
  ${typeof getNavHTML === 'function' ? getNavHTML('minesweeper') : ''}
  <div class="controls">
    <select id="difficulty" onchange="initGame()">
      <option value="beginner">Beginner (9×9)</option>
      <option value="intermediate" selected>Intermediate (16×16)</option>
      <option value="expert">Expert (16×30)</option>
    </select>
    <span>Mines: <strong id="mine-count">40</strong></span>
    <button onclick="initGame()">Reset</button>
    <button id="godmode-btn" onclick="toggleGodmode()">Godmode: OFF</button>
  </div>
  <div id="board"></div>
  <p style="color: #888; font-size: 0.9rem; margin-top: 15px;">Left-click to reveal • Right-click to flag</p>

  <script>
    const LEVELS = {
      beginner: { rows: 9, cols: 9, mines: 10, cellSize: '36px', fontSize: '1.1rem' },
      intermediate: { rows: 16, cols: 16, mines: 40, cellSize: '30px', fontSize: '1rem' },
      expert: { rows: 16, cols: 30, mines: 99, cellSize: '26px', fontSize: '0.9rem' }
    };

    let rows = 16, cols = 16, totalMines = 40;
    let board = [], gameOver = false, flags = 0, godmode = false;
    const boardEl = document.getElementById('board');
    const mineCountEl = document.getElementById('mine-count');
    const difficultyEl = document.getElementById('difficulty');
    const godmodeBtn = document.getElementById('godmode-btn');

    function toggleGodmode() {
      godmode = !godmode;
      godmodeBtn.textContent = godmode ? 'Godmode: ON' : 'Godmode: OFF';
      godmodeBtn.classList.toggle('active', godmode);
      boardEl.classList.toggle('godmode-active', godmode);
    }

    function initGame() {
      const config = LEVELS[difficultyEl.value];
      rows = config.rows;
      cols = config.cols;
      totalMines = config.mines;

      boardEl.style.gridTemplateColumns = \`repeat(\${cols}, \${config.cellSize})\`;
      boardEl.style.setProperty('--cell-size', config.cellSize);
      boardEl.style.setProperty('--font-size', config.fontSize);

      board = [];
      gameOver = false;
      flags = 0;
      mineCountEl.textContent = totalMines;
      boardEl.innerHTML = '';

      for (let r = 0; r < rows; r++) {
        board[r] = [];
        for (let c = 0; c < cols; c++) {
          const el = document.createElement('div');
          el.className = 'cell';
          el.addEventListener('click', () => revealCell(r, c));
          el.addEventListener('contextmenu', e => {
            e.preventDefault();
            toggleFlag(r, c);
          });
          boardEl.appendChild(el);
          board[r][c] = { mine: false, revealed: false, flagged: false, count: 0, el };
        }
      }

      let placed = 0;
      while (placed < totalMines) {
        const r = Math.floor(Math.random() * rows);
        const c = Math.floor(Math.random() * cols);
        if (!board[r][c].mine) {
          board[r][c].mine = true;
          board[r][c].el.classList.add('is-mine');
          placed++;
        }
      }

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (board[r][c].mine) continue;
          let count = 0;
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = r + dr, nc = c + dc;
              if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && board[nr][nc].mine) count++;
            }
          }
          board[r][c].count = count;
        }
      }
    }

    function toggleFlag(r, c) {
      if (gameOver || board[r][c].revealed) return;
      const cell = board[r][c];
      cell.flagged = !cell.flagged;
      cell.el.textContent = cell.flagged ? '🚩' : '';
      flags += cell.flagged ? 1 : -1;
      mineCountEl.textContent = totalMines - flags;
    }

    function revealCell(r, c) {
      if (gameOver || board[r][c].revealed || board[r][c].flagged) return;
      const cell = board[r][c];

      if (cell.mine) {
        if (godmode) {
          // Auto-flag the mine instead of losing
          toggleFlag(r, c);
          return;
        }
        cell.revealed = true;
        cell.el.classList.add('revealed', 'mine');
        cell.el.textContent = '💣';
        endGame(false);
        return;
      }

      cell.revealed = true;
      cell.el.classList.add('revealed');

      if (cell.count > 0) {
        cell.el.textContent = cell.count;
        cell.el.classList.add('n' + cell.count);
      } else {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) revealCell(nr, nc);
          }
        }
      }
      checkWin();
    }

    function checkWin() {
      let revealedCount = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (board[r][c].revealed) revealedCount++;
        }
      }
      if (revealedCount === rows * cols - totalMines) endGame(true);
    }

    function endGame(won) {
      gameOver = true;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (board[r][c].mine && !board[r][c].flagged) {
            board[r][c].el.textContent = '💣';
            board[r][c].el.classList.add('revealed');
          }
        }
      }
      setTimeout(() => {
        alert(won ? 'You Win! 🎉' : 'Game Over! You hit a mine. 💥');
        initGame();
      }, 50);
    }

    initGame();
  </script>
</body>
</html>`;

const paintGameHTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Simple Paint App</title>
  <style>
    body {
      font-family: system-ui, -apple-system, sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      background-color: #f4f4f9;
      margin: 0;
      padding: 20px;
    }
    .toolbar {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      align-items: center;
      background: #ffffff;
      padding: 12px 20px;
      border-radius: 8px;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
      margin-bottom: 16px;
    }
    .toolbar label {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 14px;
      font-weight: 500;
    }
    button {
      padding: 6px 12px;
      font-size: 14px;
      cursor: pointer;
      border: 1px solid #ccc;
      border-radius: 4px;
      background: #fff;
    }
    button.active {
      background: #007bff;
      color: #fff;
      border-color: #007bff;
    }
    canvas {
      background: #ffffff;
      border: 2px solid #333;
      border-radius: 4px;
      cursor: crosshair;
      touch-action: none; /* Prevents scrolling while drawing on touchscreens */
    }
  </style>
</head>
<body>

  <div class="toolbar">
    <label>Color: <input type="color" id="colorPicker" value="#000000"></label>
    <label>Size: <input type="range" id="brushSize" min="1" max="50" value="5"></label>
    <button id="penBtn" class="active">Pen</button>
    <button id="eraserBtn">Eraser</button>
    <button id="clearBtn">Clear</button>
    <button id="saveBtn">Download PNG</button>
  </div>

  <canvas id="paintCanvas" width="800" height="500"></canvas>

  <script>
    const canvas = document.getElementById('paintCanvas');
    const ctx = canvas.getContext('2d');
    const colorPicker = document.getElementById('colorPicker');
    const brushSize = document.getElementById('brushSize');
    const penBtn = document.getElementById('penBtn');
    const eraserBtn = document.getElementById('eraserBtn');
    const clearBtn = document.getElementById('clearBtn');
    const saveBtn = document.getElementById('saveBtn');

    let isDrawing = false;
    let isEraser = false;

    // Fill initial background with white so saved PNGs aren't transparent
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Smooth round line caps
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    function getCoords(e) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }

    canvas.addEventListener('pointerdown', (e) => {
      isDrawing = true;
      const { x, y } = getCoords(e);
      ctx.beginPath();
      ctx.moveTo(x, y);
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!isDrawing) return;
      const { x, y } = getCoords(e);
      ctx.lineWidth = brushSize.value;
      ctx.strokeStyle = isEraser ? '#ffffff' : colorPicker.value;
      ctx.lineTo(x, y);
      ctx.stroke();
    });

    window.addEventListener('pointerup', () => {
      isDrawing = false;
      ctx.closePath();
    });

    penBtn.addEventListener('click', () => {
      isEraser = false;
      penBtn.classList.add('active');
      eraserBtn.classList.remove('active');
    });

    eraserBtn.addEventListener('click', () => {
      isEraser = true;
      eraserBtn.classList.add('active');
      penBtn.classList.remove('active');
    });

    clearBtn.addEventListener('click', () => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    });

    saveBtn.addEventListener('click', () => {
      const link = document.createElement('a');
      link.download = 'drawing.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    });
  </script>

</body>
</html>`;





// Grab the 3rd item in process.argv, or fall back to an environment variable or 3007
const PORT = process.argv[2] || process.env.PORT || 3007;

http.createServer((req, res) => {
  const parsedURL = new URL(req.url, `http://${req.headers.host}`);

  if (parsedURL.pathname === '/minesweeper') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(minesweeperHTML);
  } else if (parsedURL.pathname === '/minesweeperGodmode0001') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(minesweeperGODMODEHtml);
  } else if (parsedURL.pathname === '/paint') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(paintGameHTML);
  } else {
    res.writeHead(404, { 'Content-Type': 'text/html' });
    res.end(snakeHTML);
  } 
}).listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});


