
let storyImages = {};
let storySounds = {};
let storyPlaying = {};

let storyIndex = 0;
let storyStartTime = 0;
let storyFinished = false;

let storyFilter;
let storyGain;
let storyAudioReady = false;
let storyAudioStage = -1;

let storyLookX = 0;
let storyLookAngle = 0;
let storyLookRange = 0.18;
let storyLookSmooth = 0.045;

let storyLookedLeft = false;
let storyLookedRight = false;

let eyelidBlur = 35;
let storySway = 3;
let storyLighting = 65;

let storyImagePaths = {
    normal: "./assets/image_story/subway_bright.jpg",
    dark: "./assets/image_story/subway_dark.png"
};

let storySoundPaths = {
    human: "./assets/music/subway_newyork_human.mp3",
    tunnel: "./assets/music/subway_tunnel.mp3"
};

let storyScenes = [
    {
        duration: 6000,
        background: "normal",
        dialogue: "It's been a long day..."
    },
    {
        duration: 5000,
        background: "normal",
        dialogue: "Maybe I should get some rest."
    },
    {
        duration: 3000,
        background: "black",
        dialogue: ""
    },
    {
        duration: 5000,
        background: "dark",
        dialogue: "What was that...?"
    },
    {
        duration: 6000,
        background: "dark",
        dialogue: "Where is everyone?"
    },
    {
        duration: 6000,
        background: "dark",
        dialogue: "Something isn't right..."
    }
];

function preloadStoryAssets() {
    for (let name in storyImagePaths) {
        let path = storyImagePaths[name];

        if (path) {
            loadImage(
                path,
                img => {
                    storyImages[name] = img;
                    console.log("Image loaded:", path);
                },
                error => {
                    console.error("Image failed:", path, error);
                }
            );
        }
    }
}

function setupStoryAudio() {
    if (storyAudioReady) return;

    storyFilter = new Tone.Filter(
        18000,
        "lowpass"
    );

    storyGain = new Tone.Gain(1).toDestination();

    storyFilter.connect(storyGain);

    for (let name in storySoundPaths) {
        storySounds[name] = new Tone.Player({
            url: storySoundPaths[name],
            loop: true,
            volume: -12,
            fadeIn: 1,
            fadeOut: 1,
            onerror: console.error
        }).connect(storyFilter);

        storyPlaying[name] = false;
    }

    storyAudioReady = true;
}

function startStory() {
    setupStoryAudio();
    stopStoryAudio();

    storyIndex = 0;
    storyStartTime = millis();
    storyFinished = false;
    storyAudioStage = -1;

    storyLookX = 0;
    storyLookAngle = 0;

    storyLookedLeft = false;
    storyLookedRight = false;

    storyFilter.frequency.cancelScheduledValues(Tone.now());
    storyGain.gain.cancelScheduledValues(Tone.now());

    storyFilter.frequency.value = 18000;
    storyGain.gain.value = 1;

    gameState = "story";
}

function drawStory() {
    if (storyFinished) {
        drawStoryEnd();
        return;
    }

    let scene = storyScenes[storyIndex];

    let elapsed = millis() - storyStartTime;

    let progress = constrain(
        elapsed / scene.duration,
        0,
        1
    );

    let eyeOpen = 1;
    let blurAmount = 0;
    let viewDrop = 0;

    if (storyIndex === 1) {
        blurAmount = progress * 8;
        viewDrop = progress * height * 0.04;

        if (progress < 0.3) {
            eyeOpen = 1 -
                sin(progress / 0.3 * PI) * 0.7;

        } else if (progress < 0.5) {
            eyeOpen = 1 -
                sin((progress - 0.3) / 0.2 * PI) * 0.45;

        } else {
            eyeOpen = 1 -
                smoothStory((progress - 0.5) * 2);
        }
    }

    if (storyIndex === 2) {
        eyeOpen = 0;
    }

    if (storyIndex === 3) {
        eyeOpen = sin(progress * PI) * 0.38;
        blurAmount = 6;
    }

    if (storyIndex === 4) {
        eyeOpen = smoothStory(progress * 2);
        blurAmount = (1 - eyeOpen) * 7;
    }

    let canLook =
        storyIndex === 5 ||
        (storyIndex === 4 && eyeOpen >= 1);

    if (canLook) {
        updateStoryLook();
    }

    drawStoryBackground(
        scene.background,
        blurAmount,
        viewDrop,
        storyIndex >= 4
    );

    if (storyIndex >= 4) {
        drawStoryLighting();
    }

    drawStoryEyelids(eyeOpen);

    if (eyeOpen > 0.3) {
        drawStoryDialogue(
            scene.dialogue,
            elapsed,
            eyeOpen
        );
    }

    updateStoryAudio();

    if (elapsed >= scene.duration) {
        nextStoryScene();
    }
}

