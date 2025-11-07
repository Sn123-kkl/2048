const gameBoard = document.getElementById('gameBoard');
const scoreElement = document.getElementById('score');
const finalScoreElement = document.getElementById('finalScore');
const winScoreElement = document.getElementById('winScore');
const gameOverElement = document.getElementById('gameOver');
const gameWinElement = document.getElementById('gameWin');
let board = [];
let score = 0;
const WIN_TARGET = 512; // 获胜目标：512

// 数字对应的背景图链接（请替换为自己的图片地址，顺序对应2、4、8、16、32、64、128、256、512）
const numberBackgrounds = {
    2: './img/2.jpg', // 2的背景图链接
    4: './img/4.jpg', // 4的背景图链接
    8: './img/8.jpg', // 8的背景图链接
    16: './img/16.jpg', // 16的背景图链接
    32: './img/32.jpg', // 32的背景图链接
    64: './img/64.jpg', // 64的背景图链接
    128: './img/128.jpg', // 128的背景图链接
    256: './img/256.jpg', // 256的背景图链接
    512: './img/512.jpg'  // 512的背景图链接（获胜方块）
};

function updateScore(points) {
  score += points; // 累加分数（全局变量score）
  scoreElement.textContent = '分数: ' + score; // 更新页面显示
  checkEggs(); // 检查彩蛋（原有逻辑）
};

// 初始化游戏
function initGame() {
    board = Array(4).fill().map(() => Array(4).fill(0));
    score = 0;
    scoreElement.textContent = '分数:'+ score;
    gameOverElement.style.display = 'none';
    gameWinElement.style.display = 'none';
    // 初始生成两个数字
    addRandomNumber();
    addRandomNumber();
    renderBoard();
}

// 随机生成2或4（2的概率75%，4的概率25%）
function addRandomNumber() {
    const emptyCells = [];
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            if (board[i][j] === 0) emptyCells.push([i, j]);
        }
    }
    if (emptyCells.length === 0) return false;
    const [x, y] = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    board[x][y] = Math.random() < 0.75 ? 2 : 4;
    return true;
}

// 渲染游戏面板
function renderBoard() {
    gameBoard.innerHTML = '';
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            const cell = document.createElement('div');
            cell.className = 'game-cell';
            const value = board[i][j];
            if (value !== 0) {
                cell.innerHTML = `<span>${value}</span>`;
                // 设置对应数字的背景图
                if (numberBackgrounds[value]) {
                    cell.style.backgroundImage = `url(${numberBackgrounds[value]})`;
                    cell.style.backgroundSize = 'cover';
                    cell.style.backgroundPosition = 'center';
                }
            }
            gameBoard.appendChild(cell);
        }
    }
}

// 检查是否获胜
function checkWin() {
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            if (board[i][j] === WIN_TARGET) {
                winScoreElement.textContent = score;
                gameWinElement.style.display = 'flex';
                return true;
            }
        }
    }
    return false;
}

// 检查是否游戏结束（无空单元格且无法合并）
function checkGameOver() {
    // 检查是否有空单元格
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            if (board[i][j] === 0) return false;
        }
    }
    // 检查横向是否可合并
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 3; j++) {
            if (board[i][j] === board[i][j + 1]) return false;
        }
    }
    // 检查纵向是否可合并
    for (let j = 0; j < 4; j++) {
        for (let i = 0; i < 3; i++) {
            if (board[i][j] === board[i + 1][j]) return false;
        }
    }
    // 游戏结束
    finalScoreElement.textContent = score;
    gameOverElement.style.display = 'flex';
    return true;
}

// 移动和合并逻辑（通用方向）
function move(direction) {
    let moved = false;
    // 转置矩阵（适配上下左右方向）
    if (direction === 'up' || direction === 'down') {
        board = transposeBoard(board);
    }
    // 反转矩阵（适配右、下方向）
    if (direction === 'right' || direction === 'down') {
        board = reverseBoard(board);
    }

    // 处理每一行的移动和合并
    for (let i = 0; i < 4; i++) {
        let row = board[i].filter(num => num !== 0); // 移除空单元格
        // 合并相同数字
        for (let j = 0; j < row.length - 1; j++) {
            if (row[j] === row[j + 1]) {
                row[j] *= 2;
                row[j + 1] = 0;
                updateScore(row[j]);
                moved = true;
            }
        }
        // 再次移除合并后的空单元格
        row = row.filter(num => num !== 0);
        // 补全空单元格（右侧补0）
        while (row.length < 4) row.push(0);
        // 更新行
        if (JSON.stringify(board[i]) !== JSON.stringify(row)) {
            board[i] = row;
            moved = true;
        }
    }

    // 还原矩阵（适配右、下方向）
    if (direction === 'right' || direction === 'down') {
        board = reverseBoard(board);
    }
    // 还原转置（适配上下方向）
    if (direction === 'up' || direction === 'down') {
        board = transposeBoard(board);
    }

    // 移动后生成随机数字，并检查胜负
    if (moved) {
        addRandomNumber();
        renderBoard();
        if (!checkWin()) checkGameOver();
    }
}

// 转置矩阵（行变列）
function transposeBoard(board) {
    return board[0].map((_, index) => board.map(row => row[index]));
}

