// Navigation & UI State
const homeView = document.getElementById('home-view');
const gamePlayer = document.getElementById('game-player');
const gameTitle = document.getElementById('current-game-title');
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('game-score');
const gameOverScreen = document.getElementById('game-over-screen');
const finalScoreEl = document.getElementById('final-score');
const controlsHint = document.getElementById('controls-hint');
const gameOverTextEl = document.getElementById('game-over-text');

let currentGameId = null;
let gameLoopId = null;
let customIntervalId = null;
let score = 0;
let difficulty = 'beginner';

// Global inputs
let keys = {};
document.addEventListener('keydown', (e) => { keys[e.key] = true; });
document.addEventListener('keyup', (e) => { keys[e.key] = false; });

window.setDifficulty = function(level) {
    difficulty = level;
    document.getElementById('diff-beginner').classList.remove('active');
    document.getElementById('diff-intermediate').classList.remove('active');
    document.getElementById('diff-expert').classList.remove('active');
    document.getElementById('diff-' + level).classList.add('active');
    
    // Automatically restart game with new difficulty
    if(currentGameId) restartGame();
}

window.openGame = function(gameId) {
    currentGameId = gameId;
    homeView.classList.add('hidden');
    gamePlayer.classList.remove('hidden');
    gameOverScreen.classList.add('hidden');
    gameOverTextEl.innerText = "GAME OVER";
    
    // Clear any previous game states
    if(gameLoopId) cancelAnimationFrame(gameLoopId);
    if(customIntervalId) clearInterval(customIntervalId);
    
    if (gameId === 'snake') {
        setupGame("Cyber Snake", 600, 600, '<i class="fa-solid fa-keyboard"></i> Use Arrow Keys to move');
        startSnake();
    } else if (gameId === 'breakout') {
        setupGame("Neon Breakout", 800, 600, '<i class="fa-solid fa-keyboard"></i> Use Left/Right Arrows to move paddle');
        startBreakout();
    } else if (gameId === 'tictactoe') {
        setupGame("Quantum Tic-Tac-Toe", 600, 600, '<i class="fa-solid fa-computer-mouse"></i> Click cells to play against AI');
        startTicTacToe();
    } else if (gameId === 'shooter') {
        setupGame("Void Shooter", 600, 800, '<i class="fa-solid fa-keyboard"></i> Arrow Keys to move, SPACE to shoot');
        startShooter();
    } else if (gameId === 'pong') {
        setupGame("Neon Pong", 800, 600, '<i class="fa-solid fa-keyboard"></i> Up/Down Arrows to move paddle');
        startPong();
    } else if (gameId === 'flappy') {
        setupGame("Flappy Neon", 800, 600, '<i class="fa-solid fa-keyboard"></i> SPACE or UP Arrow to jump');
        startFlappy();
    } else if (gameId === 'dodge') {
        setupGame("Dodge Block", 600, 800, '<i class="fa-solid fa-keyboard"></i> Left/Right Arrows to dodge');
        startDodge();
    }
}

function setupGame(title, w, h, hintHTML) {
    gameTitle.innerText = title;
    canvas.width = w;
    canvas.height = h;
    controlsHint.innerHTML = hintHTML;
}

window.closeGame = function() {
    if(gameLoopId) cancelAnimationFrame(gameLoopId);
    if(customIntervalId) clearInterval(customIntervalId);
    homeView.classList.remove('hidden');
    gamePlayer.classList.add('hidden');
    currentGameId = null;
}

window.restartGame = function() {
    gameOverScreen.classList.add('hidden');
    openGame(currentGameId);
}

function updateScore(val) {
    if(val > score) {
        scoreEl.classList.remove('score-pulse');
        void scoreEl.offsetWidth; // trigger reflow
        scoreEl.classList.add('score-pulse');
    }
    score = val;
    scoreEl.innerText = score;
}

