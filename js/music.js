let musicActive = false;
let musicPage = "library";
let musicTab = "all";

let musicScroll = 0;
let musicMaxScroll = 0;
let musicSelected = null;

let musicAttempts = 3;

let musicPlayer = null;
let musicPlaying = false;
let musicLoading = false;
let musicAudioSession = 0;

let musicCurrentTime = 0;
let musicStartedAt = 0;
let musicDuration = 0;

let musicNotice = "";
let musicNoticeStart = 0;
let musicNoticeDuration = 2500;

let musicGlitchStart = 0;
let musicGlitchDuration = 1200;

let musicSearch = "";
let musicSearchInput = null;

let musicConfirmOpen = false;
let musicDraggingProgress = false;

let musicEndingTime = 0;
let musicSuccess = false;

let musicSongs = [
    {
        title: "Blinding Lights",
        artist: "The Weeknd",
        type: "online"
    },
    {
        title: "Winter's Enchantment",
        artist: "SoundDino",
        type: "normal",
        file: "winters.mp3"
    },
    {
        title: "Cruel Summer",
        artist: "Taylor Swift",
        type: "online"
    },
    {
        title: "Yellow",
        artist: "Coldplay",
        type: "online"
    },
    {
        title: "Photograph",
        artist: "Ed Sheeran",
        type: "online"
    },
    {
        title: "Someone Like You",
        artist: "Adele",
        type: "online"
    },
    {
        title: "The Last Night",
        artist: "Unknown Artist",
        type: "corrupted",
        file: "maximum.mp3"
    },
    {
        title: "Birds of a Feather",
        artist: "Billie Eilish",
        type: "online"
    },
    {
        title: "Counting Stars",
        artist: "OneRepublic",
        type: "online"
    },
    {
        title: "Memories",
        artist: "Maroon 5",
        type: "online"
    },
    {
        title: "Stay",
        artist: "The Kid LAROI & Justin Bieber",
        type: "online"
    },
    {
        title: "Shape of You",
        artist: "Ed Sheeran",
        type: "online"
    },
    {
        title: "Inspiring Business Vibes",
        artist: "SoundDino",
        type: "normal",
        file: "inspiring.mp3"
    },
    {
        title: "Die With a Smile",
        artist: "Lady Gaga & Bruno Mars",
        type: "online"
    },
    {
        title: "Lovely",
        artist: "Billie Eilish & Khalid",
        type: "online"
    },
    {
        title: "See You Again",
        artist: "Wiz Khalifa & Charlie Puth",
        type: "online"
    },
    {
        title: "A Thousand Years",
        artist: "Christina Perri",
        type: "online"
    },
    {
        title: "Twinkle, Twinkle, Little Star",
        artist: "Traditional",
        type: "correct",
        file: "star.mp3"
    },
    {
        title: "Viva La Vida",
        artist: "Coldplay",
        type: "online"
    },
    {
        title: "Night Changes",
        artist: "One Direction",
        type: "online"
    },
    {
        title: "Beautiful Things",
        artist: "Benson Boone",
        type: "online"
    },
    {
        title: "Fix You",
        artist: "Coldplay",
        type: "online"
    },
    {
        title: "Talking to the Moon",
        artist: "Bruno Mars",
        type: "online"
    },
    {
        title: "Let Her Go",
        artist: "Passenger",
        type: "online"
    },
    {
        title: "Don't Look Behind You",
        artist: "Unknown Artist",
        type: "corrupted",
        file: "monster_music.mp3"
    },
    {
        title: "Perfect",
        artist: "Ed Sheeran",
        type: "online"
    },
    {
        title: "Ocean Eyes",
        artist: "Billie Eilish",
        type: "online"
    },
    {
        title: "As It Was",
        artist: "Harry Styles",
        type: "online"
    },
    {
        title: "Daylight",
        artist: "Taylor Swift",
        type: "online"
    },
    {
        title: "Ghost",
        artist: "Justin Bieber",
        type: "online"
    },
    {
        title: "The Scientist",
        artist: "Coldplay",
        type: "online"
    },
    {
        title: "When I Was Your Man",
        artist: "Bruno Mars",
        type: "online"
    },
    {
        title: "Until I Found You",
        artist: "Stephen Sanchez",
        type: "online"
    },
    {
        title: "Dancing With Your Ghost",
        artist: "Sasha Alex Sloan",
        type: "online"
    },
    {
        title: "Another Love",
        artist: "Tom Odell",
        type: "online"
    }
];

function startMusicBranch() {
    stopMusicPlayback();

    musicActive = true;
    musicPage = "library";
    musicTab = "all";

    musicScroll = 0;
    musicMaxScroll = 0;

    musicSelected = null;

    musicNotice = "";
    musicSearch = "";

    musicConfirmOpen = false;
    musicDraggingProgress = false;

    musicGlitchStart = 0;

    createMusicSearchInput();
}

function stopMusicBranch() {
    musicActive = false;

    stopMusicPlayback();
    removeMusicSearchInput();

    musicConfirmOpen = false;
    musicDraggingProgress = false;

    musicNotice = "";
    musicPage = "library";

    if (typeof stopMonsterGrowl === "function") {
        stopMonsterGrowl("music");
    }
}

