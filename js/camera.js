let camMonster;

let camModel;
let camModelPromise;
let camVideo;
let camStream;

let camActive = false;
let camRunning = false;
let camStarting = false;
let camSession = 0;

let camPhase = "loading";
let camStatus = "CONNECTING...";

let camDanger = 0;
let camApproach = 0;

let camFinger = null;
let camLastSeen = 0;
let camLastDetection = 0;

let camMouseMode = false;
let camTarget = null;
let camParticles = [];

let camNoteIndex = 0;
let camMissCount = 0;
let camNextTargetTime = 0;

let camGameStart = 0;
let camEndingTime = 0;

let camIntroStart = 0;
let camIntroDuration = 5500;

let camSynth;
let camHarmony;
let camDelay;
let camFilter;
let camLimiter;
let camDeathSound;
let camAudioPromise;

let camPhoneScale = 0.96;
let camMonsterStartSize = 0.38;
let camMonsterEndSize = 0.97;

let camTargetSize = 0.085;
let camTargetDuration = 3500;
let camTargetDelay = 180;

let camApproachSpeed = 2.2;
let camAcceleration = 0.035;
let camMissPenalty = 14;
let camHitPush = 8;

let camHintOpacity = 65;
let camHints = [];
let camNextHintTime = 0;
let camLastHint = "";

let camMelodyClueFound = false;
let camSuccessDuration = 6000;

let camGrowlNearEndPlayed = false;
let camGrowlMinVolume = -18;
let camGrowlMaxVolume = -5;
let camGrowlNearEndIndex = 11;

let camHintWords = [
    "Follow the sound",
    "Touch the light",
    "Listen closely",
    "Find the melody",
    "Don't lose the rhythm",
    "One note at a time",
    "Let the music guide you",
    "Keep going",
    "Don't let it reach you"
];

let camMelody = [
    "C4", "C4", "G4", "G4", "A4", "A4", "G4",
    "F4", "F4", "E4", "E4", "D4", "D4", "C4"
];

function loadCameraAssets() {
    if (!camMonster) {
        loadImage(
            "./assets/image_play/monster.png",
            img => camMonster = img,
            console.error
        );
    }
}

async function setupCameraAudio() {
    await Tone.start();

    if (camAudioPromise) {
        return camAudioPromise;
    }

    camAudioPromise = (async () => {
        camLimiter = new Tone.Limiter(-1).connect(
    getSettingPhoneAudioBus()
);

        camFilter = new Tone.Filter({
            frequency: 3500,
            type: "lowpass"
        }).connect(camLimiter);

        camDelay = new Tone.FeedbackDelay({
            delayTime: 0.32,
            feedback: 0.24,
            wet: 0.30
        }).connect(camFilter);

        camSynth = new Tone.PolySynth(
            Tone.Synth,
            {
                oscillator: {
                    type: "sine"
                },
                envelope: {
                    attack: 0.008,
                    decay: 0.45,
                    sustain: 0.08,
                    release: 1.2
                },
                volume: -7
            }
        ).connect(camDelay);

        camHarmony = new Tone.PolySynth(
            Tone.Synth,
            {
                oscillator: {
                    type: "triangle"
                },
                envelope: {
                    attack: 0.15,
                    decay: 0.5,
                    sustain: 0.15,
                    release: 1.8
                },
                volume: -19
            }
        ).connect(camFilter);

        camDeathSound = new Tone.Player({
            loop: false,
            volume: -4
        }).toDestination();

        try {
            await camDeathSound.load(
                "./assets/music/death.mp3"
            );
        } catch (error) {
            console.error(error);
        }
    })();

    return camAudioPromise;
}

function startCameraBranch() {
    stopCameraBranch();

    camActive = true;
    camPhase = "loading";
    camStatus = "CONNECTING...";

    camDanger = 0;
    camApproach = 0;

    camFinger = null;
    camLastSeen = 0;
    camMouseMode = false;

    camTarget = null;
    camParticles = [];

    camNoteIndex = 0;
    camMissCount = 0;

    camGameStart = 0;
    camEndingTime = 0;

    camIntroStart = millis();

    camHints = [];
    camLastHint = "";
    camNextHintTime = millis() + 1000;

    camGrowlNearEndPlayed = false;

    loadCameraAssets();

    resetMonsterGrowl();

    setupMonsterGrowl().catch(console.error);

    setupCameraAudio().catch(console.error);

    enableCameraTracking();
}

function startCameraGame() {
    if (!camActive || camPhase === "playing") {
        return;
    }

    camPhase = "playing";
    camGameStart = millis();

    camDanger = 5;
    camApproach = 0.05;

    camNoteIndex = 0;
    camMissCount = 0;

    camNextTargetTime = millis() + 600;
    camNextHintTime = millis() + 800;

    camStatus = "LIVE";
}

