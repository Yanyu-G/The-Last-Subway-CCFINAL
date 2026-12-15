let settingActive = false;
let settingPage = "main";

let settingBrightness = 100;
let settingVolume = 100;

let settingAirplaneMode = false;
let settingWifiEnabled = true;

let settingWifiSearchStart = 0;
let settingWifiSearching = false;

let settingDragging = null;

let settingAudioBus = null;

function getSettingBrightness() {
    return settingBrightness;
}

function getSettingVolume() {
    return settingVolume;
}

function getSettingPhoneAudioBus() {
    if (!settingAudioBus) {
        settingAudioBus = new Tone.Gain(
            settingVolume / 100
        ).toDestination();
    }

    return settingAudioBus;
}

function updateSettingAudio() {
    if (settingAudioBus) {
        settingAudioBus.gain.rampTo(
            settingVolume / 100,
            0.08
        );
    }
}

function drawSettingBrightness(x, y, w, h) {
    if (settingBrightness >= 100) return;

    push();

    rectMode(CORNER);

    noStroke();

    fill(
        0,
        255 * (1 - settingBrightness / 100)
    );

    rect(x, y, w, h);

    pop();
}

function startSettingBranch() {
    settingActive = true;
    settingPage = "main";
    settingDragging = null;
}

function stopSettingBranch() {
    settingActive = false;
    settingPage = "main";
    settingDragging = null;
    settingWifiSearching = false;
}

function resetSettingProgress() {
    stopSettingBranch();

    settingBrightness = 100;
    settingVolume = 100;

    settingAirplaneMode = false;
    settingWifiEnabled = true;

    settingWifiSearchStart = 0;
    settingWifiSearching = false;

    updateSettingAudio();
}

function settingGetLayout(p) {
    return {
        x: p.screenX,
        y: p.screenY,
        w: p.screenW,
        h: p.screenH
    };
}

function settingText(
    v,
    content,
    nx,
    ny,
    size = 0.045,
    brightness = 235,
    alignment = LEFT,
    bold = false
) {
    push();

    textFont("Arial");

    textStyle(
        bold ? BOLD : NORMAL
    );

    textSize(
        min(
            v.w * size,
            v.h * size * 0.8
        )
    );

    textAlign(
        alignment,
        CENTER
    );

    noStroke();

    fill(brightness);

    text(
        content,
        v.x + v.w * nx,
        v.y + v.h * ny
    );

    pop();
}

function settingHover(
    v,
    nx,
    ny,
    nw,
    nh
) {
    let x = v.x + v.w * nx;
    let y = v.y + v.h * ny;
    let w = v.w * nw;
    let h = v.h * nh;

    return (
        mouseX >= x &&
        mouseX <= x + w &&
        mouseY >= y &&
        mouseY <= y + h
    );
}

function settingDrawBackground(v) {
    push();

    rectMode(CORNER);

    noStroke();

    fill(18);

    rect(
        v.x,
        v.y + v.h * 0.065,
        v.w,
        v.h * 0.835
    );

    pop();
}

function settingDrawDivider(v, ny) {
    push();

    stroke(65);

    strokeWeight(0.6);

    line(
        v.x + v.w * 0.06,
        v.y + v.h * ny,

        v.x + v.w * 0.94,
        v.y + v.h * ny
    );

    pop();
}

function settingDrawHeader(v, title) {
    settingText(
        v,
        title,
        0.5,
        0.125,
        0.085,
        245,
        CENTER,
        true
    );

    settingDrawDivider(v, 0.175);
}

function settingDrawSection(v, title, ny) {
    settingText(
        v,
        title,
        0.06,
        ny,
        0.032,
        135,
        LEFT,
        true
    );
}

