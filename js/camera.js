
let camMonster;
let camHeartArt;

let camModel;
let camModelPromise;
let camVideo;
let camStream;

let camActive = false;
let camStarting = false;
let camRunning = false;
let camSession = 0;

let camPoints = [];
let camArmed = false;
let camCandidate = "";
let camCandidateAt = 0;
let camLastSeen = 0;

let camPhase = "loading";
let camStatus = "CONNECTING CAMERA...";

let camDanger = 0;
let camApproach = 0;

let camStartTime = 0;
let camDeathTime = 0;

let camLastBeat = -10000;
let camPulseAt = -10000;
let camBeatTimes = [];

let camHeartbeatBuffer;
let camDeathSound;
let camWaveform;
let camAudioBus;

let camAudioReady = false;
let camAudioPromise;

let camBeatPlayers = new Set();

let camMonsterStartSize = 0.36;
let camMonsterEndSize = 0.96;

let camApproachSpeed = 7;
let camAcceleration = 0.65;
let camMaxSpeed = 35;

let camFastInterval = 400;
let camMediumInterval = 700;
let camMinimumInterval = 140;

let camFastPush = 10;
let camMediumPush = 4;
let camSlowPush = 1.5;

let camHandSize = 0.23;

let camHeartbeatVolume = -3;
let camDeathVolume = -4;

let camBlackoutDuration = 1200;

function loadCameraAssets() {
    if (!camMonster) {
        loadImage(
            "./assets/image_play/monster.png",
            img => camMonster = img,
            console.error
        );
    }

    if (!camHeartArt) {
        loadImage(
            "./assets/image_play/heart.png",
            img => camHeartArt = img,
            console.error
        );
    }
}

async function setupCameraAudio() {
    await Tone.start();

    if (camAudioReady) return;

    if (camAudioPromise) {
        return camAudioPromise;
    }

    camAudioPromise = (async () => {
        camAudioBus = new Tone.Limiter(-2)
            .toDestination();

        camWaveform = new Tone.Waveform(256);

        camAudioBus.connect(camWaveform);

        camHeartbeatBuffer =
            new Tone.ToneAudioBuffer();

        camDeathSound = new Tone.Player({
            loop: false,
            volume: camDeathVolume
        }).toDestination();

        let results = await Promise.allSettled([
            camHeartbeatBuffer.load(
                "./assets/music/heartbeat.mp3"
            ),

            camDeathSound.load(
                "./assets/music/death.mp3"
            )
        ]);

        for (let result of results) {
            if (result.status === "rejected") {
                console.error(result.reason);
            }
        }

        camAudioReady = true;
    })();

    try {
        await camAudioPromise;
    } finally {
        camAudioPromise = null;
    }
}

function startCameraBranch() {
    stopCameraBranch();

    camActive = true;

    camPhase = "loading";
    camStatus = "CONNECTING CAMERA...";

    camDanger = 0;
    camApproach = 0;

    camPoints = [];
    camArmed = false;

    camCandidate = "";
    camCandidateAt = 0;
    camLastSeen = 0;

    camLastBeat = -10000;
    camPulseAt = -10000;

    camBeatTimes = [];

    camStartTime = 0;
    camDeathTime = 0;

    loadCameraAssets();

    setupCameraAudio().catch(console.error);

    enableCameraTracking();
}

function startCameraGame() {
    if (!camActive) return;

    camPhase = "playing";

    camDanger = 0;
    camApproach = 0;

    camStartTime = millis();

    camStatus = "KEEP IT AWAY";
}

