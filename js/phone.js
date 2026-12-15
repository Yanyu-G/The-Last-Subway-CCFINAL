
let phoneImage;

let phoneOpenTime = 0;
let phoneAnimationDuration = 1200;

let phonePage = "home";
let phoneBattery = 8;
let phoneReady = false;

let phoneScreenArea = {
    x: 0.21,
    y: 0.19,
    w: 0.58,
    h: 0.60
};

let phoneApps = [
    { name: "Mail", icon: "mail", page: "offline" },
    { name: "Camera", icon: "camera", page: "camera" },
    { name: "Maps", icon: "maps", page: "offline" },
    { name: "Photos", icon: "photos", page: "photos" },

    { name: "Instagram", icon: "instagram", page: "offline" },
    { name: "Facebook", icon: "facebook", page: "offline" },
    { name: "Music", icon: "music", page: "music" },
    { name: "Settings", icon: "settings", page: "settings" },

    { name: "Weather", icon: "weather", page: "disabled" },
    { name: "Safari", icon: "safari", page: "offline" },
    { name: "Calendar", icon: "calendar", page: "disabled" },
    { name: "Clock", icon: "clock", page: "disabled" }
];

let phoneDockApps = [
    { name: "Phone", icon: "call", page: "call" },
    { name: "Messages", icon: "sms", page: "messages" },
    { name: "Flashlight", icon: "flashlight", page: "flashlight" }
];

let phoneSelectedApp = null;
let phoneBranchHandlers = {};

function preloadPhoneAssets() {
    loadImage(
        "./assets/image_story/phone.png",
        img => {
            phoneImage = img;
        },
        console.error
    );
}


function startPhone() {
    let previousBranch =
        phoneBranchHandlers[phonePage];

    if (
        previousBranch &&
        typeof previousBranch.stop === "function"
    ) {
        previousBranch.stop();
    }

    phonePage = "home";
    phoneSelectedApp = null;

    phoneReady = false;
    phoneOpenTime = millis();

    if (typeof storyPhonePickedUp !== "undefined") {
        storyPhonePickedUp = true;
    }

    gameState = "phone";

    startBatterySystem();

    updateBatterySystem();

    phoneBattery = getPhoneBattery();

    if (isBatteryEmpty()) {
        startBatteryGameOver();

        return;
    }

    saveGame("phone");
}


function getPhoneLayout() {
    let progress = constrain(
        (millis() - phoneOpenTime) /
        phoneAnimationDuration,
        0,
        1
    );

    let eased = 1 - pow(1 - progress, 3);

    phoneReady = progress >= 1;

    let ratio = phoneImage
        ? phoneImage.width / phoneImage.height
        : 0.6;

    let h = min(
        height * 0.9,
        width * 0.9 / ratio
    );

    let w = h * ratio;

    let x = width / 2 - w / 2;

    let y = lerp(
        height + 50,
        height / 2 - h / 2,
        eased
    );

    return {
        x,
        y,
        w,
        h,

        screenX:
            x + w * phoneScreenArea.x,

        screenY:
            y + h * phoneScreenArea.y,

        screenW:
            w * phoneScreenArea.w,

        screenH:
            h * phoneScreenArea.h
    };
}

function isPhoneInteractionLocked() {
    if (
        phonePage === "call" &&
        typeof isCallLocked === "function"
    ) {
        return isCallLocked();
    }

    let branch = phoneBranchHandlers[phonePage];

    if (
        branch &&
        typeof branch.locked === "function"
    ) {
        return branch.locked();
    }

    return false;
}

