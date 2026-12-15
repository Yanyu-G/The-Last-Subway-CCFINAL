let storyImages = {
    bright: null,
    dark: null,
    seatPhone: null
};

let storySoundPaths = {
    passengers: "./assets/music/subway_newyork_human.mp3",
    ambient: "./assets/music/subway_tunnel.mp3"
};

let storySounds = {
    passengers: null,
    ambient: null
};

let storyAudioPromise = null;
let storyAudioReady = false;
let storyAudioEnabled = false;

let storyStartTime = 0;
let storySceneStart = 0;
let storyScene = 0;

let storyLookX = 0;
let storyLookY = 0;

let storyLookStrengthX = 0.065;
let storyLookStrengthY = 0.018;
let storyLookZoom = 1.15;

let storyPhonePickedUp = false;
let storyPhoneGlow = 0;
let storyPhoneHover = false;

let storySeatPhoneX = 0.345;
let storySeatPhoneY = 0.795;
let storySeatPhoneSize = 0.075;

let storyPhoneGlowSpeed = 2.2;
let storyPhoneGlowSize = 1.15;
let storyPhoneGlowStrength = 0.65;

let storyEyelidBlur = 35;

let storyBackgroundLayout = null;
let storyAssetLoading = {};

let storySceneDurations = [
    6000,
    5000,
    3000,
    5000,
    6000,
    6000
];

function preloadStoryAssets() {
    loadStoryAsset(
        "bright",
        "./assets/image_story/subway_bright.jpg"
    );

    loadStoryAsset(
        "dark",
        "./assets/image_story/subway_dark.png"
    );

    loadStoryAsset(
        "seatPhone",
        "./assets/image_story/phone_on_seat.png"
    );
}

function loadStoryAsset(name, path) {
    if (
        storyImages[name] ||
        storyAssetLoading[name]
    ) {
        return;
    }

    storyAssetLoading[name] = true;

    loadImage(
        path,

        img => {
            storyImages[name] = img;
            storyAssetLoading[name] = false;
        },

        error => {
            storyAssetLoading[name] = false;

            console.error(
                "Story image failed:",
                path,
                error
            );
        }
    );
}

function ensureStoryAssets() {
    preloadStoryAssets();
}

async function setupStoryAudio() {
    if (storyAudioReady) return;

    if (storyAudioPromise) {
        return storyAudioPromise;
    }

    storyAudioPromise = (async () => {
        await Tone.start();

        storySounds.passengers = new Tone.Player({
            loop: true,
            volume: -12,
            fadeIn: 1.5,
            fadeOut: 1.5
        }).toDestination();

        storySounds.ambient = new Tone.Player({
            loop: true,
            volume: -15,
            fadeIn: 2,
            fadeOut: 1.5
        }).toDestination();

        await Promise.all([
            storySounds.passengers.load(
                storySoundPaths.passengers
            ),

            storySounds.ambient.load(
                storySoundPaths.ambient
            )
        ]);

        storyAudioReady = true;
    })();

    try {
        await storyAudioPromise;

    } catch (error) {
        console.error(
            "Story audio error:",
            error
        );

    } finally {
        storyAudioPromise = null;
    }
}

function startStorySound(name) {
    let sound = storySounds[name];

    if (
        !storyAudioEnabled ||
        !sound ||
        !sound.loaded
    ) {
        return;
    }

    if (sound.state !== "started") {
        sound.start();
    }
}

function stopStorySound(name) {
    let sound = storySounds[name];

    if (
        sound &&
        sound.loaded &&
        sound.state === "started"
    ) {
        sound.stop();
    }
}

function stopStoryAudio() {
    storyAudioEnabled = false;

    for (let name in storySounds) {
        stopStorySound(name);
    }
}

function updateStoryAudio() {
    if (!storyAudioReady) return;
    if (!storyAudioEnabled) return;

    if (
        gameState === "phone" ||
        storyScene >= 3
    ) {
        stopStorySound("passengers");
        startStorySound("ambient");

    } else if (storyScene <= 1) {
        stopStorySound("ambient");
        startStorySound("passengers");

    } else {
        stopStorySound("passengers");
        stopStorySound("ambient");
    }
}