function settingDrawRow(
    v,
    title,
    value,
    ny,
    clickable = false
) {
    let hover =
        clickable &&
        settingHover(
            v,
            0.04,
            ny - 0.033,
            0.92,
            0.066
        );

    if (hover) {
        push();

        rectMode(CORNER);

        noStroke();

        fill(255, 12);

        rect(
            v.x + v.w * 0.04,
            v.y + v.h * (ny - 0.033),
            v.w * 0.92,
            v.h * 0.066
        );

        pop();

        cursor(HAND);
    }

    settingText(
        v,
        title,
        0.07,
        ny,
        0.047,
        235
    );

    settingText(
        v,
        value,
        0.93,
        ny,
        0.039,
        hover ? 240 : 160,
        RIGHT
    );

    settingDrawDivider(
        v,
        ny + 0.036
    );
}

function settingDrawSwitch(
    v,
    ny,
    enabled
) {
    let sw = v.w * 0.16;
    let sh = sw * 0.53;

    let x =
        v.x + v.w * 0.85;

    let y =
        v.y + v.h * ny;

    let hover = settingHover(
        v,
        0.72,
        ny - 0.035,
        0.22,
        0.07
    );

    push();

    rectMode(CENTER);

    noStroke();

    fill(
        enabled ? 175 : 60
    );

    rect(
        x,
        y,
        sw,
        sh,
        sh / 2
    );

    fill(235);

    let knobX = enabled
        ? x + (sw - sh) / 2
        : x - (sw - sh) / 2;

    circle(
        knobX,
        y,
        sh * 0.80
    );

    pop();

    if (hover) {
        cursor(HAND);
    }
}

function settingGetSlider(v, type) {
    let ny =
        type === "brightness"
            ? 0.49
            : 0.61;

    return {
        x1: v.x + v.w * 0.10,
        x2: v.x + v.w * 0.90,
        y: v.y + v.h * ny,
        h: v.h * 0.065
    };
}

function settingSliderHovered(v, type) {
    let b = settingGetSlider(v, type);

    return (
        mouseX >= b.x1 - v.w * 0.04 &&
        mouseX <= b.x2 + v.w * 0.04 &&
        mouseY >= b.y - b.h / 2 &&
        mouseY <= b.y + b.h / 2
    );
}

function settingDrawSlider(v, type) {
    let b = settingGetSlider(v, type);

    let value =
        type === "brightness"
            ? settingBrightness
            : settingVolume;

    let minimum =
        type === "brightness"
            ? 20
            : 0;

    let progress = map(
        value,
        minimum,
        100,
        0,
        1
    );

    let knobX = lerp(
        b.x1,
        b.x2,
        progress
    );

    push();

    strokeCap(ROUND);

    stroke(65);

    strokeWeight(
        max(2, v.w * 0.015)
    );

    line(
        b.x1,
        b.y,
        b.x2,
        b.y
    );

    stroke(195);

    line(
        b.x1,
        b.y,
        knobX,
        b.y
    );

    noStroke();

    fill(235);

    circle(
        knobX,
        b.y,
        v.w * 0.065
    );

    pop();

    if (
        settingSliderHovered(v, type) ||
        settingDragging === type
    ) {
        cursor(HAND);
    }
}

function settingUpdateSlider(v, type) {
    let b = settingGetSlider(v, type);

    let progress = constrain(
        map(
            mouseX,
            b.x1,
            b.x2,
            0,
            1
        ),
        0,
        1
    );

    if (type === "brightness") {
        settingBrightness = round(
            lerp(20, 100, progress)
        );

    } else if (type === "volume") {
        settingVolume = round(
            lerp(0, 100, progress)
        );

        updateSettingAudio();
    }
}