function drawPhone() {
    if (
        phonePage === "call" &&
        typeof isCallEnding === "function" &&
        isCallEnding()
    ) {
        drawCallEnding();
        return;
    }

    if (
        phonePage === "camera" &&
        typeof drawCameraLandscape === "function"
    ) {
        drawCameraLandscape();
        return;
    }

    let branch = phoneBranchHandlers[phonePage];

    if (
        branch &&
        typeof branch.drawFullScreen === "function"
    ) {
        if (branch.drawFullScreen() === true) {
            return;
        }
    }

    drawStoryLookBackground();
    drawStoryLighting();
    updateStoryAudio();

    if (!phoneImage) return;

    let p = getPhoneLayout();

    push();

    imageMode(CORNER);

    image(
        phoneImage,
        p.x,
        p.y,
        p.w,
        p.h
    );

    pop();

    drawPhoneScreen(p);

    if (
        phoneReady &&
        !isPhoneInteractionLocked()
    ) {
        drawPhoneExitButton();
    }
}

function drawPhoneScreen(p) {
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

    drawPhoneStatus(p);

    if (phonePage === "home") {
        drawPhoneHome(p);

    } else if (phonePage === "offline") {
        drawPhoneOffline(p);

    } else {
        drawPhoneApp(p);
    }

    drawSettingBrightness(
        p.screenX,
        p.screenY,
        p.screenW,
        p.screenH
    );

    if (
        phonePage === "messages" &&
        typeof msgInputElement !== "undefined" &&
        msgInputElement
    ) {
        msgInputElement.style.opacity =
            String(
                getSettingBrightness() / 100
            );
    }

    drawingContext.restore();

    pop();
}


function drawPhoneStatus(p) {
    let s = p.screenW;

    let level = getPhoneBattery();

    phoneBattery = level;

    let low = isBatteryLow();

    let y =
        p.screenY +
        p.screenH * 0.035;

    push();

    textFont("Arial");
    textStyle(NORMAL);
    textSize(s * 0.043);

    noStroke();
    fill(235);

    textAlign(LEFT, CENTER);

    text(
        "No Signal",
        p.screenX + s * 0.035,
        y
    );

    textAlign(CENTER, CENTER);

    text(
        getPhoneClock(),
        p.screenX + s * 0.5,
        y
    );

    textAlign(RIGHT, CENTER);

    if (low) {
        fill(210, 90, 90);
    } else {
        fill(235);
    }

    text(
        level + "%",
        p.screenX + s * 0.84,
        y
    );

    rectMode(CORNER);

    if (low) {
        stroke(210, 90, 90);
    } else {
        stroke(225);
    }

    strokeWeight(0.8);

    noFill();

    let batteryX =
        p.screenX + s * 0.87;

    let batteryW =
        s * 0.095;

    let batteryH =
        s * 0.045;

    rect(
        batteryX,
        y - batteryH / 2,
        batteryW,
        batteryH,
        2
    );

    noStroke();

    if (low) {
        fill(210, 90, 90);
    } else {
        fill(225);
    }

    rect(
        batteryX + batteryW,
        y - batteryH * 0.2,
        s * 0.008,
        batteryH * 0.4
    );

    if (
        level > 0 &&
        shouldBatteryBlink()
    ) {
        rect(
            batteryX + 1,

            y - batteryH / 2 + 1,

            max(
                0.7,
                (batteryW - 2) *
                level / 100
            ),

            max(
                0.7,
                batteryH - 2
            ),

            1
        );
    }

    pop();
}


function drawPhoneHome(p) {
    for (let i = 0; i < phoneApps.length; i++) {
        let b = getPhoneAppButton(p, i);

        drawPhoneAppButton(
            phoneApps[i],
            b
        );
    }

    for (let i = 0; i < phoneDockApps.length; i++) {
        let b = getPhoneDockButton(p, i);

        drawPhoneAppButton(
            phoneDockApps[i],
            b
        );
    }
}

function getPhoneAppButton(p, i) {
    let col = i % 4;
    let row = floor(i / 4);

    let size = min(
        p.screenW * 0.18,
        p.screenH * 0.13
    );

    return {
        x:
            p.screenX +
            p.screenW *
            (0.125 + col * 0.25),

        y:
            p.screenY +
            p.screenH *
            (0.17 + row * 0.185),

        size,

        w: p.screenW * 0.23,
        h: size * 1.5
    };
}