async function enableCameraTracking() {
    if (
        !camActive ||
        camStarting ||
        camRunning
    ) {
        return;
    }

    camStarting = true;
    camPhase = "loading";

    let session = ++camSession;
    let capture;
    let stream;

    try {
        if (!navigator.mediaDevices?.getUserMedia) {
            throw new Error("CAMERA UNAVAILABLE");
        }

        camStatus = "CONNECTING CAMERA...";

        stream = await navigator.mediaDevices.getUserMedia({
            video: {
                width: { ideal: 640 },
                height: { ideal: 480 },
                facingMode: "user"
            },
            audio: false
        });

        if (
            !camActive ||
            session !== camSession
        ) {
            stream.getTracks().forEach(
                track => track.stop()
            );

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
            let startedAt = performance.now();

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

                if (
                    performance.now() - startedAt >
                    15000
                ) {
                    reject(new Error("CAMERA TIMEOUT"));
                    return;
                }

                requestAnimationFrame(checkVideo);
            }

            checkVideo();
        });

        if (
            !camActive ||
            session !== camSession
        ) {
            return;
        }

        camStatus = "LOADING HAND TRACKING...";

        if (typeof ml5 === "undefined") {
            throw new Error("ML5 NOT LOADED");
        }

        if (!camModelPromise) {
            camModelPromise = new Promise(
                (resolve, reject) => {
                    let timer = setTimeout(() => {
                        reject(
                            new Error("HAND MODEL TIMEOUT")
                        );
                    }, 30000);

                    function finish(model) {
                        clearTimeout(timer);
                        resolve(model);
                    }

                    function fail(error) {
                        clearTimeout(timer);
                        reject(error);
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
                            model.then(finish, fail);
                        }

                    } catch (error) {
                        fail(error);
                    }
                }
            ).catch(error => {
                camModelPromise = null;
                throw error;
            });
        }

        camModel = await camModelPromise;

        if (
            !camActive ||
            session !== camSession
        ) {
            return;
        }

        camRunning = true;

        camModel.detectStart(
            capture,

            results => {
                if (
                    !camActive ||
                    session !== camSession
                ) {
                    return;
                }

                if (camPhase === "loading") {
                    camStatus = "SHOW YOUR HAND";

                    if (
                        results &&
                        results.length > 0
                    ) {
                        startCameraGame();
                    }
                }

                cameraGotHands(results || []);
            }
        );

        camStatus = "SHOW YOUR HAND";

        console.log("Camera connected");
        console.log("Hand tracking started");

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
        }

    } finally {
        if (session === camSession) {
            camStarting = false;
        }
    }
}

function classifyCameraHand(points) {
    if (!points || points.length < 21) {
        return "none";
    }

    if (!points.every(p =>
        Number.isFinite(p.x) &&
        Number.isFinite(p.y)
    )) {
        return "none";
    }

    const distance = (a, b) =>
        Math.hypot(
            a.x - b.x,
            a.y - b.y
        );

    let palm = Math.max(
        1,
        distance(points[0], points[9])
    );

    let curled = 0;
    let extended = 0;

    let fingers = [
        [5, 6, 8],
        [9, 10, 12],
        [13, 14, 16],
        [17, 18, 20]
    ];

    for (let [base, joint, tip] of fingers) {
        let reach =
            distance(points[tip], points[0]) /
            Math.max(
                1,
                distance(points[joint], points[0])
            );

        let length =
            distance(
                points[tip],
                points[base]
            ) / palm;

        if (
            reach < 1.18 ||
            length < 0.55
        ) {
            curled++;

        } else if (
            reach > 1.20 &&
            length > 0.65
        ) {
            extended++;
        }
    }

    if (curled >= 3) return "closed";

    if (extended >= 3) return "open";

    return "uncertain";
}

function cameraGotHands(hands) {
    if (!camActive) return;

    let now = performance.now();

    camPoints = hands.length
        ? hands[0].keypoints || []
        : [];

    let state = classifyCameraHand(camPoints);

    if (state === "none") {
        camPoints = [];

        if (now - camLastSeen > 700) {
            camArmed = false;
        }

    } else {
        camLastSeen = now;
    }

    if (state !== camCandidate) {
        camCandidate = state;
        camCandidateAt = now;
    }

    if (
        camPhase === "playing" &&
        now - camCandidateAt >= 35
    ) {
        if (state === "open") {
            camArmed = true;
        }

        if (
            state === "closed" &&
            camArmed
        ) {
            camArmed = false;

            triggerCameraBeat();
        }
    }

    if (camPhase !== "playing") return;

    if (state === "none") {
        camStatus = "SHOW YOUR HAND";

    } else if (state === "open") {
        camStatus = "SQUEEZE";

    } else if (state === "closed") {
        camStatus = "RELEASE";

    } else {
        camStatus = "KEEP SQUEEZING";
    }
}

function triggerCameraBeat() {
    if (
        !camActive ||
        camPhase !== "playing"
    ) {
        return;
    }

    let now = performance.now();
    let gap = now - camLastBeat;

    if (gap < camMinimumInterval) return;

    camLastBeat = now;
    camPulseAt = now;

    camBeatTimes.push(now);

    let pushBack = camSlowPush;

    if (gap <= camFastInterval) {
        pushBack = camFastPush;

    } else if (gap <= camMediumInterval) {
        pushBack = camMediumPush;
    }

    camDanger = max(
        0,
        camDanger - pushBack
    );

    playCameraHeartbeat();
}

