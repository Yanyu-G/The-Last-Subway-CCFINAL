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

let gameDeathSound;
let gameDeathTime = 0;
let gameDeathReason = "";

let gameDeathBlackoutDuration = 1500;
let gameDeathTextDuration = 2000;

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

    gameDeathSound = new Tone.Player({
        url: "./assets/music/death.mp3",
        loop: false,
        volume: -4,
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
            console.log(
                "Image loaded:",
                path
            );

            callback(img);
        },

        error => {
            console.error(
                "Image failed:",
                path,
                error
            );
        }
    );
}

function draw() {
    background(0);

    updateBatterySystem();

    if (
        gameState === "phone" ||
        gameState === "story"
    ) {
        if (
            isBatteryEmpty() &&
            !isBranchDeathActive()
        ) {
            startBatteryGameOver();
        }
    }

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

        case "gameOver":
            drawGameOver();
            break;

        case "ending":
            if (typeof drawEnding === "function") {
                drawEnding();
            }
            break;
    }

    if (
        gameState === "phone" &&
        !isBranchDeathActive()
    ) {
        drawBatteryWarning();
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

    for (
        let i = 0;
        i < menuButtons.length;
        i++
    ) {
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

    if (gameState === "ending") {
        if (
            typeof endingMousePressed === "function"
        ) {
            endingMousePressed();
        }

        return;
    }

    if (gameState === "gameOver") {
        gameOverMousePressed();

        return;
    }

    if (
        gameState === "phone" ||
        gameState === "story"
    ) {
        updateBatterySystem();

        if (
            isBatteryEmpty() &&
            !isBranchDeathActive()
        ) {
            startBatteryGameOver();

            return;
        }
    }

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
                    startNewGame();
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
        gameState === "instructions" ||
        gameState === "credits"
    ) {
        if (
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
    let usePhoneVolume =
        gameState === "phone";

    try {
        await Tone.start();

        if (
            !buttonSound ||
            !buttonSound.loaded
        ) {
            return;
        }

        let volume =
            usePhoneVolume &&
            typeof getSettingVolume === "function"
                ? getSettingVolume()
                : 100;

        buttonSound.mute = volume === 0;

        buttonSound.volume.value =
            volume > 0
                ? -8 + 20 * Math.log10(volume / 100)
                : -80;

        if (buttonSound.state === "started") {
            buttonSound.restart();

        } else {
            buttonSound.start();
        }

    } catch (error) {
        console.error(error);
    }
}

function stopGameDeathSound() {
    if (
        gameDeathSound?.loaded &&
        gameDeathSound.state === "started"
    ) {
        try {
            gameDeathSound.stop();

        } catch (error) {
            console.error(error);
        }
    }
}

function resetGameProgress() {
    if (
        typeof stopMusicTemporaryEnding === "function"
    ) {
        stopMusicTemporaryEnding();
    }

    if (
        typeof stopEnding === "function"
    ) {
        stopEnding();
    }

    if (
        typeof resetMusicProgress === "function"
    ) {
        resetMusicProgress();
    }

    if (
        typeof resetSettingProgress === "function"
    ) {
        resetSettingProgress();
    }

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
        typeof stopPhotosBranch === "function"
    ) {
        stopPhotosBranch();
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

    resetBatterySystem();

    phoneBattery = getPhoneBattery();

    if (
        typeof storyPhonePickedUp !== "undefined"
    ) {
        storyPhonePickedUp = false;
    }

    if (
        typeof storyPhoneHover !== "undefined"
    ) {
        storyPhoneHover = false;
    }

    if (
        typeof storyPhoneGlow !== "undefined"
    ) {
        storyPhoneGlow = 0;
    }

    stopGameDeathSound();

    gameDeathTime = 0;
    gameDeathReason = "";
}

function startNewGame() {
    resetGameProgress();

    gameState = "story";

    startStory();

    saveGame("story");

    updateMenuMusic();

    cursor(ARROW);
}

function restartGameAfterDeath() {
    startNewGame();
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
        if (
            typeof stopPhoneBranch === "function"
        ) {
            stopPhoneBranch();
        }

        stopGameDeathSound();

        if (
            typeof stopMusicTemporaryEnding === "function"
        ) {
            stopMusicTemporaryEnding();
        }

        startStory();

        if (
            typeof storyIndex !== "undefined" &&
            typeof storyScenes !== "undefined" &&
            storyScenes.length > 0 &&
            typeof storyFinished !== "undefined" &&
            typeof storyLookedLeft !== "undefined" &&
            typeof storyLookedRight !== "undefined"
        ) {
            storyIndex =
                storyScenes.length - 1;

            storyFinished = true;

            storyLookedLeft = true;
            storyLookedRight = true;

        } else if (
            typeof resumeStory === "function"
        ) {
            resumeStory();

        } else if (
            typeof skipStory === "function"
        ) {
            skipStory();

        } else {
            startNewGame();

            return;
        }

        startBatterySystem(true);

        updateBatterySystem();

        if (isBatteryEmpty()) {
            startBatteryGameOver();

            return;
        }

        startPhone();

        saveGame("phone");

        updateMenuMusic();

    } else if (savedGame === "story") {
        startNewGame();

    } else {
        alert("No saved game.");
    }
}

function isBranchDeathActive() {
    if (gameState !== "phone") {
        return false;
    }

    if (
        phonePage === "call" &&
        typeof isCallEnding === "function" &&
        isCallEnding()
    ) {
        return true;
    }

    if (
        phonePage === "camera" &&
        typeof camPhase !== "undefined" &&
        (
            camPhase === "blackout" ||
            camPhase === "dead"
        )
    ) {
        return true;
    }

    if (
        phonePage === "flashlight" &&
        typeof flPhase !== "undefined" &&
        (
            flPhase === "blackout" ||
            flPhase === "dead"
        )
    ) {
        return true;
    }

    if (
        phonePage === "music" &&
        typeof musicPage !== "undefined" &&
        (
            musicPage === "death" ||
            musicPage === "success"
        )
    ) {
        return true;
    }

    return false;
}

function isGameInteractionLocked() {
    if (
        gameState === "gameOver" ||
        gameState === "ending"
    ) {
        return true;
    }

    if (gameState !== "phone") {
        return false;
    }

    if (isBranchDeathActive()) {
        return true;
    }

    if (
        phonePage === "call" &&
        typeof isCallLocked === "function" &&
        isCallLocked()
    ) {
        return true;
    }

    if (
        phonePage === "camera" &&
        typeof camActive !== "undefined" &&
        camActive
    ) {
        return true;
    }

    if (
        phonePage === "flashlight" &&
        typeof isFlashlightLocked === "function" &&
        isFlashlightLocked()
    ) {
        return true;
    }

    if (
        phonePage === "music" &&
        typeof isMusicLocked === "function" &&
        isMusicLocked()
    ) {
        return true;
    }

    if (
        typeof isPhoneInteractionLocked === "function" &&
        isPhoneInteractionLocked()
    ) {
        return true;
    }

    return false;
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

    if (
        gameState === "phone" &&
        phonePage === "music" &&
        typeof musicSearchInput !== "undefined" &&
        musicSearchInput &&
        document.activeElement === musicSearchInput
    ) {
        if (keyCode === ESCAPE) {
            musicSearchInput.blur();

            return false;
        }

        return;
    }

    if (keyCode !== ESCAPE) {
        return;
    }

    if (isGameInteractionLocked()) {
        return false;
    }

    if (gameState === "phone") {
        saveGame("phone");

        if (
            typeof stopPhoneBranch === "function"
        ) {
            stopPhoneBranch();
        }

    } else if (gameState === "story") {
        if (
            typeof batteryStarted !== "undefined" &&
            batteryStarted
        ) {
            saveGame("phone");

        } else {
            saveGame("story");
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

    if (
        typeof stopMusicTemporaryEnding === "function"
    ) {
        stopMusicTemporaryEnding();
    }

    gameState = "menu";

    updateMenuMusic();

    return false;
}

function drawBatteryWarning() {
    let warning =
        getBatteryWarning();

    if (!warning) return;

    push();

    textFont(bodyFont);
    textStyle(NORMAL);
    textAlign(CENTER, CENTER);

    textSize(
        min(width * 0.025, 26)
    );

    noStroke();

    fill(
        210,
        95,
        95,
        warning.alpha
    );

    drawingContext.shadowColor =
        "rgba(0,0,0,0.9)";

    drawingContext.shadowBlur = 10;

    text(
        warning.text,
        width / 2,
        height * 0.075
    );

    pop();
}

function startBatteryGameOver() {
    if (
        gameState === "gameOver" ||
        gameState === "ending"
    ) {
        return;
    }

    gameState = "gameOver";

    gameDeathReason =
        "Your phone ran out of power.";

    gameDeathTime = millis();

    stopBatterySystem();

    saveGame("story");

    if (
        typeof stopPhoneBranch === "function"
    ) {
        stopPhoneBranch();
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

    if (
        typeof stopMusicTemporaryEnding === "function"
    ) {
        stopMusicTemporaryEnding();
    }

    stopGameDeathSound();

    if (gameDeathSound?.loaded) {
        try {
            gameDeathSound.start();

        } catch (error) {
            console.error(error);
        }
    }

    updateMenuMusic();

    cursor(ARROW);
}

function getGameOverRestartButton() {
    return {
        x: width / 2,

        y: height * 0.73,

        w: min(
            width * 0.5,
            380
        ),

        h: 60
    };
}

function drawGameOver() {
    background(0);

    cursor(ARROW);

    let elapsed =
        millis() - gameDeathTime;

    if (
        elapsed <
        gameDeathBlackoutDuration
    ) {
        return;
    }

    let visibleTime =
        elapsed -
        gameDeathBlackoutDuration;

    let alpha = constrain(
        visibleTime /
        gameDeathTextDuration,
        0,
        1
    ) * 255;

    push();

    textFont(titleFont);
    textStyle(NORMAL);
    textAlign(CENTER, CENTER);

    noStroke();

    fill(
        225,
        alpha
    );

    textSize(
        min(width * 0.13, 150)
    );

    text(
        "YOU DIED",

        width / 2,

        height * 0.42
    );

    textFont(bodyFont);

    textSize(
        min(
            width * 0.025,
            27
        )
    );

    fill(
        150,
        alpha
    );

    text(
        gameDeathReason,

        width / 2,

        height * 0.56
    );

    pop();

    if (
        visibleTime >=
        gameDeathTextDuration
    ) {
        let b =
            getGameOverRestartButton();

        let hover = insideButton(
            b.x,
            b.y,
            b.w,
            b.h
        );

        push();

        textFont(bodyFont);
        textStyle(NORMAL);

        textAlign(
            CENTER,
            CENTER
        );

        noStroke();

        fill(
            hover ? 255 : 160
        );

        textSize(
            min(
                width * 0.03,
                28
            )
        );

        text(
            "RESTART",

            b.x,

            b.y
        );

        if (hover) {
            cursor(HAND);
        }

        pop();
    }
}

function gameOverMousePressed() {
    if (gameState !== "gameOver") {
        return;
    }

    let elapsed =
        millis() - gameDeathTime;

    if (
        elapsed <
        gameDeathBlackoutDuration +
        gameDeathTextDuration
    ) {
        return;
    }

    let b =
        getGameOverRestartButton();

    if (
        insideButton(
            b.x,
            b.y,
            b.w,
            b.h
        )
    ) {
        playButtonSound();

        restartGameAfterDeath();
    }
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