function getPhoneDockButton(p, i) {
    let size = min(
        p.screenW * 0.19,
        p.screenH * 0.14
    );

    return {
        x:
            p.screenX +
            p.screenW *
            (0.18 + i * 0.32),

        y:
            p.screenY +
            p.screenH * 0.86,

        size,

        w: p.screenW * 0.29,
        h: size * 1.5
    };
}

function phoneAppHovered(b) {
    return insideButton(
        b.x,
        b.y + b.size * 0.20,
        b.w,
        b.h
    );
}

function drawPhoneAppButton(app, b) {
    let hover =
        phoneReady &&
        phoneAppHovered(b);

    let clickable =
        app.page !== "disabled";

    push();

    translate(b.x, b.y);

    if (hover && clickable) {
        cursor(HAND);
        scale(1.06);
    }

    drawIOSIcon(
        app.icon,
        b.size
    );

    pop();

    push();

    noStroke();
    fill(235);

    textFont("Arial");
    textStyle(NORMAL);
    textAlign(CENTER, CENTER);

    let labelSize = b.size * 0.21;

    textSize(labelSize);

    while (
        textWidth(app.name) > b.w &&
        labelSize > 5
    ) {
        labelSize -= 0.5;
        textSize(labelSize);
    }

    drawingContext.shadowColor = "black";
    drawingContext.shadowBlur = 5;

    text(
        app.name,
        b.x,
        b.y + b.size * 0.70
    );

    pop();
}

function drawIOSIcon(type, size) {
    push();

    scale(size / 100);

    rectMode(CENTER);
    strokeJoin(ROUND);
    strokeCap(ROUND);

    noStroke();

    let lightIcons = [
        "camera",
        "photos",
        "calendar",
        "settings"
    ];

    let light =
        lightIcons.includes(type);

    let ctx = drawingContext;

    let gradient =
        ctx.createLinearGradient(
            0, -50,
            0, 50
        );

    if (light) {
        gradient.addColorStop(0, "#dedede");
        gradient.addColorStop(1, "#8c8c8c");

    } else {
        gradient.addColorStop(0, "#8b8b8b");
        gradient.addColorStop(1, "#393939");
    }

    ctx.save();

    ctx.fillStyle = gradient;
    ctx.beginPath();

    ctx.roundRect(
        -50,
        -50,
        100,
        100,
        23
    );

    ctx.fill();
    ctx.restore();

    noFill();
    stroke(240);
    strokeWeight(5);

    switch (type) {
        case "mail":
            drawIconMail();
            break;

        case "camera":
            drawIconCamera();
            break;

        case "maps":
            drawIconMaps();
            break;

        case "photos":
            drawIconPhotos();
            break;

        case "instagram":
            drawIconInstagram();
            break;

        case "facebook":
            drawIconFacebook();
            break;

        case "music":
            drawIconMusic();
            break;

        case "settings":
            drawIconSettings();
            break;

        case "weather":
            drawIconWeather();
            break;

        case "safari":
            drawIconSafari();
            break;

        case "calendar":
            drawIconCalendar();
            break;

        case "clock":
            drawIconClock();
            break;

        case "call":
            drawIconCall();
            break;

        case "sms":
            drawIconMessages();
            break;

        case "flashlight":
            drawIconFlashlight();
            break;
    }

    pop();
}

function drawIconMail() {
    noStroke();
    fill(235);

    rect(0, 0, 68, 46, 5);

    stroke(90);
    strokeWeight(3);
    noFill();

    line(-33, -22, 0, 4);
    line(33, -22, 0, 4);

    line(-33, 22, -12, -1);
    line(33, 22, 12, -1);
}