function resetMusicProgress() {
    stopMusicBranch();

    musicAttempts = 3;

    musicSuccess = false;
    musicEndingTime = 0;

    musicSelected = null;
    musicScroll = 0;
    musicSearch = "";
}

function getMusicLayout(p) {
    return {
        x: p.screenX,
        y: p.screenY,
        w: p.screenW,
        h: p.screenH
    };
}

function musicText(
    v,
    content,
    nx,
    ny,
    size = 0.045,
    brightness = 230,
    alignment = LEFT,
    bold = false
) {
    push();

    textFont("Arial");
    textStyle(bold ? BOLD : NORMAL);

    textAlign(alignment, CENTER);

    textSize(v.w * size);

    noStroke();
    fill(brightness);

    text(
        content,
        v.x + v.w * nx,
        v.y + v.h * ny
    );

    pop();
}

function musicShortText(content, maxWidth) {
    if (textWidth(content) <= maxWidth) {
        return content;
    }

    let result = content;

    while (
        result.length > 1 &&
        textWidth(result + "…") > maxWidth
    ) {
        result = result.slice(0, -1);
    }

    return result + "…";
}

function musicHover(v, nx, ny, nw, nh) {
    return (
        mouseX >= v.x + v.w * nx &&
        mouseX <= v.x + v.w * (nx + nw) &&
        mouseY >= v.y + v.h * ny &&
        mouseY <= v.y + v.h * (ny + nh)
    );
}

function musicHoverRect(x, y, w, h) {
    return (
        mouseX >= x &&
        mouseX <= x + w &&
        mouseY >= y &&
        mouseY <= y + h
    );
}

function drawMusicBackground(v) {
    push();

    rectMode(CORNER);
    noStroke();
    fill(15);

    rect(
        v.x,
        v.y + v.h * 0.065,
        v.w,
        v.h * 0.835
    );

    pop();
}

function drawMusicDivider(v, ny) {
    push();

    stroke(65);
    strokeWeight(0.6);

    line(
        v.x + v.w * 0.05,
        v.y + v.h * ny,
        v.x + v.w * 0.95,
        v.y + v.h * ny
    );

    pop();
}

function createMusicSearchInput() {
    if (musicSearchInput) return;

    musicSearchInput = document.createElement("input");

    musicSearchInput.type = "text";

    musicSearchInput.placeholder = "Search";

    musicSearchInput.autocomplete = "off";

    musicSearchInput.style.position = "fixed";
    musicSearchInput.style.zIndex = "99999";

    musicSearchInput.style.background = "transparent";
    musicSearchInput.style.color = "#dddddd";
    musicSearchInput.style.border = "none";
    musicSearchInput.style.outline = "none";

    musicSearchInput.style.fontFamily = "Arial";

    musicSearchInput.style.padding = "0";
    musicSearchInput.style.boxSizing = "border-box";

    musicSearchInput.addEventListener(
        "input",
        () => {
            musicSearch = musicSearchInput.value;
            musicScroll = 0;
        }
    );

    musicSearchInput.addEventListener(
        "keydown",
        event => {
            event.stopPropagation();

            if (
                event.key === "Escape" ||
                event.key === "Enter"
            ) {
                musicSearchInput.blur();
            }
        }
    );

    document.body.appendChild(musicSearchInput);
}

function removeMusicSearchInput() {
    if (musicSearchInput) {
        musicSearchInput.remove();
        musicSearchInput = null;
    }
}

function updateMusicSearchInput(v) {
    if (
        !musicSearchInput ||
        !musicActive ||
        musicPage !== "library" ||
        musicConfirmOpen
    ) {
        if (musicSearchInput) {
            musicSearchInput.style.display = "none";
        }

        return;
    }

    let canvas = document.querySelector("canvas");

    if (!canvas) return;

    let bounds = canvas.getBoundingClientRect();

    let scaleX = bounds.width / width;
    let scaleY = bounds.height / height;

    musicSearchInput.style.display = "block";

    musicSearchInput.style.left =
        bounds.left +
        (v.x + v.w * 0.16) * scaleX +
        "px";

    musicSearchInput.style.top =
        bounds.top +
        (v.y + v.h * 0.164) * scaleY +
        "px";

    musicSearchInput.style.width =
        v.w * 0.73 * scaleX +
        "px";

    musicSearchInput.style.height =
        v.h * 0.049 * scaleY +
        "px";

    musicSearchInput.style.fontSize =
        v.w * 0.046 * scaleX +
        "px";

    musicSearchInput.style.opacity = String(
        typeof getSettingBrightness === "function"
            ? getSettingBrightness() / 100
            : 1
    );
}

function getMusicFilteredSongs() {
    let query = musicSearch.trim().toLowerCase();

    return musicSongs.filter(song => {
        if (
            musicTab === "downloaded" &&
            song.type === "online"
        ) {
            return false;
        }

        if (!query) return true;

        return (
            song.title.toLowerCase().includes(query) ||
            song.artist.toLowerCase().includes(query)
        );
    });
}