function smoothStory(value) {
    value = constrain(value, 0, 1);

    return value * value * (3 - 2 * value);
}

function drawStoryBackground(
    type,
    blurAmount = 0,
    viewDrop = 0,
    lookAround = false
) {
    background(0);

    if (type === "black") return;

    let img = storyImages[type];

    if (!img || !img.width || !img.height) {
        return;
    }

    let extraWidth = lookAround
        ? 1 + storyLookRange * 2 + 0.12
        : 1.15;

    let ratio = max(
        width * extraWidth / img.width,
        height * 1.18 / img.height
    );

    let swayX =
        sin(millis() * 0.002) * storySway;

    let swayY =
        sin(millis() * 0.004) * storySway * 0.5;

    push();

    translate(
        width / 2 + swayX +
        (lookAround ? storyLookX : 0),

        height / 2 + swayY - viewDrop
    );

    if (lookAround) {
        rotate(storyLookAngle);
    }

    imageMode(CENTER);

    drawingContext.save();

    drawingContext.filter =
        `blur(${blurAmount}px)`;

    image(
        img,
        0,
        0,
        img.width * ratio,
        img.height * ratio
    );

    drawingContext.restore();

    pop();
}

function drawStoryEyelids(eyeOpen) {
    eyeOpen = constrain(eyeOpen, 0, 1);

    if (eyeOpen >= 0.999) return;

    if (eyeOpen <= 0.001) {
        background(0);
        return;
    }

    let ctx = drawingContext;

    let blur = eyelidBlur * height / 1080;
    let padding = blur * 5;

    let opening = height * 0.5 * eyeOpen;

    let curve = min(
        opening * 0.65,
        sin(eyeOpen * PI) * height * 0.13
    );

    let topY = height / 2 - opening;
    let bottomY = height / 2 + opening;

    ctx.save();

    ctx.fillStyle = "black";
    ctx.filter = `blur(${blur}px)`;

    ctx.globalAlpha = constrain(
        (1 - eyeOpen) * 8,
        0,
        1
    );

    ctx.beginPath();

    ctx.moveTo(-padding, -padding);
    ctx.lineTo(width + padding, -padding);

    ctx.lineTo(
        width + padding,
        topY + curve
    );

    ctx.quadraticCurveTo(
        width / 2,
        topY - curve,
        -padding,
        topY + curve
    );

    ctx.closePath();
    ctx.fill();

    ctx.beginPath();

    ctx.moveTo(-padding, height + padding);

    ctx.lineTo(
        width + padding,
        height + padding
    );

    ctx.lineTo(
        width + padding,
        bottomY - curve
    );

    ctx.quadraticCurveTo(
        width / 2,
        bottomY + curve,
        -padding,
        bottomY - curve
    );

    ctx.closePath();
    ctx.fill();

    ctx.restore();

    if (eyeOpen < 0.12) {
        push();

        rectMode(CORNER);
        noStroke();

        fill(
            0,
            map(eyeOpen, 0, 0.12, 255, 0)
        );

        rect(0, 0, width, height);

        pop();
    }
}

function drawStoryLighting() {
    push();

    rectMode(CORNER);
    noStroke();

    let darkness = map(
        noise(millis() * 0.001),
        0,
        1,
        0,
        storyLighting
    );

    fill(0, darkness);
    rect(0, 0, width, height);

    pop();
}

function drawStoryDialogue(
    dialogue,
    elapsed,
    eyeOpen = 1
) {
    if (!dialogue) return;

    let visibleText = dialogue.substring(
        0,
        floor(elapsed / 55)
    );

    let alpha = constrain(
        map(eyeOpen, 0.3, 0.8, 0, 255),
        0,
        255
    );

    push();

    textFont(bodyFont);
    textAlign(CENTER, CENTER);

    textSize(
        min(width * 0.035, 30)
    );

    drawingContext.shadowColor = "black";
    drawingContext.shadowBlur = 12;

    noStroke();
    fill(235, alpha);

    text(
        visibleText,
        width / 2,
        height * 0.82
    );

    pop();
}

