let callPage = "recents";
let callPhase = "idle";

let callNumber = "";
let callContactName = "";
let callContactNumber = "";

let callStartTime = 0;
let callConnectedTime = 0;
let callEndingTime = 0;

let callActive = false;
let callAudioReady = false;
let callAudioPromise = null;

let callMonsterSound;
let callDeathSound;
let callRingSynth;
let callWaitingSound;

let callMonsterStarted = false;
let callMonsterDuration = 8000;

let callWaitingStartedTime = -1;

let callConnectDelay = 6500;
let callBlackoutDuration = 1500;
let callDeathTextDuration = 2000;

let callKeyVolume = -10;
let callWaitingVolume = -8;
let callMonsterVolume = -5;
let callDeathVolume = -4;

let callSession = 0;

let callSpecialAudio = null;
let callSpecialStatus = "";

let callContacts = [
    {
        name: "Mom",
        number: "555-0101",
        type: "Missed Call",
        time: "22:45",
        missed: true
    },
    {
        name: "Boss",
        number: "555-0102",
        type: "Incoming Call",
        time: "21:32",
        missed: false
    },
    {
        name: "Hospital",
        number: "555-0103",
        type: "Missed Call",
        time: "18:06",
        missed: true
    },
    {
        name: "Unknown",
        number: "555-0104",
        type: "Missed Call",
        time: "00:00",
        missed: true
    },
    {
        name: "Alex",
        number: "555-0105",
        type: "Outgoing Call",
        time: "Yesterday",
        missed: false
    }
];

let callKeys = [
    { number: "1", letters: "" },
    { number: "2", letters: "ABC" },
    { number: "3", letters: "DEF" },
    { number: "4", letters: "GHI" },
    { number: "5", letters: "JKL" },
    { number: "6", letters: "MNO" },
    { number: "7", letters: "PQRS" },
    { number: "8", letters: "TUV" },
    { number: "9", letters: "WXYZ" },
    { number: "*", letters: "" },
    { number: "0", letters: "+" },
    { number: "#", letters: "" }
];

let callKeyFrequencies = {
    "1": [697, 1209],
    "2": [697, 1336],
    "3": [697, 1477],
    "4": [770, 1209],
    "5": [770, 1336],
    "6": [770, 1477],
    "7": [852, 1209],
    "8": [852, 1336],
    "9": [852, 1477],
    "*": [941, 1209],
    "0": [941, 1336],
    "#": [941, 1477]
};

function getCallRoute() {
    let name = callContactName.trim().toLowerCase();

    let number = callContactNumber.replace(/\D/g, "");

    if (
        name === "mom" ||
        number === "5550101"
    ) {
        return "mom";
    }

    if (
        name === "hospital" ||
        number === "5550103" ||
        number === "911"
    ) {
        return "echo";
    }

    return "monster";
}

function disposeCallSpecialAudio(audio) {
    if (!audio) return;

    if (audio.mic) {
        try {
            audio.mic.close();
        } catch (error) {
            console.error(error);
        }
    }

    if (audio.player) {
        try {
            if (audio.player.state === "started") {
                audio.player.stop();
            }
        } catch (error) {
            console.error(error);
        }
    }

    for (let node of audio.nodes.reverse()) {
        try {
            node.dispose();
        } catch (error) {
            console.error(error);
        }
    }

    audio.nodes = [];
}

function stopCallSpecialAudio() {
    let audio = callSpecialAudio;

    callSpecialAudio = null;
    callSpecialStatus = "";

    disposeCallSpecialAudio(audio);
}