// 反转矩阵（每行反转）
function reverseBoard(board) {
    return board.map(row => row.reverse());
}

// 键盘控制
document.addEventListener('keydown', (e) => {
    switch (e.key) {
        case 'ArrowUp': move('up'); break;
        case 'ArrowDown': move('down'); break;
        case 'ArrowLeft': move('left'); break;
        case 'ArrowRight': move('right'); break;
    }
});

document.addEventListener('touchcancel',function(event){
	
});
document.addEventListener('touchmove',function(event){
	
});
document.addEventListener('touchend',function(event){
	
});

let startX, startY;

// 触摸开始：记录初始位置
document.addEventListener('touchstart', function (event) {
  startX = event.touches[0].clientX;
  startY = event.touches[0].clientY;
});

// 触摸移动：只阻止页面滚动（不要在这里写滑动逻辑）
document.addEventListener('touchmove', function (event) {
  event.preventDefault();
}, { passive: false }); // 加passive:false是为了让preventDefault生效

// 触摸结束：计算滑动方向并触发移动
document.addEventListener('touchend', function (event) {
  const endX = event.changedTouches[0].clientX;
  const endY = event.changedTouches[0].clientY;
  const dx = endX - startX; // 水平位移
  const dy = endY - startY; // 垂直位移

  // 过滤误触（滑动距离太短不算）
  if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;

  // 判断滑动方向，调用move函数
  if (Math.abs(dx) > Math.abs(dy)) {
    // 水平滑动
    dx > 0 ? move('right') : move('left');
  } else {
    // 垂直滑动
    dy > 0 ? move('down') : move('up');
  }
});

// 音效相关（预留路径）
const failSound = new Audio('./assets/sb.MP3');
const eggSound1 = new Audio('./assets/1csl.mp3'); // 点击彩蛋音效
const correctSound = new Audio('./assets/zq.mp3'); // 答题正确提示音
const wrongSound = new Audio('./assets/sb.mp3'); // 答题错误提示音
const quizSound = new Audio('./assets/题目.mp3'); // 替换为你的题目音频文件路径
// 彩蛋状态控制
let is2500EggShown = false;
let is1000EggTriggered = false; // 1000分答题是否已触发（避免重复弹出）

// 检查彩蛋触发条件（每次加分后调用）
function checkEggs() {
  // 1000分答题彩蛋：首次达到1000分触发
  if (score >= 1000 && !is1000EggTriggered) {
    is1000EggTriggered = true;
    const quizModal = document.getElementById('quiz1000');
    quizModal.style.display = 'block'; // 显示答题弹窗
    quizSound.play().catch(err => console.log('题目音频播放失败：', err)); // 新增这一行，同步播放音频
  // 后续选项绑定事件的代码不变...
  
    // 给所有选项绑定点击事件
    document.querySelectorAll('.quiz-option').forEach(btn => {
      btn.addEventListener('click', function() {
        const selectedAnswer = this.getAttribute('data-answer');
        quizModal.style.display = 'none'; // 关闭答题弹窗

        if (selectedAnswer === 'C') {
          // 答案正确：播放提示音，打开可点击彩蛋
          correctSound.play().catch(err => console.log('答题正确音效播放失败：', err));
          openClickEgg();
        } else {
          // 答案错误：播放错误音效，游戏结束
          wrongSound.play().catch(err => console.log('答题错误音效播放失败：', err));
          setTimeout(() => {
            alert('回答错误！你太让我失望了！你的得分：' + score);
            location.reload(); // 刷新页面重新开始（可按需修改）
          }, 500);
        }
      });
    });
  }

  // 2500分彩蛋（不变）
  if (score >= 2500 && !is2500EggShown) {
    is2500EggShown = true;
    const egg2500 = document.getElementById('egg2500');
    const eggImg = egg2500.querySelector('img');
    egg2500.style.display = 'block';
    setTimeout(() => {
      eggImg.style.transform = 'scale(1)';
    }, 100);
    setTimeout(() => {
      eggImg.style.transform = 'scale(0)';
      setTimeout(() => egg2500.style.display = 'none', 500);
    }, 5000);
  }
}

// 打开1000分可点击彩蛋（5秒倒计时）
function openClickEgg() {
  const eggModal = document.getElementById('egg1000');
  const countdownEl = document.getElementById('eggCountdown');
  let countdown = 5;
  eggModal.style.display = 'block';

  // 倒计时逻辑
  const countdownTimer = setInterval(() => {
    countdown--;
    countdownEl.textContent = countdown;
    if (countdown <= 0) {
      clearInterval(countdownTimer);
      eggModal.style.display = 'none'; // 倒计时结束关闭彩蛋
    }
  }, 1000);

  // 图片点击事件：播放音效+点击反馈
  const eggImg = eggModal.querySelector('img');
  eggImg.addEventListener('click', function() {
    eggSound1.currentTime = 0; // 重置音效，支持连续点击
    eggSound1.play().catch(err => console.log('彩蛋点击音效播放失败：', err));
    // 点击反馈（缩放）
    this.style.transform = 'scale(0.9)';
    setTimeout(() => this.style.transform = 'scale(1)', 100);
  });
}


// 重新开始游戏
function restartGame() {
    initGame();
}

// 初始化游戏
initGame();