async function enableCameraTracking() {
    if (!camActive || camStarting || camRunning) {
        return;
    }

    camStarting = true;

    let session = ++camSession;
    let stream;
    let capture;

    try {
        if (!navigator.mediaDevices?.getUserMedia) {
            throw new Error("CAMERA UNAVAILABLE");
        }

        stream = await navigator.mediaDevices.getUserMedia({
            video: {
                width: { ideal: 640 },
                height: { ideal: 480 },
                facingMode: "user"
            },
            audio: false
        });

        if (!camActive || session !== camSession) {
            stream.getTracks().forEach(track => track.stop());
            return;
        }

        camStream = stream;

        capture = createVideo([]);
        capture.hide();

        capture.elt.autoplay = true;
        capture.elt.muted = true;
        capture.elt.playsInline = true;

        capture.elt.removeAttribute("src");
        capture.elt.srcObject = stream;

        camVideo = capture;

        await capture.elt.play();

        await new Promise((resolve, reject) => {
            let started = performance.now();

            function checkVideo() {
                if (
                    !camActive ||
                    session !== camSession
                ) {
                    reject(new Error("CAMERA CANCELLED"));
                    return;
                }

                if (
                    capture.elt.readyState >= 2 &&
                    capture.elt.videoWidth > 0
                ) {
                    capture.size(
                        capture.elt.videoWidth,
                        capture.elt.videoHeight
                    );

                    resolve();
                    return;
                }

                if (performance.now() - started > 15000) {
                    reject(new Error("CAMERA TIMEOUT"));
                    return;
                }

                requestAnimationFrame(checkVideo);
            }

            checkVideo();
        });

        if (!camActive || session !== camSession) {
            return;
        }

        if (typeof ml5 === "undefined") {
            throw new Error("ML5 NOT LOADED");
        }

        if (!camModelPromise) {
            camModelPromise = new Promise((resolve, reject) => {
                let timeout = setTimeout(() => {
                    reject(new Error("HAND MODEL TIMEOUT"));
                }, 30000);

                function finish(model) {
                    clearTimeout(timeout);
                    resolve(model);
                }

                try {
                    let model;

                    model = ml5.handPose(
                        {
                            maxHands: 1,
                            flipped: false
                        },
                        () => finish(model)
                    );

                    if (
                        model &&
                        typeof model.then === "function"
                    ) {
                        model.then(
                            finish,
                            error => {
                                clearTimeout(timeout);
                                reject(error);
                            }
                        );
                    }

                } catch (error) {
                    clearTimeout(timeout);
                    reject(error);
                }
            }).catch(error => {
                camModelPromise = null;
                throw error;
            });
        }

        camModel = await camModelPromise;

        if (!camActive || session !== camSession) {
            return;
        }

        camRunning = true;
        camLastDetection = performance.now();

        camModel.detectStart(
            capture,
            results => {
                if (
                    camActive &&
                    session === camSession
                ) {
                    camLastDetection = performance.now();

                    cameraGotHands(results || []);

                    if (camPhase === "loading") {
                        startCameraGame();
                    }
                }
            }
        );

    } catch (error) {
        console.error(error);

        if (session === camSession) {
            stopCameraTracking();

            camPhase = "error";

            camStatus =
                error.name === "NotAllowedError"
                    ? "CAMERA ACCESS DENIED"
                    : "CAMERA UNAVAILABLE";

        } else {
            if (stream) {
                stream.getTracks().forEach(
                    track => track.stop()
                );
            }

            if (capture?.elt) {
                capture.elt.pause();
                capture.elt.srcObject = null;
                capture.remove();
            }
        }

    } finally {
        if (session === camSession) {
            camStarting = false;
        }
    }
}

function cameraGotHands(hands) {
    if (!camActive || !hands.length) return;

    let point = hands[0].keypoints?.[8];

    if (!point) return;

    let videoW = camVideo?.elt?.videoWidth || 640;
    let videoH = camVideo?.elt?.videoHeight || 480;

    let nx = constrain(
        map(
            point.x,
            videoW * 0.08,
            videoW * 0.92,
            1,
            0
        ),
        0,
        1
    );

    let ny = constrain(
        map(
            point.y,
            videoH * 0.08,
            videoH * 0.92,
            0,
            1
        ),
        0,
        1
    );

    if (
        !camFinger ||
        performance.now() - camLastSeen > 500
    ) {
        camFinger = {
            x: nx,
            y: ny
        };

    } else {
        camFinger.x = lerp(camFinger.x, nx, 0.48);
        camFinger.y = lerp(camFinger.y, ny, 0.48);
    }

    camLastSeen = performance.now();
}

function getLandscapePhoneLayout() {
    if (!phoneImage) return null;

    let scaleFactor = min(
        width * camPhoneScale / phoneImage.height,
        height * 0.88 / phoneImage.width
    );

    let originalW = phoneImage.width * scaleFactor;
    let originalH = phoneImage.height * scaleFactor;

    let w = originalH;
    let h = originalW;

    let x = width / 2 - w / 2;
    let y = height / 2 - h / 2;

    return {
        x,
        y,
        w,
        h,

        originalW,
        originalH,

        screenX:
            x + originalH * (
                1 -
                phoneScreenArea.y -
                phoneScreenArea.h
            ),

        screenY:
            y + originalW * phoneScreenArea.x,

        screenW:
            originalH * phoneScreenArea.h,

        screenH:
            originalW * phoneScreenArea.w
    };
}