async function startCallSpecialAudio(route) {
    stopCallSpecialAudio();

    let session = callSession;

    let audio = {
        nodes: [],
        mic: null,
        player: null,
        filter: null,
        delay: null,
        waveform: null
    };

    callSpecialAudio = audio;

    let valid = () =>
        callActive &&
        callPhase === "connected" &&
        session === callSession &&
        callSpecialAudio === audio;

    let own = node => {
        audio.nodes.push(node);

        return node;
    };

    callSpecialStatus =
        route === "echo"
            ? "Connecting microphone..."
            : "Connecting...";

    try {
        await Tone.start();

        if (!valid()) return;

        let limiter = own(
            new Tone.Limiter(-6)
        ).connect(
            getSettingPhoneAudioBus()
        );

        let output = own(
            new Tone.Volume(
                route === "echo" ? -18 : -12
            )
        ).connect(limiter);

        audio.waveform = own(
            new Tone.Waveform(1024)
        );

        output.connect(audio.waveform);

        if (route === "mom") {
            let tremolo = own(
                new Tone.Tremolo({
                    frequency: 1.8,
                    depth: 0.28,
                    wet: 0.65
                })
            ).connect(output).start();

            let echo = own(
                new Tone.FeedbackDelay({
                    delayTime: 0.35,
                    feedback: 0.24,
                    wet: 0.23
                })
            ).connect(tremolo);

            let filter = own(
                new Tone.Filter(
                    1800,
                    "lowpass"
                )
            ).connect(echo);

            let vibrato = own(
                new Tone.Vibrato({
                    frequency: 2.5,
                    depth: 0.15,
                    wet: 0.45
                })
            ).connect(filter);

            audio.player = own(
                new Tone.Player({
                    loop: true,
                    fadeIn: 0.3
                })
            ).connect(vibrato);

            await audio.player.load(
                "./assets/playlist/star.mp3"
            );

            if (!valid()) {
                disposeCallSpecialAudio(audio);

                return;
            }

            audio.player.start();

            callSpecialStatus = "";

        } else {
            audio.delay = own(
                new Tone.FeedbackDelay({
                    delayTime: 0.8,
                    feedback: 0.45,
                    wet: 1
                })
            ).connect(output);

            audio.filter = own(
                new Tone.Filter(
                    1500,
                    "lowpass"
                )
            ).connect(audio.delay);

            let pitch = own(
                new Tone.PitchShift(-6)
            ).connect(audio.filter);

            audio.mic = own(
                new Tone.UserMedia()
            );

            let mic = audio.mic;

            await mic.open();

            if (!valid()) {
                try {
                    mic.close();
                } catch (error) {
                    console.error(error);
                }

                disposeCallSpecialAudio(audio);

                return;
            }

            mic.connect(pitch);

            callSpecialStatus =
                "Speak into your microphone.";
        }

    } catch (error) {
        console.error(error);

        if (valid()) {
            stopCallSpecialAudio();

            callSpecialStatus =
                route === "echo"
                    ? "Microphone unavailable"
                    : "Audio unavailable";

        } else {
            disposeCallSpecialAudio(audio);
        }
    }
}

function hangUpSpecialCall() {
    callSession++;

    stopCallSpecialAudio();
    stopCallRing();

    callPhase = "idle";
    callPage = "recents";

    callNumber = "";

    callWaitingStartedTime = -1;

    cursor(ARROW);
}

function updateCallSpecialAudio() {
    let audio = callSpecialAudio;

    if (!audio) return;

    let t =
        (millis() - callConnectedTime) / 1000;

    if (
        audio.player &&
        audio.player.state === "started"
    ) {
        audio.player.playbackRate =
            1 +
            0.035 * Math.sin(t * 1.6) +
            0.012 * Math.sin(t * 4.1);
    }

    if (audio.filter && audio.delay) {
        audio.filter.frequency.rampTo(
            1500 + 350 * Math.sin(t * 0.9),
            0.15
        );
    }
}

function ensureCallAudioNodes() {
    if (!callRingSynth) {
        callRingSynth = new Tone.PolySynth(
            Tone.Synth,
            {
                oscillator: {
                    type: "sine"
                },

                envelope: {
                    attack: 0.005,
                    decay: 0.05,
                    sustain: 0.8,
                    release: 0.05
                },

                volume: callKeyVolume
            }
        ).connect(
            getSettingPhoneAudioBus()
        );
    }

    if (!callWaitingSound) {
        callWaitingSound = new Tone.Player({
            loop: true,
            volume: callWaitingVolume
        }).connect(
            getSettingPhoneAudioBus()
        );
    }

    if (!callMonsterSound) {
        callMonsterSound = new Tone.Player({
            loop: false,
            volume: callMonsterVolume,
            fadeIn: 0.08
        }).connect(
            getSettingPhoneAudioBus()
        );
    }

    if (!callDeathSound) {
        callDeathSound = new Tone.Player({
            loop: false,
            volume: callDeathVolume
        }).toDestination();
    }
}

async function setupCallAudio() {
    await Tone.start();

    ensureCallAudioNodes();

    if (callAudioReady) return;

    if (callAudioPromise) {
        return callAudioPromise;
    }

    callAudioPromise = (async () => {
        let results = await Promise.allSettled([
            callWaitingSound.loaded
                ? Promise.resolve()
                : callWaitingSound.load(
                    "./assets/music/phone_call_sound.mp3"
                ),

            callMonsterSound.loaded
                ? Promise.resolve()
                : callMonsterSound.load(
                    "./assets/music/monster_call.mp3"
                ),

            callDeathSound.loaded
                ? Promise.resolve()
                : callDeathSound.load(
                    "./assets/music/death.mp3"
                )
        ]);

        results.forEach(result => {
            if (result.status === "rejected") {
                console.error(
                    "Call audio loading error:",
                    result.reason
                );
            }
        });

        if (callMonsterSound.loaded) {
            callMonsterDuration =
                callMonsterSound.buffer.duration * 1000;
        }

        callAudioReady =
            callWaitingSound.loaded &&
            callMonsterSound.loaded &&
            callDeathSound.loaded;
    })();

    try {
        await callAudioPromise;

    } finally {
        callAudioPromise = null;
    }
}