function triggerGameOver(msg = "GAME OVER") {
    if(gameLoopId) cancelAnimationFrame(gameLoopId);
    if(customIntervalId) clearInterval(customIntervalId);
    gameOverTextEl.innerText = msg;
    finalScoreEl.innerText = score;
    gameOverScreen.classList.remove('hidden');
}

// Global Draw Utility
function clearCanvas() {
    ctx.fillStyle = '#0f0f13';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// --------------------------------------------------------
// GAME 1: CYBER SNAKE
// --------------------------------------------------------
let snake, food, dx, dy, gridSize = 20;

function startSnake() {
    snake = [{x: 300, y: 300}, {x: 280, y: 300}, {x: 260, y: 300}];
    dx = gridSize; dy = 0;
    updateScore(0);
    spawnFood();
    
    let speed = 120;
    if(difficulty === 'intermediate') speed = 80;
    if(difficulty === 'expert') speed = 50;
    customIntervalId = setInterval(gameLoopSnake, speed);
}

function spawnFood() {
    food = {
        x: Math.floor(Math.random() * (canvas.width / gridSize)) * gridSize,
        y: Math.floor(Math.random() * (canvas.height / gridSize)) * gridSize
    };
    for(let s of snake) if(s.x === food.x && s.y === food.y) spawnFood();
}

function gameLoopSnake() {
    if(keys['ArrowUp'] && dy === 0) { dx = 0; dy = -gridSize; }
    if(keys['ArrowDown'] && dy === 0) { dx = 0; dy = gridSize; }
    if(keys['ArrowLeft'] && dx === 0) { dx = -gridSize; dy = 0; }
    if(keys['ArrowRight'] && dx === 0) { dx = gridSize; dy = 0; }

    const head = {x: snake[0].x + dx, y: snake[0].y + dy};
    
    if (head.x < 0 || head.x >= canvas.width || head.y < 0 || head.y >= canvas.height) return triggerGameOver();
    for (let i = 0; i < snake.length; i++) if (head.x === snake[i].x && head.y === snake[i].y) return triggerGameOver();
    
    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
        updateScore(score + 10);
        spawnFood();
    } else {
        snake.pop();
    }
    
    clearCanvas();
    ctx.strokeStyle = 'rgba(0, 245, 212, 0.05)';
    for(let i=0; i<canvas.width; i+=gridSize) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(canvas.width, i); ctx.stroke();
    }
    
    ctx.fillStyle = '#f15bb5'; ctx.shadowBlur = 15; ctx.shadowColor = '#f15bb5';
    ctx.fillRect(food.x, food.y, gridSize-2, gridSize-2);
    
    ctx.fillStyle = '#00f5d4'; ctx.shadowColor = '#00f5d4';
    for (let i = 0; i < snake.length; i++) {
        ctx.shadowBlur = i===0 ? 10 : 0;
        ctx.fillRect(snake[i].x, snake[i].y, gridSize-2, gridSize-2);
    }
    ctx.shadowBlur = 0;
}

// --------------------------------------------------------
// GAME 2: NEON BREAKOUT
// --------------------------------------------------------
let brk_paddle, brk_ball, bricks;
function startBreakout() {
    updateScore(0);
    
    let speedMod = 1;
    let padSize = 100;
    if(difficulty === 'intermediate') { speedMod = 1.4; padSize = 80; }
    if(difficulty === 'expert') { speedMod = 1.8; padSize = 60; }
    
    brk_paddle = { w: padSize, h: 10, x: canvas.width/2 - padSize/2, y: canvas.height - 30, dx: 8 * speedMod };
    brk_ball = { x: canvas.width/2, y: canvas.height - 50, radius: 8, dx: 5 * speedMod * (Math.random() > 0.5 ? 1 : -1), dy: -5 * speedMod };
    
    bricks = [];
    const colors = ['#f15bb5', '#9b5de5', '#00f5d4', '#fee440', '#00bbf9'];
    for(let r=0; r<5; r++) {
        bricks[r] = [];
        for(let c=0; c<9; c++) {
            bricks[r][c] = { x: (c*85) + 30, y: (r*35) + 50, status: 1, color: colors[r] };
        }
    }
    gameLoopBreakout();
}

