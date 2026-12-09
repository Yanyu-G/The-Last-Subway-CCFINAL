
let storyIndex = 0;
let storyStartTime = 0;
let storyFinished = false;

let storyImages = {};
let storySounds = {};
let storyFilter;
let storyGain;
let storyAudioReady = false;
let storyAudioStage = -1;
let storyPlayedSounds = new Set();

let storyLookX = 0;
let storyLookTarget = 0;
let storyLookAngle = 0;

let storyLookedLeft = false;
let storyLookedRight = false;

let storyLookRange = 0.18;
let storyLookSmooth = 0.045;

let storyImagePaths = {
    normal: null,
    dark: null
};

let storySoundPaths = {
    subway: null,
    passengers: "./assets/music/subway_newyork_human.mp3",
    metal: null,
    ambient: "./assets/music/subway_tunnel.mp3",
    breathing: null,
    footsteps: null
};

let storyScenes = [
    {
        name: "Normal Subway",
        duration: 6000,
        background: "normal",
        dialogue: "It's been a long day..."
    },
    {
        name: "Feeling Sleepy",
        duration: 5000,
        background: "normal",
        dialogue: "Maybe I should get some rest."
    },
    {
        name: "Asleep",
        duration: 3000,
        background: "black",
        dialogue: ""
    },
    {
        name: "First Awakening",
        duration: 5000,
        background: "dark",
        dialogue: "What was that...?"
    },
    {
        name: "Fully Awake",
        duration: 6000,
        background: "dark",
        dialogue: "Where is everyone?"
    },
    {
        name: "Nightmare Begins",
        duration: 6000,
        background: "dark",
        dialogue: "Something isn't right."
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
                },
                error => {
                    console.error(error);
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
        let path = storySoundPaths[name];

        if (!path) continue;

        let looping = [
            "subway",
            "passengers",
            "ambient",
            "breathing"
        ].includes(name);

        storySounds[name] = new Tone.Player({
            url: path,
            loop: looping,
            volume: name === "subway" ? -10 : -15,
            fadeIn: 0.2,
            fadeOut: 0.3,
            onerror: console.error
        }).connect(storyFilter);
    }

    storyAudioReady = true;
}