function startCallBranch() {
    stopCallBranch();

    callActive = true;
    callPage = "recents";
    callPhase = "idle";

    callNumber = "";
    callContactName = "";
    callContactNumber = "";

    callStartTime = 0;
    callConnectedTime = 0;
    callEndingTime = 0;

    callWaitingStartedTime = -1;
    callMonsterStarted = false;

    setupCallAudio().catch(console.error);
}

function getCallLayout(p) {
    return {
        x: p.screenX,
        y: p.screenY,
        w: p.screenW,
        h: p.screenH
    };
}

function drawCallScreen(p) {
    if (!callActive) return;

    let v = getCallLayout(p);

    updateCallBranch();

    push();

    rectMode(CORNER);

    noStroke();

    fill(17, 245);

    rect(
        v.x,
        v.y + v.h * 0.065,
        v.w,
        v.h * 0.835
    );

    pop();

    if (callPhase === "idle") {
        if (callPage === "recents") {
            drawCallRecents(v);

        } else if (callPage === "keypad") {
            drawCallKeypad(v);
        }

        drawCallTabs(v);

    } else if (
        callPhase === "dialing" ||
        callPhase === "connected"
    ) {
        drawCallConnected(v);
    }
}

function drawCallTitle(v, label) {
    push();

    textFont("Arial");
    textStyle(BOLD);

    textAlign(LEFT, CENTER);

    noStroke();

    fill(235);

    textSize(v.w * 0.105);

    text(
        label,
        v.x + v.w * 0.065,
        v.y + v.h * 0.13
    );

    pop();
}

function getCallContactButton(v, index) {
    return {
        x: v.x + v.w * 0.5,

        y: v.y + v.h *
            (0.255 + index * 0.103),

        w: v.w * 0.91,

        h: v.h * 0.095
    };
}

function drawCallRecents(v) {
    drawCallTitle(v, "Recents");

    for (
        let i = 0;
        i < callContacts.length;
        i++
    ) {
        let contact = callContacts[i];

        let b =
            getCallContactButton(v, i);

        let hover = insideButton(
            b.x,
            b.y,
            b.w,
            b.h
        );

        push();

        rectMode(CENTER);

        if (hover) {
            noStroke();

            fill(255, 13);

            rect(
                b.x,
                b.y,
                b.w,
                b.h,
                4
            );

            cursor(HAND);
        }

        textFont("Arial");
        textStyle(NORMAL);

        textAlign(LEFT, CENTER);

        noStroke();

        if (contact.missed) {
            fill(190, 120, 120);

        } else {
            fill(230);
        }

        textSize(v.w * 0.059);

        text(
            contact.name,

            v.x + v.w * 0.07,

            b.y - v.h * 0.017
        );

        fill(145);

        textSize(v.w * 0.035);

        text(
            contact.type,

            v.x + v.w * 0.07,

            b.y + v.h * 0.023
        );

        textAlign(RIGHT, CENTER);

        fill(155);

        textSize(v.w * 0.034);

        text(
            contact.time,

            v.x + v.w * 0.80,

            b.y - v.h * 0.010
        );

        drawCallSmallPhoneIcon(
            v.x + v.w * 0.89,

            b.y,

            v.w * 0.055,

            hover ? 255 : 175
        );

        stroke(255, 26);
        strokeWeight(1);

        line(
            v.x + v.w * 0.07,

            b.y + b.h / 2,

            v.x + v.w * 0.95,

            b.y + b.h / 2
        );

        pop();
    }
}

function drawCallSmallPhoneIcon(
    x,
    y,
    size,
    brightness = 230
) {
    push();

    translate(x, y);

    scale(size / 100);

    noStroke();

    fill(brightness);

    beginShape();

    vertex(-29, -33);
    vertex(-14, -37);
    vertex(1, -17);
    vertex(-11, -7);
    vertex(8, 13);
    vertex(19, 1);
    vertex(37, 15);
    vertex(31, 31);

    bezierVertex(
        10, 43,
        -40, 0,
        -29, -33
    );

    endShape(CLOSE);

    pop();
}

function getCallKeyButton(v, index) {
    let col = index % 3;

    let row = floor(index / 3);

    let size = min(
        v.w * 0.205,
        v.h * 0.092
    );

    return {
        x: v.x + v.w *
            (0.23 + col * 0.27),

        y: v.y + v.h *
            (0.325 + row * 0.105),

        size
    };
}