function gameLoopBreakout() {
    clearCanvas();
    
    if(keys['ArrowRight'] && brk_paddle.x < canvas.width - brk_paddle.w) brk_paddle.x += brk_paddle.dx;
    if(keys['ArrowLeft'] && brk_paddle.x > 0) brk_paddle.x -= brk_paddle.dx;
    
    brk_ball.x += brk_ball.dx;
    brk_ball.y += brk_ball.dy;
    
    if(brk_ball.x + brk_ball.dx > canvas.width - brk_ball.radius || brk_ball.x + brk_ball.dx < brk_ball.radius) brk_ball.dx = -brk_ball.dx;
    if(brk_ball.y + brk_ball.dy < brk_ball.radius) brk_ball.dy = -brk_ball.dy;
    else if(brk_ball.y + brk_ball.dy > canvas.height - brk_ball.radius) {
        if(brk_ball.x > brk_paddle.x && brk_ball.x < brk_paddle.x + brk_paddle.w) {
            brk_ball.dy = -brk_ball.dy;
            brk_ball.dx = (brk_ball.x - (brk_paddle.x + brk_paddle.w/2)) * 0.1; 
        } else return triggerGameOver();
    }
    
    let allCleared = true;
    for(let r=0; r<bricks.length; r++) {
        for(let c=0; c<bricks[r].length; c++) {
            let b = bricks[r][c];
            if(b.status === 1) {
                allCleared = false;
                ctx.fillStyle = b.color; ctx.shadowBlur = 10; ctx.shadowColor = b.color;
                ctx.fillRect(b.x, b.y, 70, 20);
                
                if(brk_ball.x > b.x && brk_ball.x < b.x + 70 && brk_ball.y > b.y && brk_ball.y < b.y + 20) {
                    brk_ball.dy = -brk_ball.dy;
                    b.status = 0;
                    updateScore(score + 50);
                }
            }
        }
    }
    if(allCleared) return triggerGameOver("YOU WIN");
    
    ctx.fillStyle = '#00f5d4'; ctx.shadowBlur = 15; ctx.shadowColor = '#00f5d4';
    ctx.fillRect(brk_paddle.x, brk_paddle.y, brk_paddle.w, brk_paddle.h);
    
    ctx.beginPath(); ctx.arc(brk_ball.x, brk_ball.y, brk_ball.radius, 0, Math.PI*2);
    ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.fill(); ctx.closePath();
    ctx.shadowBlur = 0;
    
    gameLoopId = requestAnimationFrame(gameLoopBreakout);
}

// --------------------------------------------------------
// GAME 3: QUANTUM TIC-TAC-TOE
// --------------------------------------------------------
let ttt_board, ttt_turn, ttt_gameover;
function startTicTacToe() {
    ttt_board = [0,0,0, 0,0,0, 0,0,0];
    ttt_turn = 1; // 1=Player(X), 2=AI(O)
    ttt_gameover = false;
    updateScore(0);
    drawTicTacToe();
}

function drawTicTacToe() {
    clearCanvas();
    ctx.strokeStyle = '#00f5d4';
    ctx.lineWidth = 5;
    ctx.shadowBlur = 10; ctx.shadowColor = '#00f5d4';
    
    ctx.beginPath(); ctx.moveTo(200, 50); ctx.lineTo(200, 550); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(400, 50); ctx.lineTo(400, 550); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(50, 200); ctx.lineTo(550, 200); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(50, 400); ctx.lineTo(550, 400); ctx.stroke();
    
    for(let i=0; i<9; i++) {
        let x = (i%3)*200 + 100;
        let y = Math.floor(i/3)*200 + 100;
        if(ttt_board[i] === 1) {
            ctx.strokeStyle = '#f15bb5'; ctx.shadowColor = '#f15bb5';
            ctx.beginPath(); ctx.moveTo(x-50, y-50); ctx.lineTo(x+50, y+50); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x+50, y-50); ctx.lineTo(x-50, y+50); ctx.stroke();
        } else if(ttt_board[i] === 2) {
            ctx.strokeStyle = '#fee440'; ctx.shadowColor = '#fee440';
            ctx.beginPath(); ctx.arc(x, y, 60, 0, Math.PI*2); ctx.stroke();
        }
    }
    ctx.shadowBlur = 0;
}

