let endingActive = false;

let endingStartTime = 0;

let endingPlayer = null;
let endingAudioSession = 0;

let endingImages = {};

let endingImageLoading = {};
let endingImageFailed = {};

let endingPhoneLayout = null;

let endingReturning = false;
let endingReturnTime = 0;

let endingReturnDuration = 1800;

const endingMemoryFiles = [
    "eating.png",
    "graduation.png",
    "birthday.png"
];

const endingTimes = {
    lowerPhone: 5000,
    white: 8000,
    memory1: 14000,
    memory2: 20000,
    memory3: 26000,
    wake: 29000,
    message: 35000,
    quote: 42000,
    credits: 49000
};

function loadEndingAssets() {
    for (let file of endingMemoryFiles) {
        if (
            endingImages[file] ||
            endingImageLoading[file]
        ) {
            continue;
        }

        if (
            typeof photosImages !== "undefined" &&
            photosImages[file]
        ) {
            endingImages[file] = photosImages[file];

            continue;
        }

        endingImageLoading[file] = true;

        loadImage(
            "./assets/photos/" +
            encodeURIComponent(file),

            img => {
                endingImages[file] = img;

                endingImageLoading[file] = false;

                endingImageFailed[file] = false;
            },

            error => {
                endingImageLoading[file] = false;

                endingImageFailed[file] = true;

                console.error(
                    "Ending image failed:",
                    file,
                    error
                );
            }
        );
    }
}

async function startEndingMusic() {
    stopEndingMusic();

    let session = ++endingAudioSession;

    try {
        await Tone.start();

        if (
            session !== endingAudioSession ||
            !endingActive
        ) {
            return;
        }

        let player = new Tone.Player({
            loop: true,
            volume: -8,
            fadeIn: 1.5,
            fadeOut: 1.8
        }).toDestination();

        endingPlayer = player;

        await player.load(
            "./assets/playlist/star.mp3"
        );

        if (
            session !== endingAudioSession ||
            !endingActive ||
            endingPlayer !== player
        ) {
            return;
        }

        player.start();

    } catch (error) {
        console.error(
            "Ending music failed:",
            error
        );
    }
}

function stopEndingMusic() {
    endingAudioSession++;

    if (!endingPlayer) {
        return;
    }

    try {
        endingPlayer.stop();

        endingPlayer.dispose();

    } catch (error) {
        console.error(error);
    }

    endingPlayer = null;
}

function startEnding() {
    if (endingActive) return;

    if (
        typeof getPhoneLayout === "function"
    ) {
        endingPhoneLayout = getPhoneLayout();
    }

    endingActive = true;

    endingReturning = false;

    endingReturnTime = 0;

    endingStartTime = millis();

    if (
        typeof stopMusicTemporaryEnding === "function"
    ) {
        stopMusicTemporaryEnding();
    }

    if (
        typeof stopMusicPlayback === "function"
    ) {
        stopMusicPlayback();
    }

    if (
        typeof removeMusicSearchInput === "function"
    ) {
        removeMusicSearchInput();
    }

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
        typeof stopGameDeathSound === "function"
    ) {
        stopGameDeathSound();
    }

    if (
        typeof stopBatterySystem === "function"
    ) {
        stopBatterySystem();
    }

    gameState = "ending";

    updateMenuMusic();

    loadEndingAssets();

    startEndingMusic();

    cursor(ARROW);
}

function stopEnding() {
    endingActive = false;

    endingReturning = false;

    endingStartTime = 0;

    endingReturnTime = 0;

    endingPhoneLayout = null;

    stopEndingMusic();
}

function endingEase(value) {
    value = constrain(value, 0, 1);

    return (
        value *
        value *
        (3 - 2 * value)
    );
}

function endingFade(
    elapsed,
    duration,
    fadeInDuration = 1000,
    fadeOutDuration = 1000
) {
    let fadeIn = constrain(
        elapsed / fadeInDuration,
        0,
        1
    );

    let fadeOut = constrain(
        (duration - elapsed) /
        fadeOutDuration,

        0,
        1
    );

    return min(
        fadeIn,
        fadeOut
    );
}

function drawEndingCoverImage(
    img,
    alpha = 255,
    zoom = 1
) {
    if (!img || !img.width) {
        return;
    }

    let ratio = max(
        width / img.width,
        height / img.height
    ) * zoom;

    push();

    imageMode(CENTER);

    tint(
        255,
        alpha
    );

    image(
        img,

        width / 2,
        height / 2,

        img.width * ratio,
        img.height * ratio
    );

    pop();
}