function drawCallKeypad(v) {
    drawCallTitle(v, "Keypad");

    push();

    textFont("Arial");
    textStyle(NORMAL);

    textAlign(CENTER, CENTER);

    noStroke();

    fill(235);

    let numberSize = v.w * 0.105;

    textSize(numberSize);

    while (
        textWidth(callNumber) >
        v.w * 0.86 &&

        numberSize > v.w * 0.045
    ) {
        numberSize *= 0.95;

        textSize(numberSize);
    }

    text(
        callNumber,

        v.x + v.w * 0.5,

        v.y + v.h * 0.225
    );

    pop();

    for (
        let i = 0;
        i < callKeys.length;
        i++
    ) {
        let key = callKeys[i];

        let b = getCallKeyButton(v, i);

        let hover = dist(
            mouseX,
            mouseY,
            b.x,
            b.y
        ) <= b.size / 2;

        push();

        noStroke();

        fill(hover ? 90 : 48);

        circle(
            b.x,
            b.y,
            b.size
        );

        if (hover) {
            cursor(HAND);
        }

        textFont("Arial");
        textStyle(NORMAL);

        textAlign(CENTER, CENTER);

        fill(240);

        textSize(b.size * 0.47);

        text(
            key.number,

            b.x,

            b.y - b.size * 0.09
        );

        fill(180);

        textSize(b.size * 0.15);

        text(
            key.letters,

            b.x,

            b.y + b.size * 0.25
        );

        pop();
    }

    drawCallDialButton(v);

    drawCallDeleteButton(v);
}

function getCallDialButton(v) {
    return {
        x: v.x + v.w * 0.5,

        y: v.y + v.h * 0.75,

        size: min(
            v.w * 0.19,
            v.h * 0.08
        )
    };
}

function drawCallDialButton(v) {
    let b = getCallDialButton(v);

    let hover = dist(
        mouseX,
        mouseY,
        b.x,
        b.y
    ) <= b.size / 2;

    let enabled =
        callNumber.length > 0;

    push();

    noStroke();

    if (!enabled) {
        fill(50);

    } else {
        fill(hover ? 135 : 100);
    }

    circle(
        b.x,
        b.y,
        b.size
    );

    drawCallSmallPhoneIcon(
        b.x,
        b.y,
        b.size * 0.62,
        enabled ? 245 : 130
    );

    if (hover && enabled) {
        cursor(HAND);
    }

    pop();
}

function getCallDeleteButton(v) {
    return {
        x: v.x + v.w * 0.79,

        y: v.y + v.h * 0.75,

        w: v.w * 0.19,

        h: v.h * 0.07
    };
}

function drawCallDeleteButton(v) {
    if (!callNumber.length) return;

    let b =
        getCallDeleteButton(v);

    let hover = insideButton(
        b.x,
        b.y,
        b.w,
        b.h
    );

    push();

    translate(b.x, b.y);

    let size = v.w * 0.065;

    scale(size / 20);

    noFill();

    stroke(hover ? 255 : 170);

    strokeWeight(1.5);

    beginShape();

    vertex(-12, 0);
    vertex(-5, -8);
    vertex(12, -8);
    vertex(12, 8);
    vertex(-5, 8);

    endShape(CLOSE);

    line(0, -3, 6, 3);
    line(6, -3, 0, 3);

    if (hover) {
        cursor(HAND);
    }

    pop();
}

function getCallTabButton(v, index) {
    return {
        x: v.x + v.w *
            (index === 0 ? 0.28 : 0.72),

        y: v.y + v.h * 0.855,

        w: v.w * 0.4,

        h: v.h * 0.08
    };
}

function drawCallTabs(v) {
    push();

    stroke(255, 35);

    strokeWeight(1);

    line(
        v.x,

        v.y + v.h * 0.805,

        v.x + v.w,

        v.y + v.h * 0.805
    );

    pop();

    let tabs = [
        {
            name: "Recents",
            page: "recents"
        },
        {
            name: "Keypad",
            page: "keypad"
        }
    ];

    for (
        let i = 0;
        i < tabs.length;
        i++
    ) {
        let tab = tabs[i];

        let b =
            getCallTabButton(v, i);

        let hover = insideButton(
            b.x,
            b.y,
            b.w,
            b.h
        );

        let selected =
            callPage === tab.page;

        let brightness =
            selected || hover
                ? 245
                : 125;

        let iconSize =
            v.w * 0.065;

        if (i === 0) {
            drawCallRecentIcon(
                b.x,

                b.y - v.h * 0.017,

                iconSize,

                brightness
            );

        } else {
            drawCallKeypadIcon(
                b.x,

                b.y - v.h * 0.017,

                iconSize,

                brightness
            );
        }

        push();

        textFont("Arial");
        textStyle(NORMAL);

        textAlign(CENTER, CENTER);

        textSize(v.w * 0.037);

        noStroke();

        fill(brightness);

        text(
            tab.name,

            b.x,

            b.y + v.h * 0.023
        );

        if (hover) {
            cursor(HAND);
        }

        pop();
    }
}

function drawCallRecentIcon(
    x,
    y,
    size,
    brightness
) {
    push();

    translate(x, y);

    stroke(brightness);

    strokeWeight(1.5);

    noFill();

    circle(0, 0, size);

    line(
        0,
        0,
        0,
        -size * 0.29
    );

    line(
        0,
        0,
        size * 0.24,
        size * 0.13
    );

    pop();
}