function getCameraView(p) {
    return {
        x: p.screenX,
        y: p.screenY,
        w: p.screenW,
        h: p.screenH
    };
}

function getCameraPointer(v) {
    if (camMouseMode) {
        if (
            mouseX < v.x ||
            mouseX > v.x + v.w ||
            mouseY < v.y ||
            mouseY > v.y + v.h
        ) {
            return null;
        }

        return {
            x: mouseX,
            y: mouseY
        };
    }

    if (
        !camFinger ||
        performance.now() - camLastSeen > 500
    ) {
        return null;
    }

    return {
        x: v.x + camFinger.x * v.w,
        y: v.y + camFinger.y * v.h
    };
}

function spawnCameraTarget(v) {
    let r = min(v.w, v.h) * camTargetSize;

    let pointer = getCameraPointer(v);

    let nx;
    let ny;

    for (let i = 0; i < 40; i++) {
        nx = random(0.13, 0.87);
        ny = random(0.17, 0.82);

        if (!pointer) break;

        let tx = v.x + nx * v.w;
        let ty = v.y + ny * v.h;

        if (
            dist(tx, ty, pointer.x, pointer.y) > r * 3
        ) {
            break;
        }
    }

    let progress = camNoteIndex / camMelody.length;

    let duration = lerp(
        camTargetDuration,
        2400,
        progress
    );

    camTarget = {
        x: nx,
        y: ny,
        born: millis(),
        duration,
        armed: false
    };
}

function getCameraTargetPosition(v) {
    if (!camTarget) return null;

    return {
        x: v.x + camTarget.x * v.w,
        y: v.y + camTarget.y * v.h,
        r: min(v.w, v.h) * camTargetSize
    };
}

function checkCameraTarget(v) {
    if (!camTarget) return;

    let t = getCameraTargetPosition(v);
    let pointer = getCameraPointer(v);

    let age = millis() - camTarget.born;

    if (age > camTarget.duration) {
        missCameraTarget();
        return;
    }

    if (!pointer) return;

    let distance = dist(
        pointer.x,
        pointer.y,
        t.x,
        t.y
    );

    if (distance > t.r * 1.15) {
        camTarget.armed = true;
    }

    if (
        camTarget.armed &&
        age > 100 &&
        distance <= t.r
    ) {
        hitCameraTarget(v);
    }
}

function playCameraMonsterGrowl() {
    if (camPhase !== "playing") return;

    let danger = constrain(camDanger / 100, 0, 1);

    let volume = lerp(
        camGrowlMinVolume,
        camGrowlMaxVolume,
        danger
    );

    let playbackRate = lerp(1, 0.75, danger);

    playMonsterGrowl(
        "camera",
        volume,
        playbackRate,
        false
    );
}

function hitCameraTarget(v) {
    if (!camTarget || camPhase !== "playing") {
        return;
    }

    let t = getCameraTargetPosition(v);
    let index = camNoteIndex;

    playCameraNote(index);

    createCameraParticles(t.x, t.y, t.r);

    camDanger = max(0, camDanger - camHitPush);

    camNoteIndex++;
    camTarget = null;

    if (
        camNoteIndex >= camGrowlNearEndIndex &&
        camNoteIndex < camMelody.length &&
        !camGrowlNearEndPlayed
    ) {
        camGrowlNearEndPlayed = true;

        playMonsterGrowl(
            "camera",
            -7,
            0.85,
            false,
            true
        );
    }

    let delay = index % 7 === 6
        ? 650
        : camTargetDelay;

    camNextTargetTime = millis() + delay;

    if (camNoteIndex >= camMelody.length) {
        startCameraSuccess();
    }
}

function missCameraTarget() {
    camMissCount++;

    camDanger = min(
        100,
        camDanger + camMissPenalty
    );

    camTarget = null;

    camNextTargetTime = millis() + 350;

    if (camDanger >= 100) {
        startCameraDeath();
        return;
    }

    playCameraMonsterGrowl();
}

function playCameraNote(index) {
    if (!camSynth) return;

    let note = camMelody[index];

    if (!note) return;

    let now = Tone.now();

    let progress = index / camMelody.length;

    let brightness = lerp(2200, 6500, progress);

    if (camFilter) {
        camFilter.frequency.rampTo(brightness, 0.25);
    }

    let duration = index % 7 === 6 ? 0.9 : 0.45;

    try {
        camSynth.triggerAttackRelease(
            note,
            duration,
            now,
            0.85
        );

    } catch (error) {
        console.error(error);
    }
}