function getMusicListArea(v) {
    return {
        x: v.x + v.w * 0.045,
        y: v.y + v.h * 0.32,
        w: v.w * 0.91,
        h: v.h * 0.49
    };
}

function drawMusicCover(x, y, size, large = false) {
    push();

    rectMode(CENTER);

    let ctx = drawingContext;

    let gradient = ctx.createLinearGradient(
        x - size / 2,
        y - size / 2,
        x + size / 2,
        y + size / 2
    );

    gradient.addColorStop(0, "#777777");
    gradient.addColorStop(1, "#222222");

    ctx.save();

    ctx.fillStyle = gradient;
    ctx.beginPath();

    ctx.roundRect(
        x - size / 2,
        y - size / 2,
        size,
        size,
        size * 0.12
    );

    ctx.fill();

    ctx.restore();

    noStroke();
    fill(210);

    textFont("Arial");
    textStyle(NORMAL);

    textAlign(CENTER, CENTER);

    textSize(size * 0.55);

    text("♪", x, y);

    pop();
}

function drawMusicLibrary(v) {
    musicText(
        v,
        "Music",
        0.06,
        0.115,
        0.09,
        245,
        LEFT,
        true
    );

    push();

    rectMode(CORNER);

    noStroke();
    fill(38);

    rect(
        v.x + v.w * 0.055,
        v.y + v.h * 0.16,
        v.w * 0.89,
        v.h * 0.06,
        v.w * 0.025
    );

    noFill();

    stroke(160);
    strokeWeight(1.2);

    let sx = v.x + v.w * 0.105;
    let sy = v.y + v.h * 0.188;

    circle(
        sx,
        sy,
        v.w * 0.038
    );

    line(
        sx + v.w * 0.015,
        sy + v.w * 0.015,
        sx + v.w * 0.032,
        sy + v.w * 0.032
    );

    pop();

    updateMusicSearchInput(v);

    let allHover = musicHover(
        v,
        0.045,
        0.235,
        0.43,
        0.065
    );

    let downloadedHover = musicHover(
        v,
        0.52,
        0.235,
        0.43,
        0.065
    );

    musicText(
        v,
        "Library",
        0.26,
        0.266,
        0.048,
        musicTab === "all" ? 255 : 145,
        CENTER,
        musicTab === "all"
    );

    musicText(
        v,
        "Downloaded",
        0.74,
        0.266,
        0.048,
        musicTab === "downloaded" ? 255 : 145,
        CENTER,
        musicTab === "downloaded"
    );

    if (allHover || downloadedHover) {
        cursor(HAND);
    }

    push();

    stroke(205);
    strokeWeight(1.5);

    let start = musicTab === "all" ? 0.06 : 0.53;
    let end = musicTab === "all" ? 0.46 : 0.94;

    line(
        v.x + v.w * start,
        v.y + v.h * 0.298,

        v.x + v.w * end,
        v.y + v.h * 0.298
    );

    pop();

    drawMusicSongList(v);

    musicText(
        v,
        "Attempts Remaining: " + musicAttempts,
        0.5,
        0.855,
        0.042,
        musicAttempts === 1 ? 240 : 155,
        CENTER
    );
}

function drawMusicSongList(v) {
    let songs = getMusicFilteredSongs();

    let area = getMusicListArea(v);

    let rowH = v.w * 0.225;

    musicMaxScroll = max(
        0,
        songs.length * rowH - area.h
    );

    musicScroll = constrain(
        musicScroll,
        0,
        musicMaxScroll
    );

    push();

    drawingContext.save();
    drawingContext.beginPath();

    drawingContext.rect(
        area.x,
        area.y,
        area.w,
        area.h
    );

    drawingContext.clip();

    if (!songs.length) {
        musicText(
            v,
            "No songs found",
            0.5,
            0.5,
            0.05,
            150,
            CENTER
        );
    }

    for (let i = 0; i < songs.length; i++) {
        let song = songs[i];

        let y =
            area.y +
            i * rowH -
            musicScroll;

        if (
            y + rowH < area.y ||
            y > area.y + area.h
        ) {
            continue;
        }

        let hover =
            musicHoverRect(
                area.x,
                y,
                area.w,
                rowH
            ) &&
            musicHoverRect(
                area.x,
                area.y,
                area.w,
                area.h
            );

        if (hover) {
            cursor(HAND);

            push();

            rectMode(CORNER);

            noStroke();
            fill(255, 13);

            rect(
                area.x,
                y,
                area.w,
                rowH
            );

            pop();
        }

        let coverSize = rowH * 0.76;

        drawMusicCover(
            area.x + coverSize / 2,
            y + rowH / 2,
            coverSize
        );

        push();

        textFont("Arial");
        textStyle(NORMAL);

        textAlign(LEFT, CENTER);

        noStroke();

        let tx =
            area.x +
            coverSize +
            v.w * 0.04;

        textSize(v.w * 0.048);
        fill(235);

        text(
            musicShortText(
                song.title,
                v.w * 0.59
            ),
            tx,
            y + rowH * 0.35
        );

        textSize(v.w * 0.035);
        fill(145);

        text(
            musicShortText(
                song.artist,
                v.w * 0.59
            ),
            tx,
            y + rowH * 0.67
        );

        textAlign(RIGHT, CENTER);

        textSize(v.w * 0.05);

        fill(155);

        text(
            song.type === "online" ? "☁" : "↓",

            area.x + area.w - v.w * 0.015,
            y + rowH * 0.5
        );

        stroke(48);
        strokeWeight(0.5);

        line(
            tx,
            y + rowH,
            area.x + area.w,
            y + rowH
        );

        pop();
    }

    drawingContext.restore();

    pop();

    if (musicMaxScroll > 0) {
        let barH = max(
            v.h * 0.04,

            area.h * area.h /
            (area.h + musicMaxScroll)
        );

        let barY =
            area.y +
            musicScroll / musicMaxScroll *
            (area.h - barH);

        push();

        rectMode(CORNER);
        noStroke();

        fill(130);

        rect(
            v.x + v.w * 0.976,
            barY,
            v.w * 0.008,
            barH,
            3
        );

        pop();
    }
}

