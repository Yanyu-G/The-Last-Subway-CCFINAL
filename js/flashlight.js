
let flActive = false;
let flPhase = "loading";
let flStatus = "CONNECTING...";

let flModel = null;
let flModelPromise = null;
let flVideo = null;
let flStream = null;

let flRunning = false;
let flStarting = false;
let flSession = 0;

let flHand = null;
let flLastSeen = 0;
let flLastDetection = 0;

let flMouseMode = false;

let flPickedUp = false;
let flLightOn = false;

let flPinching = false;
let flPalmOpen = false;

let flPinchStart = 0;
let flPalmStart = 0;

let flAimX = 0.5;
let flAimY = 0.5;

let flPhonePosition = 0;
let flPhoneTarget = 0;

let flMonsterImage;

let flMonsterX = 0.5;
let flMonsterY = 0.58;

let flDanger = 0;
let flExposure = 0;

let flMonsterFrozen = false;
let flPreviousMonsterFrozen = false;

let flGameStart = 0;
let flEndingTime = 0;

let flDeathSound;
let flHeartbeatSound;
let flAudioPromise = null;

let flBeamRadius = 0.13;
let flBeamBrightness = 0.85;
let flBeamSoftness = 0.6;

let flPhoneScale = 0.43;

let flMonsterStartSize = 0.16;
let flMonsterEndSize = 0.95;

let flMonsterSpeed = 3.8;
let flMonsterAcceleration = 0.025;

let flRequiredExposure = 3000;
let flExposureDecay = 0.6;

let flPinchThreshold = 0.32;
let flGestureHoldTime = 180;

let flSuccessDuration = 4500;

let flFlashlightClueFound = false;
let flMonsterAlpha = 255;

let flHintText = "";
let flHintAlpha = 0;

let flGrowlMinVolume = -18;
let flGrowlMaxVolume = -5;
let flGrowlPlaybackRate = 0.85;

function loadFlashlightAssets() {
    if (!flMonsterImage) {
        loadImage(
            "./assets/image_play/monster.png",
            img => flMonsterImage = img,
            console.error
        );
    }
}

async function setupFlashlightAudio() {
    await Tone.start();

    if (flAudioPromise) {
        return flAudioPromise;
    }

    flAudioPromise = (async () => {
        flDeathSound = new Tone.Player({
            loop: false,
            volume: -4
        }).toDestination();

        flHeartbeatSound = new Tone.Player({
            loop: true,
            volume: -24,
            fadeIn: 1,
            fadeOut: 0.8
        }).toDestination();

        await Promise.allSettled([
            flDeathSound.load(
                "./assets/music/death.mp3"
            ),

            flHeartbeatSound.load(
                "./assets/music/heartbeat.mp3"
            )
        ]);
    })();

    return flAudioPromise;
}

function startFlashlightBranch() {
    stopFlashlightBranch();

    flActive = true;

    flPhase = "loading";
    flStatus = "CONNECTING...";

    flHand = null;
    flLastSeen = 0;

    flMouseMode = false;

    flPickedUp = false;
    flLightOn = false;

    flPinching = false;
    flPalmOpen = false;

    flPinchStart = 0;
    flPalmStart = 0;

    flAimX = 0.5;
    flAimY = 0.5;

    flPhonePosition = 0;
    flPhoneTarget = 0;

    flMonsterX = 0.5;
    flMonsterY = 0.58;

    flDanger = 0;
    flExposure = 0;

    flMonsterFrozen = false;
    flPreviousMonsterFrozen = false;

    flMonsterAlpha = 255;

    flGameStart = 0;
    flEndingTime = 0;

    flHintText = "";
    flHintAlpha = 0;

    loadFlashlightAssets();

    resetMonsterGrowl();

    setupMonsterGrowl()
        .catch(console.error);

    setupFlashlightAudio()
        .catch(console.error);

    enableFlashlightTracking();
}