function createCameraParticles(x, y, r) {
    camParticles.push({
        type: "ring",
        x,
        y,
        r,
        born: millis(),
        duration: 650
    });

    for (let i = 0; i < 18; i++) {
        let angle = random(TWO_PI);

        camParticles.push({
            type: "dot",
            x,
            y,
            vx: cos(angle) * random(18, 65),
            vy: sin(angle) * random(18, 65),
            size: random(1.5, 4),
            born: millis(),
            duration: random(350, 850)
        });
    }
}

function drawCameraParticles() {
    let now = millis();

    camParticles = camParticles.filter(
        p => now - p.born < p.duration
    );

    push();

    for (let p of camParticles) {
        let progress = constrain(
            (now - p.born) / p.duration,
            0,
            1
        );

        let alpha = 220 * (1 - progress);

        if (p.type === "ring") {
            noFill();
            stroke(245, alpha);
            strokeWeight(1.5);

            circle(
                p.x,
                p.y,
                p.r * 2 * (1 + progress * 1.8)
            );

        } else {
            noStroke();
            fill(245, alpha);

            circle(
                p.x + p.vx * progress,
                p.y + p.vy * progress,
                p.size
            );
        }
    }

    pop();
}

function updateCameraBranch(v) {
    if (
        camPhase === "loading" &&
        camRunning &&
        performance.now() - camLastDetection > 12000
    ) {
        stopCameraTracking();

        camPhase = "error";
        camStatus = "TRACKING UNAVAILABLE";
    }

    if (camPhase === "playing") {
        let dt = min(deltaTime, 100) / 1000;

        let elapsed =
            (millis() - camGameStart) / 1000;

        let speed = min(
            9,
            camApproachSpeed +
            elapsed * camAcceleration
        );

        camDanger = constrain(
            camDanger + speed * dt,
            0,
            100
        );

        camApproach = lerp(
            camApproach,
            camDanger / 100,
            1 - pow(0.90, dt * 60)
        );

        if (camDanger >= 100) {
            startCameraDeath();
            return;
        }

        if (
            !camTarget &&
            millis() >= camNextTargetTime
        ) {
            spawnCameraTarget(v);
        }

        checkCameraTarget(v);

        if (
            camPhase === "playing" &&
            camDanger > 70
        ) {
            let volume = lerp(
                camGrowlMinVolume,
                camGrowlMaxVolume,
                camDanger / 100
            );

            updateMonsterGrowlVolume(
                "camera",
                volume
            );
        }
    }

    if (camPhase === "success") {
        camApproach = lerp(camApproach, 0, 0.04);

        if (millis() - camEndingTime >= 2200) {
            camPhase = "clue";
            camEndingTime = millis();
        }
    }

    if (
        camPhase === "blackout" &&
        millis() - camEndingTime >= 1200
    ) {
        camPhase = "dead";
        camEndingTime = millis();
    }
}

function drawCameraLandscape() {
    let p = getLandscapePhoneLayout();

    if (!p) return;

    let v = getCameraView(p);

    updateCameraBranch(v);

    if (camPhase === "clue") {
        drawCameraClueScene();
        return;
    }

    if (
        camPhase === "blackout" ||
        camPhase === "dead"
    ) {
        drawCameraEnding();
        return;
    }

    drawStoryLookBackground();
    drawStoryLighting();
    updateStoryAudio();

    push();

    rectMode(CORNER);
    noStroke();
    fill(0, 110);

    rect(0, 0, width, height);

    pop();

    if (!drawCameraIntro(p)) {
        updateCameraHints(p);
        drawCameraHints(p);
    }

    push();

    translate(width / 2, height / 2);

    rotate(HALF_PI);

    imageMode(CENTER);

    image(
        phoneImage,
        0,
        0,
        p.originalW,
        p.originalH
    );

    pop();

    push();

    drawingContext.save();
    drawingContext.beginPath();

    drawingContext.rect(
        v.x,
        v.y,
        v.w,
        v.h
    );

    drawingContext.clip();

    function drawCameraScreen(p) {
    let v = getCameraView(p);

    drawCameraBackground(v);
    drawCameraMonster(v);
    drawCameraParticles();

    if (camPhase === "playing") {
        drawCameraTarget(v);
        drawCameraFinger(v);
        drawCameraProgress(v);
    }

    if (
        camPhase === "loading" ||
        camPhase === "error"
    ) {
        drawCameraConnection(v);
    }

    drawCameraBatteryStatus(v);

    drawSettingBrightness(
        v.x,
        v.y,
        v.w,
        v.h
    );
}

    drawingContext.restore();

    pop();

    if (camPhase === "success") {
        drawCameraSuccessFade();
    }
}

function drawCameraScreen(p) {
    let v = getCameraView(p);

    drawCameraBackground(v);
    drawCameraMonster(v);
    drawCameraParticles();

    if (camPhase === "playing") {
        drawCameraTarget(v);
        drawCameraFinger(v);
        drawCameraProgress(v);
    }

    if (
        camPhase === "loading" ||
        camPhase === "error"
    ) {
        drawCameraConnection(v);
    }

    drawCameraBatteryStatus(v);
}