canvas.addEventListener('mousedown', (e) => {
    if(currentGameId === 'tictactoe' && !ttt_gameover && ttt_turn === 1) {
        const rect = canvas.getBoundingClientRect();
        let col = Math.floor((e.clientX - rect.left) / 200);
        let row = Math.floor((e.clientY - rect.top) / 200);
        let index = row * 3 + col;
        
        if(index >= 0 && index < 9 && ttt_board[index] === 0) {
            ttt_board[index] = 1;
            updateScore(score + 10);
            drawTicTacToe();
            checkTTTWin();
            if(!ttt_gameover) {
                ttt_turn = 2;
                setTimeout(ttt_AI_Move, 500);
            }
        }
    }
});

function ttt_AI_Move() {
    let empty = [];
    for(let i=0; i<9; i++) if(ttt_board[i]===0) empty.push(i);
    
    if(empty.length > 0) {
        let choice = -1;
        let doSmartMove = difficulty === 'expert' || (difficulty === 'intermediate' && Math.random() > 0.5);
        
        if(doSmartMove) {
            const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
            // Win
            for(let w of wins) {
                if(ttt_board[w[0]]===2 && ttt_board[w[1]]===2 && ttt_board[w[2]]===0) choice = w[2];
                if(ttt_board[w[0]]===2 && ttt_board[w[2]]===2 && ttt_board[w[1]]===0) choice = w[1];
                if(ttt_board[w[1]]===2 && ttt_board[w[2]]===2 && ttt_board[w[0]]===0) choice = w[0];
            }
            // Block
            if(choice === -1) {
                for(let w of wins) {
                    if(ttt_board[w[0]]===1 && ttt_board[w[1]]===1 && ttt_board[w[2]]===0) choice = w[2];
                    if(ttt_board[w[0]]===1 && ttt_board[w[2]]===1 && ttt_board[w[1]]===0) choice = w[1];
                    if(ttt_board[w[1]]===1 && ttt_board[w[2]]===1 && ttt_board[w[0]]===0) choice = w[0];
                }
            }
        }
        
        if(choice === -1) choice = empty[Math.floor(Math.random() * empty.length)];
        ttt_board[choice] = 2;
    }
    
    drawTicTacToe();
    checkTTTWin();
    ttt_turn = 1;
}

function checkTTTWin() {
    const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    for(let w of wins) {
        if(ttt_board[w[0]] && ttt_board[w[0]] === ttt_board[w[1]] && ttt_board[w[0]] === ttt_board[w[2]]) {
            ttt_gameover = true;
            if(ttt_board[w[0]] === 1) updateScore(score + 100);
            setTimeout(() => triggerGameOver(ttt_board[w[0]] === 1 ? "PLAYER WINS" : "AI WINS"), 500);
            return;
        }
    }
    if(!ttt_board.includes(0)) {
        ttt_gameover = true;
        setTimeout(() => triggerGameOver("DRAW"), 500);
    }
}

// --------------------------------------------------------
// GAME 4: VOID SHOOTER
// --------------------------------------------------------
let sh_player, sh_bullets, sh_enemies, sh_lastShot;
let sh_spawnRate = 0.02, sh_speedMod = 1;

function startShooter() {
    updateScore(0);
    
    if(difficulty === 'intermediate') { sh_spawnRate = 0.04; sh_speedMod = 1.5; }
    else if(difficulty === 'expert') { sh_spawnRate = 0.06; sh_speedMod = 2.5; }
    else { sh_spawnRate = 0.02; sh_speedMod = 1; }
    
    sh_player = {x: 280, y: 720, w: 40, h: 40, speed: 7};
    sh_bullets = []; sh_enemies = []; sh_lastShot = 0;
    gameLoopShooter();
}