function drawSettingMain(v) {
    settingDrawHeader(
        v,
        "Settings"
    );

    settingDrawSection(
        v,
        "CONNECTION",
        0.205
    );

    settingText(
        v,
        "Airplane Mode",
        0.07,
        0.255
    );

    settingDrawSwitch(
        v,
        0.255,
        settingAirplaneMode
    );

    settingDrawDivider(
        v,
        0.295
    );

    settingDrawRow(
        v,
        "Wi-Fi",
        settingWifiEnabled
            ? "No Network  ›"
            : "Off  ›",
        0.335,
        true
    );

    settingDrawSection(
        v,
        "DISPLAY & SOUND",
        0.395
    );

    settingText(
        v,
        "Brightness",
        0.07,
        0.445
    );

    settingText(
        v,
        settingBrightness + "%",
        0.93,
        0.445,
        0.042,
        180,
        RIGHT
    );

    settingDrawSlider(
        v,
        "brightness"
    );

    settingText(
        v,
        "Volume",
        0.07,
        0.565
    );

    settingText(
        v,
        settingVolume + "%",
        0.93,
        0.565,
        0.042,
        180,
        RIGHT
    );

    settingDrawSlider(
        v,
        "volume"
    );

    settingDrawDivider(
        v,
        0.655
    );

    settingDrawSection(
        v,
        "BATTERY",
        0.685
    );

    settingDrawRow(
        v,
        "Battery Level",
        getPhoneBattery() + "%",
        0.735
    );

    settingDrawSection(
        v,
        "GENERAL",
        0.800
    );

    settingDrawRow(
        v,
        "About",
        "›",
        0.855,
        true
    );
}

function settingStartWifiSearch() {
    settingWifiSearching =
        settingWifiEnabled;

    settingWifiSearchStart = millis();
}

function settingDrawSubHeader(v, title) {
    let hover = settingHover(
        v,
        0.02,
        0.08,
        0.27,
        0.08
    );

    settingText(
        v,
        "‹ Settings",
        0.04,
        0.125,
        0.037,
        hover ? 255 : 185
    );

    settingText(
        v,
        title,
        0.60,
        0.125,
        0.070,
        240,
        CENTER,
        true
    );

    settingDrawDivider(
        v,
        0.175
    );

    if (hover) {
        cursor(HAND);
    }
}

function drawSettingWifi(v) {
    settingDrawSubHeader(
        v,
        "Wi-Fi"
    );

    settingText(
        v,
        "Wi-Fi",
        0.07,
        0.25
    );

    settingDrawSwitch(
        v,
        0.25,
        settingWifiEnabled
    );

    settingDrawDivider(
        v,
        0.30
    );

    if (!settingWifiEnabled) {
        settingText(
            v,
            "Wi-Fi is turned off.",
            0.5,
            0.48,
            0.043,
            150,
            CENTER
        );

        return;
    }

    settingDrawSection(
        v,
        "AVAILABLE NETWORKS",
        0.35
    );

    if (
        settingWifiSearching &&
        millis() - settingWifiSearchStart >= 2500
    ) {
        settingWifiSearching = false;
    }

    if (settingWifiSearching) {
        push();

        translate(
            v.x + v.w / 2,
            v.y + v.h * 0.47
        );

        rotate(
            millis() * 0.005
        );

        noFill();

        stroke(180);

        strokeWeight(2);

        arc(
            0,
            0,
            v.w * 0.09,
            v.w * 0.09,
            0,
            PI * 1.5
        );

        pop();

        settingText(
            v,
            "Searching for networks...",
            0.5,
            0.56,
            0.040,
            175,
            CENTER
        );

    } else {
        settingText(
            v,
            "No Networks Found",
            0.5,
            0.48,
            0.052,
            200,
            CENTER
        );

        let hover = settingHover(
            v,
            0.25,
            0.62,
            0.50,
            0.08
        );

        settingText(
            v,
            "Search Again",
            0.5,
            0.66,
            0.045,
            hover ? 255 : 145,
            CENTER
        );

        if (hover) {
            cursor(HAND);
        }
    }
}