function drawCameraBackground(v) {
    push();

    rectMode(CORNER);
    noStroke();
    fill(0);

    rect(v.x, v.y, v.w, v.h);

    let img = storyImages.dark;

    if (img && img.width) {
        let ratio = max(
            v.w / img.width,
            v.h / img.height
        ) * 1.03;

        let sway =
            sin(millis() * 0.0015) *
            v.w * 0.004;

        imageMode(CENTER);

        image(
            img,
            v.x + v.w / 2 + sway,
            v.y + v.h / 2,
            img.width * ratio,
            img.height * ratio
        );
    }

    let ctx = drawingContext;

    let gradient = ctx.createRadialGradient(
        v.x + v.w / 2,
        v.y + v.h / 2,
        v.h * 0.1,

        v.x + v.w / 2,
        v.y + v.h / 2,
        max(v.w, v.h) * 0.65
    );

    gradient.addColorStop(
        0,
        "rgba(0,0,0,0)"
    );

    gradient.addColorStop(
        1,
        "rgba(0,0,0,0.65)"
    );

    ctx.fillStyle = gradient;

    ctx.fillRect(v.x, v.y, v.w, v.h);

    pop();
}

function drawCameraMonster(v) {
    if (!camMonster || !camMonster.width) {
        return;
    }

    let ratio = camMonster.width / camMonster.height;

    let targetHeight = lerp(
        v.h * camMonsterStartSize,
        v.h * camMonsterEndSize,
        camApproach
    );

    let h = min(
        targetHeight,
        v.h * 0.97,
        v.w * 0.85 / ratio
    );

    let w = h * ratio;

    let sway =
        sin(millis() * 0.002) *
        v.w * 0.004;

    let x = v.x + v.w / 2 + sway;

    let bottom = lerp(
        v.y + v.h * 0.73,
        v.y + v.h * 0.99,
        camApproach
    );

    let y = constrain(
        bottom - h,
        v.y + v.h * 0.01,
        v.y + v.h - h
    );

    let opacity = lerp(225, 255, camApproach);

    if (camPhase === "success") {
        opacity *= constrain(
            1 - (millis() - camEndingTime) / 2200,
            0,
            1
        );
    }

    push();

    imageMode(CORNER);
    tint(255, opacity);

    image(
        camMonster,
        x - w / 2,
        y,
        w,
        h
    );

    pop();
}

function drawCameraTarget(v) {
    if (!camTarget) return;

    let t = getCameraTargetPosition(v);

    let age = millis() - camTarget.born;

    let progress = constrain(
        age / camTarget.duration,
        0,
        1
    );

    let appear = constrain(age / 250, 0, 1);

    let outerRadius =
        t.r * lerp(1.9, 1, progress);

    push();

    drawingContext.shadowColor =
        "rgba(255,255,255,0.8)";

    drawingContext.shadowBlur = 18;

    noStroke();
    fill(235, 25 * appear);

    circle(t.x, t.y, t.r * 2);

    noFill();
    stroke(235, 230 * appear);
    strokeWeight(2);

    circle(t.x, t.y, t.r * 2);

    drawingContext.shadowBlur = 4;

    stroke(220, 110 * appear);
    strokeWeight(1);

    circle(
        t.x,
        t.y,
        outerRadius * 2
    );

    noStroke();
    fill(240, 160 * appear);

    circle(t.x, t.y, 4);

    pop();
}

function drawCameraFinger(v) {
    let pointer = getCameraPointer(v);

    if (!pointer) return;

    push();

    drawingContext.shadowColor =
        "rgba(255,255,255,0.9)";

    drawingContext.shadowBlur = 12;

    noStroke();
    fill(255, 45);

    circle(pointer.x, pointer.y, 23);

    fill(255, 240);

    circle(pointer.x, pointer.y, 9);

    pop();
}

function drawCameraProgress(v) {
    let count = camMelody.length;

    let gap = min(v.w * 0.035, 22);

    let total = (count - 1) * gap;

    let startX =
        v.x + v.w / 2 - total / 2;

    let y = v.y + v.h * 0.955;

    push();

    noStroke();

    for (let i = 0; i < count; i++) {
        if (i < camNoteIndex) {
            fill(235, 220);

            drawingContext.shadowColor = "white";
            drawingContext.shadowBlur = 5;

        } else {
            fill(180, 55);

            drawingContext.shadowBlur = 0;
        }

        circle(
            startX + i * gap,
            y,
            4.5
        );
    }

    pop();
}

function drawCameraStatus(v) {
    push();

    textFont("Arial");
    textStyle(NORMAL);

    textSize(
        min(
            v.w * 0.021,
            v.h * 0.045
        )
    );

    noStroke();
    fill(230, 160);

    textAlign(LEFT, CENTER);

    text(
        "CAMERA",
        v.x + v.w * 0.035,
        v.y + v.h * 0.05
    );

    textAlign(RIGHT, CENTER);

    let label = camMouseMode
        ? "TEST"
        : camRunning
            ? "LIVE"
            : "...";

    text(
        label,
        v.x + v.w * 0.965,
        v.y + v.h * 0.05
    );

    pop();
}