function updateStoryAudio() {
    if (
        !storyAudioReady ||
        Tone.context.state !== "running"
    ) {
        return;
    }

    if (storyAudioStage !== storyIndex) {
        storyAudioStage = storyIndex;

        let filterValues = [
            18000,
            650,
            250,
            2500,
            10000,
            12000
        ];

        let gainValues = [
            1,
            0.05,
            0,
            0.45,
            0.8,
            1
        ];

        let fadeTimes = [
            0.5,
            4,
            0.8,
            2,
            2,
            2
        ];

        storyFilter.frequency.rampTo(
            filterValues[storyIndex],
            fadeTimes[storyIndex]
        );

        storyGain.gain.rampTo(
            gainValues[storyIndex],
            fadeTimes[storyIndex]
        );
    }

    setStoryLoop(
        "human",
        storyIndex <= 1
    );

    setStoryLoop(
        "tunnel",
        storyIndex >= 3
    );
}

function setStoryLoop(name, shouldPlay) {
    let player = storySounds[name];

    if (!player || !player.loaded) return;

    if (shouldPlay && !storyPlaying[name]) {
        player.start();
        storyPlaying[name] = true;
    }

    if (!shouldPlay && storyPlaying[name]) {
        player.stop();
        storyPlaying[name] = false;
    }
}

function stopStoryAudio() {
    for (let name in storySounds) {
        setStoryLoop(name, false);
    }
}

function nextStoryScene() {
    if (storyIndex < storyScenes.length - 1) {
        storyIndex++;
        storyStartTime = millis();

    } else {
        storyFinished = true;
    }
}

function updateStoryLook() {
    let mousePosition = constrain(
        mouseX / width,
        0,
        1
    );

    let target = map(
        mousePosition,
        0,
        1,
        width * storyLookRange,
        -width * storyLookRange
    );

    let smoothAmount = 1 - pow(
        1 - storyLookSmooth,
        min(deltaTime, 100) / 16.67
    );

    storyLookX = lerp(
        storyLookX,
        target,
        smoothAmount
    );

    storyLookAngle = map(
        storyLookX,
        -width * storyLookRange,
        width * storyLookRange,
        0.015,
        -0.015
    );

    if (storyLookX > width * 0.10) {
        storyLookedLeft = true;
    }

    if (storyLookX < -width * 0.10) {
        storyLookedRight = true;
    }
}

function drawStoryLookBackground() {
    drawStoryBackground(
        "dark",
        0,
        0,
        true
    );
}

function drawStoryEnd() {
    updateStoryLook();

    drawStoryLookBackground();
    drawStoryLighting();
    updateStoryAudio();

    let lookedAround =
        storyLookedLeft &&
        storyLookedRight;

    push();

    noStroke();
    fill(235);

    textFont(bodyFont);
    textAlign(CENTER, CENTER);

    textSize(
        min(width * 0.04, 28)
    );

    drawingContext.shadowColor = "black";
    drawingContext.shadowBlur = 12;

    if (!lookedAround) {
        text(
            "Where is everyone...?",
            width / 2,
            height * 0.78
        );

        fill(180);
        textSize(18);

        text(
            "Move your mouse to look around",
            width / 2,
            height * 0.92
        );

    } else {
        text(
            "Something isn't right...",
            width / 2,
            height * 0.71
        );

        textSize(24);

        text(
            "I need to find my phone.",
            width / 2,
            height * 0.77
        );
    }

    pop();

    if (lookedAround) {
        drawButton(
            "TAKE OUT PHONE",
            width / 2,
            height * 0.88,
            min(320, width * 0.85),
            50
        );
    }
}

function storyMousePressed() {
    if (!storyFinished) return;

    if (!storyLookedLeft || !storyLookedRight) {
        return;
    }

    if (
        insideButton(
            width / 2,
            height * 0.88,
            min(320, width * 0.85),
            50
        )
    ) {
        playButtonSound();
        startPhone();
        saveGame("phone");
    }
}