function showMusicNotice(content) {
    musicNotice = content;
    musicNoticeStart = millis();
}

function drawMusicNotice(v) {
    if (!musicNotice) return;

    let elapsed = millis() - musicNoticeStart;

    if (elapsed >= musicNoticeDuration) {
        musicNotice = "";
        return;
    }

    let alpha = 240 * min(
        constrain(elapsed / 180, 0, 1),

        constrain(
            (musicNoticeDuration - elapsed) / 350,
            0,
            1
        )
    );

    push();

    rectMode(CORNER);

    noStroke();
    fill(30, alpha);

    rect(
        v.x + v.w * 0.08,
        v.y + v.h * 0.72,
        v.w * 0.84,
        v.h * 0.095,
        v.w * 0.035
    );

    textFont("Arial");
    textSize(v.w * 0.046);

    textAlign(CENTER, CENTER);

    fill(235, alpha);

    text(
        musicNotice,

        v.x + v.w * 0.13,
        v.y + v.h * 0.725,

        v.w * 0.74,
        v.h * 0.085
    );

    pop();
}

function openMusicSong(song) {
    stopMusicPlayback();

    musicSelected = song;

    musicPage = "player";

    musicCurrentTime = 0;
    musicDuration = 0;

    musicNotice = "";

    if (musicSearchInput) {
        musicSearchInput.blur();
        musicSearchInput.style.display = "none";
    }

    playButtonSound();

    if (song.type === "online") {
        showMusicNotice(
            "No Internet Connection"
        );
    }
}

function stopMusicPlayback() {
    musicAudioSession++;

    if (musicPlayer) {
        try {
            musicPlayer.stop();
            musicPlayer.dispose();
        } catch (error) {
            console.error(error);
        }
    }

    musicPlayer = null;

    musicPlaying = false;
    musicLoading = false;

    musicCurrentTime = 0;
    musicDuration = 0;
    musicStartedAt = 0;
}

function getMusicCurrentTime() {
    if (musicPlaying) {
        return constrain(
            musicCurrentTime +
            Tone.now() -
            musicStartedAt,

            0,
            musicDuration
        );
    }

    return musicCurrentTime;
}

async function playSelectedMusic() {
    if (
        !musicSelected ||
        musicLoading ||
        musicPlaying
    ) {
        return;
    }

    if (musicSelected.type === "online") {
        showMusicNotice(
            "This song is not available offline."
        );

        return;
    }

    let song = musicSelected;
    let session = ++musicAudioSession;

    musicLoading = true;

    try {
        await Tone.start();

        if (
            session !== musicAudioSession ||
            !musicActive
        ) {
            return;
        }

        if (!musicPlayer) {
            let player = new Tone.Player({
                loop: false,
                volume: -8
            }).connect(
                getSettingPhoneAudioBus()
            );

            musicPlayer = player;

            await player.load(
                "./assets/playlist/" +
                encodeURIComponent(song.file)
            );

            if (
                session !== musicAudioSession ||
                musicPlayer !== player ||
                !musicActive
            ) {
                return;
            }

            musicDuration =
                player.buffer.duration;
        }

        if (
            musicCurrentTime >=
            musicDuration - 0.05
        ) {
            musicCurrentTime = 0;
        }

        musicPlayer.start(
            Tone.now(),
            musicCurrentTime
        );

        musicStartedAt = Tone.now();

        musicPlaying = true;

        if (song.type === "corrupted") {
            musicGlitchStart = millis();

            showMusicNotice(
                "Audio file corrupted."
            );
        }

    } catch (error) {
        console.error(error);

        if (session === musicAudioSession) {
            stopMusicPlayback();

            showMusicNotice(
                "Unable to load this song."
            );
        }

    } finally {
        if (session === musicAudioSession) {
            musicLoading = false;
        }
    }
}

function pauseSelectedMusic() {
    if (!musicPlayer || !musicPlaying) {
        return;
    }

    musicCurrentTime = getMusicCurrentTime();

    musicPlaying = false;

    try {
        musicPlayer.stop();
    } catch (error) {
        console.error(error);
    }
}