function drawCallKeypadIcon(
    x,
    y,
    size,
    brightness
) {
    push();

    translate(x, y);

    noStroke();

    fill(brightness);

    for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
            circle(
                (col - 1) * size * 0.35,

                (row - 1) * size * 0.35,

                size * 0.20
            );
        }
    }

    pop();
}

async function playCallKeyTone(key) {
    let notes =
        callKeyFrequencies[key];

    if (!notes) return;

    let session = callSession;

    try {
        await Tone.start();

        if (
            !callActive ||

            callPhase !== "idle" ||

            session !== callSession
        ) {
            return;
        }

        ensureCallAudioNodes();

        callRingSynth.triggerAttackRelease(
            notes,

            0.15,

            Tone.now(),

            0.65
        );

    } catch (error) {
        console.error(error);
    }
}

function addCallNumber(number) {
    if (callNumber.length >= 15) {
        return;
    }

    callNumber += number;

    playCallKeyTone(number);
}

function startOutgoingCall(name, number) {
    if (callPhase !== "idle") {
        return;
    }

    stopCallSpecialAudio();

    callSession++;

    callContactName =
        name || number || "Unknown";

    callContactNumber =
        number || "";

    callPhase = "dialing";

    callStartTime = millis();

    callConnectedTime = 0;

    callWaitingStartedTime = -1;

    callMonsterStarted = false;

    playButtonSound();

    playCallRing();

    let session = callSession;

    setupCallAudio().then(() => {
        if (
            callActive &&

            callPhase === "dialing" &&

            session === callSession
        ) {
            playCallRing();
        }

    }).catch(console.error);
}

function playCallRing() {
    if (
        !callActive ||

        callPhase !== "dialing"
    ) {
        return;
    }

    if (
        callWaitingSound?.loaded &&

        callWaitingSound.state !== "started"
    ) {
        try {
            callWaitingSound.start();

            if (callWaitingStartedTime < 0) {
                callWaitingStartedTime =
                    millis();
            }

        } catch (error) {
            console.error(error);
        }
    }
}

function stopCallRing() {
    if (
        callWaitingSound?.loaded &&

        callWaitingSound.state === "started"
    ) {
        callWaitingSound.stop();
    }

    if (callRingSynth) {
        callRingSynth.releaseAll();
    }
}

function connectMonsterCall() {
    if (callPhase !== "dialing") {
        return;
    }

    stopCallRing();

    callPhase = "connected";

    callConnectedTime = millis();

    let route = getCallRoute();

    if (route !== "monster") {
        startCallSpecialAudio(route);

        return;
    }

    if (callMonsterSound?.loaded) {
        try {
            callMonsterSound.start();

            callMonsterStarted = true;

            callMonsterDuration =
                callMonsterSound.buffer.duration *
                1000;

        } catch (error) {
            console.error(error);

            callMonsterDuration = 5000;
        }

    } else {
        callMonsterDuration = 5000;
    }
}

function updateCallBranch() {
    if (!callActive) return;

    let now = millis();

    let route = getCallRoute();

    if (callPhase === "dialing") {
        playCallRing();

        let elapsed =
            now - callStartTime;

        let waitingElapsed =
            callWaitingStartedTime >= 0

                ? now - callWaitingStartedTime

                : elapsed;

        if (
            waitingElapsed >= callConnectDelay &&

            (
                route !== "monster" ||

                callMonsterSound?.loaded
            )
        ) {
            connectMonsterCall();

        } else if (elapsed >= 20000) {
            connectMonsterCall();
        }
    }

    if (callPhase === "connected") {
        let elapsed =
            now - callConnectedTime;

        if (route === "monster") {
            if (
                elapsed >=
                callMonsterDuration + 700
            ) {
                startCallDeath();
            }

        } else {
            updateCallSpecialAudio();
        }
    }

    if (
        callPhase === "blackout" &&

        now - callEndingTime >=
        callBlackoutDuration
    ) {
        callPhase = "dead";

        callEndingTime = now;
    }
}