function drawEndingSubway(brightness) {
    background(0);

    let darkImage =
        typeof storyImages !== "undefined"
            ? storyImages.dark
            : null;

    let brightImage =
        typeof storyImages !== "undefined"
            ? storyImages.bright
            : null;

    if (!darkImage) {
        darkImage = menuBackground;
    }

    if (!brightImage) {
        brightImage = darkImage;
    }

    drawEndingCoverImage(
        darkImage,
        255,
        1.02
    );

    drawEndingCoverImage(
        brightImage,

        brightness * 255,

        1.02
    );
}

function drawEndingWhiteOverlay(alpha) {
    push();

    rectMode(CORNER);

    noStroke();

    fill(
        255,
        constrain(alpha, 0, 255)
    );

    rect(
        0,
        0,
        width,
        height
    );

    pop();
}

function drawEndingBlackOverlay(alpha) {
    push();

    rectMode(CORNER);

    noStroke();

    fill(
        0,
        constrain(alpha, 0, 255)
    );

    rect(
        0,
        0,
        width,
        height
    );

    pop();
}

function drawEndingText(
    content,
    nx,
    ny,
    size,
    brightness,
    alpha = 255,
    font = bodyFont
) {
    push();

    textFont(font);

    textStyle(NORMAL);

    textAlign(CENTER, CENTER);

    textSize(size);

    noStroke();

    fill(
        brightness,
        alpha
    );

    text(
        content,

        width * nx,
        height * ny
    );

    pop();
}

function drawEndingLowerPhone(elapsed) {
    let progress = endingEase(
        elapsed /
        endingTimes.lowerPhone
    );

    let brightness = endingEase(
        elapsed / 6500
    );

    drawEndingSubway(brightness);

    if (
        phoneImage &&
        endingPhoneLayout
    ) {
        let p = endingPhoneLayout;

        let movement = lerp(
            0,
            height * 0.95,
            progress
        );

        push();

        imageMode(CORNER);

        tint(
            255,
            255
        );

        image(
            phoneImage,

            p.x,
            p.y + movement,

            p.w,
            p.h
        );

        let sx = p.screenX;

        let sy = p.screenY + movement;

        let sw = p.screenW;
        let sh = p.screenH;

        drawingContext.save();

        drawingContext.beginPath();

        drawingContext.rect(
            sx,
            sy,
            sw,
            sh
        );

        drawingContext.clip();

        rectMode(CORNER);

        noStroke();

        fill(18);

        rect(
            sx,
            sy,
            sw,
            sh
        );

        textFont("Arial");

        textStyle(NORMAL);

        textAlign(CENTER, CENTER);

        fill(230);

        textSize(sw * 0.045);

        text(
            "Now Playing",

            sx + sw / 2,
            sy + sh * 0.16
        );

        textSize(sw * 0.23);

        text(
            "♪",

            sx + sw / 2,
            sy + sh * 0.38
        );

        textSize(sw * 0.055);

        text(
            "Twinkle, Twinkle, Little Star",

            sx + sw * 0.07,
            sy + sh * 0.53,

            sw * 0.86,
            sh * 0.15
        );

        textSize(sw * 0.038);

        fill(150);

        text(
            "Playing...",

            sx + sw / 2,
            sy + sh * 0.76
        );

        drawingContext.restore();

        pop();
    }

    let whiteProgress = constrain(
        (elapsed - 2200) / 6000,
        0,
        1
    );

    drawEndingWhiteOverlay(
        whiteProgress * 100
    );
}

function drawEndingWhiteTransition(elapsed) {
    drawEndingSubway(1);

    let progress = endingEase(
        elapsed / 3000
    );

    drawEndingWhiteOverlay(
        lerp(
            47,
            255,
            progress
        )
    );
}