function toggleSelectedMusic() {
    if (musicPlaying) {
        pauseSelectedMusic();
    } else {
        playSelectedMusic();
    }
}

function updateMusicPlayback() {
    if (
        musicPlaying &&
        musicDuration > 0 &&
        getMusicCurrentTime() >=
        musicDuration - 0.025
    ) {
        musicPlaying = false;
        musicCurrentTime = 0;
    }
}

function formatMusicTime(seconds) {
    let total = max(
        0,
        floor(seconds || 0)
    );

    let m = floor(total / 60);
    let s = total % 60;

    return m + ":" +
        String(s).padStart(2, "0");
}

function drawMusicProgress(v) {
    let x1 = v.x + v.w * 0.10;
    let x2 = v.x + v.w * 0.90;

    let y = v.y + v.h * 0.58;

    let progress =
        musicDuration > 0

            ? getMusicCurrentTime() /
                musicDuration

            : 0;

    progress = constrain(progress, 0, 1);

    let knobX = lerp(
        x1,
        x2,
        progress
    );

    push();

    strokeCap(ROUND);

    stroke(65);

    strokeWeight(
        max(2, v.w * 0.012)
    );

    line(
        x1,
        y,
        x2,
        y
    );

    stroke(220);

    line(
        x1,
        y,
        knobX,
        y
    );

    noStroke();
    fill(235);

    circle(
        knobX,
        y,
        v.w * 0.035
    );

    pop();

    musicText(
        v,
        formatMusicTime(getMusicCurrentTime()),
        0.10,
        0.61,
        0.034,
        145
    );

    musicText(
        v,
        formatMusicTime(musicDuration),
        0.90,
        0.61,
        0.034,
        145,
        RIGHT
    );
}

function seekMusic(v) {
    if (
        !musicPlayer ||
        musicDuration <= 0
    ) {
        return;
    }

    let progress = constrain(
        map(
            mouseX,
            v.x + v.w * 0.10,
            v.x + v.w * 0.90,
            0,
            1
        ),
        0,
        0.999
    );

    let wasPlaying = musicPlaying;

    if (wasPlaying) {
        pauseSelectedMusic();
    }

    musicCurrentTime =
        progress * musicDuration;

    if (wasPlaying) {
        playSelectedMusic();
    }
}

function drawMusicPlayButton(v) {
    let cx = v.x + v.w * 0.5;

    let cy = v.y + v.h * 0.69;

    let size = v.w * 0.18;

    let hover = dist(
        mouseX,
        mouseY,
        cx,
        cy
    ) < size / 2;

    push();

    noStroke();

    fill(hover ? 250 : 215);

    circle(
        cx,
        cy,
        size
    );

    fill(25);

    if (musicPlaying) {
        rectMode(CENTER);

        rect(
            cx - size * 0.12,
            cy,
            size * 0.10,
            size * 0.35,
            1
        );

        rect(
            cx + size * 0.12,
            cy,
            size * 0.10,
            size * 0.35,
            1
        );

    } else {
        triangle(
            cx - size * 0.11,
            cy - size * 0.20,

            cx - size * 0.11,
            cy + size * 0.20,

            cx + size * 0.22,
            cy
        );
    }

    pop();

    if (hover) {
        cursor(HAND);
    }
}

function drawMusicPlayer(v) {
    if (!musicSelected) return;

    let backHover = musicHover(
        v,
        0.025,
        0.08,
        0.34,
        0.08
    );

    musicText(
        v,
        "‹ Library",
        0.045,
        0.115,
        0.045,
        backHover ? 255 : 190
    );

    if (backHover) {
        cursor(HAND);
    }

    musicText(
        v,
        "Now Playing",
        0.65,
        0.115,
        0.05,
        220,
        CENTER,
        true
    );

    drawMusicDivider(v, 0.165);

    let coverSize = min(
        v.w * 0.60,
        v.h * 0.25
    );

    drawMusicCover(
        v.x + v.w * 0.5,
        v.y + v.h * 0.31,
        coverSize,
        true
    );

    push();

    textFont("Arial");
    textStyle(BOLD);
    textAlign(CENTER, CENTER);

    let size = v.w * 0.063;

    textSize(size);

    while (
        textWidth(musicSelected.title) >
        v.w * 0.88 &&
        size > v.w * 0.031
    ) {
        size -= 0.3;
        textSize(size);
    }

    noStroke();
    fill(235);

    text(
        musicSelected.title,
        v.x + v.w * 0.5,
        v.y + v.h * 0.47
    );

    pop();

    musicText(
        v,
        musicSelected.artist,
        0.5,
        0.515,
        0.04,
        155,
        CENTER
    );

    if (musicLoading) {
        musicText(
            v,
            "Loading...",
            0.5,
            0.55,
            0.032,
            155,
            CENTER
        );
    }

    drawMusicProgress(v);
    drawMusicPlayButton(v);

    let lyricsHover = musicHover(
        v,
        0.05,
        0.75,
        0.32,
        0.08
    );

    musicText(
        v,
        "Lyrics",
        0.21,
        0.79,
        0.046,
        lyricsHover ? 255 : 180,
        CENTER
    );

    let selectHover = musicHover(
        v,
        0.40,
        0.75,
        0.55,
        0.08
    );

    musicText(
        v,
        "Select This Song",
        0.675,
        0.79,
        0.043,
        selectHover ? 255 : 200,
        CENTER,
        true
    );

    if (lyricsHover || selectHover) {
        cursor(HAND);
    }

    musicText(
        v,
        "Attempts Remaining: " + musicAttempts,
        0.5,
        0.865,
        0.039,
        150,
        CENTER
    );
}