function drawCallConnected(v) {
    let connected =
        callPhase === "connected";

    let route =
        getCallRoute();

    let elapsed = connected

        ? millis() - callConnectedTime

        : millis() - callStartTime;

    let cx =
        v.x + v.w / 2;

    push();

    rectMode(CORNER);

    noStroke();

    fill(10, 250);

    rect(
        v.x,

        v.y + v.h * 0.065,

        v.w,

        v.h * 0.935
    );

    textFont("Arial");

    textStyle(NORMAL);

    textAlign(CENTER, CENTER);

    fill(235);

    let name = callContactName;

    if (
        route === "monster" &&

        connected &&

        elapsed > 1300
    ) {
        if (
            noise(millis() * 0.008) > 0.7
        ) {
            name = "Unknown";
        }
    }

    let nameSize =
        v.w * 0.095;

    textSize(nameSize);

    while (
        textWidth(name) > v.w * 0.85 &&

        nameSize > v.w * 0.04
    ) {
        nameSize *= 0.95;

        textSize(nameSize);
    }

    text(
        name,

        cx,

        v.y + v.h * 0.18
    );

    fill(145);

    textSize(v.w * 0.045);

    if (!connected) {
        let dots = ".".repeat(
            floor(elapsed / 500) % 3 + 1
        );

        text(
            "Calling" + dots,

            cx,

            v.y + v.h * 0.245
        );

    } else {
        let seconds =
            floor(elapsed / 1000);

        let minutes =
            floor(seconds / 60);

        let timer =
            nf(minutes, 2) +

            ":" +

            nf(seconds % 60, 2);

        text(
            timer,

            cx,

            v.y + v.h * 0.245
        );
    }

    pop();

    drawCallAvatar(
        v,
        connected,
        elapsed
    );

    if (connected) {
        drawCallWaveform(
            v,
            elapsed
        );

        if (
            route !== "monster" &&

            callSpecialStatus
        ) {
            drawCallSpecialStatus(v);
        }
    }

    drawCallControls(
        v,
        connected
    );

    if (
        connected &&

        route === "monster"
    ) {
        drawCallGlitch(
            v,
            elapsed
        );
    }
}

function drawCallSpecialStatus(v) {
    push();

    textFont("Arial");

    textStyle(NORMAL);

    textAlign(CENTER, CENTER);

    let size =
        v.w * 0.039;

    textSize(size);

    while (
        textWidth(callSpecialStatus) >
        v.w * 0.90 &&

        size > 7
    ) {
        size -= 0.5;

        textSize(size);
    }

    noStroke();

    fill(165);

    text(
        callSpecialStatus,

        v.x + v.w / 2,

        v.y + v.h * 0.585
    );

    pop();
}

function drawCallAvatar(
    v,
    connected,
    elapsed
) {
    let cx =
        v.x + v.w * 0.5;

    let cy =
        v.y + v.h * 0.39;

    let size =
        v.w * 0.30;

    let route =
        getCallRoute();

    push();

    noStroke();

    fill(55);

    circle(
        cx,
        cy,
        size
    );

    let flicker = connected

        ? noise(millis() * 0.008)

        : 0;

    fill(
        connected

            ? 120 - flicker * 65

            : 145
    );

    circle(
        cx,

        cy - size * 0.13,

        size * 0.30
    );

    ellipse(
        cx,

        cy + size * 0.20,

        size * 0.62,

        size * 0.40
    );

    if (
        route === "monster" &&

        connected &&

        elapsed > 2500
    ) {
        let alpha = constrain(
            (elapsed - 2500) / 3500,

            0,
            1
        );

        fill(0, alpha * 170);

        circle(
            cx,
            cy,
            size
        );
    }

    pop();
}

function drawCallWaveform(v, elapsed) {
    let cx =
        v.x + v.w / 2;

    let cy =
        v.y + v.h * 0.535;

    let count = 27;

    let gap =
        v.w * 0.022;

    let total =
        (count - 1) * gap;

    let route =
        getCallRoute();

    let values = null;

    if (
        route !== "monster" &&

        callSpecialAudio?.waveform
    ) {
        try {
            values =
                callSpecialAudio.waveform.getValue();

        } catch (error) {
            values = null;
        }
    }

    push();

    rectMode(CENTER);

    noStroke();

    for (
        let i = 0;
        i < count;
        i++
    ) {
        let position =
            i / (count - 1);

        let envelope =
            sin(position * PI);

        let wave = 0;

        if (route === "monster") {
            wave = noise(
                i * 0.3,

                millis() * 0.008
            );

        } else if (
            values &&

            values.length > 0
        ) {
            let index = floor(
                map(
                    i,

                    0,
                    count - 1,

                    0,
                    values.length - 1
                )
            );

            wave = constrain(
                abs(values[index]) * 8,

                0,
                1
            );
        }

        let h =
            2 +

            wave *

            envelope *

            v.h * 0.055;

        fill(
            180 + wave * 60,

            100 + wave * 130
        );

        rect(
            cx - total / 2 + i * gap,

            cy,

            max(
                1,
                gap * 0.35
            ),

            h,

            2
        );
    }

    pop();
}

