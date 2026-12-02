
let titleFont = "Boredom";
let bodyFont = "Corose";
let phoneFont = "monospace";

let gameState = "menu";
let fontReady = false;

let menuMusic;
let nightMusic;
let buttonSound;

let audioStarted = false;

let menuButtons = [
    "NEW GAME",
    "CONTINUE",
    "HOW TO PLAY",
    "CREDITS"
];

function setup() {
    createCanvas(windowWidth, windowHeight);

    textAlign(CENTER, CENTER);
    rectMode(CENTER);

    Promise.all([
        document.fonts.load('150px "Boredom"'),
        document.fonts.load('32px "Corose"')
    ])
    .then(() => {
        fontReady = true;
    })
    .catch((error) => {
        console.error(error);
        fontReady = true;
    });

    buttonSound = new Tone.Player({
        url: "./assets/music/button%20click.mp3",
        loop: false,
        volume: -8
    }).toDestination();

    menuMusic = new Tone.Player({
        url: "./assets/music/subway%20background.mp3",
        loop: true,
        autostart: false,
        fadeIn: 2,
        fadeOut: 1.5,
        volume: -12
    }).toDestination();

    nightMusic = new Tone.Player({
        url: "./assets/music/night%20music.mp3",
        loop: true,
        autostart: false,
        fadeIn: 3,
        fadeOut: 2,
        volume: -24
    }).toDestination();

    Tone.loaded()
        .then(() => {
            startMenuMusic().catch(console.error);
        })
        .catch(console.error);

    document.addEventListener("pointerdown", unlockAudio);
    document.addEventListener("keydown", unlockAudio);
}

function draw() {
    background(8, 13, 18);

    updateMenuMusic();

    if (!fontReady) {
        return;
    }

    textFont(bodyFont);
    cursor(ARROW);

    if (gameState === "menu") {
        drawMenu();
    } else if (gameState === "story") {
        drawStory();
    } else if (gameState === "instructions") {
        drawInstructions();
    } else if (gameState === "credits") {
        drawCredits();
    }
}

function drawMenu() {

    for (let y = 0; y < height; y++) {

        let amount = map(y, 0, height, 0, 1);

        let c = lerpColor(
            color(5, 8, 12),
            color(24, 39, 52),
            amount
        );

        stroke(c);
        line(0, y, width, y);
    }

    push();

    noStroke();
    textFont(titleFont);
    textAlign(CENTER, CENTER);

    fill(180, 185, 190);
    textSize(min(width * 0.06, 45));

    text(
        "THE",
        width / 2,
        height * 0.15
    );

    fill(220, 220, 215);
    textSize(min(width * 0.13, 150));

    while (
        textWidth("LAST SUBWAY") > width * 0.85 &&
        textSize() > 10
    ) {
        textSize(textSize() - 1);
    }

    text(
        "LAST SUBWAY",
        width / 2,
        height * 0.24
    );

    pop();

    drawHandDrawnDivider(
        width / 2,
        height * 0.33,
        min(360, width * 0.75)
    );

    let buttonWidth = min(280, width * 0.8);
    let buttonSpacing = min(65, height * 0.09);

    for (let i = 0; i < menuButtons.length; i++) {

        let x = width / 2;
        let y = height * 0.46 + i * buttonSpacing;

        drawButton(
            menuButtons[i],
            x,
            y,
            buttonWidth,
            min(45, buttonSpacing * 0.8)
        );
    }

    noStroke();
    fill(110, 120, 130);
    textFont(bodyFont);
    textSize(18);

    text(
        "What are you afraid of?",
        width / 2,
        height - 35
    );
}

function drawButton(label, x, y, w, h) {

    let hover = insideButton(x, y, w, h);

    push();

    noStroke();
    textFont(titleFont);
    textAlign(CENTER, CENTER);

    if (hover) {

        fill(255);
        textSize(32);
        cursor(HAND);

    } else {

        fill(160, 170, 180);
        textSize(28);
    }

    while (
        textWidth(label) > w &&
        textSize() > 10
    ) {
        textSize(textSize() - 1);
    }

    text(label, x, y);

    pop();
}

function drawStory() {

    background(12, 18, 25);

    noStroke();
    fill(200);
    textFont(bodyFont);

    textSize(32);

    text(
        "It's been a long day...",
        width / 2,
        height / 2 - 30
    );

    textSize(25);

    text(
        "Maybe I should get some rest.",
        width / 2,
        height / 2 + 20
    );

    fill(100);
    textSize(18);

    text(
        "Opening Story — Coming Soon",
        width / 2,
        height - 80
    );

    drawButton(
        "BACK",
        width / 2,
        height - 35,
        180,
        40
    );
}

function drawInstructions() {

    background(8, 13, 18);

    fill(220);
    noStroke();

    textFont(titleFont);
    textSize(min(width * 0.08, 60));

    text(
        "HOW TO PLAY",
        width / 2,
        height * 0.18
    );

    textFont(bodyFont);
    textSize(min(width * 0.045, 25));

    text(
        "MOUSE — Interact with objects",
        width / 2,
        height * 0.35
    );

    text(
        "F — Flashlight",
        width / 2,
        height * 0.43
    );

    text(
        "SPACE — Calm down",
        width / 2,
        height * 0.51
    );

    text(
        "MICROPHONE — Speak or ask for help",
        width / 2,
        height * 0.59
    );

    drawButton(
        "BACK",
        width / 2,
        height * 0.85,
        200,
        45
    );
}