function drawMusicLyrics(v) {
    let backHover = musicHover(
        v,
        0.025,
        0.08,
        0.33,
        0.08
    );

    musicText(
        v,
        "‹ Player",
        0.045,
        0.115,
        0.045,
        backHover ? 255 : 190
    );

    musicText(
        v,
        "Lyrics",
        0.63,
        0.115,
        0.075,
        235,
        CENTER,
        true
    );

    if (backHover) {
        cursor(HAND);
    }

    drawMusicDivider(v, 0.175);

    if (!musicSelected) return;

    if (musicSelected.type === "correct") {
        let lyrics = [
            "Twinkle, twinkle, little star,",
            "How I wonder what you are!",
            "Up above the world so high,",
            "Like a diamond in the sky.",
            "Twinkle, twinkle, little star,",
            "How I wonder what you are!"
        ];

        for (let i = 0; i < lyrics.length; i++) {
            musicText(
                v,
                lyrics[i],
                0.5,
                0.30 + i * 0.075,
                0.045,
                225,
                CENTER
            );
        }

        musicText(
            v,
            "A song from long ago...",
            0.5,
            0.81,
            0.042,
            135,
            CENTER
        );

    } else if (
        musicSelected.type === "corrupted"
    ) {
        let lines = [
            "I can hear you.",
            "Don't turn around.",
            "You are still here.",
            "You cannot wake up."
        ];

        for (let i = 0; i < lines.length; i++) {
            musicText(
                v,
                lines[i],
                0.5 + random(-0.012, 0.012),
                0.35 + i * 0.10,
                0.055,
                175,
                CENTER
            );
        }

    } else if (
        musicSelected.type === "normal"
    ) {
        musicText(
            v,
            "Instrumental",
            0.5,
            0.43,
            0.06,
            220,
            CENTER
        );

        musicText(
            v,
            "No lyrics available.",
            0.5,
            0.51,
            0.043,
            145,
            CENTER
        );

    } else {
        musicText(
            v,
            "No Internet Connection",
            0.5,
            0.43,
            0.052,
            220,
            CENTER
        );

        musicText(
            v,
            "Unable to load lyrics.",
            0.5,
            0.51,
            0.043,
            145,
            CENTER
        );
    }
}

function drawMusicConfirmation(v) {
    push();

    rectMode(CORNER);

    noStroke();

    fill(0, 210);

    rect(
        v.x,
        v.y + v.h * 0.065,
        v.w,
        v.h * 0.835
    );

    fill(35);

    rect(
        v.x + v.w * 0.06,
        v.y + v.h * 0.28,
        v.w * 0.88,
        v.h * 0.37,
        v.w * 0.04
    );

    pop();

    musicText(
        v,
        "Choose this song?",
        0.5,
        0.34,
        0.065,
        240,
        CENTER,
        true
    );

    musicText(
        v,
        "You have " + musicAttempts + " attempts left.",
        0.5,
        0.43,
        0.04,
        175,
        CENTER
    );

    musicText(
        v,
        "Choose carefully.",
        0.5,
        0.48,
        0.043,
        175,
        CENTER
    );

    let cancelHover = musicHover(
        v,
        0.08,
        0.54,
        0.40,
        0.08
    );

    let confirmHover = musicHover(
        v,
        0.52,
        0.54,
        0.40,
        0.08
    );

    musicText(
        v,
        "Cancel",
        0.28,
        0.58,
        0.05,
        cancelHover ? 255 : 170,
        CENTER
    );

    musicText(
        v,
        "Confirm",
        0.72,
        0.58,
        0.05,
        confirmHover ? 255 : 215,
        CENTER,
        true
    );

    if (cancelHover || confirmHover) {
        cursor(HAND);
    }
}

function confirmMusicSelection() {
    musicConfirmOpen = false;

    if (!musicSelected) return;

    if (musicSelected.type === "online") {
        showMusicNotice(
            "This song is not available offline."
        );

        return;
    }

    if (musicSelected.type === "correct") {
        startMusicSuccess();
        return;
    }

    musicAttempts = max(
        0,
        musicAttempts - 1
    );

    stopMusicPlayback();

    if (musicAttempts <= 0) {
        startMusicDeath();
        return;
    }

    musicGlitchStart = millis();

    showMusicNotice(
        "Wrong song. " +
        musicAttempts +
        " attempts left."
    );

    if (typeof playMonsterGrowl === "function") {
        playMonsterGrowl(
            "music",
            -6,
            0.85,
            false,
            true
        );
    }
}