function drawEndingMemory(
    file,
    elapsed,
    duration
) {
    background(255);

    let img = endingImages[file];

    if (!img || !img.width) {
        return;
    }

    let progress = constrain(
        elapsed / duration,
        0,
        1
    );

    let alpha = endingFade(
        elapsed,
        duration,
        1300,
        1500
    ) * 255;

    let zoom = lerp(
        1,
        1.07,
        progress
    );

    push();

    imageMode(CENTER);

    drawingContext.save();

    let ratio = max(
        width / img.width,
        height / img.height
    ) * 1.05;

    drawingContext.filter =
        "blur(35px) saturate(0.65)";

    tint(
        255,
        alpha * 0.32
    );

    image(
        img,

        width / 2,
        height / 2,

        img.width * ratio,
        img.height * ratio
    );

    drawingContext.restore();

    pop();

    let imageRatio = min(
        width * 0.72 / img.width,
        height * 0.78 / img.height
    ) * zoom;

    let imageW =
        img.width * imageRatio;

    let imageH =
        img.height * imageRatio;

    let imageX = width / 2;

    let imageY =
        height / 2 +
        sin(progress * PI) * 5;

    push();

    drawingContext.shadowColor =
        "rgba(0,0,0,0.16)";

    drawingContext.shadowBlur = 35;

    drawingContext.shadowOffsetY = 8;

    rectMode(CENTER);

    noStroke();

    fill(
        255,
        alpha
    );

    rect(
        imageX,
        imageY,

        imageW + 14,
        imageH + 14
    );

    drawingContext.shadowBlur = 0;

    drawingContext.shadowOffsetY = 0;

    imageMode(CENTER);

    tint(
        255,
        alpha
    );

    image(
        img,

        imageX,
        imageY,

        imageW,
        imageH
    );

    pop();
}

function drawEndingMemoryTransition() {
    background(255);
}

function drawEndingWake(elapsed) {
    drawEndingSubway(1);

    let whiteProgress =
        1 -
        endingEase(
            elapsed / 3200
        );

    drawEndingWhiteOverlay(
        whiteProgress * 255
    );

    let alpha = endingFade(
        elapsed,
        6000,
        2000,
        1000
    ) * 220;

    push();

    textFont(bodyFont);

    textStyle(NORMAL);

    textAlign(CENTER, CENTER);

    textSize(
        min(width * 0.025, 28)
    );

    drawingContext.shadowColor =
        "rgba(0,0,0,0.7)";

    drawingContext.shadowBlur = 8;

    noStroke();

    fill(
        255,
        alpha
    );

    text(
        "It was only a dream...",

        width / 2,
        height * 0.78
    );

    pop();
}

function drawEndingMessage(elapsed) {
    drawEndingSubway(1);

    drawEndingBlackOverlay(45);

    let progress = endingEase(
        elapsed / 1200
    );

    let alpha = endingFade(
        elapsed,
        7000,
        1000,
        1400
    ) * 255;

    let cardW = min(
        width * 0.72,
        430
    );

    let cardH = 125;

    let x = width / 2;

    let y = lerp(
        -150,

        height * 0.27,

        progress
    );

    push();

    rectMode(CENTER);

    noStroke();

    drawingContext.shadowColor =
        "rgba(0,0,0,0.18)";

    drawingContext.shadowBlur = 25;

    fill(
        245,
        alpha * 0.96
    );

    rect(
        x,
        y,
        cardW,
        cardH,
        20
    );

    drawingContext.shadowBlur = 0;

    textFont("Arial");

    textStyle(BOLD);

    textAlign(LEFT, CENTER);

    textSize(14);

    fill(
        105,
        alpha
    );

    text(
        "MESSAGES",

        x - cardW * 0.43,
        y - 39
    );

    textStyle(NORMAL);

    textAlign(RIGHT, CENTER);

    textSize(13);

    text(
        "now",

        x + cardW * 0.43,
        y - 39
    );

    textAlign(LEFT, CENTER);

    textStyle(BOLD);

    textSize(18);

    fill(
        30,
        alpha
    );

    text(
        "Mom",

        x - cardW * 0.43,
        y - 5
    );

    textStyle(NORMAL);

    textSize(18);

    text(
        "Come home safely.",

        x - cardW * 0.43,
        y + 26
    );

    pop();

    let fadeToBlack = constrain(
        (elapsed - 5200) / 1800,
        0,
        1
    );

    drawEndingBlackOverlay(
        fadeToBlack * 255
    );
}

function drawEndingQuote(elapsed) {
    background(0);

    let alpha = endingFade(
        elapsed,
        7000,
        1800,
        1500
    ) * 235;

    let size = min(
        width * 0.033,
        34
    );

    drawEndingText(
        "Sometimes, the way out of fear",

        0.5,
        0.43,

        size,
        235,
        alpha
    );

    drawEndingText(
        "is remembering what makes us feel safe.",

        0.5,
        0.51,

        size,
        235,
        alpha
    );
}

function getEndingMenuButton() {
    return {
        x: width / 2,
        y: height * 0.80,

        w: min(
            width * 0.6,
            350
        ),

        h: 60
    };
}