function drawCallControls(v, connected) {
    let names = [
        "Mute",
        "Keypad",
        "Speaker"
    ];

    let size =
        v.w * 0.17;

    for (
        let i = 0;
        i < names.length;
        i++
    ) {
        let x =
            v.x + v.w *
            (0.22 + i * 0.28);

        let y =
            v.y + v.h * 0.655;

        push();

        noStroke();

        fill(45);

        circle(
            x,
            y,
            size
        );

        translate(x, y);

        stroke(160);

        strokeWeight(1.5);

        noFill();

        if (i === 0) {
            rectMode(CENTER);

            rect(
                0,

                -size * 0.055,

                size * 0.18,

                size * 0.36,

                4
            );

            arc(
                0,
                0,

                size * 0.34,

                size * 0.42,

                0,
                PI
            );

            line(
                0,

                size * 0.22,

                0,

                size * 0.32
            );

            line(
                -size * 0.21,

                size * 0.21,

                size * 0.21,

                -size * 0.21
            );

        } else if (i === 1) {
            drawCallKeypadIcon(
                0,
                0,

                size * 0.48,

                160
            );

        } else {
            noStroke();

            fill(160);

            beginShape();

            vertex(
                -size * 0.26,
                -size * 0.10
            );

            vertex(
                -size * 0.12,
                -size * 0.10
            );

            vertex(
                size * 0.02,
                -size * 0.23
            );

            vertex(
                size * 0.02,
                size * 0.23
            );

            vertex(
                -size * 0.12,
                size * 0.10
            );

            vertex(
                -size * 0.26,
                size * 0.10
            );

            endShape(CLOSE);

            noFill();

            stroke(160);

            arc(
                0,
                0,

                size * 0.36,

                size * 0.36,

                -PI / 3,

                PI / 3
            );

            arc(
                0,
                0,

                size * 0.54,

                size * 0.54,

                -PI / 3,

                PI / 3
            );
        }

        pop();

        push();

        textFont("Arial");

        textStyle(NORMAL);

        textAlign(CENTER, CENTER);

        noStroke();

        fill(135);

        textSize(v.w * 0.037);

        text(
            names[i],

            x,

            y + size * 0.75
        );

        pop();
    }

    drawCallHangUpButton(
        v,
        connected
    );
}

function getCallHangUpButton(v) {
    return {
        x: v.x + v.w * 0.5,

        y: v.y + v.h * 0.83,

        size: v.w * 0.20
    };
}

function drawCallHangUpButton(
    v,
    connected
) {
    let b =
        getCallHangUpButton(v);

    let route =
        getCallRoute();

    let hover = dist(
        mouseX,
        mouseY,
        b.x,
        b.y
    ) <= b.size / 2;

    push();

    noStroke();

    if (
        connected &&

        route === "monster"
    ) {
        fill(75, 35, 35);

    } else {
        fill(
            hover

                ? color(150, 65, 65)

                : color(110, 45, 45)
        );
    }

    circle(
        b.x,
        b.y,
        b.size
    );

    translate(
        b.x,
        b.y
    );

    rotate(PI * 0.75);

    drawCallSmallPhoneIcon(
        0,
        0,

        b.size * 0.62,

        220
    );

    pop();

    if (hover) {
        cursor(HAND);
    }
}

function drawCallGlitch(v, elapsed) {
    if (elapsed < 1000) return;

    let intensity = constrain(
        elapsed /
        max(1000, callMonsterDuration),

        0,
        1
    );

    push();

    rectMode(CORNER);

    noStroke();

    for (let i = 0; i < 7; i++) {
        let n = noise(
            i * 8.7,

            millis() * 0.015
        );

        if (n > 0.67) {
            fill(
                200,

                intensity * 35
            );

            rect(
                v.x,

                v.y + random(
                    v.h * 0.07,

                    v.h * 0.9
                ),

                v.w,

                random(1, 4)
            );
        }
    }

    fill(
        0,

        intensity * 55
    );

    rect(
        v.x,

        v.y + v.h * 0.065,

        v.w,

        v.h * 0.835
    );

    pop();
}

function dialEnteredNumber() {
    if (!callNumber.length) return;

    let contact = callContacts.find(
        item =>
            item.number.replace(/\D/g, "") ===

            callNumber.replace(/\D/g, "")
    );

    startOutgoingCall(
        contact

            ? contact.name

            : callNumber,

        callNumber
    );
}

function callBranchMousePressed(p) {
    if (!callActive) return;

    if (
        callPhase === "blackout" ||

        callPhase === "dead"
    ) {
        callEndingMousePressed();

        return;
    }

    if (!p) return;

    let v =
        getCallLayout(p);

    if (
        callPhase === "dialing" ||

        callPhase === "connected"
    ) {
        let b =
            getCallHangUpButton(v);

        if (
            dist(
                mouseX,
                mouseY,

                b.x,
                b.y
            ) <= b.size / 2
        ) {
            playButtonSound();

            if (
                getCallRoute() !== "monster"
            ) {
                hangUpSpecialCall();

            } else if (
                callPhase === "dialing"
            ) {
                if (callMonsterSound?.loaded) {
                    connectMonsterCall();
                }
            }
        }

        return;
    }

    for (let i = 0; i < 2; i++) {
        let b =
            getCallTabButton(v, i);

        if (
            insideButton(
                b.x,
                b.y,
                b.w,
                b.h
            )
        ) {
            playButtonSound();

            callPage =
                i === 0

                    ? "recents"

                    : "keypad";

            return;
        }
    }

    if (callPage === "recents") {
        for (
            let i = 0;
            i < callContacts.length;
            i++
        ) {
            let b =
                getCallContactButton(v, i);

            if (
                insideButton(
                    b.x,
                    b.y,
                    b.w,
                    b.h
                )
            ) {
                let contact =
                    callContacts[i];

                startOutgoingCall(
                    contact.name,

                    contact.number
                );

                return;
            }
        }
    }

    if (callPage === "keypad") {
        for (
            let i = 0;
            i < callKeys.length;
            i++
        ) {
            let b =
                getCallKeyButton(v, i);

            if (
                dist(
                    mouseX,
                    mouseY,

                    b.x,
                    b.y
                ) <= b.size / 2
            ) {
                addCallNumber(
                    callKeys[i].number
                );

                return;
            }
        }

        let dialButton =
            getCallDialButton(v);

        if (
            dist(
                mouseX,
                mouseY,

                dialButton.x,

                dialButton.y
            ) <= dialButton.size / 2
        ) {
            dialEnteredNumber();

            return;
        }

        let deleteButton =
            getCallDeleteButton(v);

        if (
            callNumber.length > 0 &&

            insideButton(
                deleteButton.x,

                deleteButton.y,

                deleteButton.w,

                deleteButton.h
            )
        ) {
            playButtonSound();

            callNumber =
                callNumber.slice(0, -1);

            return;
        }
    }
}