function drawMusicGlitch(v) {
    if (!musicGlitchStart) return;

    let elapsed = millis() - musicGlitchStart;

    if (elapsed >= musicGlitchDuration) {
        musicGlitchStart = 0;
        return;
    }

    let strength = 1 -
        elapsed / musicGlitchDuration;

    push();

    rectMode(CORNER);
    noStroke();

    for (let i = 0; i < 8; i++) {
        fill(
            random(80, 230),
            random(10, 80) * strength
        );

        rect(
            v.x,
            v.y + random(0, v.h),
            v.w,
            random(1, 8)
        );
    }

    pop();
}

function startMusicDeath() {
    stopMusicPlayback();

    removeMusicSearchInput();

    musicPage = "death";

    musicEndingTime = millis();

    stopBatterySystem();

    saveGame("story");

    if (typeof stopMonsterGrowl === "function") {
        stopMonsterGrowl();
    }

    if (typeof stopStoryAudio === "function") {
        stopStoryAudio();
    }

    if (
        typeof gameDeathSound !== "undefined" &&
        gameDeathSound?.loaded
    ) {
        try {
            gameDeathSound.start();
        } catch (error) {
            console.error(error);
        }
    }
}

function drawMusicDeath() {
    background(0);

    let elapsed = millis() - musicEndingTime;

    if (elapsed < 1500) return;

    let alpha = constrain(
        (elapsed - 1500) / 1800,
        0,
        1
    ) * 255;

    push();

    textFont(titleFont);
    textStyle(NORMAL);

    textAlign(CENTER, CENTER);

    textSize(
        min(width * 0.13, 150)
    );

    noStroke();

    fill(225, alpha);

    text(
        "YOU DIED",
        width / 2,
        height * 0.42
    );

    textFont(bodyFont);

    textSize(
        min(width * 0.026, 28)
    );

    fill(155, alpha);

    text(
        "You couldn't remember the melody.",
        width / 2,
        height * 0.56
    );

    if (elapsed >= 3300) {
        let hover = insideButton(
            width / 2,
            height * 0.73,
            300,
            60
        );

        fill(hover ? 255 : 170);

        text(
            "RESTART",
            width / 2,
            height * 0.73
        );

        if (hover) {
            cursor(HAND);
        }
    }

    pop();
}

function startMusicSuccess() {
    stopMusicPlayback();

    removeMusicSearchInput();

    musicSuccess = true;

    musicPage = "success";

    musicEndingTime = millis();

    stopBatterySystem();

    if (typeof stopMonsterGrowl === "function") {
        stopMonsterGrowl();
    }

    if (typeof stopStoryAudio === "function") {
        stopStoryAudio();
    }

    if (typeof startEnding === "function") {
        startEnding();

    } else {
        startMusicTemporaryEnding();
    }
}

let musicTemporaryEndingPlayer = null;

async function startMusicTemporaryEnding() {
    try {
        await Tone.start();

        musicTemporaryEndingPlayer = new Tone.Player({
            loop: true,
            volume: -6
        }).toDestination();

        let player = musicTemporaryEndingPlayer;

        await player.load(
            "./assets/playlist/star.mp3"
        );

        if (
            musicTemporaryEndingPlayer === player &&
            musicSuccess
        ) {
            player.start();
        }

    } catch (error) {
        console.error(error);
    }
}

function stopMusicTemporaryEnding() {
    if (!musicTemporaryEndingPlayer) return;

    try {
        musicTemporaryEndingPlayer.stop();
        musicTemporaryEndingPlayer.dispose();
    } catch (error) {
        console.error(error);
    }

    musicTemporaryEndingPlayer = null;
}

function drawMusicTemporaryEnding() {
    let elapsed = millis() - musicEndingTime;

    let progress = constrain(
        elapsed / 6500,
        0,
        1
    );

    background(
        lerp(0, 255, progress)
    );

    if (elapsed >= 6500) {
        push();

        textFont(bodyFont);
        textSize(
            min(width * 0.025, 28)
        );

        textAlign(CENTER, CENTER);

        noStroke();
        fill(55);

        text(
            "I remember now...",
            width / 2,
            height * 0.48
        );

        textSize(
            min(width * 0.022, 24)
        );

        text(
            "BACK TO MENU",
            width / 2,
            height * 0.72
        );

        if (
            insideButton(
                width / 2,
                height * 0.72,
                300,
                60
            )
        ) {
            cursor(HAND);
        }

        pop();
    }
}

function isMusicLocked() {
    return (
        musicPage === "death" ||
        musicPage === "success"
    );
}

function drawMusicFullScreen() {
    if (!musicActive) return false;

    if (musicPage === "death") {
        drawMusicDeath();
        return true;
    }

    if (musicPage === "success") {
        drawMusicTemporaryEnding();
        return true;
    }

    return false;
}

function drawMusicScreen(p) {
    if (!musicActive) return;

    let v = getMusicLayout(p);

    updateMusicPlayback();

    drawMusicBackground(v);

    if (musicPage === "library") {
        drawMusicLibrary(v);

    } else if (musicPage === "player") {
        drawMusicPlayer(v);

    } else if (musicPage === "lyrics") {
        drawMusicLyrics(v);
    }

    drawMusicGlitch(v);

    if (musicConfirmOpen) {
        drawMusicConfirmation(v);
    }

    drawMusicNotice(v);
}