function drawEndingCredits(elapsed) {
    background(0);

    let alpha = constrain(
        elapsed / 2500,
        0,
        1
    ) * 255;

    drawEndingText(
        "THE",

        0.5,
        0.24,

        min(width * 0.06, 45),

        225,

        alpha,

        titleFont
    );

    let titleSize = min(
        width * 0.13,
        150
    );

    push();

    textFont(titleFont);

    textStyle(NORMAL);

    textSize(titleSize);

    while (
        textWidth("LAST SUBWAY") >
        width * 0.85 &&
        titleSize > 10
    ) {
        titleSize--;

        textSize(titleSize);
    }

    textAlign(CENTER, CENTER);

    noStroke();

    fill(
        240,
        alpha
    );

    text(
        "LAST SUBWAY",

        width / 2,
        height * 0.36
    );

    pop();

    drawEndingText(
        "Created by Hanni & Yanyu",

        0.5,
        0.54,

        min(width * 0.027, 28),

        210,
        alpha
    );

    drawEndingText(
        "NYU IDM — Creative Coding",

        0.5,
        0.60,

        min(width * 0.021, 22),

        160,
        alpha
    );

    drawEndingText(
        "Fall 2026",

        0.5,
        0.65,

        min(width * 0.021, 22),

        160,
        alpha
    );

    if (elapsed >= 3000) {
        let b = getEndingMenuButton();

        let hover = insideButton(
            b.x,
            b.y,
            b.w,
            b.h
        );

        drawEndingText(
            "BACK TO MENU",

            0.5,
            0.80,

            min(width * 0.027, 28),

            hover ? 255 : 165,

            alpha
        );

        if (
            hover &&
            !endingReturning
        ) {
            cursor(HAND);
        }
    }
}

function drawEnding() {
    if (!endingActive) {
        return;
    }

    let elapsed =
        millis() - endingStartTime;

    if (elapsed < endingTimes.lowerPhone) {

        drawEndingLowerPhone(
            elapsed
        );

    } else if (elapsed < endingTimes.white) {

        drawEndingWhiteTransition(
            elapsed -
            endingTimes.lowerPhone
        );

    } else if (elapsed < endingTimes.memory1) {

        drawEndingMemory(
            "eating.png",

            elapsed -
            endingTimes.white,

            endingTimes.memory1 -
            endingTimes.white
        );

    } else if (elapsed < endingTimes.memory2) {

        drawEndingMemory(
            "graduation.png",

            elapsed -
            endingTimes.memory1,

            endingTimes.memory2 -
            endingTimes.memory1
        );

    } else if (elapsed < endingTimes.memory3) {

        drawEndingMemory(
            "birthday.png",

            elapsed -
            endingTimes.memory2,

            endingTimes.memory3 -
            endingTimes.memory2
        );

    } else if (elapsed < endingTimes.wake) {

        drawEndingMemoryTransition();

    } else if (elapsed < endingTimes.message) {

        drawEndingWake(
            elapsed -
            endingTimes.wake
        );

    } else if (elapsed < endingTimes.quote) {

        drawEndingMessage(
            elapsed -
            endingTimes.message
        );

    } else if (elapsed < endingTimes.credits) {

        drawEndingQuote(
            elapsed -
            endingTimes.quote
        );

    } else {

        drawEndingCredits(
            elapsed -
            endingTimes.credits
        );
    }

    if (endingReturning) {
        let returnElapsed =
            millis() -
            endingReturnTime;

        let progress = constrain(
            returnElapsed /
            endingReturnDuration,

            0,
            1
        );

        drawEndingBlackOverlay(
            progress * 255
        );

        if (progress >= 1) {
            finishEnding();
        }
    }
}

function endingMousePressed() {
    if (
        !endingActive ||
        endingReturning
    ) {
        return;
    }

    let elapsed =
        millis() -
        endingStartTime;

    if (
        elapsed <
        endingTimes.credits + 3000
    ) {
        return;
    }

    let b = getEndingMenuButton();

    if (
        insideButton(
            b.x,
            b.y,
            b.w,
            b.h
        )
    ) {
        endingReturning = true;

        endingReturnTime = millis();

        if (
            endingPlayer &&
            endingPlayer.loaded
        ) {
            try {
                endingPlayer.stop();

            } catch (error) {
                console.error(error);
            }
        }
    }
}

function finishEnding() {
    stopEnding();

    if (
        typeof resetGameProgress === "function"
    ) {
        resetGameProgress();
    }

    try {
        localStorage.removeItem(
            "lastSubwaySave"
        );

    } catch (error) {
        console.error(error);
    }

    gameState = "menu";

    updateMenuMusic();

    cursor(ARROW);
}

window.addEventListener(
    "pagehide",
    stopEnding
);