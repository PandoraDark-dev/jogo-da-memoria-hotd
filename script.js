const characters = [
    'rhaenyra', 'daemon', 'viserys', 'alicent', 
    'aemond', 'cole', 'syrax', 'caraxes'
];

let gameCards = [...characters, ...characters];
let firstCard = null;
let secondCard = null;
let lockBoard = true; 

let playerNames = {
    1: "Jogador 1",
    2: "Jogador 2"
};

let activePlayer = 1; 
let playerStats = {
    1: { pairs: 0, lives: 3 },
    2: { pairs: 0, lives: 3 }
};

let player1GlobalWins = 0;
let player2GlobalWins = 0;

let timerInterval = null;
const TIME_LIMIT = 10; 
let timeLeft = TIME_LIMIT;

const gameBoard = document.getElementById('game-board');
const resetBtn = document.getElementById('reset-btn');
const timerDisplay = document.getElementById('timer');
const turnDisplay = document.getElementById('current-turn');

const startScreen = document.getElementById('start-screen');
const startGameBtn = document.getElementById('start-game-btn');
const p1NameInput = document.getElementById('p1-name-input');
const p2NameInput = document.getElementById('p2-name-input');

startGameBtn.addEventListener('click', () => {
    playerNames[1] = p1NameInput.value.trim() || "Jogador 1";
    playerNames[2] = p2NameInput.value.trim() || "Jogador 2";

    document.getElementById('p1-display-name').textContent = playerNames[1];
    document.getElementById('p2-display-name').textContent = playerNames[2];

    startScreen.classList.add('hidden');
    lockBoard = false;

    createBoard();
});

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function startTimer() {
    clearInterval(timerInterval);
    timeLeft = TIME_LIMIT;
    timerDisplay.textContent = timeLeft;

    timerInterval = setInterval(() => {
        timeLeft--;
        timerDisplay.textContent = timeLeft;

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            handleTimeout();
        }
    }, 1000);
}

function handleTimeout() {
    alert(`⏳ O tempo acabou para ${playerNames[activePlayer]}! Perdeu 1 vida.`);
    playerStats[activePlayer].lives--;
    
    if (firstCard) {
        firstCard.classList.remove('flip');
    }
    resetTurnVariables();

    if (checkGameOver()) return;

    switchPlayer();
}

function switchPlayer() {
    activePlayer = activePlayer === 1 ? 2 : 1;
    turnDisplay.textContent = `Vez de: ${playerNames[activePlayer]}`;
    updateScoreboard();
    startTimer();
}

function updateScoreboard() {
    document.getElementById('p1-pairs').textContent = playerStats[1].pairs;
    document.getElementById('p1-lives').textContent = playerStats[1].lives;
    document.getElementById('p1-wins').textContent = player1GlobalWins;

    document.getElementById('p2-pairs').textContent = playerStats[2].pairs;
    document.getElementById('p2-lives').textContent = playerStats[2].lives;
    document.getElementById('p2-wins').textContent = player2GlobalWins;

    const p1Panel = document.getElementById('p1-panel');
    const p2Panel = document.getElementById('p2-panel');

    if (activePlayer === 1) {
        p1Panel.classList.add('active-p1');
        turnDisplay.style.color = '#f5a623'; 
    } else {
        p1Panel.classList.remove('active-p1');
    }

    if (activePlayer === 2) {
        p2Panel.classList.add('active-p2');
        turnDisplay.style.color = '#e0e0e0'; 
    } else {
        p2Panel.classList.remove('active-p2');
    }
}

function createBoard() {
    clearInterval(timerInterval);
    gameBoard.innerHTML = ''; 
    const shuffledCards = shuffle(gameCards);

    shuffledCards.forEach(character => {
        const card = document.createElement('div');
        card.classList.add('card');
        card.dataset.character = character;

        card.innerHTML = `
            <div class="card-front">
                <img src="assets/${character}.jpeg" alt="${character}" style="width: 100%; height: 100%; object-fit: cover;">
            </div>
            <div class="card-back">🐉</div>
        `;

        card.addEventListener('click', flipCard);
        gameBoard.appendChild(card);
    });

    activePlayer = 1;
    playerStats[1] = { pairs: 0, lives: 3 };
    playerStats[2] = { pairs: 0, lives: 3 };
    turnDisplay.textContent = `Vez de: ${playerNames[1]}`;
    updateScoreboard();
    startTimer();
}

function flipCard() {
    if (lockBoard) return;
    if (this === firstCard) return;

    this.classList.add('flip');

    if (!firstCard) {
        firstCard = this;
        return;
    }

    secondCard = this;
    clearInterval(timerInterval); 
    checkForMatch();
}

function checkForMatch() {
    let isMatch = firstCard.dataset.character === secondCard.dataset.character;

    if (isMatch) {
        disableCards();
    } else {
        unflipCards();
    }
}

function disableCards() {
    firstCard.removeEventListener('click', flipCard);
    secondCard.removeEventListener('click', flipCard);

    if (activePlayer === 1) {
        firstCard.classList.add('claimed-p1');
        secondCard.classList.add('claimed-p1');
    } else {
        firstCard.classList.add('claimed-p2');
        secondCard.classList.add('claimed-p2');
    }

    playerStats[activePlayer].pairs++;
    updateScoreboard();
    resetTurnVariables();

    if (checkGameOver()) return;

    startTimer(); 
}

function unflipCards() {
    lockBoard = true;

    setTimeout(() => {
        firstCard.classList.remove('flip');
        secondCard.classList.remove('flip');
        resetTurnVariables();
        switchPlayer(); 
    }, 1000);
}

function resetTurnVariables() {
    [firstCard, secondCard] = [null, null];
    lockBoard = false;
}

function checkGameOver() {
    const totalPairsFound = playerStats[1].pairs + playerStats[2].pairs;

    if (playerStats[1].lives <= 0 && playerStats[2].lives <= 0) {
        clearInterval(timerInterval);
        alert('💀 Ambos os jogadores perderam todas as vidas! Ninguém herdará o Trono.');
        return true;
    }
    
    if (playerStats[activePlayer].lives <= 0) {
        clearInterval(timerInterval);
        let winner = activePlayer === 1 ? 2 : 1;
        
        if (winner === 1) player1GlobalWins++;
        else player2GlobalWins++;
        
        updateScoreboard();
        alert(`💀 ${playerNames[activePlayer]} perdeu todas as vidas! ${playerNames[winner]} conquistou o Trono de Ferro! 🔥`);
        return true;
    }

    if (totalPairsFound === characters.length) {
        clearInterval(timerInterval);
        if (playerStats[1].pairs > playerStats[2].pairs) {
            player1GlobalWins++;
            updateScoreboard();
            alert(`🔥 ${playerNames[1]} encontrou mais pares e conquistou o Trono de Ferro! 🔥`);
        } else if (playerStats[2].pairs > playerStats[1].pairs) {
            player2GlobalWins++;
            updateScoreboard();
            alert(`🔥 ${playerNames[2]} encontrou mais pares e conquistou o Trono de Ferro! 🔥`);
        } else {
            alert('🤝 Empate! A Dança dos Dragões continua dividida.');
        }
        return true;
    }

    return false;
}

resetBtn.addEventListener('click', createBoard);