function startStory() {
    stopStoryAudio();

    ensureStoryAssets();

    if (
        typeof stopMenuMusic === "function"
    ) {
        stopMenuMusic();
    }

    storyScene = 0;

    storyStartTime = millis();
    storySceneStart = millis();

    storyLookX = 0;
    storyLookY = 0;

    storyPhonePickedUp = false;
    storyPhoneGlow = 0;
    storyPhoneHover = false;

    storyBackgroundLayout = null;

    storyAudioEnabled = true;

    gameState = "story";

    setupStoryAudio().then(() => {
        if (
            gameState === "story" ||
            gameState === "phone"
        ) {
            updateStoryAudio();
        }
    });

    if (typeof saveGame === "function") {
        saveGame("story");
    }
}

function resumeStory() {
    stopStoryAudio();

    ensureStoryAssets();

    storyScene = storySceneDurations.length;

    storyStartTime = millis();
    storySceneStart = millis();

    storyLookX = 0;
    storyLookY = 0;

    storyPhonePickedUp = false;
    storyPhoneGlow = 0;
    storyPhoneHover = false;

    storyBackgroundLayout = null;

    storyAudioEnabled = true;

    gameState = "story";

    setupStoryAudio().then(() => {
        if (
            gameState === "story" ||
            gameState === "phone"
        ) {
            updateStoryAudio();
        }
    }).catch(console.error);
}

function continueStory() {
    resumeStory();
}

function updateStoryScene() {
    if (
        storyScene >= storySceneDurations.length
    ) {
        return;
    }

    let elapsed =
        millis() - storySceneStart;

    let duration =
        storySceneDurations[storyScene];

    if (elapsed >= duration) {
        if (
            storyScene ===
            storySceneDurations.length - 1
        ) {
            skipStory();

        } else {
            storyScene++;
            storySceneStart = millis();
        }
    }
}

function getStorySceneProgress() {
    if (
        storyScene >= storySceneDurations.length
    ) {
        return 1;
    }

    return constrain(
        (millis() - storySceneStart) /
        storySceneDurations[storyScene],
        0,
        1
    );
}

function updateStoryLook() {
    let targetX = map(
        mouseX,
        0,
        width,
        width * storyLookStrengthX,
        -width * storyLookStrengthX
    );

    let targetY = map(
        mouseY,
        0,
        height,
        height * storyLookStrengthY,
        -height * storyLookStrengthY
    );

    targetX = constrain(
        targetX,
        -width * storyLookStrengthX,
        width * storyLookStrengthX
    );

    targetY = constrain(
        targetY,
        -height * storyLookStrengthY,
        height * storyLookStrengthY
    );

    storyLookX = lerp(
        storyLookX,
        targetX,
        0.055
    );

    storyLookY = lerp(
        storyLookY,
        targetY,
        0.055
    );
}

function getStoryImageLayout(
    img,
    zoom = 1,
    offsetX = 0,
    offsetY = 0
) {
    if (
        !img ||
        !img.width ||
        !img.height
    ) {
        return null;
    }

    let scaleValue = max(
        width / img.width,
        height / img.height
    ) * zoom;

    let w = img.width * scaleValue;
    let h = img.height * scaleValue;

    let x =
        width / 2 -
        w / 2 +
        offsetX;

    let y =
        height / 2 -
        h / 2 +
        offsetY;

    return {
        x,
        y,
        w,
        h
    };
}

function drawStoryImage(
    img,
    zoom = 1,
    offsetX = 0,
    offsetY = 0,
    opacity = 255
) {
    let p = getStoryImageLayout(
        img,
        zoom,
        offsetX,
        offsetY
    );

    if (!p) return null;

    push();

    imageMode(CORNER);

    tint(255, opacity);

    image(
        img,
        p.x,
        p.y,
        p.w,
        p.h
    );

    pop();

    return p;
}

function drawStoryLookBackground() {
    background(0);

    updateStoryLook();

    storyBackgroundLayout =
        drawStoryImage(
            storyImages.dark,
            storyLookZoom,
            storyLookX,
            storyLookY
        );

    return storyBackgroundLayout;
}

function drawStoryLighting() {
    push();

    let ctx = drawingContext;

    ctx.save();

    let flicker =
        noise(millis() * 0.0015);

    let gradient =
        ctx.createRadialGradient(
            width * 0.50 +
                storyLookX * 0.25,

            height * 0.48 +
                storyLookY * 0.25,

            min(width, height) * 0.08,

            width * 0.50,

            height * 0.50,

            max(width, height) * 0.65
        );

    gradient.addColorStop(
        0,
        "rgba(0,0,0,0)"
    );

    gradient.addColorStop(
        0.45,
        "rgba(0,0,0,0.10)"
    );

    gradient.addColorStop(
        1,
        "rgba(0,0,0,0.78)"
    );

    ctx.fillStyle = gradient;

    ctx.fillRect(
        0,
        0,
        width,
        height
    );

    ctx.restore();

    rectMode(CORNER);

    noStroke();

    fill(
        0,
        8 + flicker * 18
    );

    rect(
        0,
        0,
        width,
        height
    );

    pop();
}