function drawIconCamera() {
    noStroke();
    fill(45);

    rect(0, 5, 70, 46, 8);
    rect(-9, -21, 27, 12, 4);

    fill(155);
    circle(0, 5, 37);

    fill(45);
    circle(0, 5, 28);

    fill(85);
    circle(0, 5, 20);

    fill(185);
    circle(-5, 0, 8);

    fill(210);
    circle(25, -8, 6);
}

function drawIconMaps() {
    noStroke();
    fill(205);

    beginShape();

    vertex(-35, -28);
    vertex(-12, -17);
    vertex(12, -32);
    vertex(35, -20);
    vertex(35, 28);
    vertex(12, 17);
    vertex(-12, 32);
    vertex(-35, 20);

    endShape(CLOSE);

    stroke(110);
    strokeWeight(3);

    line(-12, -17, -12, 32);
    line(12, -32, 12, 17);

    stroke(245);
    strokeWeight(7);

    line(-34, 0, 34, -10);
    line(-18, -24, 21, 25);

    noStroke();
    fill(55);

    triangle(
        0, -22,
        -13, 15,
        13, 15
    );

    fill(240);

    triangle(
        0, -10,
        -6, 9,
        6, 9
    );
}

function drawIconPhotos() {
    noStroke();

    for (let i = 0; i < 8; i++) {
        push();

        rotate(i * TWO_PI / 8);

        fill(
            i % 2 === 0 ? 80 : 170,
            190
        );

        ellipse(
            0,
            -17,
            24,
            42
        );

        pop();
    }

    fill(215);

    circle(0, 0, 12);
}

function drawIconInstagram() {
    noFill();

    stroke(240);
    strokeWeight(6);

    rect(
        0,
        0,
        63,
        63,
        17
    );

    circle(0, 0, 28);

    noStroke();
    fill(240);

    circle(19, -19, 8);
}

function drawIconFacebook() {
    noStroke();
    fill(245);

    textFont("Arial");
    textStyle(BOLD);
    textAlign(CENTER, CENTER);
    textSize(95);

    text("f", 5, 9);
}

function drawIconMusic() {
    push();

    noStroke();
    fill(240);

    ellipse(-23, 25, 28, 20);
    ellipse(20, 14, 28, 20);

    rectMode(CORNER);

    rect(
        -16,
        -29,
        8,
        55,
        2
    );

    rect(
        27,
        -39,
        8,
        54,
        2
    );

    beginShape();

    vertex(-16, -29);
    vertex(35, -41);
    vertex(35, -25);
    vertex(-16, -13);

    endShape(CLOSE);

    pop();
}

function drawIconSettings() {
    noFill();

    stroke(60);
    strokeWeight(5);

    circle(0, 0, 65);
    circle(0, 0, 43);
    circle(0, 0, 15);

    for (let i = 0; i < 12; i++) {
        push();

        rotate(i * TWO_PI / 12);

        line(
            0,
            -25,
            0,
            -34
        );

        pop();
    }

    for (let i = 0; i < 3; i++) {
        push();

        rotate(i * TWO_PI / 3);

        line(
            0,
            -8,
            0,
            -20
        );

        pop();
    }
}

function drawIconWeather() {
    noStroke();

    fill(175);
    circle(15, -16, 32);

    fill(235);

    ellipse(-17, 7, 35, 28);
    circle(1, -3, 37);
    ellipse(20, 9, 34, 26);

    rect(
        0,
        13,
        60,
        20,
        8
    );
}

function drawIconSafari() {
    noStroke();

    fill(220);
    circle(0, 0, 78);

    fill(100);
    circle(0, 0, 69);

    stroke(235);
    strokeWeight(1.5);

    for (let i = 0; i < 24; i++) {
        push();

        rotate(i * TWO_PI / 24);

        line(
            0,
            -31,
            0,
            i % 3 === 0 ? -25 : -28
        );

        pop();
    }

    noStroke();
    fill(245);

    triangle(
        23, -27,
        -8, 1,
        8, 8
    );

    fill(35);

    triangle(
        -23, 27,
        -8, 1,
        8, 8
    );
}


