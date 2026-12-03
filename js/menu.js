
let titleFont = "Boredom";
let bodyFont = "Corose";
let phoneFont = "monospace";

let gameState = "menu";
let fontReady = false;

let menuBackground;
let backgroundOpacity = 150;

let menuMusic;
let buttonSound;

let menuButtons = [
    "NEW GAME",
    "CONTINUE",
    "HOW TO PLAY",
    "CREDITS"
];

function preload() {
    menuBackground = loadImage(
        "./assets/image_menu/subway.png"
    );
}

function setup() {
    createCanvas(windowWidth, windowHeight);

    textAlign(CENTER, CENTER);
    rectMode(CENTER);

    Promise.all([
        document.fonts.load('150px "Boredom"'),
        document.fonts.load('32px "Corose"')
    ])
    .catch(console.error)
    .finally(() => {
        fontReady = true;
    });

    menuMusic = new Tone.Player({
        url: "./assets/music/subway_background.mp3",
        loop: true,
        volume: -12,
        fadeIn: 2,
        fadeOut: 1.5,
        onload: unlockAudio,
        onerror: console.error
    }).toDestination();

    buttonSound = new Tone.Player({
        url: "./assets/music/button_click.mp3",
        volume: -8,
        onerror: console.error
    }).toDestination();

    document.addEventListener("pointerdown", unlockAudio);
    document.addEventListener("keydown", unlockAudio);
}

function draw() {
    background(0);
    updateMenuMusic();

    if (!fontReady) return;

    cursor(ARROW);
    textAlign(CENTER, CENTER);
    rectMode(CENTER);

    switch (gameState) {
        case "menu":
            drawMenu();
            break;

        case "instructions":
            drawInstructions();
            break;

        case "credits":
            drawCredits();
            break;

        case "story":
            if (typeof drawStory === "function") {
                drawStory();
            } else {
                drawStoryPlaceholder();
            }
            break;

        case "phone":
            if (typeof drawPhone === "function") {
                drawPhone();
            } else {
                drawPhonePlaceholder();
            }
            break;
    }
}

function drawMenu() {
    drawMenuBackground();

    drawText(
        "THE",
        width / 2,
        height * 0.15,
        min(width * 0.06, 45),
        titleFont,
        color(200)
    );

    push();

    textFont(titleFont);
    textSize(min(width * 0.13, 150));

    while (
        textWidth("LAST SUBWAY") > width * 0.85 &&
        textSize() > 10
    ) {
        textSize(textSize() - 1);
    }

    noStroke();
    fill(235);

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

    for (let i = 0; i < menuButtons.length; i++) {
        let b = getMenuButton(i);

        drawButton(
            menuButtons[i],
            b.x,
            b.y,
            b.w,
            b.h
        );
    }

    drawText(
        "What are you afraid of?",
        width / 2,
        height - 35,
        18,
        bodyFont,
        color(160)
    );
}

function drawMenuBackground() {
    background(0);

    if (!menuBackground || !menuBackground.width) {
        return;
    }

    let ratio = max(
        width / menuBackground.width,
        height / menuBackground.height
    );

    let imgWidth = menuBackground.width * ratio;
    let imgHeight = menuBackground.height * ratio;

    push();

    imageMode(CENTER);

    image(
        menuBackground,
        width / 2,
        height / 2,
        imgWidth,
        imgHeight
    );

    rectMode(CORNER);
    noStroke();
    fill(0, backgroundOpacity);
    rect(0, 0, width, height);

    pop();
}

function drawText(content, x, y, size, font, textColor) {
    push();

    noStroke();
    fill(textColor);
    textFont(font);
    textSize(size);
    textAlign(CENTER, CENTER);
    text(content, x, y);

    pop();
}

function getMenuButton(i) {
    let spacing = min(65, height * 0.09);

    return {
        x: width / 2,
        y: height * 0.46 + i * spacing,
        w: min(280, width * 0.8),
        h: min(45, spacing * 0.8)
    };
}

function drawButton(label, x, y, w, h) {
    let hover = insideButton(x, y, w, h);

    push();

    noStroke();
    textFont(titleFont);
    textAlign(CENTER, CENTER);
    textSize(hover ? 32 : 28);
    fill(hover ? 255 : 190);

    if (hover) cursor(HAND);

    while (textWidth(label) > w && textSize() > 10) {
        textSize(textSize() - 1);
    }

    text(label, x, y);

    pop();
}

function drawInstructions() {
    background(0);

    drawText(
        "HOW TO PLAY",
        width / 2,
        height * 0.18,
        min(width * 0.08, 60),
        titleFont,
        color(235)
    );

    let instructions = [
        "MOUSE — Interact with objects",
        "F — Flashlight",
        "SPACE — Calm down",
        "MICROPHONE — Speak or ask for help"
    ];

    for (let i = 0; i < instructions.length; i++) {
        drawText(
            instructions[i],
            width / 2,
            height * (0.35 + i * 0.08),
            min(width * 0.045, 25),
            bodyFont,
            color(220)
        );
    }

    drawBackButton();
}