async function enableFlashlightTracking() {
    if (
        !flActive ||
        flStarting ||
        flRunning
    ) {
        return;
    }

    flStarting = true;

    let session = ++flSession;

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

        if (
            !flActive ||
            session !== flSession
        ) {
            stream.getTracks().forEach(
                track => track.stop()
            );

            return;
        }

        flStream = stream;

        capture = createVideo([]);

        capture.hide();

        capture.elt.autoplay = true;
        capture.elt.muted = true;
        capture.elt.playsInline = true;

        capture.elt.removeAttribute("src");

        capture.elt.srcObject = stream;

        flVideo = capture;

        await capture.elt.play();

        await new Promise((resolve, reject) => {
            let started = performance.now();

            function checkVideo() {
                if (
                    !flActive ||
                    session !== flSession
                ) {
                    reject(
                        new Error("CAMERA CANCELLED")
                    );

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
                    performance.now() -
                    started > 15000
                ) {
                    reject(
                        new Error("CAMERA TIMEOUT")
                    );

                    return;
                }

                requestAnimationFrame(checkVideo);
            }

            checkVideo();
        });

        if (
            !flActive ||
            session !== flSession
        ) {
            return;
        }

        if (typeof ml5 === "undefined") {
            throw new Error("ML5 NOT LOADED");
        }

        if (!flModelPromise) {
            if (
                typeof camModelPromise !== "undefined" &&
                camModelPromise
            ) {
                flModelPromise = camModelPromise;

            } else {
                flModelPromise = new Promise(
                    (resolve, reject) => {
                        let timeout = setTimeout(() => {
                            reject(
                                new Error("HAND MODEL TIMEOUT")
                            );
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
                    }
                );
            }

            flModelPromise = flModelPromise.catch(
                error => {
                    flModelPromise = null;
                    throw error;
                }
            );
        }

        flModel = await flModelPromise;

        if (
            !flActive ||
            session !== flSession
        ) {
            return;
        }

        flRunning = true;
        flLastDetection = performance.now();

        flModel.detectStart(
            capture,
            results => {
                if (
                    !flActive ||
                    session !== flSession
                ) {
                    return;
                }

                flLastDetection =
                    performance.now();

                flashlightGotHands(
                    results || []
                );

                if (flPhase === "loading") {
                    flPhase = "pickup";
                    flStatus = "READY";
                }
            }
        );

    } catch (error) {
        console.error(error);

        if (session === flSession) {
            stopFlashlightTracking();

            flPhase = "error";

            flStatus =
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
        if (session === flSession) {
            flStarting = false;
        }
    }
}

function flPointDistance(a, b) {
    return Math.hypot(
        a.x - b.x,
        a.y - b.y
    );
}

function flashlightGotHands(hands) {
    if (
        !flActive ||
        !hands.length
    ) {
        return;
    }

    let points = hands[0].keypoints;

    if (
        !points ||
        points.length < 21
    ) {
        return;
    }

    let wrist = points[0];

    let thumbTip = points[4];
    let indexTip = points[8];

    let indexMCP = points[5];
    let middleMCP = points[9];
    let ringMCP = points[13];
    let pinkyMCP = points[17];

    let middleTip = points[12];
    let ringTip = points[16];
    let pinkyTip = points[20];

    let palmSize = max(
        20,
        flPointDistance(
            wrist,
            middleMCP
        )
    );

    let pinchDistance =
        flPointDistance(
            thumbTip,
            indexTip
        ) / palmSize;

    flPinching =
        pinchDistance < flPinchThreshold;

    let extended = 0;

    let fingers = [
        [indexTip, indexMCP],
        [middleTip, middleMCP],
        [ringTip, ringMCP],
        [pinkyTip, pinkyMCP]
    ];

    for (let finger of fingers) {
        let tip = finger[0];
        let base = finger[1];

        let tipDistance =
            flPointDistance(
                wrist,
                tip
            );

        let baseDistance =
            flPointDistance(
                wrist,
                base
            );

        if (
            tipDistance >
            baseDistance * 1.40
        ) {
            extended++;
        }
    }

    let thumbExtended =
        flPointDistance(
            thumbTip,
            indexMCP
        ) > palmSize * 0.50;

    flPalmOpen =
        extended >= 4 &&
        thumbExtended &&
        !flPinching;

    let videoW =
        flVideo?.elt?.videoWidth || 640;

    let videoH =
        flVideo?.elt?.videoHeight || 480;

    let palmX =
        (
            wrist.x +
            indexMCP.x +
            middleMCP.x +
            ringMCP.x +
            pinkyMCP.x
        ) / 5;

    let palmY =
        (
            wrist.y +
            indexMCP.y +
            middleMCP.y +
            ringMCP.y +
            pinkyMCP.y
        ) / 5;

    let nx = constrain(
        map(
            palmX,
            videoW * 0.10,
            videoW * 0.90,
            1,
            0
        ),
        0,
        1
    );

    let ny = constrain(
        map(
            palmY,
            videoH * 0.10,
            videoH * 0.90,
            0,
            1
        ),
        0,
        1
    );

    if (
        !flHand ||
        performance.now() - flLastSeen > 500
    ) {
        flHand = {
            x: nx,
            y: ny
        };

    } else {
        flHand.x = lerp(
            flHand.x,
            nx,
            0.42
        );

        flHand.y = lerp(
            flHand.y,
            ny,
            0.42
        );
    }

    flLastSeen = performance.now();
}

function updateFlashlightGestures() {
    if (flMouseMode) {
        if (flPickedUp) {
            flAimX = lerp(
                flAimX,
                constrain(
                    mouseX / width,
                    0,
                    1
                ),
                0.2
            );

            flAimY = lerp(
                flAimY,
                constrain(
                    mouseY / height,
                    0,
                    1
                ),
                0.2
            );
        }

        return;
    }

    let handVisible =
        flHand &&
        performance.now() - flLastSeen < 500;

    if (!handVisible) {
        flPinchStart = 0;
        flPalmStart = 0;

        return;
    }

    if (flPhase === "pickup") {
        if (flPinching) {
            if (!flPinchStart) {
                flPinchStart = millis();
            }

            if (
                millis() - flPinchStart >=
                flGestureHoldTime
            ) {
                pickUpFlashlightPhone();
            }

        } else {
            flPinchStart = 0;
        }
    }

    if (flPhase === "ready") {
        if (flPalmOpen) {
            if (!flPalmStart) {
                flPalmStart = millis();
            }

            if (
                millis() - flPalmStart >=
                flGestureHoldTime
            ) {
                turnOnFlashlight();
            }

        } else {
            flPalmStart = 0;
        }
    }

    if (flPickedUp && flHand) {
        flAimX = lerp(
            flAimX,
            flHand.x,
            0.20
        );

        flAimY = lerp(
            flAimY,
            flHand.y,
            0.20
        );
    }
}

function pickUpFlashlightPhone() {
    if (flPhase !== "pickup") return;

    flPickedUp = true;

    flPhoneTarget = 1;

    flPhase = "ready";

    flPinchStart = 0;
    flPalmStart = 0;

    playButtonSound();
}

function turnOnFlashlight() {
    if (flPhase !== "ready") return;

    flLightOn = true;

    flPhase = "playing";

    flGameStart = millis();

    flDanger = 5;
    flExposure = 0;

    playButtonSound();

    setupFlashlightAudio().then(() => {
        if (
            flActive &&
            flPhase === "playing"
        ) {
            startFlashlightHeartbeat();
        }
    }).catch(console.error);
}

function startFlashlightHeartbeat() {
    if (
        flHeartbeatSound?.loaded &&
        flHeartbeatSound.state !== "started"
    ) {
        flHeartbeatSound.start();
    }
}

function stopFlashlightHeartbeat() {
    if (
        flHeartbeatSound?.loaded &&
        flHeartbeatSound.state === "started"
    ) {
        flHeartbeatSound.stop();
    }
}

function getFlashlightPhoneLayout() {
    if (!phoneImage) return null;

    let ratio =
        phoneImage.width /
        phoneImage.height;

    let startH = min(
        height * 0.9,
        width * 0.9 / ratio
    );

    let endH =
        height * flPhoneScale;

    let progress = flPhonePosition;

    let h = lerp(
        startH,
        endH,
        progress
    );

    let w = h * ratio;

    let cx = lerp(
        width * 0.5,
        width * 0.86,
        progress
    );

    let cy = lerp(
        height * 0.5,
        height * 0.88,
        progress
    );

    let angle = lerp(
        0,
        -0.28,
        progress
    );

    if (flPickedUp) {
        cx +=
            (flAimX - 0.5) *
            width * 0.045 *
            progress;

        cy +=
            (flAimY - 0.5) *
            height * 0.025 *
            progress;

        angle +=
            (flAimX - 0.5) *
            0.32 *
            progress;
    }

    return {
        x: cx,
        y: cy,
        w,
        h,
        angle
    };
}

function getFlashlightOrigin(p) {
    if (!p) {
        return {
            x: width * 0.85,
            y: height * 0.70
        };
    }

    let lx = -p.w * 0.18;
    let ly = -p.h * 0.45;

    return {
        x:
            p.x +
            lx * cos(p.angle) -
            ly * sin(p.angle),

        y:
            p.y +
            lx * sin(p.angle) +
            ly * cos(p.angle)
    };
}

function getFlashlightAim() {
    return {
        x: flAimX * width,
        y: flAimY * height,

        r:
            min(width, height) *
            flBeamRadius
    };
}

function getFlashlightMonsterLayout() {
    if (
        !flMonsterImage ||
        !flMonsterImage.width
    ) {
        return null;
    }

    let progress = constrain(
        flDanger / 100,
        0,
        1
    );

    let ratio =
        flMonsterImage.width /
        flMonsterImage.height;

    let h = lerp(
        height * flMonsterStartSize,
        height * flMonsterEndSize,
        progress
    );

    let w = h * ratio;

    let centerX =
        flMonsterX * width;

    let bottom = lerp(
        height * 0.66,
        height * 0.99,
        progress
    );

    let y = bottom - h;

    return {
        x: centerX - w / 2,
        y,
        w,
        h,

        cx: centerX,

        cy: y + h * 0.42
    };
}

function isMonsterInFlashlight() {
    if (!flLightOn) return false;

    let monster =
        getFlashlightMonsterLayout();

    if (!monster) return false;

    let aim = getFlashlightAim();

    let distance = dist(
        aim.x,
        aim.y,
        monster.cx,
        monster.cy
    );

    let hitRadius = min(
        monster.w,
        monster.h
    ) * 0.22;

    return (
        distance <= aim.r + hitRadius
    );
}

function updateFlashlightGrowl() {
    if (flPhase !== "playing") {
        stopMonsterGrowl("flashlight");

        flPreviousMonsterFrozen = false;

        return;
    }

    if (flMonsterFrozen) {
        let progress = constrain(
            flExposure / flRequiredExposure,
            0,
            1
        );

        let volume = lerp(
            flGrowlMinVolume,
            flGrowlMaxVolume,
            progress
        );

        if (!flPreviousMonsterFrozen) {
            playMonsterGrowl(
                "flashlight",
                volume,
                flGrowlPlaybackRate,
                true,
                true
            );

        } else if (
            !monsterGrowlPending &&
            monsterGrowlPlayer?.loaded &&
            monsterGrowlPlayer.state !== "started"
        ) {
            playMonsterGrowl(
                "flashlight",
                volume,
                flGrowlPlaybackRate,
                true
            );
        }

        updateMonsterGrowlVolume(
            "flashlight",
            volume
        );

    } else if (flPreviousMonsterFrozen) {
        stopMonsterGrowl("flashlight");
    }

    flPreviousMonsterFrozen =
        flMonsterFrozen;
}

function updateFlashlightMonster() {
    if (flPhase !== "playing") return;

    let dt = min(
        deltaTime,
        100
    ) / 1000;

    let elapsed =
        (millis() - flGameStart) / 1000;

    flMonsterFrozen =
        isMonsterInFlashlight();

    if (flMonsterFrozen) {
        flExposure += dt * 1000;

        flExposure = min(
            flExposure,
            flRequiredExposure
        );

    } else {
        let speed =
            flMonsterSpeed +
            elapsed *
            flMonsterAcceleration;

        flDanger = constrain(
            flDanger + speed * dt,
            0,
            100
        );

        flExposure = max(
            0,
            flExposure -
            dt * 1000 *
            flExposureDecay
        );

        let sway =
            sin(
                millis() * 0.0008
            ) * 0.10;

        let targetX =
            0.5 + sway;

        flMonsterX = lerp(
            flMonsterX,
            targetX,
            0.015
        );
    }

    updateFlashlightGrowl();

    if (
        flExposure >= flRequiredExposure
    ) {
        startFlashlightSuccess();

        return;
    }

    if (flHeartbeatSound?.loaded) {
        if (
            flHeartbeatSound.state !== "started"
        ) {
            startFlashlightHeartbeat();
        }

        let rate = map(
            flDanger,
            0,
            100,
            0.85,
            1.6
        );

        flHeartbeatSound.playbackRate =
            rate;

        let volume = map(
            flDanger,
            0,
            100,
            -26,
            -8
        );

        if (flMonsterFrozen) {
            volume -= 5;
        }

        flHeartbeatSound.volume.rampTo(
            volume,
            0.15
        );
    }

    if (flDanger >= 100) {
        startFlashlightDeath();
    }
}

function updateFlashlightBranch() {
    if (!flActive) return;

    if (
        flPhase === "loading" &&
        flRunning &&
        performance.now() -
        flLastDetection > 12000
    ) {
        stopFlashlightTracking();

        flPhase = "error";

        flStatus = "TRACKING UNAVAILABLE";
    }

    flPhonePosition = lerp(
        flPhonePosition,
        flPhoneTarget,
        0.065
    );

    if (
        flPhase === "pickup" ||
        flPhase === "ready" ||
        flPhase === "playing"
    ) {
        updateFlashlightGestures();
    }

    if (flPhase === "playing") {
        updateFlashlightMonster();
    }

    if (flPhase === "success") {
        let elapsed =
            millis() - flEndingTime;

        flMonsterAlpha = constrain(
            map(
                elapsed,
                0,
                1800,
                255,
                0
            ),
            0,
            255
        );

        if (elapsed >= 1800) {
            flLightOn = false;
        }

        if (elapsed >= flSuccessDuration) {
            returnFlashlightToSubway();
        }
    }

    if (
        flPhase === "blackout" &&
        millis() - flEndingTime >= 1500
    ) {
        flPhase = "dead";
        flEndingTime = millis();
    }
}

function drawFlashlightLandscape() {
    if (!flActive) return false;

    updateFlashlightBranch();

    if (!flActive) return true;

    if (
        flPhase === "blackout" ||
        flPhase === "dead"
    ) {
        drawFlashlightEnding();

        return true;
    }

    drawStoryLookBackground();
    drawStoryLighting();
    updateStoryAudio();

    let p = getFlashlightPhoneLayout();

    let aim = getFlashlightAim();

    let origin =
        getFlashlightOrigin(p);

    if (
        flPhase === "playing" ||
        flPhase === "success"
    ) {
        drawFlashlightMonster();
    }

    drawFlashlightDarkness(aim);

    if (flLightOn) {
        drawFlashlightBeam(
            origin,
            aim
        );

        if (flMonsterFrozen) {
            drawFlashlightMonsterReveal(
                aim
            );
        }
    }

    if (p) {
        drawFlashlightPhone(p);
    }

    if (
        flPhase === "playing" &&
        flMonsterFrozen
    ) {
        drawFlashlightExposure();
    }

    drawFlashlightHints();

    if (
        flPhase === "loading" ||
        flPhase === "error"
    ) {
        drawFlashlightConnection();
    }

    if (
        flPhase === "loading" ||
        flPhase === "error" ||
        flPhase === "pickup" ||
        flPhase === "ready"
    ) {
        drawFlashlightHomeButton();
    }

    if (flPhase === "success") {
        drawFlashlightSuccess();
    }

    return true;
}

function drawFlashlightMonster() {
    let p =
        getFlashlightMonsterLayout();

    if (!p) return;

    push();

    imageMode(CORNER);

    tint(
        255,
        flMonsterAlpha
    );

    image(
        flMonsterImage,
        p.x,
        p.y,
        p.w,
        p.h
    );

    pop();
}

function drawFlashlightDarkness(aim) {
    let ctx = drawingContext;

    push();

    ctx.save();

    if (!flLightOn) {
        ctx.fillStyle =
            "rgba(0,0,0,0.57)";

        ctx.fillRect(
            0,
            0,
            width,
            height
        );

    } else {
        let radius =
            aim.r *
            (1.5 + flBeamSoftness);

        let darkness =
            ctx.createRadialGradient(
                aim.x,
                aim.y,
                aim.r * 0.12,

                aim.x,
                aim.y,
                radius
            );

        darkness.addColorStop(
            0,
            "rgba(0,0,0,0)"
        );

        darkness.addColorStop(
            0.28,
            "rgba(0,0,0,0.03)"
        );

        darkness.addColorStop(
            0.58,
            "rgba(0,0,0,0.38)"
        );

        darkness.addColorStop(
            1,
            "rgba(0,0,0,0.88)"
        );

        ctx.fillStyle = darkness;

        ctx.fillRect(
            0,
            0,
            width,
            height
        );
    }

    ctx.restore();

    pop();
}

function drawFlashlightBeam(origin, aim) {
    let dx = aim.x - origin.x;
    let dy = aim.y - origin.y;

    let angle = atan2(dy, dx);

    let nx = cos(angle + HALF_PI);
    let ny = sin(angle + HALF_PI);

    let r = aim.r * 0.85;

    let ctx = drawingContext;

    push();

    ctx.save();

    ctx.globalCompositeOperation =
        "screen";

    let gradient =
        ctx.createLinearGradient(
            origin.x,
            origin.y,
            aim.x,
            aim.y
        );

    gradient.addColorStop(
        0,

        `rgba(245,245,245,${flBeamBrightness * 0.55})`
    );

    gradient.addColorStop(
        0.20,

        `rgba(235,235,235,${flBeamBrightness * 0.26})`
    );

    gradient.addColorStop(
        0.75,

        `rgba(225,225,225,${flBeamBrightness * 0.11})`
    );

    gradient.addColorStop(
        1,

        "rgba(220,220,220,0.04)"
    );

    ctx.filter = "blur(12px)";

    ctx.fillStyle = gradient;

    ctx.beginPath();

    ctx.moveTo(
        origin.x + nx * 3,
        origin.y + ny * 3
    );

    ctx.lineTo(
        aim.x + nx * r,
        aim.y + ny * r
    );

    ctx.quadraticCurveTo(
        aim.x + cos(angle) * r * 0.4,
        aim.y + sin(angle) * r * 0.4,

        aim.x - nx * r,
        aim.y - ny * r
    );

    ctx.lineTo(
        origin.x - nx * 3,
        origin.y - ny * 3
    );

    ctx.closePath();

    ctx.fill();

    ctx.filter = "none";

    let spot =
        ctx.createRadialGradient(
            aim.x,
            aim.y,
            0,

            aim.x,
            aim.y,
            aim.r * 1.65
        );

    spot.addColorStop(
        0,

        `rgba(245,245,245,${flBeamBrightness * 0.24})`
    );

    spot.addColorStop(
        0.32,

        `rgba(235,235,235,${flBeamBrightness * 0.16})`
    );

    spot.addColorStop(
        0.70,

        "rgba(220,220,220,0.05)"
    );

    spot.addColorStop(
        1,

        "rgba(220,220,220,0)"
    );

    ctx.fillStyle = spot;

    ctx.fillRect(
        aim.x - aim.r * 2,
        aim.y - aim.r * 2,
        aim.r * 4,
        aim.r * 4
    );

    let source =
        ctx.createRadialGradient(
            origin.x,
            origin.y,
            0,

            origin.x,
            origin.y,
            30
        );

    source.addColorStop(
        0,
        "rgba(255,255,255,0.95)"
    );

    source.addColorStop(
        0.25,
        "rgba(245,245,245,0.5)"
    );

    source.addColorStop(
        1,
        "rgba(230,230,230,0)"
    );

    ctx.fillStyle = source;

    ctx.fillRect(
        origin.x - 30,
        origin.y - 30,
        60,
        60
    );

    ctx.restore();

    pop();
}

function drawFlashlightMonsterReveal(aim) {
    let p =
        getFlashlightMonsterLayout();

    if (!p) return;

    let ctx = drawingContext;

    push();

    ctx.save();

    ctx.beginPath();

    ctx.arc(
        aim.x,
        aim.y,
        aim.r * 1.1,
        0,
        TWO_PI
    );

    ctx.clip();

    imageMode(CORNER);

    tint(
        255,
        flMonsterAlpha
    );

    image(
        flMonsterImage,
        p.x,
        p.y,
        p.w,
        p.h
    );

    ctx.restore();

    pop();
}

function drawFlashlightPhone(p) {
    push();

    translate(
        p.x,
        p.y
    );

    rotate(p.angle);

    imageMode(CENTER);

    image(
        phoneImage,
        0,
        0,
        p.w,
        p.h
    );

    let sx =
        -p.w / 2 +
        p.w * phoneScreenArea.x;

    let sy =
        -p.h / 2 +
        p.h * phoneScreenArea.y;

    let sw =
        p.w * phoneScreenArea.w;

    let sh =
        p.h * phoneScreenArea.h;

    drawingContext.save();

    drawingContext.beginPath();

    drawingContext.rect(
        sx,
        sy,
        sw,
        sh
    );

    drawingContext.clip();

    drawFlashlightPhoneScreen(
        sx,
        sy,
        sw,
        sh
    );

    drawingContext.restore();

    if (flLightOn) {
        drawFlashlightPhoneLED(
            p.w,
            p.h
        );
    }

    pop();
}


function drawFlashlightPhoneScreen(x, y, w, h) {
    push();

    rectMode(CORNER);

    noStroke();

    fill(15, 235);

    rect(
        x,
        y,
        w,
        h
    );

    drawFlashlightBatteryStatus(
        x,
        y,
        w,
        h
    );

    textFont("Arial");
    textStyle(NORMAL);
    textAlign(CENTER, CENTER);

    fill(230);

    textSize(w * 0.085);

    text(
        "Flashlight",

        x + w / 2,

        y + h * 0.18
    );

    let cx = x + w / 2;

    let cy = y + h * 0.48;

    let size = w * 0.34;

    noStroke();

    fill(
        flLightOn
            ? 160
            : 48
    );

    if (flLightOn) {
        drawingContext.shadowColor =
            "rgba(255,255,255,0.7)";

        drawingContext.shadowBlur = 15;
    }

    circle(
        cx,
        cy,
        size
    );

    drawingContext.shadowBlur = 0;

    push();

    translate(
        cx,
        cy
    );

    if (
        typeof drawIconFlashlight ===
        "function"
    ) {
        scale(size / 100);

        rectMode(CENTER);

        drawIconFlashlight();

    } else {
        noStroke();

        fill(235);

        triangle(
            -size * 0.20,
            -size * 0.20,

            size * 0.20,
            -size * 0.20,

            0,
            size * 0.06
        );

        rectMode(CENTER);

        rect(
            0,
            size * 0.10,
            size * 0.14,
            size * 0.38,
            3
        );
    }

    pop();

    textFont("Arial");
    textStyle(NORMAL);
    textAlign(CENTER, CENTER);

    fill(
        flLightOn
            ? 245
            : 140
    );

    textSize(w * 0.07);

    text(
        flLightOn
            ? "ON"
            : "OFF",

        cx,

        y + h * 0.72
    );

    if (flPhase === "pickup") {
        fill(170);

        textSize(w * 0.045);

        text(
            "Pinch to hold",

            cx,

            y + h * 0.82
        );
    }

    if (flPhase === "ready") {
        fill(170);

        textSize(w * 0.045);

        text(
            "Open your palm",

            cx,

            y + h * 0.82
        );
    }

    pop();
}

function drawFlashlightPhoneLED(w, h) {
    let x = -w * 0.18;
    let y = -h * 0.45;

    push();

    noStroke();

    drawingContext.shadowColor =
        "white";

    drawingContext.shadowBlur = 18;

    fill(255);

    circle(
        x,
        y,
        w * 0.035
    );

    pop();
}

function drawFlashlightExposure() {
    let monster =
        getFlashlightMonsterLayout();

    if (!monster) return;

    let progress = constrain(
        flExposure /
        flRequiredExposure,
        0,
        1
    );

    let x = monster.cx;

    let y = max(
        height * 0.06,
        monster.y -
        height * 0.04
    );

    let barW = min(
        width * 0.08,
        110
    );

    push();

    noFill();

    stroke(200, 45);
    strokeWeight(2);

    line(
        x - barW / 2,
        y,

        x + barW / 2,
        y
    );

    stroke(235, 180);

    drawingContext.shadowColor =
        "white";

    drawingContext.shadowBlur = 6;

    line(
        x - barW / 2,
        y,

        x - barW / 2 +
        barW * progress,

        y
    );

    pop();
}

function drawFlashlightHints() {
    let desired = "";

    if (flPhase === "pickup") {
        desired =
            "Pinch to hold your phone";

    } else if (flPhase === "ready") {
        desired =
            "Open your palm";

    } else if (flPhase === "playing") {
        let handVisible =
            flMouseMode ||
            performance.now() -
            flLastSeen < 500;

        if (!handVisible) {
            desired =
                "Where is your hand?";

        } else if (flMonsterFrozen) {
            desired =
                "Don't look away...";

        } else if (
            millis() - flGameStart < 5500
        ) {
            desired =
                "Follow the darkness";
        }
    }

    if (desired !== flHintText) {
        flHintAlpha = lerp(
            flHintAlpha,
            0,
            0.13
        );

        if (flHintAlpha < 5) {
            flHintText = desired;
        }

    } else {
        flHintAlpha = lerp(
            flHintAlpha,
            desired ? 190 : 0,
            0.06
        );
    }

    if (!flHintText) return;

    push();

    textFont(bodyFont);
    textStyle(NORMAL);
    textAlign(CENTER, CENTER);

    noStroke();

    fill(
        225,
        flHintAlpha
    );

    textSize(
        min(
            width * 0.021,
            27
        )
    );

    drawingContext.shadowColor =
        "black";

    drawingContext.shadowBlur = 8;

    text(
        flHintText,
        width * 0.5,
        height * 0.87
    );

    pop();
}

function drawFlashlightConnection() {
    push();

    textFont(bodyFont);
    textStyle(NORMAL);
    textAlign(CENTER, CENTER);

    noStroke();

    fill(210);

    textSize(
        min(
            width * 0.02,
            25
        )
    );

    text(
        flStatus,
        width / 2,
        height * 0.08
    );

    if (flPhase === "error") {
        fill(165);

        textSize(
            min(
                width * 0.017,
                21
            )
        );

        text(
            "CLICK TO RETRY",
            width / 2,
            height * 0.14
        );

        text(
            "PRESS M FOR MOUSE MODE",
            width / 2,
            height * 0.19
        );

        if (
            insideButton(
                width / 2,
                height * 0.14,
                280,
                40
            )
        ) {
            cursor(HAND);
        }
    }

    pop();
}

function drawFlashlightHomeButton() {
    let x = width * 0.5;
    let y = height * 0.965;

    let hover = insideButton(
        x,
        y,
        200,
        35
    );

    push();

    textFont(bodyFont);
    textStyle(NORMAL);
    textAlign(CENTER, CENTER);

    textSize(18);

    noStroke();

    fill(
        hover ? 255 : 170
    );

    text(
        "Back to phone",
        x,
        y
    );

    if (hover) {
        cursor(HAND);
    }

    pop();
}

function startFlashlightSuccess() {
    if (flPhase !== "playing") return;

    flPhase = "success";

    flEndingTime = millis();

    flMonsterFrozen = true;

    flFlashlightClueFound = true;

    stopMonsterGrowl("flashlight");

    stopFlashlightTracking();

    stopFlashlightHeartbeat();

    flPreviousMonsterFrozen = false;

    flHintText = "";
    flHintAlpha = 0;
}

function drawFlashlightSuccess() {
    let elapsed =
        millis() - flEndingTime;

    let fadeIn = constrain(
        (elapsed - 1200) / 1000,
        0,
        1
    );

    let fadeOut = constrain(
        (flSuccessDuration - elapsed) / 900,
        0,
        1
    );

    let alpha =
        min(fadeIn, fadeOut) * 235;

    push();

    textFont(bodyFont);
    textStyle(NORMAL);
    textAlign(CENTER, CENTER);

    noStroke();

    fill(
        235,
        alpha
    );

    textSize(
        min(
            width * 0.025,
            32
        )
    );

    text(
        "It's gone... for now.",
        width / 2,
        height * 0.72
    );

    pop();
}


function returnFlashlightToSubway() {
    if (typeof stopMonsterGrowl === "function") {
        stopMonsterGrowl("flashlight");
    }

    closePhoneApp();

    gameState = "phone";

    if (typeof updateStoryAudio === "function") {
        updateStoryAudio();
    }

    cursor(ARROW);
}



function startFlashlightDeath() {
    if (flPhase !== "playing") return;

    flPhase = "blackout";

    flEndingTime = millis();

    stopBatterySystem();

    saveGame("story");

    flLightOn = false;

    stopMonsterGrowl("flashlight");

    stopFlashlightTracking();

    stopFlashlightHeartbeat();

    if (
        typeof stopStoryAudio === "function"
    ) {
        stopStoryAudio();
    }

    if (flDeathSound?.loaded) {
        try {
            flDeathSound.start();

        } catch (error) {
            console.error(error);
        }
    }
}


function drawFlashlightEnding() {
    background(0);

    if (flPhase === "blackout") return;

    let elapsed =
        millis() - flEndingTime;

    let alpha = constrain(
        elapsed / 1800,
        0,
        1
    ) * 255;

    push();

    textFont("Boredom");
    textStyle(NORMAL);
    textAlign(CENTER, CENTER);

    noStroke();

    fill(
        225,
        alpha
    );

    textSize(
        min(
            width * 0.13,
            150
        )
    );

    text(
        "YOU DIED",
        width / 2,
        height * 0.42
    );

    pop();

    if (elapsed >= 1800) {
        let hover = insideButton(
            width / 2,
            height * 0.70,
            380,
            60
        );

        push();

        textFont(bodyFont);
        textAlign(CENTER, CENTER);

        textSize(
            min(
                width * 0.03,
                28
            )
        );

        noStroke();

        fill(
            hover ? 255 : 160
        );

        text(
            "RESTART",
            width / 2,
            height * 0.70
        );

        if (hover) {
            cursor(HAND);
        }

        pop();
    }
}


function returnFlashlightToMenu() {
    restartGameAfterDeath();
}


function flashlightMousePressed(p) {
    if (!flActive) return;

    if (flPhase === "dead") {
        if (
            millis() - flEndingTime >= 1800 &&
            insideButton(
                width / 2,
                height * 0.70,
                380,
                60
            )
        ) {
            playButtonSound();

            returnFlashlightToMenu();
        }

        return;
    }

    if (
        flPhase === "success" ||
        flPhase === "blackout"
    ) {
        return;
    }

    if (
        flPhase === "loading" ||
        flPhase === "error" ||
        flPhase === "pickup" ||
        flPhase === "ready"
    ) {
        if (
            insideButton(
                width / 2,
                height * 0.965,
                200,
                35
            )
        ) {
            playButtonSound();

            closePhoneApp();

            return;
        }
    }

    if (
        flPhase === "error" &&
        insideButton(
            width / 2,
            height * 0.14,
            280,
            40
        )
    ) {
        flPhase = "loading";

        flStatus = "CONNECTING...";

        enableFlashlightTracking();

        return;
    }

    if (flMouseMode) {
        if (flPhase === "pickup") {
            pickUpFlashlightPhone();

        } else if (flPhase === "ready") {
            turnOnFlashlight();
        }
    }
}

function isFlashlightLocked() {
    return flActive;
}

function stopFlashlightTracking() {
    flSession++;

    if (
        flModel &&
        flRunning
    ) {
        try {
            flModel.detectStop();

        } catch (error) {
            console.error(error);
        }
    }

    let stream =
        flVideo?.elt?.srcObject ||
        flStream;

    if (stream) {
        stream.getTracks().forEach(
            track => track.stop()
        );
    }

    if (flVideo) {
        if (flVideo.elt) {
            flVideo.elt.pause();

            flVideo.elt.srcObject =
                null;
        }

        flVideo.remove();
    }

    flVideo = null;
    flStream = null;

    flHand = null;

    flRunning = false;
    flStarting = false;
}

function stopFlashlightBranch() {
    flActive = false;

    stopMonsterGrowl("flashlight");

    stopFlashlightTracking();

    stopFlashlightHeartbeat();

    if (
        flDeathSound?.loaded &&
        flDeathSound.state === "started"
    ) {
        try {
            flDeathSound.stop();

        } catch (error) {
            console.error(error);
        }
    }

    flLightOn = false;

    flPinching = false;
    flPalmOpen = false;

    flPreviousMonsterFrozen = false;

    flPhase = "idle";
}

window.addEventListener(
    "keydown",
    event => {
        if (
            !flActive ||
            gameState !== "phone" ||
            phonePage !== "flashlight" ||
            event.repeat
        ) {
            return;
        }

        if (
            event.code === "KeyM" &&
            (
                flPhase === "loading" ||
                flPhase === "error" ||
                flPhase === "pickup" ||
                flPhase === "ready" ||
                flPhase === "playing"
            )
        ) {
            stopFlashlightTracking();

            flMouseMode = true;

            setupFlashlightAudio()
                .catch(console.error);

            if (
                flPhase === "loading" ||
                flPhase === "error"
            ) {
                flPhase = "pickup";
            }
        }
    }
);

window.addEventListener(
    "pagehide",
    stopFlashlightBranch
);

phoneBranchHandlers.flashlight = {
    start: startFlashlightBranch,

    drawFullScreen:
        drawFlashlightLandscape,

    click:
        flashlightMousePressed,

    locked:
        isFlashlightLocked,

    stop:
        stopFlashlightBranch
};

function drawFlashlightBatteryStatus(x, y, w, h) {
    let level = getPhoneBattery();

    let fontSize = w * 0.043;

    let cy = y + h * 0.035;

    let low = isBatteryLow();

    push();

    textFont("Arial");
    textStyle(NORMAL);
    textSize(fontSize);

    noStroke();

    fill(235);

    textAlign(LEFT, CENTER);

    text(
        "No Signal",
        x + w * 0.035,
        cy
    );

    textAlign(CENTER, CENTER);

    text(
        getPhoneClock(),
        x + w * 0.5,
        cy
    );

    textAlign(RIGHT, CENTER);

    if (low) {
        fill(210, 90, 90);
    } else {
        fill(235);
    }

    text(
        level + "%",
        x + w * 0.84,
        cy
    );

    let bx = x + w * 0.87;

    let bw = w * 0.095;

    let bh = w * 0.045;

    rectMode(CORNER);

    noFill();

    if (low) {
        stroke(210, 90, 90);
    } else {
        stroke(225);
    }

    strokeWeight(0.8);

    rect(
        bx,
        cy - bh / 2,
        bw,
        bh,
        2
    );

    noStroke();

    if (low) {
        fill(210, 90, 90);
    } else {
        fill(225);
    }

    rect(
        bx + bw,
        cy - bh * 0.2,
        w * 0.008,
        bh * 0.4
    );

    if (
        level > 0 &&
        shouldBatteryBlink()
    ) {
        rect(
            bx + 1,

            cy - bh / 2 + 1,

            max(
                0.7,
                (bw - 2) * level / 100
            ),

            max(0.7, bh - 2),

            1
        );
    }

    pop();
}