function gameLoopShooter() {
    clearCanvas();
    
    if(keys['ArrowLeft'] && sh_player.x > 0) sh_player.x -= sh_player.speed;
    if(keys['ArrowRight'] && sh_player.x < canvas.width - sh_player.w) sh_player.x += sh_player.speed;
    
    if(keys[' '] && Date.now() - sh_lastShot > 200) {
        sh_bullets.push({x: sh_player.x + 18, y: sh_player.y, w: 4, h: 15, speed: 10});
        sh_lastShot = Date.now();
    }
    
    if(Math.random() < sh_spawnRate + (score * 0.0001)) { 
        sh_enemies.push({x: Math.random() * (canvas.width - 30), y: -30, w: 30, h: 30, speed: (2 + Math.random()*2) * sh_speedMod});
    }
    
    ctx.fillStyle = '#00f5d4'; ctx.shadowBlur = 10; ctx.shadowColor = '#00f5d4';
    for(let i = sh_bullets.length - 1; i >= 0; i--) {
        let b = sh_bullets[i];
        b.y -= b.speed;
        ctx.fillRect(b.x, b.y, b.w, b.h);
        if(b.y < 0) sh_bullets.splice(i, 1);
    }
    
    ctx.fillStyle = '#f15bb5'; ctx.shadowColor = '#f15bb5';
    for(let i = sh_enemies.length - 1; i >= 0; i--) {
        let e = sh_enemies[i];
        e.y += e.speed;
        ctx.fillRect(e.x, e.y, e.w, e.h);
        
        if(e.x < sh_player.x + sh_player.w && e.x + e.w > sh_player.x && e.y < sh_player.y + sh_player.h && e.h + e.y > sh_player.y) {
            return triggerGameOver();
        }
        if(e.y > canvas.height) sh_enemies.splice(i, 1);
    }
    
    for(let i = sh_enemies.length - 1; i >= 0; i--) {
        let e = sh_enemies[i];
        for(let j = sh_bullets.length - 1; j >= 0; j--) {
            let b = sh_bullets[j];
            if(b.x < e.x + e.w && b.x + b.w > e.x && b.y < e.y + e.h && b.y + b.h > e.y) {
                sh_enemies.splice(i, 1);
                sh_bullets.splice(j, 1);
                updateScore(score + 10);
                break;
            }
        }
    }
    
    ctx.fillStyle = '#7b2cbf'; ctx.shadowColor = '#7b2cbf';
    ctx.fillRect(sh_player.x, sh_player.y, sh_player.w, sh_player.h);
    ctx.shadowBlur = 0;
    
    gameLoopId = requestAnimationFrame(gameLoopShooter);
}

// --------------------------------------------------------
// GAME 5: NEON PONG
// --------------------------------------------------------
let po_p1, po_p2, po_ball;
function startPong() {
    updateScore(0);
    
    let aiSpeed = 4;
    let ballSpeed = 5;
    if(difficulty === 'intermediate') { aiSpeed = 6; ballSpeed = 7; }
    if(difficulty === 'expert') { aiSpeed = 10; ballSpeed = 10; }
    
    po_p1 = {x: 20, y: 250, w: 10, h: 100, speed: ballSpeed + 1};
    po_p2 = {x: 770, y: 250, w: 10, h: 100, speed: aiSpeed};
    po_ball = {x: 400, y: 300, radius: 10, dx: -ballSpeed, dy: ballSpeed};
    gameLoopPong();
}