function drawCredits() {

    background(8, 13, 18);

    noStroke();
    fill(220);

    textFont(titleFont);
    textSize(min(width * 0.08, 60));

    text(
        "CREDITS",
        width / 2,
        height * 0.2
    );

    textFont(titleFont);
    textSize(28);

    text(
        "The Last Subway",
        width / 2,
        height * 0.36
    );

    textFont(bodyFont);
    textSize(24);

    text(
        "Created by Hanni & Yanyu",
        width / 2,
        height * 0.46
    );

    text(
        "NYU IDM — Creative Coding",
        width / 2,
        height * 0.56
    );

    text(
        "Fall 2026",
        width / 2,
        height * 0.63
    );

    drawButton(
        "BACK",
        width / 2,
        height * 0.85,
        200,
        45
    );
}

function mousePressed() {

    if (!audioStarted) {
        unlockAudio();
    }

    if (!fontReady) {
        return;
    }

    if (gameState === "menu") {

        let buttonWidth = min(280, width * 0.8);
        let buttonSpacing = min(65, height * 0.09);

        for (let i = 0; i < menuButtons.length; i++) {

            let x = width / 2;
            let y = height * 0.46 + i * buttonSpacing;

            if (insideButton(
                x,
                y,
                buttonWidth,
                min(45, buttonSpacing * 0.8)
            )) {

                playButtonSound();

                if (i === 0) {
                    gameState = "story";
                }

                if (i === 1) {
                    loadGame();
                }

                if (i === 2) {
                    gameState = "instructions";
                }

                if (i === 3) {
                    gameState = "credits";
                }

                return;
            }
        }

    } else if (gameState === "story") {

        if (insideButton(
            width / 2,
            height - 35,
            180,
            40
        )) {

            playButtonSound();
            gameState = "menu";
        }

    } else {

        if (insideButton(
            width / 2,
            height * 0.85,
            200,
            45
        )) {

            playButtonSound();
            gameState = "menu";
        }
    }
}

function insideButton(x, y, w, h) {

    return (
        mouseX > x - w / 2 &&
        mouseX < x + w / 2 &&
        mouseY > y - h / 2 &&
        mouseY < y + h / 2
    );
}

async function startMenuMusic() {

    await Tone.start();

    if (Tone.context.state === "running") {
        audioStarted = true;
        updateMenuMusic();
    }
}

async function unlockAudio() {

    try {

        await Tone.start();

        if (Tone.context.state === "running") {

            audioStarted = true;

            updateMenuMusic();

            document.removeEventListener(
                "pointerdown",
                unlockAudio
            );

            document.removeEventListener(
                "keydown",
                unlockAudio
            );
        }

    } catch (error) {

        console.error(error);
    }
}

function updateMenuMusic() {

    if (
        !audioStarted ||
        Tone.context.state !== "running"
    ) {
        return;
    }

    let shouldPlay =
        gameState === "menu" ||
        gameState === "instructions" ||
        gameState === "credits";

    updateMusicPlayer(menuMusic, shouldPlay);
    updateMusicPlayer(nightMusic, shouldPlay);
}

function updateMusicPlayer(player, shouldPlay) {

    if (!player || !player.loaded) {
        return;
    }

    if (shouldPlay && player.state !== "started") {

        player.start();

    } else if (!shouldPlay && player.state === "started") {

        player.stop();
    }
}

async function playButtonSound() {

    try {

        await Tone.start();

        if (buttonSound && buttonSound.loaded) {

            if (buttonSound.state === "started") {
                buttonSound.restart();
            } else {
                buttonSound.start();
            }
        }

    } catch (error) {

        console.error(error);
    }
}

function loadGame() {

    let savedGame =
        localStorage.getItem("lastSubwaySave");

    if (savedGame === "story") {

        gameState = "story";

    } else {

        alert("No saved game.");
    }
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
}

function drawHandDrawnDivider(cx, cy, totalWidth) {

    let startX = cx - totalWidth / 2;

    push();

    stroke(150, 160, 170);
    strokeWeight(1.5);
    noFill();

    beginShape();

    for (let i = 0; i <= 60; i++) {

        let x = startX + i * totalWidth / 60;

        let y =
            cy + (noise(i * 0.3 + 100) - 0.5) * 5;

        vertex(x, y);
    }

    endShape();

    for (let i = 0; i < 5; i++) {

        let x = startX + i * totalWidth / 4;

        drawHandDrawnCircle(x, cy, 10, i);
    }

    pop();
}

function drawHandDrawnCircle(x, y, size, index) {

    push();

    stroke(150, 160, 170);
    strokeWeight(1.4);
    fill(14, 21, 28);

    beginShape();

    for (let a = 0; a < TWO_PI; a += 0.2) {

        let r =
            size / 2 +
            (noise(a * 2 + index * 10) - 0.5) * 3;

        vertex(
            x + cos(a) * r,
            y + sin(a) * r
        );
    }

    endShape(CLOSE);

    pop();
}