function drawCameraConnection(v) {
    push();

    textFont("Arial");
    textStyle(NORMAL);
    textAlign(CENTER, CENTER);

    noStroke();
    fill(220, 150);

    textSize(
        min(
            v.w * 0.032,
            v.h * 0.06
        )
    );

    text(
        camStatus,
        v.x + v.w / 2,
        v.y + v.h * 0.13
    );

    if (camPhase === "error") {
        textSize(
            min(
                v.w * 0.024,
                v.h * 0.045
            )
        );

        text(
            "CLICK TO RETRY",
            v.x + v.w / 2,
            v.y + v.h * 0.22
        );

        text(
            "PRESS M FOR MOUSE MODE",
            v.x + v.w / 2,
            v.y + v.h * 0.30
        );
    }

    pop();
}

function drawCameraIntro(p) {
    if (
        !camActive ||
        (
            camPhase !== "loading" &&
            camPhase !== "playing"
        )
    ) {
        return false;
    }

    let elapsed = millis() - camIntroStart;

    let playElapsed =
        camPhase === "playing"
            ? millis() - camGameStart
            : 0;

    if (playElapsed >= camIntroDuration) {
        return false;
    }

    let progress = constrain(
        playElapsed / camIntroDuration,
        0,
        1
    );

    let fadeIn = constrain(
        elapsed / 600,
        0,
        1
    );

    let fadeOut = constrain(
        (camIntroDuration - playElapsed) / 1200,
        0,
        1
    );

    let alpha = 235 * min(fadeIn, fadeOut);

    let content = camMouseMode
        ? "Move your mouse over the glowing circles."
        : "Touch the glowing circles with your index finger.";

    push();

    textFont(bodyFont);
    textStyle(NORMAL);
    textAlign(CENTER, CENTER);

    let size = max(
        8,
        min(
            28,
            width * 0.026,
            p.y * 0.48
        )
    );

    textSize(size);

    while (
        textWidth(content) > width * 0.80 &&
        size > 8
    ) {
        size = max(8, size - 0.5);

        textSize(size);
    }

    let x =
        width / 2 +
        lerp(
            width * 0.06,
            -width * 0.06,
            progress
        );

    x += sin(elapsed * 0.0012) * width * 0.008;

    let y = p.y * 0.5;

    noStroke();

    fill(235, alpha);

    drawingContext.shadowColor =
        "rgba(0,0,0,0.9)";

    drawingContext.shadowBlur = 8;

    text(content, x, y);

    pop();

    return true;
}

function getCameraHintZones(p) {
    let gap = 6;

    return [
        {
            x: gap,
            y: gap,
            w: width - gap * 2,
            h: p.y - gap * 2
        },
        {
            x: gap,
            y: p.y + p.h + gap,
            w: width - gap * 2,
            h: height - p.y - p.h - gap * 2
        },
        {
            x: gap,
            y: p.y,
            w: p.x - gap * 2,
            h: p.h
        },
        {
            x: p.x + p.w + gap,
            y: p.y,
            w: width - p.x - p.w - gap * 2,
            h: p.h
        }
    ].filter(
        z => z.w > 45 && z.h > 16
    );
}

function spawnCameraHint(p) {
    if (camHints.length >= 2) return;

    let zones = getCameraHintZones(p);

    if (!zones.length) return;

    let words = camHintWords.filter(
        word => word !== camLastHint
    );

    let content = random(words);
    let zone = random(zones);

    let size = min(
        random(18, 30),
        zone.h * 0.65
    );

    push();

    textFont(bodyFont);
    textSize(size);

    while (
        textWidth(content) > zone.w * 0.88 &&
        size > 9
    ) {
        size--;
        textSize(size);
    }

    let tw = textWidth(content);

    pop();

    if (tw > zone.w * 0.88) return;

    camLastHint = content;

    camHints.push({
        content,

        x: random(
            zone.x + tw / 2,
            zone.x + zone.w - tw / 2
        ),

        y: random(
            zone.y + size / 2,
            max(
                zone.y + size / 2,
                zone.y + zone.h - size / 2
            )
        ),

        size,
        born: millis(),
        duration: random(3200, 4800),
        driftX: random(-10, 10),
        driftY: random(-7, -2)
    });
}

function updateCameraHints(p) {
    if (camPhase !== "playing") return;

    let now = millis();

    camHints = camHints.filter(
        hint =>
            now - hint.born < hint.duration
    );

    if (now >= camNextHintTime) {
        spawnCameraHint(p);

        camNextHintTime =
            now + random(2200, 3500);
    }
}

