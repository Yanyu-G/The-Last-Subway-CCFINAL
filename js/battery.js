
const batteryInitialLevel = 8;
const batteryDrainInterval = 120000;

const batteryStorageKey = "lastSubwayBatteryStart";

let batteryStarted = false;
let batteryDepleted = false;

let batteryStartTime = 0;
let batteryFrozenElapsed = 0;

let batteryLevel = batteryInitialLevel;
let batteryPreviousLevel = batteryInitialLevel;

let batteryWarningText = "";
let batteryWarningTime = 0;
let batteryWarningDuration = 3500;

function readBatteryStorage() {
    try {
        return Number(
            localStorage.getItem(
                batteryStorageKey
            )
        ) || 0;

    } catch (error) {
        console.error(error);

        return 0;
    }
}

function writeBatteryStorage() {
    try {
        localStorage.setItem(
            batteryStorageKey,
            String(batteryStartTime)
        );

    } catch (error) {
        console.error(error);
    }
}

function clearBatteryStorage() {
    try {
        localStorage.removeItem(
            batteryStorageKey
        );

    } catch (error) {
        console.error(error);
    }
}

function startBatterySystem(restore = false) {
    if (
        batteryStarted ||
        batteryDepleted
    ) {
        return;
    }

    let savedTime = restore
        ? readBatteryStorage()
        : 0;

    batteryStartTime =
        savedTime > 0 &&
        savedTime <= Date.now()
            ? savedTime
            : Date.now();

    batteryStarted = true;
    batteryDepleted = false;

    batteryFrozenElapsed = 0;

    batteryLevel = batteryInitialLevel;
    batteryPreviousLevel = batteryInitialLevel;

    batteryWarningText = "";
    batteryWarningTime = 0;

    writeBatteryStorage();

    updateBatterySystem();
}

function getBatteryElapsedTime() {
    if (!batteryStarted) {
        return batteryFrozenElapsed;
    }

    return Math.max(
        0,
        Date.now() - batteryStartTime
    );
}

function getBatteryRemainingTime() {
    return Math.max(
        0,

        batteryInitialLevel *
        batteryDrainInterval -
        getBatteryElapsedTime()
    );
}

function getPhoneClock() {
    let totalMinutes = Math.floor(
        getBatteryElapsedTime() / 60000
    );

    let hours = Math.floor(
        totalMinutes / 60
    ) % 24;

    let minutes = totalMinutes % 60;

    return (
        String(hours).padStart(2, "0") +
        ":" +
        String(minutes).padStart(2, "0")
    );
}

function getPhoneMessageTime() {
    return getPhoneClock();
}

function getPhoneMessageDate() {
    let date = new Date(
        2026,
        11,
        18,
        0,
        0,
        0
    );

    date.setMinutes(
        date.getMinutes() +
        Math.floor(
            getBatteryElapsedTime() / 60000
        )
    );

    let month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    let day = String(
        date.getDate()
    ).padStart(2, "0");

    return month + "/" + day;
}

function getPhoneBattery() {
    if (batteryStarted) {
        return Math.max(
            0,
            batteryInitialLevel -
            Math.floor(
                getBatteryElapsedTime() /
                batteryDrainInterval
            )
        );
    }

    return batteryLevel;
}

function updateBatterySystem() {
    if (
        !batteryStarted ||
        batteryDepleted
    ) {
        return batteryLevel;
    }

    let elapsed =
        getBatteryElapsedTime();

    let consumed = Math.floor(
        elapsed /
        batteryDrainInterval
    );

    let currentLevel = Math.max(
        0,

        batteryInitialLevel -
        consumed
    );

    let previous =
        batteryPreviousLevel;

    batteryLevel =
        currentLevel;

    batteryPreviousLevel =
        currentLevel;

    if (currentLevel <= 0) {
        batteryLevel = 0;

        batteryFrozenElapsed =
            batteryInitialLevel *
            batteryDrainInterval;

        batteryStarted = false;
        batteryDepleted = true;

        batteryWarningText = "";

        return 0;
    }

    if (
        currentLevel <= 1 &&
        previous > 1
    ) {
        showBatteryWarning(
            "Critical Battery — 1%"
        );

    } else if (
        currentLevel <= 3 &&
        previous > 3
    ) {
        showBatteryWarning(
            "Low Battery — " +
            currentLevel +
            "%"
        );
    }

    return batteryLevel;
}

function showBatteryWarning(content) {
    batteryWarningText =
        content;

    batteryWarningTime =
        Date.now();
}

function getBatteryWarning() {
    if (
        !batteryWarningText ||
        batteryDepleted
    ) {
        return null;
    }

    let elapsed =
        Date.now() -
        batteryWarningTime;

    if (
        elapsed >=
        batteryWarningDuration
    ) {
        batteryWarningText = "";

        return null;
    }

    let fadeIn = Math.min(
        1,
        Math.max(
            0,
            elapsed / 350
        )
    );

    let fadeOut = Math.min(
        1,
        Math.max(
            0,

            (
                batteryWarningDuration -
                elapsed
            ) / 600
        )
    );

    return {
        text: batteryWarningText,

        alpha:
            Math.min(
                fadeIn,
                fadeOut
            ) * 255
    };
}

function isBatteryLow() {
    let level = getPhoneBattery();

    return level > 0 &&
        level <= 3;
}

function isBatteryCritical() {
    return getPhoneBattery() === 1;
}

function isBatteryEmpty() {
    return batteryDepleted;
}

function shouldBatteryBlink() {
    if (!isBatteryCritical()) {
        return true;
    }

    return Math.floor(
        Date.now() / 450
    ) % 2 === 0;
}

function stopBatterySystem() {
    if (batteryStarted) {
        updateBatterySystem();

        if (batteryStarted) {
            batteryFrozenElapsed =
                getBatteryElapsedTime();
        }
    }

    batteryStarted = false;

    batteryWarningText = "";
    batteryWarningTime = 0;

    clearBatteryStorage();
}

function resetBatterySystem() {
    batteryStarted = false;
    batteryDepleted = false;

    batteryStartTime = 0;
    batteryFrozenElapsed = 0;

    batteryLevel =
        batteryInitialLevel;

    batteryPreviousLevel =
        batteryInitialLevel;

    batteryWarningText = "";
    batteryWarningTime = 0;

    clearBatteryStorage();
}