function drawStoryEyelids(amount) {
    amount = constrain(
        amount,
        0,
        1
    );

    if (amount <= 0) return;

    let ctx = drawingContext;

    let lidHeight =
        height * 0.5 * amount;

    let blur = storyEyelidBlur;

    push();

    ctx.save();

    let topGradient =
        ctx.createLinearGradient(
            0,
            max(0, lidHeight - blur),
            0,
            lidHeight + blur
        );

    topGradient.addColorStop(
        0,
        "rgba(0,0,0,1)"
    );

    topGradient.addColorStop(
        1,
        "rgba(0,0,0,0)"
    );

    ctx.fillStyle = topGradient;

    ctx.fillRect(
        0,
        0,
        width,
        lidHeight + blur
    );

    let bottomGradient =
        ctx.createLinearGradient(
            0,
            height - lidHeight - blur,
            0,
            height - lidHeight + blur
        );

    bottomGradient.addColorStop(
        0,
        "rgba(0,0,0,0)"
    );

    bottomGradient.addColorStop(
        1,
        "rgba(0,0,0,1)"
    );

    ctx.fillStyle = bottomGradient;

    ctx.fillRect(
        0,
        height - lidHeight - blur,
        width,
        lidHeight + blur
    );

    ctx.restore();

    if (amount > 0.98) {
        noStroke();

        rectMode(CORNER);

        fill(0);

        rect(
            0,
            0,
            width,
            height
        );
    }

    pop();
}

function drawStoryText(
    content,
    y,
    size = 24,
    opacity = 230
) {
    push();

    textFont(bodyFont);

    textStyle(NORMAL);

    textAlign(CENTER, CENTER);

    textSize(size);

    noStroke();

    fill(235, opacity);

    drawingContext.shadowColor =
        "rgba(0,0,0,0.8)";

    drawingContext.shadowBlur = 6;

    text(
        content,
        width / 2,
        y
    );

    pop();
}

function getStoryTextOpacity(
    progress,
    fadeIn = 0.16,
    fadeOut = 0.18
) {
    let alpha = 255;

    if (progress < fadeIn) {
        alpha = map(
            progress,
            0,
            fadeIn,
            0,
            255
        );
    }

    if (progress > 1 - fadeOut) {
        alpha = map(
            progress,
            1 - fadeOut,
            1,
            255,
            0
        );
    }

    return constrain(
        alpha,
        0,
        255
    );
}

function drawStory() {
    updateStoryScene();

    updateStoryAudio();

    background(0);

    let progress =
        getStorySceneProgress();

    let alpha =
        getStoryTextOpacity(progress);

    if (storyScene === 0) {
        drawStoryImage(
            storyImages.bright,
            1.04
        );

        drawStoryText(
            "Another long day...",
            height * 0.78,
            min(width * 0.020, 28),
            alpha
        );

    } else if (storyScene === 1) {
        drawStoryImage(
            storyImages.bright,
            1.045
        );

        let blink = pow(
            progress,
            1.8
        );

        drawStoryEyelids(blink);

        drawStoryText(
            "I'm so tired...",
            height * 0.74,
            min(width * 0.018, 26),
            alpha
        );

    } else if (storyScene === 2) {
        background(0);

    } else if (storyScene === 3) {
        drawStoryImage(
            storyImages.dark,
            1.06
        );

        drawStoryLighting();

        let blink =
            1 - sin(progress * PI);

        drawStoryEyelids(blink);

        drawStoryText(
            "What was that?",
            height * 0.74,
            min(width * 0.018, 26),
            alpha
        );

    } else if (storyScene === 4) {
        drawStoryImage(
            storyImages.dark,
            1.065
        );

        drawStoryLighting();

        let eyeOpen = constrain(
            1 - progress * 2.5,
            0,
            1
        );

        drawStoryEyelids(eyeOpen);

        drawStoryText(
            "Where is everyone?",
            height * 0.74,
            min(width * 0.018, 26),
            alpha
        );

    } else if (storyScene === 5) {
        drawStoryLookBackground();

        drawStoryLighting();

        drawStoryText(
            "Something isn't right...",
            height * 0.71,
            min(width * 0.018, 28),
            alpha
        );

        drawStoryText(
            "Move your mouse to look around.",
            height * 0.77,
            min(width * 0.015, 23),
            alpha * 0.85
        );

    } else {
        drawStoryFindPhone();
    }

    drawStorySkipButton();
}

