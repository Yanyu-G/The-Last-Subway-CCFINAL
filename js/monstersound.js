
let monsterGrowlPlayer = null;
let monsterGrowlPromise = null;

let monsterGrowlVolume = -12;
let monsterGrowlCooldown = 1800;

let monsterGrowlLastTime = -10000;
let monsterGrowlOwner = null;
let monsterGrowlSession = 0;
let monsterGrowlPending = false;

async function setupMonsterGrowl() {
    await Tone.start();

    if (monsterGrowlPlayer?.loaded) return;

    if (monsterGrowlPromise) {
        return monsterGrowlPromise;
    }

    if (!monsterGrowlPlayer) {
        monsterGrowlPlayer = new Tone.Player({
            loop: false,
            volume: monsterGrowlVolume,
            fadeIn: 0.08,
            fadeOut: 0.35
        }).toDestination();
    }

    monsterGrowlPromise = monsterGrowlPlayer.load(
        "./assets/music/monster_growls.mp3"
    );

    try {
        await monsterGrowlPromise;
    } finally {
        monsterGrowlPromise = null;
    }
}

async function playMonsterGrowl(
    owner,
    volume = -12,
    playbackRate = 1,
    loop = false,
    force = false
) {
    if (monsterGrowlPending) return;

    if (
        !force &&
        millis() - monsterGrowlLastTime <
        monsterGrowlCooldown
    ) {
        return;
    }

    if (
        monsterGrowlPlayer?.state === "started"
    ) {
        if (!force) return;

        monsterGrowlPlayer.stop();
    }

    let session = ++monsterGrowlSession;

    monsterGrowlOwner = owner;
    monsterGrowlPending = true;

    try {
        await setupMonsterGrowl();

        if (session !== monsterGrowlSession) return;

        monsterGrowlPlayer.loop = loop;
        monsterGrowlPlayer.volume.value = volume;
        monsterGrowlPlayer.playbackRate = playbackRate;

        monsterGrowlPlayer.start();

        monsterGrowlLastTime = millis();

    } catch (error) {
        console.error("Monster growl:", error);

    } finally {
        if (session === monsterGrowlSession) {
            monsterGrowlPending = false;
        }
    }
}

function updateMonsterGrowlVolume(owner, volume) {
    if (
        monsterGrowlOwner !== owner ||
        !monsterGrowlPlayer?.loaded ||
        monsterGrowlPlayer.state !== "started"
    ) {
        return;
    }

    monsterGrowlPlayer.volume.rampTo(
        volume,
        0.15
    );
}

function stopMonsterGrowl(owner = null) {
    if (
        owner !== null &&
        monsterGrowlOwner !== owner
    ) {
        return;
    }

    monsterGrowlSession++;
    monsterGrowlPending = false;

    if (
        monsterGrowlPlayer?.loaded &&
        monsterGrowlPlayer.state === "started"
    ) {
        try {
            monsterGrowlPlayer.stop();
        } catch (error) {
            console.error(error);
        }
    }

    monsterGrowlOwner = null;
}

function resetMonsterGrowl() {
    stopMonsterGrowl();

    monsterGrowlLastTime = -10000;
}

window.addEventListener("pagehide", () => {
    stopMonsterGrowl();
});