function drawIconCalendar() {
    noStroke();

    fill(235);

    rect(
        0,
        0,
        78,
        78,
        8
    );

    fill(80);

    rect(
        0,
        -29,
        78,
        20,
        5
    );

    let date = getPhoneMessageDate();

    let [month, day] =
        date.split("/").map(Number);

    let months = [
        "JAN", "FEB", "MAR",
        "APR", "MAY", "JUN",
        "JUL", "AUG", "SEP",
        "OCT", "NOV", "DEC"
    ];

    fill(245);

    textFont("Arial");
    textStyle(NORMAL);
    textAlign(CENTER, CENTER);
    textSize(12);

    text(
        months[month - 1],
        0,
        -29
    );

    fill(35);
    textSize(44);

    text(
        String(day).padStart(2, "0"),
        0,
        7
    );
}


function drawIconClock() {
    noStroke();

    fill(235);

    circle(0, 0, 80);

    stroke(65);
    strokeWeight(2);

    for (let i = 0; i < 12; i++) {
        push();

        rotate(i * TWO_PI / 12);

        line(
            0,
            -31,
            0,
            -35
        );

        pop();
    }

    strokeWeight(4);

    line(0, 0, 0, -21);
    line(0, 0, 18, 10);

    noStroke();
    fill(45);

    circle(0, 0, 6);
}

function drawIconCall() {
    noStroke();
    fill(240);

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
}

function drawIconMessages() {
    noStroke();
    fill(240);

    ellipse(
        0,
        -3,
        72,
        57
    );

    triangle(
        -20, 12,
        -28, 34,
        0, 21
    );
}

function drawIconFlashlight() {
    noStroke();
    fill(220);

    beginShape();

    vertex(-21, -34);
    vertex(21, -34);
    vertex(11, -10);
    vertex(11, 33);
    vertex(-11, 33);
    vertex(-11, -10);

    endShape(CLOSE);

    fill(70);

    rect(
        0,
        -14,
        26,
        5,
        2
    );

    fill(100);

    circle(0, 2, 9);
}

function drawPhoneOffline(p) {
    push();

    noStroke();
    fill(235);

    textFont("Arial");
    textStyle(NORMAL);
    textAlign(CENTER, CENTER);

    let cx =
        p.screenX +
        p.screenW / 2;

    textSize(
        p.screenW * 0.075
    );

    text(
        phoneSelectedApp
            ? phoneSelectedApp.name
            : "Offline",

        cx,

        p.screenY +
        p.screenH * 0.17
    );

    let cy =
        p.screenY +
        p.screenH * 0.37;

    let size =
        p.screenW * 0.18;

    stroke(215);
    strokeWeight(2);

    noFill();

    arc(
        cx,
        cy,
        size,
        size,
        PI * 1.2,
        PI * 1.8
    );

    arc(
        cx,
        cy,
        size * 0.67,
        size * 0.67,
        PI * 1.2,
        PI * 1.8
    );

    arc(
        cx,
        cy,
        size * 0.34,
        size * 0.34,
        PI * 1.2,
        PI * 1.8
    );

    line(
        cx - size * 0.46,
        cy - size * 0.46,
        cx + size * 0.46,
        cy + size * 0.46
    );

    noStroke();
    fill(240);

    textSize(
        p.screenW * 0.085
    );

    text(
        "NO SIGNAL",

        cx,

        p.screenY +
        p.screenH * 0.48
    );

    fill(190);

    textSize(
        p.screenW * 0.045
    );

    text(
        "Unable to connect",

        cx,

        p.screenY +
        p.screenH * 0.56
    );

    text(
        "Please try again later.",

        cx,

        p.screenY +
        p.screenH * 0.61
    );

    pop();

    drawPhoneBackButton(p);
}