function playCameraHeartbeat() {
    if (
        !camActive ||
        camPhase !== "playing" ||
        !camHeartbeatBuffer ||
        !camHeartbeatBuffer.loaded ||
        !camAudioBus
    ) {
        return;
    }

    try {
        if (camBeatPlayers.size >= 8) {
            let oldest =
                camBeatPlayers.values().next().value;

            oldest.stop();
        }

        let player = new Tone.Player(
            camHeartbeatBuffer
        ).connect(camAudioBus);

        player.volume.value =
            camHeartbeatVolume;

        camBeatPlayers.add(player);

        player.onstop = () => {
            camBeatPlayers.delete(player);
            player.dispose();
        };

        player.start();

    } catch (error) {
        console.error(
            "Heartbeat playback failed:",
            error
        );
    }
}

function stopCameraHeartbeat() {
    for (let player of [...camBeatPlayers]) {
        try {
            player.stop();
        } catch (error) {
            console.error(error);
        }
    }

    camBeatPlayers.clear();
}

function getCameraBPM() {
    let now = performance.now();

    camBeatTimes = camBeatTimes.filter(
        time => now - time < 4000
    );

    return camBeatTimes.length * 15;
}

function updateCameraBranch() {
    if (!camActive) return;

    if (camPhase === "playing") {
        let dt = min(deltaTime, 100) / 1000;

        let elapsed =
            (millis() - camStartTime) / 1000;

        let speed = min(
            camMaxSpeed,

            camApproachSpeed +
            elapsed * camAcceleration
        );

        camDanger = constrain(
            camDanger + speed * dt,
            0,
            100
        );

        let smooth = 1 - pow(
            0.90,
            dt * 60
        );

        camApproach = lerp(
            camApproach,
            camDanger / 100,
            smooth
        );

        if (camDanger >= 100) {
            startCameraDeath();
        }
    }

    if (
        camPhase === "blackout" &&
        millis() - camDeathTime >=
        camBlackoutDuration
    ) {
        camPhase = "dead";
    }
}

function getLandscapePhoneLayout() {
    if (!phoneImage || !phoneImage.width) {
        return null;
    }

    let scaleFactor = min(
        width * 0.96 / phoneImage.height,
        height * 0.94 / phoneImage.width
    );

    let originalW =
        phoneImage.width * scaleFactor;

    let originalH =
        phoneImage.height * scaleFactor;

    let w = originalH;
    let h = originalW;

    let x = width / 2 - w / 2;
    let y = height / 2 - h / 2;

    let screenX =
        x + originalH *
        (
            1 -
            phoneScreenArea.y -
            phoneScreenArea.h
        );

    let screenY =
        y + originalW *
        phoneScreenArea.x;

    let screenW =
        originalH * phoneScreenArea.h;

    let screenH =
        originalW * phoneScreenArea.w;

    return {
        x,
        y,
        w,
        h,
        originalW,
        originalH,
        screenX,
        screenY,
        screenW,
        screenH
    };
}

function drawCameraLandscape() {
    updateCameraBranch();

    if (
        camPhase === "blackout" ||
        camPhase === "dead"
    ) {
        drawCameraDeath();
        return;
    }

    drawStoryLookBackground();
    drawStoryLighting();
    updateStoryAudio();

    let p = getLandscapePhoneLayout();

    if (!p) return;

    push();

    rectMode(CORNER);
    noStroke();
    fill(0, 100);

    rect(0, 0, width, height);

    pop();

    push();

    translate(
        width / 2,
        height / 2
    );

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
        p.screenX,
        p.screenY,
        p.screenW,
        p.screenH
    );

    drawingContext.clip();

    drawCameraScreen(p);

    drawingContext.restore();

    pop();
}

function getCameraView(p) {
    return {
        x: p.screenX,

        y: p.screenY +
            p.screenH * 0.10,

        w: p.screenW,

        h: p.screenH * 0.78
    };
}

function drawCameraScreen(p) {
    let v = getCameraView(p);

    drawCameraBackground(v);

    drawCameraMonster(v);

    drawCameraHeart(v);

    drawCameraWaveform(v);

    drawCameraHand(v);

    drawCameraLabels(p, v);

    drawCameraControls(p);
}