function startCallDeath() {
    if (
        getCallRoute() !== "monster"
    ) {
        return;
    }

    if (
        callPhase === "blackout" ||

        callPhase === "dead"
    ) {
        return;
    }

    callPhase = "blackout";

    callEndingTime = millis();

    stopBatterySystem();

    saveGame("story");

    stopCallRing();

    stopCallSpecialAudio();

    if (
        callMonsterSound?.loaded &&

        callMonsterSound.state === "started"
    ) {
        callMonsterSound.stop();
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

    if (callDeathSound?.loaded) {
        try {
            callDeathSound.start();

        } catch (error) {
            console.error(error);
        }
    }
}

function getCallEndingButton() {
    return {
        x: width / 2,

        y: height * 0.70,

        w: min(
            width * 0.5,
            380
        ),

        h: 60
    };
}

function drawCallEnding() {
    updateCallBranch();

    background(0);

    cursor(ARROW);

    if (callPhase === "blackout") {
        return;
    }

    if (callPhase !== "dead") {
        return;
    }

    let elapsed =
        millis() - callEndingTime;

    let alpha = constrain(
        elapsed / callDeathTextDuration,

        0,
        1
    ) * 255;

    push();

    textFont("Boredom");

    textStyle(NORMAL);

    textAlign(CENTER, CENTER);

    noStroke();

    fill(225, alpha);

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

    if (
        elapsed >= callDeathTextDuration
    ) {
        let b =
            getCallEndingButton();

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

function callEndingMousePressed() {
    if (callPhase !== "dead") {
        return;
    }

    if (
        millis() - callEndingTime <

        callDeathTextDuration
    ) {
        return;
    }

    let b =
        getCallEndingButton();

    if (
        insideButton(
            b.x,
            b.y,
            b.w,
            b.h
        )
    ) {
        playButtonSound();

        returnCallToMenu();
    }
}

function returnCallToMenu() {
    restartGameAfterDeath();
}

function stopCallBranch() {
    callActive = false;

    callSession++;

    stopCallSpecialAudio();

    stopCallRing();

    if (
        callMonsterSound?.loaded &&

        callMonsterSound.state === "started"
    ) {
        callMonsterSound.stop();
    }

    if (
        callDeathSound?.loaded &&

        callDeathSound.state === "started"
    ) {
        callDeathSound.stop();
    }

    callPhase = "idle";

    callMonsterStarted = false;

    callWaitingStartedTime = -1;
}

window.addEventListener(
    "keydown",

    event => {
        if (
            !callActive ||

            gameState !== "phone" ||

            phonePage !== "call"
        ) {
            return;
        }

        if (
            callPhase === "idle" &&

            callPage === "keypad"
        ) {
            if (
                /^[0-9*#]$/.test(event.key)
            ) {
                addCallNumber(event.key);

                event.preventDefault();
            }

            if (event.key === "Backspace") {
                if (callNumber.length > 0) {
                    playButtonSound();

                    callNumber =
                        callNumber.slice(0, -1);
                }

                event.preventDefault();
            }

            if (
                event.key === "Enter" &&

                !event.repeat
            ) {
                dialEnteredNumber();

                event.preventDefault();
            }
        }
    }
);

window.addEventListener(
    "pagehide",

    stopCallBranch
);

phoneBranchHandlers.call = {
    start: startCallBranch,

    draw: drawCallScreen,

    click: callBranchMousePressed,

    stop: stopCallBranch
};

function isCallLocked() {
    return (
        callActive &&

        callPhase !== "idle"
    );
}

function isCallEnding() {
    return (
        callActive &&

        (
            callPhase === "blackout" ||

            callPhase === "dead"
        )
    );
}