function drawCameraHints(p) {
    if (camPhase !== "playing") return;

    let ctx = drawingContext;

    push();

    ctx.save();
    ctx.beginPath();

    ctx.rect(
        0,
        0,
        width,
        height
    );

    ctx.rect(
        p.x - 3,
        p.y - 3,
        p.w + 6,
        p.h + 6
    );

    ctx.clip("evenodd");

    textFont(bodyFont);
    textAlign(CENTER, CENTER);
    noStroke();

    for (let hint of camHints) {
        let progress = constrain(
            (millis() - hint.born) /
            hint.duration,
            0,
            1
        );

        let alpha =
            sin(progress * PI) *
            camHintOpacity;

        textSize(hint.size);
        fill(225, alpha);

        drawingContext.shadowColor =
            "rgba(230,230,230,0.2)";

        drawingContext.shadowBlur = 4;

        text(
            hint.content,
            hint.x + hint.driftX * progress,
            hint.y + hint.driftY * progress
        );
    }

    ctx.restore();

    pop();
}

function startCameraDeath() {
    if (camPhase !== "playing") return;

    camPhase = "blackout";

    camEndingTime = millis();

    stopBatterySystem();

    saveGame("story");

    camTarget = null;
    camHints = [];
    camParticles = [];

    if (typeof stopMonsterGrowl === "function") {
        stopMonsterGrowl("camera");
    }

    stopCameraTracking();

    if (camSynth) {
        camSynth.releaseAll();
    }

    if (camHarmony) {
        camHarmony.releaseAll();
    }

    if (typeof stopStoryAudio === "function") {
        stopStoryAudio();
    }

    if (camDeathSound?.loaded) {
        try {
            camDeathSound.start();
        } catch (error) {
            console.error(error);
        }
    }
}

function startCameraSuccess() {
    if (camPhase !== "playing") return;

    camPhase = "success";

    camEndingTime = millis();

    camTarget = null;
    camHints = [];

    camMelodyClueFound = true;

    stopMonsterGrowl("camera");

    stopCameraTracking();

    if (camHarmony) {
        camHarmony.triggerAttackRelease(
            ["C3", "G3", "C4", "E4"],
            2.5,
            Tone.now() + 0.8,
            0.35
        );
    }
}

function drawCameraSuccessFade() {
    let elapsed = millis() - camEndingTime;

    let progress = constrain(
        (elapsed - 1000) / 1200,
        0,
        1
    );

    push();

    rectMode(CORNER);
    noStroke();

    fill(
        0,
        pow(progress, 2) * 255
    );

    rect(0, 0, width, height);

    pop();
}

function drawCameraClueScene() {
    let elapsed = millis() - camEndingTime;

    drawStoryLookBackground();
    drawStoryLighting();
    updateStoryAudio();

    push();

    rectMode(CORNER);
    noStroke();

    let blackFade = constrain(
        1 - elapsed / 1000,
        0,
        1
    );

    fill(0, blackFade * 255);

    rect(0, 0, width, height);

    let fadeIn = constrain(
        (elapsed - 700) / 1300,
        0,
        1
    );

    let fadeOut = constrain(
        (camSuccessDuration - elapsed) / 1200,
        0,
        1
    );

    let alpha = min(fadeIn, fadeOut) * 235;

    textFont(bodyFont);
    textStyle(NORMAL);
    textAlign(CENTER, CENTER);

    textSize(
        min(width * 0.025, 34)
    );

    drawingContext.shadowColor =
        "rgba(0,0,0,0.9)";

    drawingContext.shadowBlur = 8;

    fill(235, alpha);

    text(
        "I've heard this melody before...",
        width / 2,
        height * 0.73
    );

    pop();

    if (elapsed >= camSuccessDuration) {
        returnCameraToSubway();
    }
}

function returnCameraToSubway() {
    stopMonsterGrowl("camera");

    closePhoneApp();

    gameState = "phone";

    if (typeof updateStoryAudio === "function") {
        updateStoryAudio();
    }

    cursor(ARROW);
}

function drawCameraEnding() {
    background(0);

    if (camPhase === "blackout") return;

    let elapsed = millis() - camEndingTime;

    let alpha = constrain(
        map(
            elapsed,
            0,
            1800,
            0,
            255
        ),
        0,
        255
    );

    push();

    textFont("Boredom");
    textStyle(NORMAL);
    textAlign(CENTER, CENTER);

    noStroke();
    fill(225, alpha);

    textSize(
        min(width * 0.13, 150)
    );

    text(
        "YOU DIED",
        width / 2,
        height * 0.42
    );

    pop();

    if (elapsed >= 1800) {
        drawCameraMenuButton();
    }
}

function getCameraMenuButton() {
    return {
        x: width / 2,
        y: height * 0.70,
        w: min(width * 0.5, 380),
        h: 60
    };
}

function drawCameraMenuButton(success = false) {
    let b = getCameraMenuButton();

    let hover = insideButton(
        b.x,
        b.y,
        b.w,
        b.h
    );

    push();

    textFont(bodyFont);
    textStyle(NORMAL);
    textAlign(CENTER, CENTER);

    noStroke();

    fill(hover ? 255 : 160);

    textSize(
        min(width * 0.03, 28)
    );

    text(
        success
            ? "BACK TO PHONE"
            : "RESTART",

        b.x,
        b.y
    );

    if (hover) {
        cursor(HAND);
    }

    pop();
}