function drawPhoneApp(p) {
    let branch =
        phoneBranchHandlers[phonePage];

    if (
        branch &&
        typeof branch.draw === "function"
    ) {
        branch.draw(p);

    } else {
        drawPhonePlaceholder(p);
    }

    if (!isPhoneInteractionLocked()) {
        drawPhoneBackButton(p);
    }
}

function drawPhonePlaceholder(p) {
    push();

    textFont("Arial");
    textStyle(NORMAL);
    textAlign(CENTER, CENTER);

    noStroke();
    fill(235);

    textSize(
        p.screenW * 0.08
    );

    text(
        phoneSelectedApp
            ? phoneSelectedApp.name
            : phonePage,

        p.screenX +
        p.screenW / 2,

        p.screenY +
        p.screenH * 0.20
    );

    fill(185);

    textSize(
        p.screenW * 0.05
    );

    text(
        "Coming soon...",

        p.screenX +
        p.screenW / 2,

        p.screenY +
        p.screenH * 0.50
    );

    pop();
}

function getPhoneBackButton(p) {
    return {
        x:
            p.screenX +
            p.screenW / 2,

        y:
            p.screenY +
            p.screenH * 0.94,

        w:
            p.screenW * 0.60,

        h:
            p.screenH * 0.08
    };
}

function drawPhoneBackButton(p) {
    if (isPhoneInteractionLocked()) {
        return;
    }

    let b = getPhoneBackButton(p);

    push();

    textFont("Arial");
    textStyle(NORMAL);
    textAlign(CENTER, CENTER);

    textSize(
        min(
            p.screenW * 0.06,
            p.screenH * 0.075
        )
    );

    noStroke();
    fill(220);

    if (
        insideButton(
            b.x,
            b.y,
            b.w,
            b.h
        )
    ) {
        fill(255);

        cursor(HAND);
    }

    text(
        "‹ Home",
        b.x,
        b.y
    );

    pop();
}

function drawPhoneExitButton() {
    if (isPhoneInteractionLocked()) {
        return;
    }

    push();

    textFont(bodyFont);
    textStyle(NORMAL);
    textAlign(CENTER, CENTER);

    textSize(18);

    noStroke();
    fill(180);

    if (
        insideButton(
            width / 2,
            height * 0.97,
            180,
            30
        )
    ) {
        fill(255);
        cursor(HAND);
    }

    text(
        "Lower phone",
        width / 2,
        height * 0.97
    );

    pop();
}

function openPhoneApp(app) {
    if (
        !app ||
        app.page === "disabled" ||
        isPhoneInteractionLocked()
    ) {
        return;
    }

    let previousBranch =
        phoneBranchHandlers[phonePage];

    if (
        previousBranch &&
        typeof previousBranch.stop === "function"
    ) {
        previousBranch.stop();
    }

    playButtonSound();

    phoneSelectedApp = app;
    phonePage = app.page;

    let branch =
        phoneBranchHandlers[phonePage];

    if (
        branch &&
        typeof branch.start === "function"
    ) {
        branch.start();
    }
}

function closePhoneApp() {
    let branch =
        phoneBranchHandlers[phonePage];

    if (
        branch &&
        typeof branch.stop === "function"
    ) {
        branch.stop();
    }

    phonePage = "home";

    phoneSelectedApp = null;

    phoneReady = true;

    phoneOpenTime =
        millis() -
        phoneAnimationDuration;

    cursor(ARROW);
}

function lowerPhone() {
    if (isPhoneInteractionLocked()) {
        return;
    }

    closePhoneApp();

    gameState = "story";

    if (typeof skipStory === "function") {
        skipStory();
    }

    if (typeof storyPhonePickedUp !== "undefined") {
        storyPhonePickedUp = false;
    }

    if (typeof storyPhoneGlow !== "undefined") {
        storyPhoneGlow = 0;
    }

    if (typeof storyPhoneHover !== "undefined") {
        storyPhoneHover = false;
    }

    if (typeof storySceneStart !== "undefined") {
        storySceneStart = millis();
    }

    if (typeof updateStoryAudio === "function") {
        updateStoryAudio();
    }

    cursor(ARROW);
}