function getStorySkipButton() {
    return {
        x: width * 0.90,
        y: height * 0.92,

        w: min(
            width * 0.18,
            180
        ),

        h: min(
            height * 0.10,
            48
        )
    };
}

function isStorySkipHovered() {
    let b = getStorySkipButton();

    return (
        mouseX >= b.x - b.w / 2 &&
        mouseX <= b.x + b.w / 2 &&
        mouseY >= b.y - b.h / 2 &&
        mouseY <= b.y + b.h / 2
    );
}

function drawStorySkipButton() {
    if (
        gameState !== "story" ||
        storyScene >= storySceneDurations.length - 1
    ) {
        return;
    }

    let b = getStorySkipButton();

    let hover =
        isStorySkipHovered();

    push();

    textFont(bodyFont);

    textStyle(NORMAL);

    textAlign(CENTER, CENTER);

    textSize(
        min(width * 0.024, 24)
    );

    noStroke();

    fill(
        hover ? 255 : 200
    );

    drawingContext.shadowColor =
        "rgba(0,0,0,0.95)";

    drawingContext.shadowBlur = 8;

    text(
        "SKIP >>",
        b.x,
        b.y
    );

    pop();

    if (hover) {
        cursor(HAND);
    }
}

function skipStoryIntro() {
    storyScene =
        storySceneDurations.length - 1;

    storySceneStart = millis();

    storyLookX = 0;
    storyLookY = 0;

    storyPhonePickedUp = false;
    storyPhoneHover = false;
    storyPhoneGlow = 0;

    storyBackgroundLayout = null;

    storyAudioEnabled = true;

    updateStoryAudio();
}

function getSeatPhoneLayout() {
    let bg =
        storyBackgroundLayout ||
        getStoryImageLayout(
            storyImages.dark,
            storyLookZoom,
            storyLookX,
            storyLookY
        );

    if (!bg) {
        bg = {
            x: 0,
            y: 0,
            w: width,
            h: height
        };
    }

    let img = storyImages.seatPhone;

    let w =
        bg.w * storySeatPhoneSize;

    let h =
        img &&
        img.width > 1 &&
        img.height > 1

        ? w * img.height / img.width

        : w * 0.48;

    return {
        x: constrain(
            bg.x + bg.w * storySeatPhoneX,
            w / 2,
            width - w / 2
        ),

        y: constrain(
            bg.y + bg.h * storySeatPhoneY,
            h / 2,
            height - h / 2
        ),

        w,
        h
    };
}

function isSeatPhoneHovered(p) {
    if (
        !p ||
        storyPhonePickedUp
    ) {
        return false;
    }

    return (
        mouseX >= p.x - p.w * 0.65 &&
        mouseX <= p.x + p.w * 0.65 &&
        mouseY >= p.y - p.h * 0.85 &&
        mouseY <= p.y + p.h * 0.85
    );
}

function drawSeatPhoneGlow(p) {
    let time =
        millis() / 1000;

    let pulse =
        (
            sin(
                time * storyPhoneGlowSpeed
            ) + 1
        ) / 2;

    let irregular =
        noise(time * 2.8);

    let strength =
        0.12 +
        pulse * 0.36 +
        irregular * 0.12;

    if (storyPhoneHover) {
        strength = 0.95;
    }

    storyPhoneGlow = lerp(
        storyPhoneGlow,
        strength,
        0.07
    );

    let ctx = drawingContext;

    let radius =
        p.w * storyPhoneGlowSize;

    push();

    ctx.save();

    ctx.translate(
        p.x,
        p.y
    );

    ctx.scale(
        1,
        0.38
    );

    let gradient =
        ctx.createRadialGradient(
            0,
            0,
            0,
            0,
            0,
            radius
        );

    gradient.addColorStop(
        0,
        `rgba(235,235,235,${storyPhoneGlow * storyPhoneGlowStrength})`
    );

    gradient.addColorStop(
        0.30,
        `rgba(225,225,225,${storyPhoneGlow * 0.18})`
    );

    gradient.addColorStop(
        0.65,
        `rgba(220,220,220,${storyPhoneGlow * 0.055})`
    );

    gradient.addColorStop(
        1,
        "rgba(220,220,220,0)"
    );

    ctx.globalCompositeOperation =
        "screen";

    ctx.fillStyle = gradient;

    ctx.fillRect(
        -radius,
        -radius,
        radius * 2,
        radius * 2
    );

    ctx.restore();

    pop();
}