function musicMousePressed(p) {
    if (!musicActive) return;

    if (musicPage === "death") {
        if (
            millis() - musicEndingTime >= 3300 &&
            insideButton(
                width / 2,
                height * 0.73,
                300,
                60
            )
        ) {
            resetMusicProgress();
            restartGameAfterDeath();
        }

        return;
    }

    if (musicPage === "success") {
        if (
            millis() - musicEndingTime >= 6500 &&
            insideButton(
                width / 2,
                height * 0.72,
                300,
                60
            )
        ) {
            stopMusicTemporaryEnding();

            saveGame("story");

            resetMusicProgress();

            closePhoneApp();

            gameState = "menu";

            updateMenuMusic();
        }

        return;
    }

    if (!p) return;

    let v = getMusicLayout(p);

    if (musicConfirmOpen) {
        if (
            musicHover(
                v,
                0.08,
                0.54,
                0.40,
                0.08
            )
        ) {
            musicConfirmOpen = false;

            playButtonSound();

            return;
        }

        if (
            musicHover(
                v,
                0.52,
                0.54,
                0.40,
                0.08
            )
        ) {
            playButtonSound();

            confirmMusicSelection();

            return;
        }

        return;
    }

    if (musicPage === "library") {
        if (
            musicHover(
                v,
                0.045,
                0.235,
                0.43,
                0.065
            )
        ) {
            musicTab = "all";
            musicScroll = 0;

            playButtonSound();

            return;
        }

        if (
            musicHover(
                v,
                0.52,
                0.235,
                0.43,
                0.065
            )
        ) {
            musicTab = "downloaded";
            musicScroll = 0;

            playButtonSound();

            return;
        }

        let area = getMusicListArea(v);

        if (
            musicHoverRect(
                area.x,
                area.y,
                area.w,
                area.h
            )
        ) {
            let songs = getMusicFilteredSongs();

            let rowH = v.w * 0.225;

            let index = floor(
                (
                    mouseY -
                    area.y +
                    musicScroll
                ) / rowH
            );

            if (songs[index]) {
                openMusicSong(songs[index]);
            }
        }

        return;
    }

    if (musicPage === "player") {
        if (
            musicHover(
                v,
                0.025,
                0.08,
                0.34,
                0.08
            )
        ) {
            stopMusicPlayback();

            musicPage = "library";

            musicNotice = "";

            playButtonSound();

            return;
        }

        if (
            musicHover(
                v,
                0.06,
                0.55,
                0.88,
                0.055
            )
        ) {
            musicDraggingProgress = true;

            seekMusic(v);

            return;
        }

        if (
            dist(
                mouseX,
                mouseY,
                v.x + v.w * 0.5,
                v.y + v.h * 0.69
            ) < v.w * 0.11
        ) {
            toggleSelectedMusic();

            return;
        }

        if (
            musicHover(
                v,
                0.05,
                0.75,
                0.32,
                0.08
            )
        ) {
            musicPage = "lyrics";

            musicNotice = "";

            playButtonSound();

            return;
        }

        if (
            musicHover(
                v,
                0.40,
                0.75,
                0.55,
                0.08
            )
        ) {
            if (
                musicSelected?.type === "online"
            ) {
                showMusicNotice(
                    "This song is not available offline."
                );

                return;
            }

            musicConfirmOpen = true;

            playButtonSound();

            return;
        }
    }

    if (musicPage === "lyrics") {
        if (
            musicHover(
                v,
                0.025,
                0.08,
                0.33,
                0.08
            )
        ) {
            musicPage = "player";

            playButtonSound();
        }
    }
}

function musicMouseDragged(p) {
    if (
        !musicActive ||
        !musicDraggingProgress ||
        musicPage !== "player" ||
        !p
    ) {
        return;
    }

    seekMusic(
        getMusicLayout(p)
    );
}

function musicMouseReleased() {
    musicDraggingProgress = false;
}

function musicMouseWheel(p, event) {
    if (
        !musicActive ||
        musicPage !== "library" ||
        musicConfirmOpen ||
        !p
    ) {
        return;
    }

    let v = getMusicLayout(p);

    let area = getMusicListArea(v);

    if (
        musicHoverRect(
            area.x,
            area.y,
            area.w,
            area.h
        )
    ) {
        let delta = Number(
            event.deltaY ??
            event.delta ??
            0
        ) || 0;

        musicScroll = constrain(
            musicScroll + delta * 0.6,
            0,
            musicMaxScroll
        );

        return false;
    }
}

window.addEventListener(
    "pagehide",
    () => {
        stopMusicBranch();
        stopMusicTemporaryEnding();
    }
);

phoneBranchHandlers.music = {
    start: startMusicBranch,
    draw: drawMusicScreen,
    drawFullScreen: drawMusicFullScreen,
    click: musicMousePressed,
    drag: musicMouseDragged,
    release: musicMouseReleased,
    wheel: musicMouseWheel,
    locked: isMusicLocked,
    stop: stopMusicBranch
};