
let titleFont = "Boredom";
let bodyFont = "Corose";
let phoneFont = "monospace";

let gameState = "menu";
let fontReady = false;

let menuBackground;
let backgroundOpacity = 150;

let menuMusic;
let buttonSound;
let menuMusicPlaying = false;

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
    .catch(console.error)
    .finally(() => {
        fontReady = true;
    });

    loadGameImage(
        "./assets/image_menu/subway.png",
        img => menuBackground = img
    );

    preloadStoryAssets();
    preloadPhoneAssets();

    menuMusic = new Tone.Player({
        url: "./assets/music/subway_background.mp3",
        loop: true,
        volume: -12,
        fadeIn: 2,
        fadeOut: 1.5,
        onerror: console.error
    }).toDestination();

    buttonSound = new Tone.Player({
        url: "./assets/music/button_click.mp3",
        volume: -8,
        onerror: console.error
    }).toDestination();

    setupStoryAudio();

    document.addEventListener(
        "pointerdown",
        unlockAudio
    );

    document.addEventListener(
        "keydown",
        unlockAudio
    );

    unlockAudio();
}

function loadGameImage(path, callback) {
    loadImage(
        path,
        img => {
            console.log("Image loaded:", path);
            callback(img);
        },
        error => {
            console.error("Image failed:", path, error);
        }
    );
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
            drawStory();
            break;

        case "phone":
            drawPhone();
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

    textSize(
        min(width * 0.13, 150)
    );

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

    if (!menuBackground) return;

    push();

    imageMode(CENTER);

    let ratio = max(
        width / menuBackground.width,
        height / menuBackground.height
    );

    image(
        menuBackground,
        width / 2,
        height / 2,
        menuBackground.width * ratio,
        menuBackground.height * ratio
    );

    rectMode(CORNER);

    noStroke();

    fill(
        0,
        backgroundOpacity
    );

    rect(
        0,
        0,
        width,
        height
    );

    pop();
}

function drawText(
    content,
    x,
    y,
    size,
    font,
    textColor
) {
    push();

    noStroke();

    fill(textColor);

    textFont(font);
    textSize(size);
    textAlign(CENTER, CENTER);

    text(
        content,
        x,
        y
    );

    pop();
}

function getMenuButton(i) {
    let spacing = min(
        65,
        height * 0.09
    );

    return {
        x: width / 2,

        y:
            height * 0.46 +
            i * spacing,

        w: min(
            280,
            width * 0.8
        ),

        h: min(
            45,
            spacing * 0.8
        )
    };
}

function drawButton(
    label,
    x,
    y,
    w,
    h
) {
    let hover = insideButton(
        x,
        y,
        w,
        h
    );

    push();

    noStroke();

    textFont(titleFont);
    textAlign(CENTER, CENTER);

    textSize(
        hover ? 32 : 28
    );

    fill(
        hover ? 255 : 190
    );

    if (hover) {
        cursor(HAND);
    }

    while (
        textWidth(label) > w &&
        textSize() > 10
    ) {
        textSize(
            textSize() - 1
        );
    }

    text(
        label,
        x,
        y
    );

    pop();
}

function drawInstructions() {
    drawText(
        "HOW TO PLAY",
        width / 2,
        height * 0.18,
        min(width * 0.08, 60),
        titleFont,
        color(235)
    );

    let instructions = [
        "MOUSE — Look around and interact",
        "SCROLL — Explore conversations",
        "KEYBOARD — Type messages",
        "INDEX FINGER — Follow the melody",
        "PINCH — Hold the phone",
        "OPEN PALM — Turn on the flashlight",
        "MOVE HAND — Control the light"
    ];

    for (
        let i = 0;
        i < instructions.length;
        i++
    ) {
        let size = min(
            width * 0.038,
            height * 0.042,
            25
        );

        push();

        textFont(bodyFont);
        textSize(size);

        while (
            textWidth(instructions[i]) >
                width * 0.88 &&
            textSize() > 10
        ) {
            textSize(
                textSize() - 1
            );
        }

        size = textSize();

        pop();

        drawText(
            instructions[i],

            width / 2,

            height *
            (0.30 + i * 0.065),

            size,

            bodyFont,

            color(220)
        );
    }

    drawBackButton();
}

function drawCredits() {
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

    for (
        let i = 0;
        i < credits.length;
        i++
    ) {
        drawText(
            credits[i],

            width / 2,

            height *
            (0.46 + i * 0.085),

            24,

            bodyFont,

            color(220)
        );
    }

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
        for (
            let i = 0;
            i < menuButtons.length;
            i++
        ) {
            let b = getMenuButton(i);

            if (
                insideButton(
                    b.x,
                    b.y,
                    b.w,
                    b.h
                )
            ) {
                playButtonSound();

                if (i === 0) {
                    resetGameProgress();

                    startStory();

                    saveGame("story");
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

                updateMenuMusic();

                return;
            }
        }

    } else if (gameState === "story") {
        storyMousePressed();

    } else if (gameState === "phone") {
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

        updateMenuMusic();
    }
}

function mouseDragged() {
    if (
        gameState === "phone" &&
        typeof phoneMouseDragged === "function"
    ) {
        phoneMouseDragged();
    }
}