function phoneMousePressed() {
    if (
        phonePage === "call" &&
        typeof isCallLocked === "function" &&
        isCallLocked()
    ) {
        if (
            typeof callBranchMousePressed === "function"
        ) {
            callBranchMousePressed(
                getPhoneLayout()
            );
        }

        return;
    }

    if (!phoneImage) return;

    if (
        phonePage === "camera" &&
        typeof drawCameraLandscape === "function"
    ) {
        let branch =
            phoneBranchHandlers.camera;

        let p =
            typeof getLandscapePhoneLayout === "function"
                ? getLandscapePhoneLayout()
                : null;

        if (
            branch &&
            typeof branch.click === "function"
        ) {
            branch.click(p);
        }

        return;
    }

    if (!phoneReady) return;

    let p = getPhoneLayout();

    let branch =
        phoneBranchHandlers[phonePage];

    if (isPhoneInteractionLocked()) {
        if (
            branch &&
            typeof branch.click === "function"
        ) {
            branch.click(p);
        }

        return;
    }

    if (
        insideButton(
            width / 2,
            height * 0.97,
            180,
            30
        )
    ) {
        playButtonSound();

        lowerPhone();

        return;
    }

    if (phonePage === "home") {
        for (
            let i = 0;
            i < phoneApps.length;
            i++
        ) {
            let b = getPhoneAppButton(p, i);

            if (phoneAppHovered(b)) {
                openPhoneApp(
                    phoneApps[i]
                );

                return;
            }
        }

        for (
            let i = 0;
            i < phoneDockApps.length;
            i++
        ) {
            let b = getPhoneDockButton(p, i);

            if (phoneAppHovered(b)) {
                openPhoneApp(
                    phoneDockApps[i]
                );

                return;
            }
        }

    } else {
        let b = getPhoneBackButton(p);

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

        if (
            branch &&
            typeof branch.click === "function"
        ) {
            branch.click(p);
        }
    }
}

function phoneMouseDragged() {
    if (
        gameState !== "phone" ||
        phonePage === "home" ||
        phonePage === "offline" ||
        phonePage === "camera" ||
        isPhoneInteractionLocked()
    ) {
        return;
    }

    let branch =
        phoneBranchHandlers[phonePage];

    if (
        branch &&
        typeof branch.drag === "function"
    ) {
        branch.drag(
            getPhoneLayout()
        );
    }
}

function phoneMouseReleased() {
    if (
        gameState !== "phone" ||
        phonePage === "camera"
    ) {
        return;
    }

    let branch =
        phoneBranchHandlers[phonePage];

    if (
        branch &&
        typeof branch.release === "function"
    ) {
        branch.release(
            getPhoneLayout()
        );
    }
}

function phoneMouseWheel(event) {
    if (
        gameState !== "phone" ||
        phonePage === "home" ||
        phonePage === "offline" ||
        phonePage === "camera" ||
        isPhoneInteractionLocked()
    ) {
        return;
    }

    let branch =
        phoneBranchHandlers[phonePage];

    if (
        branch &&
        typeof branch.wheel === "function"
    ) {
        return branch.wheel(
            getPhoneLayout(),
            event
        );
    }
}

function stopPhoneBranch() {
    let branch =
        phoneBranchHandlers[phonePage];

    if (
        branch &&
        typeof branch.stop === "function"
    ) {
        branch.stop();
    }

    phonePage = "home";
    phoneSelectedApp = null;
    phoneReady = false;
}

window.addEventListener(
    "pagehide",
    stopPhoneBranch
);