function returnCameraToMenu() {
    restartGameAfterDeath();
}

function cameraBranchMousePressed(p) {
    if (
        camPhase === "success" ||
        camPhase === "clue" ||
        camPhase === "blackout"
    ) {
        return;
    }

    if (camPhase === "dead") {
        let elapsed = millis() - camEndingTime;

        if (elapsed < 1800) return;

        let b = getCameraMenuButton();

        if (
            insideButton(
                b.x,
                b.y,
                b.w,
                b.h
            )
        ) {
            playButtonSound();

            returnCameraToMenu();
        }

        return;
    }

    if (
        camPhase === "error" &&
        !camStarting &&
        p
    ) {
        let v = getCameraView(p);

        if (
            insideButton(
                v.x + v.w / 2,
                v.y + v.h * 0.22,
                v.w * 0.8,
                v.h * 0.12
            )
        ) {
            camPhase = "loading";

            enableCameraTracking();
        }
    }
}

function stopCameraTracking() {
    camSession++;

    if (camModel && camRunning) {
        try {
            camModel.detectStop();
        } catch (error) {
            console.error(error);
        }
    }

    let stream =
        camVideo?.elt?.srcObject ||
        camStream;

    if (stream) {
        stream.getTracks().forEach(
            track => track.stop()
        );
    }

    if (camVideo) {
        if (camVideo.elt) {
            camVideo.elt.pause();
            camVideo.elt.srcObject = null;
        }

        camVideo.remove();
    }

    camVideo = null;
    camStream = null;
    camFinger = null;

    camRunning = false;
    camStarting = false;
}

function stopCameraBranch() {
    camActive = false;

    stopMonsterGrowl("camera");

    stopCameraTracking();

    camTarget = null;
    camHints = [];
    camParticles = [];

    if (camSynth) {
        camSynth.releaseAll();
    }

    if (camHarmony) {
        camHarmony.releaseAll();
    }

    if (
        camDeathSound?.loaded &&
        camDeathSound.state === "started"
    ) {
        try {
            camDeathSound.stop();
        } catch (error) {
            console.error(error);
        }
    }
}

window.addEventListener(
    "keydown",
    event => {
        if (
            !camActive ||
            gameState !== "phone" ||
            phonePage !== "camera" ||
            event.repeat
        ) {
            return;
        }

        if (event.code === "Escape") {
            event.preventDefault();
            return;
        }

        if (
            event.code === "KeyM" &&
            (
                camPhase === "loading" ||
                camPhase === "error" ||
                camPhase === "playing"
            )
        ) {
            stopCameraTracking();

            camMouseMode = true;

            setupCameraAudio().catch(console.error);

            if (camPhase !== "playing") {
                startCameraGame();
            }
        }
    }
);

window.addEventListener(
    "pagehide",
    stopCameraBranch
);

phoneBranchHandlers.camera = {
    start: startCameraBranch,
    draw: drawCameraScreen,
    click: cameraBranchMousePressed,
    stop: stopCameraBranch
};

function drawCameraBatteryStatus(v) {
    let level = getPhoneBattery();

    let fontSize = min(
        v.w * 0.024,
        v.h * 0.045
    );

    push();

    textFont("Arial");
    textStyle(NORMAL);
    textSize(fontSize);

    noStroke();
    fill(230);

    textAlign(LEFT, CENTER);

    text(
        "No Signal",
        v.x + v.w * 0.025,
        v.y + v.h * 0.045
    );

    textAlign(CENTER, CENTER);

    text(
        getPhoneClock(),
        v.x + v.w * 0.5,
        v.y + v.h * 0.045
    );

    textAlign(RIGHT, CENTER);

    if (isBatteryLow()) {
        fill(210, 90, 90);
    } else {
        fill(230);
    }

    text(
        level + "%",
        v.x + v.w * 0.92,
        v.y + v.h * 0.045
    );

    let bx = v.x + v.w * 0.94;
    let by = v.y + v.h * 0.045;

    let bw = v.w * 0.035;
    let bh = v.h * 0.028;

    rectMode(CORNER);

    noFill();

    if (isBatteryLow()) {
        stroke(210, 90, 90);
    } else {
        stroke(230);
    }

    strokeWeight(0.8);

    rect(
        bx,
        by - bh / 2,
        bw,
        bh,
        2
    );

    noStroke();

    if (isBatteryLow()) {
        fill(210, 90, 90);
    } else {
        fill(230);
    }

    rect(
        bx + bw,
        by - bh * 0.2,
        bw * 0.10,
        bh * 0.4
    );

    if (
        level > 0 &&
        shouldBatteryBlink()
    ) {
        rect(
            bx + 1.5,
            by - bh / 2 + 1.5,

            max(
                0.7,
                (bw - 3) * level / 100
            ),

            max(0.7, bh - 3),

            1
        );
    }

    pop();
}