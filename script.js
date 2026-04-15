let ducks;
let duckCount = 2;
let duckImagesName = ["resources/duck-left.gif", "resources/duck-right.gif"];
let duckWidth = 96;
let duckHeight = 93;

let gameWidth = window.innerWidth;
let gameHeight = window.innerHeight;

let score = 0;
let bullets = 3;
let maxBullets = 3;
let level = 1;
let timeLeft = 30;

let gameOver = false;

// Sounds

let shootSound = new Audio("resources/duck-shot.mp3");
let missSound = new Audio("resources/miss.mp3");
let gameOverSound = new Audio("resources/gameover.mp3");

// The OG Dog

let dogImage = document.createElement("img");
dogImage.src = "resources/dog-duck1.png";
dogImage.style.position = "absolute";
dogImage.style.bottom = "-150px";
dogImage.style.width = "120px";
dogImage.style.zIndex = "999";
dogImage.style.transition = "bottom 0.4s ease";

// Game Over Text

let gameOverText = document.createElement("h1");
gameOverText.innerText = "Press ENTER to RESTART";
gameOverText.style.position = "absolute";
gameOverText.style.top = "40%";
gameOverText.style.left = "50%";
gameOverText.style.transform = "translateX(-50%)";
gameOverText.style.color = "red";
gameOverText.style.display = "none";

window.onload = function() {
    document.body.appendChild(dogImage);
    document.body.appendChild(gameOverText);

    addDucks();
    startTimer();

    document.body.addEventListener("click", shoot);
    document.addEventListener("keydown", handleRestart);
};

function shoot(e) {
    if (gameOver) return;
    if (bullets <= 0) return;

    bullets--;
    updateUI();

    // Miss

    if (e.target.tagName !== "IMG") {
        missSound.currentTime = 0;
        missSound.play();
    }

    // Game Over

    if (bullets === 0) {
        setTimeout(() => {
            endGame();
        }, 300);
    }
}

function endGame() {
    gameOver = true;
    gameOverText.style.display = "block";

    // stop other sounds

    shootSound.pause();
    missSound.pause();

    // play game over sound

    gameOverSound.currentTime = 0;
    gameOverSound.play();

    clearAllDucks();
}

function handleRestart(e) {
    if (e.key === "Enter" && gameOver) {
        location.reload();
    }
}

function updateUI() {
    document.getElementById("score").innerText = "Score: " + score;
    document.getElementById("bullets").innerText = "Bullets: " + bullets;
    document.getElementById("timer").innerText = "Time: " + timeLeft;
    document.getElementById("level").innerText = "Level: " + level;
}

function startTimer() {
    setInterval(() => {
        if (gameOver) return;

        timeLeft--;
        updateUI();

        if (timeLeft <= 0) {
            level++;
            timeLeft = 30;
            duckCount++;
            clearAllDucks();
            addDucks();
        }
    }, 1000);
}

function clearAllDucks() {
    ducks.forEach(d => d.remove());
}

function addDucks() {
    ducks = [];
    for (let i = 0; i < duckCount; i++) {
        spawnDuck();
    }
}

function spawnDuck() {
    if (gameOver) return;

    let duckImageName = duckImagesName[Math.floor(Math.random() * 2)];

    let duckImage = document.createElement("img");
    duckImage.src = duckImageName;
    duckImage.width = duckWidth;
    duckImage.height = duckHeight;
    duckImage.style.position = "absolute";

    let x = Math.random() * (gameWidth - duckWidth);
    let y = Math.random() * (gameHeight - duckHeight);

    duckImage.style.left = x + "px";
    duckImage.style.top = y + "px";

    let dx = (Math.random() * 2 + 1) * (Math.random() < 0.5 ? -1 : 1);
    let dy = -(Math.random() * 2 + 1);

    let moveInterval = setInterval(() => {
        if (gameOver) {
            clearInterval(moveInterval);
            return;
        }

        x += dx;
        y += dy;

        if (x <= 0 || x >= gameWidth - duckWidth) dx *= -1;
        if (y <= 0 || y >= gameHeight - duckHeight) dy *= -1;

        if (Math.random() < 0.02) {
            dx = (Math.random() * 3) * (Math.random() < 0.5 ? -1 : 1);
            dy = -(Math.random() * 3);
        }

        duckImage.src = dx > 0 ? duckImagesName[1] : duckImagesName[0];

        duckImage.style.left = x + "px";
        duckImage.style.top = y + "px";
    }, 20);

    // Hit 
    
    duckImage.onclick = function(e) {
        e.stopPropagation();

        if (gameOver || bullets <= 0) return;

        score++;
        updateUI();

        shootSound.currentTime = 0;
        shootSound.play();

        clearInterval(moveInterval);

        // position dog under shooted duck

        let duckX = duckImage.offsetLeft;
        let dogWidth = 120;

        dogImage.style.left = (duckX + duckWidth / 2 - dogWidth / 2) + "px";
        dogImage.style.bottom = "0px";

        setTimeout(() => {
            dogImage.style.bottom = "-150px";
        }, 1000);

        // remove duck

        duckImage.remove();
        ducks = ducks.filter(d => d !== duckImage);

        setTimeout(() => {
            spawnDuck();
        }, 300);
    };

    document.body.appendChild(duckImage);
    ducks.push(duckImage);
}