function drawCredits() {
    background(0);

    drawText(
        "CREDITS",
        width / 2,
        height * 0.2,
        min(width * 0.08, 60),
        titleFont,
        color(235)
    );

    drawText(
        "The Last Subway",
        width / 2,
        height * 0.36,
        28,
        titleFont,
        color(220)
    );

    let credits = [
        "Created by Hanni & Yanyu",
        "NYU IDM — Creative Coding",
        "Fall 2026"
    ];

    for (let i = 0; i < credits.length; i++) {
        drawText(
            credits[i],
            width / 2,
            height * (0.46 + i * 0.085),
            24,
            bodyFont,
            color(220)
        );
    }

    drawBackButton();
}

function drawStoryPlaceholder() {
    drawText(
        "It's been a long day...",
        width / 2,
        height / 2 - 30,
        32,
        bodyFont,
        color(220)
    );

    drawText(
        "Maybe I should get some rest.",
        width / 2,
        height / 2 + 20,
        25,
        bodyFont,
        color(220)
    );

    drawBackButton();
}

function drawPhonePlaceholder() {
    drawText(
        "PHONE INTERFACE",
        width / 2,
        height / 2,
        45,
        titleFont,
        color(220)
    );

    drawBackButton();
}

function drawBackButton() {
    drawButton(
        "BACK",
        width / 2,
        height * 0.85,
        200,
        45
    );
}

function mousePressed() {
    unlockAudio();

    if (!fontReady) return;

    if (gameState === "menu") {
        for (let i = 0; i < menuButtons.length; i++) {
            let b = getMenuButton(i);

            if (insideButton(b.x, b.y, b.w, b.h)) {
                playButtonSound();

                if (i === 0) openStory();
                if (i === 1) loadGame();
                if (i === 2) gameState = "instructions";
                if (i === 3) gameState = "credits";

                return;
            }
        }
    } else if (
        gameState === "story" &&
        typeof storyMousePressed === "function"
    ) {
        storyMousePressed();

    } else if (
        gameState === "phone" &&
        typeof phoneMousePressed === "function"
    ) {
        phoneMousePressed();

    } else if (
        insideButton(
            width / 2,
            height * 0.85,
            200,
            45
        )
    ) {
        playButtonSound();
        gameState = "menu";
    }
}

function insideButton(x, y, w, h) {
    return (
        abs(mouseX - x) < w / 2 &&
        abs(mouseY - y) < h / 2
    );
}

function openStory() {
    if (typeof startStory === "function") {
        startStory();
    } else {
        gameState = "story";
    }
}

function loadGame() {
    let savedGame = localStorage.getItem("lastSubwaySave");

    if (savedGame === "story") {
        openStory();
    } else {
        alert("No saved game.");
    }
}

async function unlockAudio() {
    try {
        if (Tone.context.state !== "running") {
            await Tone.start();
        }

        updateMenuMusic();
    } catch (error) {
        console.error(error);
    }
}

function updateMenuMusic() {
    if (
        !menuMusic ||
        !menuMusic.loaded ||
        Tone.context.state !== "running"
    ) {
        return;
    }

    let shouldPlay = [
        "menu",
        "instructions",
        "credits"
    ].includes(gameState);

    if (shouldPlay && menuMusic.state !== "started") {
        menuMusic.start();
    }

    if (!shouldPlay && menuMusic.state === "started") {
        menuMusic.stop();
    }
}

async function playButtonSound() {
    try {
        await Tone.start();

        if (!buttonSound || !buttonSound.loaded) return;

        if (buttonSound.state === "started") {
            buttonSound.restart();
        } else {
            buttonSound.start();
        }
    } catch (error) {
        console.error(error);
    }
}

function drawHandDrawnDivider(cx, cy, totalWidth) {
    let startX = cx - totalWidth / 2;

    push();

    stroke(170);
    strokeWeight(1.5);
    noFill();

    beginShape();

    for (let i = 0; i <= 60; i++) {
        let x = startX + i * totalWidth / 60;
        let y = cy + (noise(i * 0.3 + 100) - 0.5) * 5;

        vertex(x, y);
    }

    endShape();

    fill(0);

    for (let i = 0; i < 5; i++) {
        let x = startX + i * totalWidth / 4;

        beginShape();

        for (let a = 0; a < TWO_PI; a += 0.2) {
            let r = 5 + (noise(a * 2 + i * 10) - 0.5) * 3;

            vertex(
                x + cos(a) * r,
                cy + sin(a) * r
            );
        }

        endShape(CLOSE);
    }

    pop();
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
}