function drawCameraBackground(v) {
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

    rectMode(CORNER);
    noStroke();
    fill(0);

    rect(
        v.x,
        v.y,
        v.w,
        v.h
    );

    let img = storyImages.dark;

    if (img && img.width) {
        let ratio = max(
            v.w / img.width,
            v.h / img.height
        ) * 1.04;

        let shake =
            camDanger > 80
                ? (camDanger - 80) * 0.12
                : 0;

        imageMode(CENTER);

        image(
            img,

            v.x + v.w / 2 +
            sin(millis() * 0.06) * shake,

            v.y + v.h / 2,

            img.width * ratio,
            img.height * ratio
        );
    }

    let ctx = drawingContext;

    let gradient = ctx.createRadialGradient(
        v.x + v.w / 2,
        v.y + v.h / 2,
        v.h * 0.13,

        v.x + v.w / 2,
        v.y + v.h / 2,
        v.w * 0.65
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

    ctx.fillRect(
        v.x,
        v.y,
        v.w,
        v.h
    );

    drawingContext.restore();

    pop();
}

function drawCameraMonster(v) {
    if (
        !camMonster ||
        !camMonster.width ||
        !camMonster.height
    ) {
        return;
    }

    let targetH = lerp(
        v.h * camMonsterStartSize,
        v.h * camMonsterEndSize,
        camApproach
    );

    let ratio =
        camMonster.width /
        camMonster.height;

    let h = min(
        targetH,
        v.h * 0.96,
        v.w * 0.72 / ratio
    );

    let w = h * ratio;

    let walk =
        sin(millis() * 0.004) *
        v.w * 0.006 *
        (0.3 + camApproach);

    let x =
        v.x + v.w / 2 + walk;

    let footY = lerp(
        v.y + v.h * 0.71,
        v.y + v.h * 0.98,
        camApproach
    );

    let topY = constrain(
        footY - h,
        v.y + v.h * 0.02,
        v.y + v.h - h
    );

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

    imageMode(CORNER);

    tint(
        255,
        lerp(170, 255, camApproach)
    );

    image(
        camMonster,
        x - w / 2,
        topY,
        w,
        h
    );

    drawingContext.restore();

    pop();
}

function drawCameraHeart(v) {
    if (
        !camHeartArt ||
        !camHeartArt.width
    ) {
        return;
    }

    let age =
        performance.now() - camPulseAt;

    let pulse =
        exp(-age / 100) +
        0.55 * exp(
            -pow(
                (age - 180) / 70,
                2
            )
        );

    let maxSize =
        min(v.w * 0.13, v.h * 0.27);

    let ratio =
        camHeartArt.width /
        camHeartArt.height;

    let h = maxSize *
        (1 + pulse * 0.28);

    let w = h * ratio;

    push();

    imageMode(CENTER);

    tint(
        255,
        205 + min(50, pulse * 50)
    );

    image(
        camHeartArt,

        v.x + v.w * 0.11,

        v.y + v.h * 0.70,

        w,
        h
    );

    pop();
}

function drawCameraWaveform(v) {
    let samples = camWaveform
        ? camWaveform.getValue()
        : new Float32Array(256);

    let x = v.x + v.w * 0.035;
    let y = v.y + v.h * 0.87;

    let w = v.w * 0.29;
    let h = v.h * 0.18;

    push();

    noFill();

    stroke(225, 210);

    strokeWeight(
        max(1, v.h * 0.003)
    );

    beginShape();

    for (let i = 0; i < samples.length; i++) {
        vertex(
            x +
            i / (samples.length - 1) * w,

            y + samples[i] * h
        );
    }

    endShape();

    pop();
}

function drawCameraHand(v) {
    if (
        camPoints.length < 21 ||
        performance.now() - camLastSeen > 700
    ) {
        return;
    }

    let w = v.w * camHandSize;
    let h = v.h * 0.47;

    let x =
        v.x + v.w - w -
        v.w * 0.035;

    let y =
        v.y + v.h - h -
        v.h * 0.045;

    drawCameraHandSkeleton(
        x,
        y,
        w,
        h
    );
}

function drawCameraHandSkeleton(x, y, w, h) {
    if (camPoints.length < 21) return;

    let minX = Math.min(
        ...camPoints.map(p => p.x)
    );

    let maxX = Math.max(
        ...camPoints.map(p => p.x)
    );

    let minY = Math.min(
        ...camPoints.map(p => p.y)
    );

    let maxY = Math.max(
        ...camPoints.map(p => p.y)
    );

    let centerX = (minX + maxX) / 2;
    let centerY = (minY + maxY) / 2;

    let scaleValue = min(
        w * 0.85 / max(1, maxX - minX),
        h * 0.85 / max(1, maxY - minY)
    );

    let points = camPoints.map(p => ({
        x:
            x + w / 2 -
            (p.x - centerX) * scaleValue,

        y:
            y + h / 2 +
            (p.y - centerY) * scaleValue
    }));

    let chains = [
        [0, 1, 2, 3, 4],
        [0, 5, 6, 7, 8],
        [5, 9, 10, 11, 12],
        [9, 13, 14, 15, 16],
        [13, 17, 18, 19, 20],
        [0, 17]
    ];

    push();

    drawingContext.shadowColor =
        "rgba(255,255,255,0.45)";

    drawingContext.shadowBlur = 5;

    noFill();
    stroke(235, 220);

    strokeWeight(
        max(1, w * 0.009)
    );

    for (let chain of chains) {
        beginShape();

        for (let index of chain) {
            vertex(
                points[index].x,
                points[index].y
            );
        }

        endShape();
    }

    noStroke();
    fill(245);

    for (let point of points) {
        circle(
            point.x,
            point.y,
            max(3, w * 0.025)
        );
    }

    pop();
}

function drawCameraLabels(p, v) {
    let size =
        min(p.screenW * 0.024,
            p.screenH * 0.047);

    push();

    textFont("Arial");
    textSize(size);

    noStroke();
    fill(220);

    textAlign(LEFT, CENTER);

    text(
        "CAMERA",

        p.screenX +
        p.screenW * 0.035,

        p.screenY +
        p.screenH * 0.05
    );

    textAlign(CENTER, CENTER);

    text(
        "00:00",

        p.screenX +
        p.screenW / 2,

        p.screenY +
        p.screenH * 0.05
    );

    textAlign(RIGHT, CENTER);

    text(
        camRunning ? "LIVE     5%" : "5%",

        p.screenX +
        p.screenW * 0.965,

        p.screenY +
        p.screenH * 0.05
    );

    textAlign(LEFT, CENTER);

    fill(230);

    text(
        "FEAR " +
        round(camDanger) + "%",

        v.x + v.w * 0.035,

        v.y + v.h * 0.95
    );

    textAlign(RIGHT, CENTER);

    text(
        getCameraBPM() + " BPM",

        v.x + v.w * 0.965,

        v.y + v.h * 0.95
    );

    pop();
}

function getCameraHomeButton(p) {
    return {
        x:
            p.screenX +
            p.screenW * 0.10,

        y:
            p.screenY +
            p.screenH * 0.94,

        w: p.screenW * 0.18,
        h: p.screenH * 0.10
    };
}

function getCameraRetryButton(p) {
    return {
        x:
            p.screenX +
            p.screenW / 2,

        y:
            p.screenY +
            p.screenH * 0.94,

        w: p.screenW * 0.50,
        h: p.screenH * 0.10
    };
}

function drawCameraControls(p) {
    push();

    textFont("Arial");
    textAlign(CENTER, CENTER);

    textSize(
        min(
            p.screenW * 0.023,
            p.screenH * 0.045
        )
    );

    noStroke();

    let label = camStatus;

    if (
        camPhase === "playing" &&
        camDanger >= 75
    ) {
        label = "FASTER. KEEP SQUEEZING.";
    }

    if (camPhase === "error") {
        label = "CLICK TO RETRY";
    }

    fill(225);

    text(
        label,

        p.screenX +
        p.screenW / 2,

        p.screenY +
        p.screenH * 0.94
    );

    let b = getCameraHomeButton(p);

    let hover = insideButton(
        b.x,
        b.y,
        b.w,
        b.h
    );

    fill(hover ? 255 : 160);

    text("‹ Home", b.x, b.y);

    if (hover) cursor(HAND);

    if (camPhase === "error") {
        let retry = getCameraRetryButton(p);

        if (
            insideButton(
                retry.x,
                retry.y,
                retry.w,
                retry.h
            )
        ) {
            cursor(HAND);
        }
    }

    pop();
}

function startCameraDeath() {
    if (camPhase !== "playing") return;

    camPhase = "blackout";

    camDeathTime = millis();

    camDanger = 100;
    camApproach = 1;

    stopCameraTracking();

    stopCameraHeartbeat();

    if (typeof stopStoryAudio === "function") {
        stopStoryAudio();
    }

    if (
        camDeathSound &&
        camDeathSound.loaded
    ) {
        try {
            camDeathSound.stop();
            camDeathSound.start();
        } catch (error) {
            console.error(error);
        }
    }
}

function drawCameraDeath() {
    background(0);

    if (camPhase === "blackout") {
        return;
    }

    let elapsed =
        millis() -
        camDeathTime -
        camBlackoutDuration;

    let alpha = constrain(
        elapsed / 1500 * 255,
        0,
        255
    );

    push();

    textAlign(CENTER, CENTER);

    noStroke();

    textFont("Boredom");

    textSize(
        min(
            width * 0.14,
            height * 0.20,
            150
        )
    );

    fill(215, alpha);

    text(
        "YOU DIED",
        width / 2,
        height * 0.43
    );

    textFont("Corose");

    textSize(
        min(width * 0.035, 26)
    );

    fill(145, alpha);

    text(
        "You couldn't keep it away.",
        width / 2,
        height * 0.57
    );

    if (elapsed >= 1500) {
        let restart =
            getCameraRestartButton();

        let menu =
            getCameraMenuButton();

        drawButton(
            "TRY AGAIN",
            restart.x,
            restart.y,
            restart.w,
            restart.h
        );

        drawButton(
            "MAIN MENU",
            menu.x,
            menu.y,
            menu.w,
            menu.h
        );
    }

    pop();
}

function getCameraRestartButton() {
    return {
        x: width / 2,
        y: height * 0.70,
        w: min(width * 0.7, 300),
        h: min(55, height * 0.09)
    };
}

function getCameraMenuButton() {
    return {
        x: width / 2,
        y: height * 0.80,
        w: min(width * 0.7, 300),
        h: min(55, height * 0.09)
    };
}

function cameraLandscapeMousePressed() {
    if (camPhase === "blackout") {
        return;
    }

    if (camPhase === "dead") {
        let elapsed =
            millis() -
            camDeathTime -
            camBlackoutDuration;

        if (elapsed < 1500) return;

        let restart =
            getCameraRestartButton();

        let menu =
            getCameraMenuButton();

        if (
            insideButton(
                restart.x,
                restart.y,
                restart.w,
                restart.h
            )
        ) {
            playButtonSound();

            closePhoneApp();

            startStory();

            saveGame("story");

            return;
        }

        if (
            insideButton(
                menu.x,
                menu.y,
                menu.w,
                menu.h
            )
        ) {
            playButtonSound();

            closePhoneApp();

            gameState = "menu";

            return;
        }

        return;
    }

    let p = getLandscapePhoneLayout();

    if (!p) return;

    let b = getCameraHomeButton(p);

    if (
        insideButton(
            b.x,
            b.y,
            b.w,
            b.h
        )
    ) {
        playButtonSound();

        closePhoneApp();

        return;
    }

    if (camPhase === "error") {
        let retry =
            getCameraRetryButton(p);

        if (
            insideButton(
                retry.x,
                retry.y,
                retry.w,
                retry.h
            )
        ) {
            enableCameraTracking();
        }
    }
}

function stopCameraTracking() {
    camSession++;

    if (
        camModel &&
        camRunning
    ) {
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

    camPoints = [];
    camArmed = false;

    camRunning = false;
    camStarting = false;
}

function stopCameraBranch() {
    camActive = false;

    stopCameraTracking();

    stopCameraHeartbeat();

    if (
        camDeathSound &&
        camDeathSound.loaded
    ) {
        camDeathSound.stop();
    }
}

window.addEventListener(
    "keydown",

    async event => {
        if (
            !camActive ||
            gameState !== "phone" ||
            phonePage !== "camera" ||
            event.repeat
        ) {
            return;
        }

        if (
            event.code === "Space" &&
            (
                camPhase === "playing" ||
                camPhase === "loading" ||
                camPhase === "error"
            )
        ) {
            event.preventDefault();

            let session = camSession;

            try {
                await setupCameraAudio();

                if (
                    !camActive ||
                    gameState !== "phone" ||
                    phonePage !== "camera" ||
                    session !== camSession
                ) {
                    return;
                }

                if (
                    camPhase === "loading" ||
                    camPhase === "error"
                ) {
                    stopCameraTracking();
                    startCameraGame();
                }

                triggerCameraBeat();

            } catch (error) {
                console.error(error);
            }
        }

        if (event.code === "Escape") {
            if (
                camPhase === "blackout" ||
                camPhase === "dead"
            ) {
                stopCameraBranch();

                gameState = "menu";

            } else {
                closePhoneApp();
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

    draw: drawCameraLandscape,

    click: cameraLandscapeMousePressed,

    stop: stopCameraBranch
};