function gameLoopPong() {
    clearCanvas();
    
    if(keys['ArrowUp'] && po_p1.y > 0) po_p1.y -= po_p1.speed;
    if(keys['ArrowDown'] && po_p1.y < canvas.height - po_p1.h) po_p1.y += po_p1.speed;
    
    if(po_ball.y < po_p2.y + po_p2.h/2 && po_p2.y > 0) po_p2.y -= po_p2.speed;
    if(po_ball.y > po_p2.y + po_p2.h/2 && po_p2.y < canvas.height - po_p2.h) po_p2.y += po_p2.speed;
    
    po_ball.x += po_ball.dx;
    po_ball.y += po_ball.dy;
    
    if(po_ball.y - po_ball.radius < 0 || po_ball.y + po_ball.radius > canvas.height) po_ball.dy = -po_ball.dy;
    
    if(po_ball.x - po_ball.radius < po_p1.x + po_p1.w && po_ball.y > po_p1.y && po_ball.y < po_p1.y + po_p1.h) {
        po_ball.dx = Math.abs(po_ball.dx) + 0.2; 
        po_ball.dx = -po_ball.dx;
        updateScore(score + 10);
    }
    if(po_ball.x + po_ball.radius > po_p2.x && po_ball.y > po_p2.y && po_ball.y < po_p2.y + po_p2.h) {
        po_ball.dx = -Math.abs(po_ball.dx);
    }
    
    if(po_ball.x < 0) return triggerGameOver("AI WINS");
    if(po_ball.x > canvas.width) {
        updateScore(score + 100);
        po_ball.x = 400; po_ball.y = 300; 
        po_ball.dx = (difficulty === 'expert' ? -10 : -5);
    }
    
    ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.setLineDash([10, 15]);
    ctx.beginPath(); ctx.moveTo(400, 0); ctx.lineTo(400, 600); ctx.stroke(); ctx.setLineDash([]);
    
    ctx.shadowBlur = 15;
    ctx.fillStyle = '#00f5d4'; ctx.shadowColor = '#00f5d4'; ctx.fillRect(po_p1.x, po_p1.y, po_p1.w, po_p1.h);
    ctx.fillStyle = '#f15bb5'; ctx.shadowColor = '#f15bb5'; ctx.fillRect(po_p2.x, po_p2.y, po_p2.w, po_p2.h);
    
    ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff';
    ctx.beginPath(); ctx.arc(po_ball.x, po_ball.y, po_ball.radius, 0, Math.PI*2); ctx.fill();
    ctx.shadowBlur = 0;
    
    gameLoopId = requestAnimationFrame(gameLoopPong);
}

// --------------------------------------------------------
// GAME 6: FLAPPY NEON
// --------------------------------------------------------
let fl_bird, fl_pipes, fl_frames;
let fl_gap, fl_speed;
function startFlappy() {
    updateScore(0);
    
    if(difficulty === 'beginner') { fl_gap = 180; fl_speed = 3; fl_bird = {x: 150, y: 300, radius: 15, velocity: 0, gravity: 0.4, jump: -7}; }
    if(difficulty === 'intermediate') { fl_gap = 140; fl_speed = 5; fl_bird = {x: 150, y: 300, radius: 15, velocity: 0, gravity: 0.5, jump: -8}; }
    if(difficulty === 'expert') { fl_gap = 110; fl_speed = 7; fl_bird = {x: 150, y: 300, radius: 15, velocity: 0, gravity: 0.6, jump: -9}; }
    
    fl_pipes = []; fl_frames = 0;
    gameLoopFlappy();
}