function mouseReleased() {
    if (
        gameState === "phone" &&
        typeof phoneMouseReleased === "function"
    ) {
        phoneMouseReleased();
    }
}

function mouseWheel(event) {
    if (
        gameState === "phone" &&
        typeof phoneMouseWheel === "function"
    ) {
        return phoneMouseWheel(event);
    }
}

function insideButton(
    x,
    y,
    w,
    h
) {
    return (
        abs(mouseX - x) < w / 2 &&
        abs(mouseY - y) < h / 2
    );
}

async function unlockAudio() {
    try {
        await Tone.start();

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

    if (
        shouldPlay &&
        !menuMusicPlaying
    ) {
        menuMusic.start();

        menuMusicPlaying = true;
    }

    if (
        !shouldPlay &&
        menuMusicPlaying
    ) {
        menuMusic.stop();

        menuMusicPlaying = false;
    }
}

function startMenuMusic() {
    updateMenuMusic();
}

async function playButtonSound() {
    try {
        await Tone.start();

        if (
            !buttonSound ||
            !buttonSound.loaded
        ) {
            return;
        }

        if (
            buttonSound.state === "started"
        ) {
            buttonSound.restart();

        } else {
            buttonSound.start();
        }

    } catch (error) {
        console.error(error);
    }
}

function resetGameProgress() {
    if (
        typeof stopPhoneBranch === "function"
    ) {
        stopPhoneBranch();
    }

    if (
        typeof stopStoryAudio === "function"
    ) {
        stopStoryAudio();
    }

    if (
        typeof resetMessagesProgress === "function"
    ) {
        resetMessagesProgress();
    }

    if (
        typeof camMelodyClueFound !== "undefined"
    ) {
        camMelodyClueFound = false;
    }

    if (
        typeof flFlashlightClueFound !== "undefined"
    ) {
        flFlashlightClueFound = false;
    }

    if (
        typeof resetMonsterGrowl === "function"
    ) {
        resetMonsterGrowl();
    }

    if (
        typeof phoneBattery !== "undefined"
    ) {
        phoneBattery = 5;
    }

    if (
        typeof storyPhonePickedUp !== "undefined"
    ) {
        storyPhonePickedUp = false;
    }

    if (
        typeof storyPhoneGlow !== "undefined"
    ) {
        storyPhoneGlow = 0;
    }

    if (
        typeof storyPhoneHover !== "undefined"
    ) {
        storyPhoneHover = false;
    }
}

function saveGame(stage) {
    try {
        localStorage.setItem(
            "lastSubwaySave",
            stage
        );

    } catch (error) {
        console.error(error);
    }
}

function loadGame() {
    let savedGame;

    try {
        savedGame = localStorage.getItem(
            "lastSubwaySave"
        );

    } catch (error) {
        console.error(error);

        return;
    }

    if (savedGame === "phone") {
        startStory();

        storyIndex =
            storyScenes.length - 1;

        storyFinished = true;

        storyLookedLeft = true;
        storyLookedRight = true;

        startPhone();

    } else if (savedGame === "story") {
        startStory();

    } else {
        alert("No saved game.");
    }
}

function keyPressed() {
    if (
        gameState === "phone" &&
        phonePage === "messages" &&
        typeof msgInputFocused !== "undefined" &&
        msgInputFocused
    ) {
        if (
            keyCode === ESCAPE &&
            typeof msgBlurInput === "function"
        ) {
            msgBlurInput();

            return false;
        }

        return;
    }

    if (keyCode !== ESCAPE) {
        return;
    }

    if (gameState === "phone") {
        if (
            typeof isPhoneInteractionLocked === "function" &&
            isPhoneInteractionLocked()
        ) {
            return false;
        }

        if (
            typeof stopPhoneBranch === "function"
        ) {
            stopPhoneBranch();
        }
    }

    if (
        typeof stopMonsterGrowl === "function"
    ) {
        stopMonsterGrowl();
    }

    if (
        typeof stopStoryAudio === "function"
    ) {
        stopStoryAudio();
    }

    gameState = "menu";

    updateMenuMusic();

    return false;
}

function drawHandDrawnDivider(
    cx,
    cy,
    totalWidth
) {
    let startX =
        cx - totalWidth / 2;

    push();

    stroke(170);
    strokeWeight(1.5);

    noFill();

    beginShape();

    for (
        let i = 0;
        i <= 60;
        i++
    ) {
        let x =
            startX +
            i * totalWidth / 60;

        let y =
            cy +
            (
                noise(i * 0.3 + 100) -
                0.5
            ) * 5;

        vertex(
            x,
            y
        );
    }

    endShape();

    fill(0);

    for (
        let i = 0;
        i < 5;
        i++
    ) {
        let x =
            startX +
            i * totalWidth / 4;

        beginShape();

        for (
            let a = 0;
            a < TWO_PI;
            a += 0.2
        ) {
            let r =
                5 +
                (
                    noise(a * 2 + i * 10) -
                    0.5
                ) * 3;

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
    resizeCanvas(
        windowWidth,
        windowHeight
    );
}