function drawSettingAbout(v) {
    settingDrawSubHeader(
        v,
        "About"
    );

    push();

    textFont("Boredom");

    textStyle(NORMAL);

    textAlign(
        CENTER,
        CENTER
    );

    textSize(v.w * 0.085);

    noStroke();

    fill(230);

    text(
        "THE LAST SUBWAY",
        v.x + v.w / 2,
        v.y + v.h * 0.28
    );

    pop();

    settingText(
        v,
        "Version 1.0",
        0.5,
        0.35,
        0.036,
        150,
        CENTER
    );

    settingDrawDivider(
        v,
        0.40
    );

    settingText(
        v,
        "Created by",
        0.5,
        0.46,
        0.038,
        160,
        CENTER
    );

    settingText(
        v,
        "Hanni & Yanyu",
        0.5,
        0.53,
        0.075,
        240,
        CENTER,
        true
    );

    settingText(
        v,
        "Integrated Design & Media",
        0.5,
        0.62,
        0.039,
        190,
        CENTER
    );

    settingText(
        v,
        "NYU Tandon",
        0.5,
        0.67,
        0.043,
        190,
        CENTER
    );

    settingText(
        v,
        "School of Engineering",
        0.5,
        0.71,
        0.036,
        190,
        CENTER
    );

    settingText(
        v,
        "Creative Coding",
        0.5,
        0.79,
        0.044,
        215,
        CENTER
    );

    settingText(
        v,
        "Fall 2026",
        0.5,
        0.84,
        0.036,
        150,
        CENTER
    );
}

function drawSettingScreen(p) {
    if (!settingActive) return;

    let v = settingGetLayout(p);

    settingDrawBackground(v);

    if (settingPage === "main") {
        drawSettingMain(v);

    } else if (settingPage === "wifi") {
        drawSettingWifi(v);

    } else if (settingPage === "about") {
        drawSettingAbout(v);
    }
}

function settingMousePressed(p) {
    if (!settingActive || !p) return;

    let v = settingGetLayout(p);

    if (settingPage !== "main") {
        if (
            settingHover(
                v,
                0.02,
                0.08,
                0.27,
                0.08
            )
        ) {
            settingPage = "main";
            settingDragging = null;

            playButtonSound();

            return;
        }
    }

    if (settingPage === "main") {
        if (
            settingHover(
                v,
                0.04,
                0.22,
                0.92,
                0.07
            )
        ) {
            settingAirplaneMode =
                !settingAirplaneMode;

            if (settingAirplaneMode) {
                settingWifiEnabled = false;
                settingWifiSearching = false;
            }

            playButtonSound();

            return;
        }

        if (
            settingHover(
                v,
                0.04,
                0.30,
                0.92,
                0.07
            )
        ) {
            settingPage = "wifi";

            settingStartWifiSearch();

            playButtonSound();

            return;
        }

        if (
            settingSliderHovered(
                v,
                "brightness"
            )
        ) {
            settingDragging = "brightness";

            settingUpdateSlider(
                v,
                "brightness"
            );

            return;
        }

        if (
            settingSliderHovered(
                v,
                "volume"
            )
        ) {
            settingDragging = "volume";

            settingUpdateSlider(
                v,
                "volume"
            );

            return;
        }

        if (
            settingHover(
                v,
                0.04,
                0.82,
                0.92,
                0.07
            )
        ) {
            settingPage = "about";

            playButtonSound();

            return;
        }
    }

    if (settingPage === "wifi") {
        if (
            settingHover(
                v,
                0.04,
                0.215,
                0.92,
                0.07
            )
        ) {
            settingWifiEnabled =
                !settingWifiEnabled;

            settingStartWifiSearch();

            playButtonSound();

            return;
        }

        if (
            settingWifiEnabled &&
            !settingWifiSearching &&
            settingHover(
                v,
                0.25,
                0.62,
                0.50,
                0.08
            )
        ) {
            settingStartWifiSearch();

            playButtonSound();
        }
    }
}

function settingMouseDragged(p) {
    if (
        !settingActive ||
        !settingDragging ||
        !p
    ) {
        return;
    }

    let v = settingGetLayout(p);

    settingUpdateSlider(
        v,
        settingDragging
    );
}

function settingMouseReleased(p) {
    if (settingDragging === "volume") {
        playButtonSound();
    }

    settingDragging = null;
}

phoneBranchHandlers.settings = {
    start: startSettingBranch,
    draw: drawSettingScreen,
    click: settingMousePressed,
    drag: settingMouseDragged,
    release: settingMouseReleased,
    stop: stopSettingBranch
};