function gameLoopFlappy() {
    clearCanvas();
    fl_frames++;
    
    fl_bird.velocity += fl_bird.gravity;
    fl_bird.y += fl_bird.velocity;
    
    if((keys[' '] || keys['ArrowUp']) && fl_bird.velocity > 0) {
        fl_bird.velocity = fl_bird.jump;
        keys[' '] = false; keys['ArrowUp'] = false;
    }
    
    if(fl_bird.y + fl_bird.radius > canvas.height || fl_bird.y - fl_bird.radius < 0) return triggerGameOver();
    
    if(fl_frames % (Math.floor(200/fl_speed)) === 0) {
        let gapY = Math.random() * (canvas.height - 300) + 150;
        fl_pipes.push({x: canvas.width, top: gapY - fl_gap/2, bottom: gapY + fl_gap/2, w: 50, passed: false});
    }
    
    ctx.fillStyle = '#00f5d4'; ctx.shadowBlur = 10; ctx.shadowColor = '#00f5d4';
    for(let i=0; i<fl_pipes.length; i++) {
        let p = fl_pipes[i];
        p.x -= fl_speed;
        
        ctx.fillRect(p.x, 0, p.w, p.top);
        ctx.fillRect(p.x, p.bottom, p.w, canvas.height - p.bottom);
        
        if(fl_bird.x + fl_bird.radius > p.x && fl_bird.x - fl_bird.radius < p.x + p.w) {
            if(fl_bird.y - fl_bird.radius < p.top || fl_bird.y + fl_bird.radius > p.bottom) return triggerGameOver();
        }
        
        if(p.x + p.w < fl_bird.x && !p.passed) {
            updateScore(score + 10);
            p.passed = true;
        }
    }
    if(fl_pipes.length > 0 && fl_pipes[0].x < -50) fl_pipes.shift();
    
    ctx.fillStyle = '#f15bb5'; ctx.shadowColor = '#f15bb5';
    ctx.beginPath(); ctx.arc(fl_bird.x, fl_bird.y, fl_bird.radius, 0, Math.PI*2); ctx.fill();
    ctx.shadowBlur = 0;
    
    gameLoopId = requestAnimationFrame(gameLoopFlappy);
}

// --------------------------------------------------------
// GAME 7: DODGE BLOCK
// --------------------------------------------------------
let dg_player, dg_blocks, dg_frames;
let dg_spawnBase, dg_speedMod;
function startDodge() {
    updateScore(0);
    
    if(difficulty === 'beginner') { dg_spawnBase = 40; dg_speedMod = 1; }
    if(difficulty === 'intermediate') { dg_spawnBase = 25; dg_speedMod = 1.5; }
    if(difficulty === 'expert') { dg_spawnBase = 15; dg_speedMod = 2.5; }
    
    dg_player = {x: 275, y: 700, w: 50, h: 50, speed: 8};
    dg_blocks = []; dg_frames = 0;
    gameLoopDodge();
}

function gameLoopDodge() {
    clearCanvas();
    dg_frames++;
    
    if(keys['ArrowLeft'] && dg_player.x > 0) dg_player.x -= dg_player.speed;
    if(keys['ArrowRight'] && dg_player.x < canvas.width - dg_player.w) dg_player.x += dg_player.speed;
    
    let spawnRate = Math.max(8, dg_spawnBase - Math.floor(score/50));
    if(dg_frames % spawnRate === 0) {
        let size = Math.random() * 40 + 20;
        dg_blocks.push({x: Math.random() * (canvas.width - size), y: -50, w: size, h: size, speed: (Math.random()*3 + 4) * dg_speedMod});
    }
    
    ctx.fillStyle = '#f15bb5'; ctx.shadowBlur = 10; ctx.shadowColor = '#f15bb5';
    for(let i=0; i<dg_blocks.length; i++) {
        let b = dg_blocks[i];
        b.y += b.speed;
        ctx.fillRect(b.x, b.y, b.w, b.h);
        
        if(b.x < dg_player.x + dg_player.w && b.x + b.w > dg_player.x && b.y < dg_player.y + dg_player.h && b.y + b.h > dg_player.y) {
            return triggerGameOver();
        }
        
        if(b.y > canvas.height && !b.scored) {
            updateScore(score + 5);
            b.scored = true;
        }
    }
    dg_blocks = dg_blocks.filter(b => b.y < canvas.height + 100);
    
    ctx.fillStyle = '#00f5d4'; ctx.shadowColor = '#00f5d4';
    ctx.fillRect(dg_player.x, dg_player.y, dg_player.w, dg_player.h);
    ctx.shadowBlur = 0;
    
    gameLoopId = requestAnimationFrame(gameLoopDodge);
}