function drawSeatPhone() {
    if (storyPhonePickedUp) {
        return;
    }

    let p = getSeatPhoneLayout();

    if (!p) return;

    storyPhoneHover =
        isSeatPhoneHovered(p);

    if (storyPhoneHover) {
        cursor(HAND);
    }

    drawSeatPhoneGlow(p);

    let img = storyImages.seatPhone;

    if (
        !img ||
        img.width <= 1 ||
        img.height <= 1
    ) {
        push();

        rectMode(CENTER);

        stroke(185);
        strokeWeight(1);

        fill(24);

        rect(
            p.x,
            p.y,
            p.w,
            p.h,
            4
        );

        noStroke();

        fill(
            120,
            150 + storyPhoneGlow * 100
        );

        rect(
            p.x,
            p.y,
            p.w * 0.86,
            p.h * 0.78,
            2
        );

        pop();

        return;
    }

    let pulse =
        (
            sin(
                millis() * 0.0022
            ) + 1
        ) / 2;

    push();

    imageMode(CENTER);

    tint(
        255,
        220 + pulse * 35
    );

    image(
        storyImages.seatPhone,
        p.x,
        p.y,
        p.w,
        p.h
    );

    pop();

    push();

    drawingContext.save();

    drawingContext.globalCompositeOperation =
        "screen";

    drawingContext.shadowColor =
        "rgba(235,235,235,0.8)";

    drawingContext.shadowBlur =
        6 + storyPhoneGlow * 18;

    imageMode(CENTER);

    tint(
        255,
        storyPhoneGlow * 100
    );

    image(
        storyImages.seatPhone,
        p.x,
        p.y,
        p.w,
        p.h
    );

    drawingContext.restore();

    pop();
}

function drawStoryFindPhone() {
    drawStoryLookBackground();

    drawStoryLighting();

    drawSeatPhone();

    let elapsed =
        millis() - storySceneStart;

    let alpha =
        constrain(
            elapsed / 1200,
            0,
            1
        ) * 235;

    drawStoryText(
        "Something isn't right...",
        height * 0.71,
        min(width * 0.018, 28),
        alpha
    );

    drawStoryText(
        "Where's my phone?",
        height * 0.77,
        min(width * 0.015, 23),
        alpha * 0.85
    );
}

function pickUpStoryPhone() {
    if (
        storyPhonePickedUp ||
        gameState !== "story"
    ) {
        return;
    }

    updateBatterySystem();

    if (isBatteryEmpty()) {
        startBatteryGameOver();

        return;
    }

    storyPhonePickedUp = true;
    storyPhoneHover = false;

    if (
        typeof playButtonSound === "function"
    ) {
        playButtonSound();
    }

    startPhone();
}

function storyMousePressed() {
    if (gameState !== "story") {
        return;
    }

    if (
        storyScene < storySceneDurations.length - 1 &&
        isStorySkipHovered()
    ) {
        if (
            typeof playButtonSound === "function"
        ) {
            playButtonSound();
        }

        skipStoryIntro();

        cursor(ARROW);

        return;
    }

    if (
        storyScene < storySceneDurations.length
    ) {
        return;
    }

    let p = getSeatPhoneLayout();

    if (isSeatPhoneHovered(p)) {
        pickUpStoryPhone();
    }
}

function storyMouseMoved() {
    if (gameState !== "story") {
        return;
    }

    if (
        storyScene < storySceneDurations.length
    ) {
        return;
    }

    let p = getSeatPhoneLayout();

    if (isSeatPhoneHovered(p)) {
        cursor(HAND);

    } else {
        cursor(ARROW);
    }
}

function skipStory() {
    storyScene =
        storySceneDurations.length;

    storySceneStart = millis();

    storyPhonePickedUp = false;
    storyPhoneHover = false;
    storyPhoneGlow = 0;

    storyBackgroundLayout = null;

    storyAudioEnabled = true;

    updateStoryAudio();
}

window.addEventListener(
    "pagehide",
    stopStoryAudio
);