function startStory() {
    stopStoryAudio();

    storyIndex = 0;
    storyStartTime = millis();
    storyFinished = false;
    storyAudioStage = -1;
    storyPlayedSounds.clear();

    storyLookX = 0;
    storyLookTarget = 0;
    storyLookAngle = 0;

    storyLookedLeft = false;
    storyLookedRight = false;

    gameState = "story";

    setupStoryAudio();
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
        blurAmount = progress * 5;
        viewDrop = progress * 30;

        if (progress < 0.5) {
            eyeOpen =
                1 - sin(progress * PI * 2) * 0.65;
        } else {
            eyeOpen = 1 - smoothStory(
                map(progress, 0.5, 1, 0, 1)
            );
        }
    }

    if (storyIndex === 2) {
        eyeOpen = 0;
    }

    if (storyIndex === 3) {
        eyeOpen =
            sin(progress * PI) * 0.35;

        blurAmount = 4;
    }

    if (storyIndex === 4) {
        eyeOpen = smoothStory(
            constrain(progress * 2.5, 0, 1)
        );

        blurAmount = (1 - eyeOpen) * 4;
    }

    drawStoryBackground(
        scene.background,
        blurAmount,
        viewDrop
    );

    if (storyIndex === 5) {
        drawStoryLighting();
    }

    drawStoryEyelids(eyeOpen);

    if (eyeOpen > 0.15) {
        drawStoryDialogue(
            scene.dialogue,
            elapsed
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
    viewDrop = 0
) {
    background(0);

    if (type === "black") return;

    let img = storyImages[type];

    let swayX =
        sin(millis() * 0.002) * 3;

    let swayY =
        sin(millis() * 0.004) * 2;

    push();

    translate(
        swayX,
        swayY - viewDrop
    );

    if (img && img.width && img.height) {

        let ratio = max(
            width / img.width,
            height / img.height
        ) * 1.1;

        drawingContext.save();

        drawingContext.filter =
            `blur(${blurAmount}px)`;

        imageMode(CENTER);

        image(
            img,
            width / 2,
            height / 2,
            img.width * ratio,
            img.height * ratio
        );

        drawingContext.restore();

    } else {

        drawStoryPlaceholderScene(type);
    }

    pop();
}

function drawStoryPlaceholderScene(type) {
    let dark = type === "dark";

    push();

    rectMode(CORNER);
    noStroke();

    fill(dark ? 24 : 170);

    rect(
        -50,
        -50,
        width + 100,
        height + 100
    );

    fill(dark ? 12 : 95);

    quad(
        0, height,
        width * 0.6, height * 0.45,
        width * 0.7, height * 0.45,
        width, height
    );

    stroke(dark ? 45 : 110);
    strokeWeight(3);

    line(
        0, 0,
        width * 0.65, height * 0.45
    );

    line(
        width, 0,
        width * 0.65, height * 0.45
    );

    line(
        0, height,
        width * 0.65, height * 0.45
    );

    noStroke();

    fill(dark ? 80 : 240);

    quad(
        width * 0.43, 0,
        width * 0.55, 0,
        width * 0.67, height * 0.4,
        width * 0.64, height * 0.4
    );

    fill(dark ? 8 : 70);

    rect(
        width * 0.04,
        height * 0.2,
        width * 0.23,
        height * 0.28,
        12
    );

    fill(dark ? 10 : 90);

    quad(
        0, height * 0.65,
        width * 0.28, height * 0.58,
        width * 0.35, height * 0.8,
        0, height * 0.95
    );

    stroke(dark ? 35 : 115);
    strokeWeight(7);

    line(
        width * 0.72, 0,
        width * 0.72, height * 0.88
    );

    pop();
}

function drawStoryEyelids(eyeOpen) {
    eyeOpen = constrain(eyeOpen, 0, 1);

    if (eyeOpen >= 1) return;

    if (eyeOpen <= 0) {
        background(0);
        return;
    }

    let opening = height * 0.5 * eyeOpen;

    let curve =
        sin(eyeOpen * PI) * height * 0.15;

    let topY =
        height / 2 - opening;

    let bottomY =
        height / 2 + opening;

    push();

    noStroke();
    fill(0);

    beginShape();

    vertex(0, 0);
    vertex(width, 0);
    vertex(width, topY + curve);

    quadraticVertex(
        width / 2,
        topY - curve,
        0,
        topY + curve
    );

    endShape(CLOSE);

    beginShape();

    vertex(0, height);
    vertex(width, height);
    vertex(width, bottomY - curve);

    quadraticVertex(
        width / 2,
        bottomY + curve,
        0,
        bottomY - curve
    );

    endShape(CLOSE);

    pop();
}

function drawStoryLighting() {
    push();

    rectMode(CORNER);
    noStroke();

    let darkness = map(
        noise(millis() * 0.0015),
        0,
        1,
        20,
        150
    );

    fill(0, darkness);

    rect(
        0,
        0,
        width,
        height
    );

    pop();
}

function drawStoryDialogue(dialogue, elapsed) {
    if (!dialogue) return;

    let visibleText = dialogue.substring(
        0,
        floor(elapsed / 55)
    );

    push();

    rectMode(CENTER);
    noStroke();

    fill(0, 140);

    rect(
        width / 2,
        height * 0.82,
        width * 0.76,
        85,
        5
    );

    fill(235);

    textFont(bodyFont);
    textAlign(CENTER, CENTER);

    textSize(
        min(width * 0.035, 30)
    );

    text(
        visibleText,
        width / 2,
        height * 0.82,
        width * 0.7,
        75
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
            0.35,
            0,
            0.45,
            0.8,
            1
        ];

        storyFilter.frequency.rampTo(
            filterValues[storyIndex],
            2
        );

        storyGain.gain.rampTo(
            gainValues[storyIndex],
            2
        );
    }

    setStoryLoop(
        "passengers",
        storyIndex <= 1
    );

    setStoryLoop(
        "ambient",
        storyIndex >= 3
    );

    setStoryLoop(
        "breathing",
        storyIndex >= 4
    );

    if (storyIndex === 3) {
        playStorySoundOnce("metal");
    }

    if (storyIndex === 5) {
        playStorySoundOnce("footsteps");
    }
}

function setStoryLoop(name, shouldPlay) {
    let player = storySounds[name];

    if (!player || !player.loaded) return;

    if (
        shouldPlay &&
        player.state !== "started"
    ) {
        player.start();
    }

    if (
        !shouldPlay &&
        player.state === "started"
    ) {
        player.stop();
    }
}

function playStorySoundOnce(name) {
    let player = storySounds[name];

    if (
        !player ||
        !player.loaded ||
        storyPlayedSounds.has(name)
    ) {
        return;
    }

    player.start();

    storyPlayedSounds.add(name);
}

function stopStoryAudio() {
    for (let name in storySounds) {

        let player = storySounds[name];

        if (player.state === "started") {
            player.stop();
        }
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

function drawStoryEnd() {
    drawStoryBackground("dark");

    drawStoryLighting();

    updateStoryAudio();

    push();

    noStroke();
    fill(230);

    textFont(bodyFont);
    textAlign(CENTER, CENTER);
    textSize(28);

    text(
        "I need to find my phone...",
        width / 2,
        height * 0.75
    );

    pop();

    drawButton(
        "TAKE OUT PHONE",
        width / 2,
        height * 0.88,
        min(320, width * 0.85),
        50
    );
}

function storyMousePressed() {
    if (!storyFinished) return;

    if (
        insideButton(
            width / 2,
            height * 0.88,
            min(320, width * 0.85),
            50
        )
    ) {

        playButtonSound();

        stopStoryAudio();

        gameState = "phone";
    }
}

function updateStoryLook() {
    let mousePosition = constrain(
        mouseX / width,
        0,
        1
    );

    storyLookTarget = map(
        mousePosition,
        0,
        1,
        width * storyLookRange,
        -width * storyLookRange
    );

    storyLookX = lerp(
        storyLookX,
        storyLookTarget,
        storyLookSmooth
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
