let photosActive = false;
let photosPage = "library";

let photosScroll = 0;
let photosMaxScroll = 0;
let photosSelectedIndex = 0;

let photosImages = {};
let photosGrayImages = {};
let photosLoading = {};
let photosFailed = {};

let photosData = [
    {
        file: "medical bills.png",
        date: "December 16, 2026",
        group: "December 2026"
    },
    {
        file: "desktop.png",
        date: "December 12, 2026",
        group: "December 2026"
    },
    {
        file: "noodle.png",
        date: "December 8, 2026",
        group: "December 2026"
    },
    {
        file: "thick_jacket.png",
        date: "December 6, 2026",
        group: "December 2026"
    },
    {
        file: "mom_dog.png",
        date: "December 5, 2026",
        group: "December 2026"
    },
    {
        file: "bill.png",
        date: "December 1, 2026",
        group: "December 2026"
    },
    {
        file: "city (5).png",
        date: "November 2, 2026",
        group: "November 2026"
    },
    {
        file: "city (4).png",
        date: "October 24, 2026",
        group: "October 2026"
    },
    {
        file: "city (3).png",
        date: "October 16, 2026",
        group: "October 2026"
    },
    {
        file: "eating.png",
        date: "October 4, 2026",
        group: "October 2026"
    },
    {
        file: "city (2).png",
        date: "September 27, 2026",
        group: "September 2026"
    },
    {
        file: "city (1).png",
        date: "September 13, 2026",
        group: "September 2026"
    },
    {
        file: "graduation.png",
        date: "June 20, 2025",
        group: "June 2025"
    },
    {
        file: "birthday.png",
        date: "May 18, 2025",
        group: "May 2025"
    }
];

function loadPhotosAssets() {
    for (let photo of photosData) {
        let file = photo.file;

        if (
            photosImages[file] ||
            photosLoading[file] ||
            photosFailed[file]
        ) {
            continue;
        }

        photosLoading[file] = true;

        loadImage(
            "./assets/photos/" + encodeURIComponent(file),

            img => {
                photosImages[file] = img;

                let grayImage = img.get();

                grayImage.filter(GRAY);

                photosGrayImages[file] = grayImage;

                photosLoading[file] = false;
            },

            error => {
                photosLoading[file] = false;
                photosFailed[file] = true;

                console.error(
                    "Photo failed:",
                    file,
                    error
                );
            }
        );
    }
}

function startPhotosBranch() {
    photosActive = true;

    photosPage = "library";

    photosScroll = 0;
    photosMaxScroll = 0;

    photosSelectedIndex = 0;

    loadPhotosAssets();
}

function stopPhotosBranch() {
    photosActive = false;

    photosPage = "library";

    photosScroll = 0;
    photosMaxScroll = 0;

    photosSelectedIndex = 0;
}

function photosGetLayout(p) {
    return {
        x: p.screenX,
        y: p.screenY,
        w: p.screenW,
        h: p.screenH
    };
}

function photosText(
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

    textStyle(
        bold ? BOLD : NORMAL
    );

    textAlign(
        alignment,
        CENTER
    );

    textSize(
        v.w * size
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

function photosHover(x, y, w, h) {
    return (
        mouseX >= x &&
        mouseX <= x + w &&
        mouseY >= y &&
        mouseY <= y + h
    );
}

function drawPhotosBackground(v) {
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

function drawPhotosDivider(v, ny) {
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

function getPhotosLibraryArea(v) {
    return {
        x: v.x + v.w * 0.045,
        y: v.y + v.h * 0.205,
        w: v.w * 0.91,
        h: v.h * 0.655
    };
}

function getPhotosGrid(v) {
    let area = getPhotosLibraryArea(v);

    let gap = v.w * 0.018;

    let size = (
        area.w - gap * 2
    ) / 3;

    let headerHeight =
        v.w * 0.115;

    let groupGap =
        v.w * 0.065;

    let y = 0;

    let groups = [];

    for (let i = 0; i < photosData.length; i++) {
        let photo = photosData[i];

        let group = groups.find(
            g => g.name === photo.group
        );

        if (!group) {
            group = {
                name: photo.group,
                items: []
            };

            groups.push(group);
        }

        group.items.push({
            photo,
            index: i
        });
    }

    let items = [];
    let headers = [];

    for (let group of groups) {
        headers.push({
            name: group.name,
            x: area.x,
            y: area.y + y - photosScroll
        });

        y += headerHeight;

        for (
            let i = 0;
            i < group.items.length;
            i++
        ) {
            let col = i % 3;

            let row = Math.floor(i / 3);

            let item = group.items[i];

            items.push({
                photo: item.photo,
                index: item.index,

                x:
                    area.x +
                    col * (size + gap),

                y:
                    area.y +
                    y +
                    row * (size + gap) -
                    photosScroll,

                w: size,
                h: size
            });
        }

        let rows = Math.ceil(
            group.items.length / 3
        );

        y += rows * size;

        y += Math.max(
            0,
            rows - 1
        ) * gap;

        y += groupGap;
    }

    photosMaxScroll = Math.max(
        0,
        y - area.h
    );

    return {
        area,
        items,
        headers
    };
}

function drawPhotosImage(
    img,
    x,
    y,
    w,
    h,
    cover = true
) {
    if (!img || !img.width) {
        return;
    }

    let ratio = cover

        ? Math.max(
            w / img.width,
            h / img.height
        )

        : Math.min(
            w / img.width,
            h / img.height
        );

    let imageW = img.width * ratio;

    let imageH = img.height * ratio;

    push();

    drawingContext.save();
    drawingContext.beginPath();

    drawingContext.rect(
        x,
        y,
        w,
        h
    );

    drawingContext.clip();

    imageMode(CENTER);

    noTint();

    image(
        img,

        x + w / 2,
        y + h / 2,

        imageW,
        imageH
    );

    drawingContext.restore();

    pop();
}

function drawPhotoPlaceholder(
    x,
    y,
    w,
    h,
    file
) {
    push();

    rectMode(CORNER);

    noStroke();
    fill(40);

    rect(
        x,
        y,
        w,
        h
    );

    textFont("Arial");
    textStyle(NORMAL);

    textAlign(CENTER, CENTER);

    textSize(w * 0.09);

    fill(140);

    text(
        photosFailed[file]
            ? "Unavailable"
            : "Loading...",

        x + w / 2,
        y + h / 2
    );

    pop();
}

function drawPhotosLibrary(v) {
    photosText(
        v,
        "Photos",
        0.06,
        0.115,
        0.09,
        245,
        LEFT,
        true
    );

    photosText(
        v,
        photosData.length + " Photos",
        0.06,
        0.165,
        0.039,
        150
    );

    drawPhotosDivider(
        v,
        0.19
    );

    let grid = getPhotosGrid(v);

    let area = grid.area;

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

    for (let header of grid.headers) {
        push();

        textFont("Arial");

        textStyle(BOLD);

        textSize(v.w * 0.045);

        textAlign(LEFT, TOP);

        noStroke();

        fill(210);

        text(
            header.name,
            header.x,
            header.y
        );

        pop();
    }

    for (let item of grid.items) {
        if (
            item.y + item.h < area.y ||
            item.y > area.y + area.h
        ) {
            continue;
        }

        let img =
            photosGrayImages[item.photo.file];

        if (img) {
            drawPhotosImage(
                img,

                item.x,
                item.y,

                item.w,
                item.h,

                true
            );

        } else {
            drawPhotoPlaceholder(
                item.x,
                item.y,

                item.w,
                item.h,

                item.photo.file
            );
        }

        let hover =
            photosHover(
                item.x,
                item.y,
                item.w,
                item.h
            ) &&
            photosHover(
                area.x,
                area.y,
                area.w,
                area.h
            );

        if (hover) {
            cursor(HAND);

            push();

            rectMode(CORNER);

            noFill();

            stroke(235);
            strokeWeight(1.5);

            rect(
                item.x + 1,
                item.y + 1,

                item.w - 2,
                item.h - 2
            );

            pop();
        }
    }

    drawingContext.restore();

    pop();

    drawPhotosScrollbar(
        v,
        area
    );
}

function drawPhotosScrollbar(v, area) {
    if (photosMaxScroll <= 0) {
        return;
    }

    let barH = Math.max(
        v.h * 0.06,

        area.h *
        area.h /
        (area.h + photosMaxScroll)
    );

    let progress =
        photosScroll /
        photosMaxScroll;

    let y = area.y +
        progress *
        (area.h - barH);

    push();

    rectMode(CORNER);

    noStroke();

    fill(120, 160);

    rect(
        v.x + v.w * 0.977,
        y,
        v.w * 0.009,
        barH,
        3
    );

    pop();
}

function drawPhotosDetail(v) {
    let photo =
        photosData[photosSelectedIndex];

    if (!photo) return;

    let backHover = photosHover(
        v.x + v.w * 0.025,
        v.y + v.h * 0.08,
        v.w * 0.30,
        v.h * 0.08
    );

    photosText(
        v,
        "‹ Library",
        0.045,
        0.115,
        0.044,
        backHover ? 255 : 200
    );

    if (backHover) {
        cursor(HAND);
    }

    photosText(
        v,
        photo.date,
        0.58,
        0.115,
        0.036,
        230,
        CENTER,
        true
    );

    drawPhotosDivider(
        v,
        0.175
    );

    let x = v.x + v.w * 0.035;

    let y = v.y + v.h * 0.205;

    let w = v.w * 0.93;

    let h = v.h * 0.49;

    let img =
        photosGrayImages[photo.file];

    if (img) {
        drawPhotosImage(
            img,
            x,
            y,
            w,
            h,
            false
        );

    } else {
        drawPhotoPlaceholder(
            x,
            y,
            w,
            h,
            photo.file
        );
    }

    let previousHover = photosHover(
        v.x + v.w * 0.07,
        v.y + v.h * 0.715,
        v.w * 0.20,
        v.h * 0.08
    );

    let nextHover = photosHover(
        v.x + v.w * 0.73,
        v.y + v.h * 0.715,
        v.w * 0.20,
        v.h * 0.08
    );

    photosText(
        v,
        "‹",
        0.17,
        0.755,
        0.12,

        photosSelectedIndex > 0

            ? previousHover ? 255 : 210

            : 65,

        CENTER
    );

    photosText(
        v,
        "›",
        0.83,
        0.755,
        0.12,

        photosSelectedIndex <
        photosData.length - 1

            ? nextHover ? 255 : 210

            : 65,

        CENTER
    );

    if (
        previousHover &&
        photosSelectedIndex > 0
    ) {
        cursor(HAND);
    }

    if (
        nextHover &&
        photosSelectedIndex <
        photosData.length - 1
    ) {
        cursor(HAND);
    }

    photosText(
        v,
        (photosSelectedIndex + 1) +
        " / " +
        photosData.length,

        0.5,
        0.755,
        0.042,
        175,
        CENTER
    );

    drawPhotosFilmstrip(v);
}

function getPhotosFilmstrip(v) {
    let size = v.w * 0.135;

    let gap = v.w * 0.014;

    let center = photosSelectedIndex;

    let start = Math.max(
        0,
        center - 3
    );

    start = Math.min(
        start,

        Math.max(
            0,
            photosData.length - 6
        )
    );

    let count = Math.min(
        6,
        photosData.length
    );

    let totalW =
        count * size +
        (count - 1) * gap;

    let x =
        v.x +
        (v.w - totalW) / 2;

    let y =
        v.y +
        v.h * 0.81;

    let items = [];

    for (let i = 0; i < count; i++) {
        let index = start + i;

        if (!photosData[index]) {
            break;
        }

        items.push({
            index,

            x:
                x + i * (size + gap),

            y,

            w: size,
            h: size
        });
    }

    return items;
}

function drawPhotosFilmstrip(v) {
    let items =
        getPhotosFilmstrip(v);

    for (let item of items) {
        let photo =
            photosData[item.index];

        let img =
            photosGrayImages[photo.file];

        if (img) {
            drawPhotosImage(
                img,

                item.x,
                item.y,

                item.w,
                item.h,

                true
            );

        } else {
            push();

            rectMode(CORNER);

            noStroke();
            fill(50);

            rect(
                item.x,
                item.y,
                item.w,
                item.h
            );

            pop();
        }

        let selected =
            item.index ===
            photosSelectedIndex;

        let hover = photosHover(
            item.x,
            item.y,
            item.w,
            item.h
        );

        if (hover) {
            cursor(HAND);
        }

        if (selected || hover) {
            push();

            rectMode(CORNER);

            noFill();

            stroke(
                selected ? 255 : 170
            );

            strokeWeight(
                selected ? 2 : 1
            );

            rect(
                item.x,
                item.y,
                item.w,
                item.h
            );

            pop();
        }
    }
}

function drawPhotosScreen(p) {
    if (!photosActive) return;

    let v = photosGetLayout(p);

    drawPhotosBackground(v);

    if (photosPage === "library") {
        drawPhotosLibrary(v);

    } else if (photosPage === "detail") {
        drawPhotosDetail(v);
    }
}

function photosMousePressed(p) {
    if (
        !photosActive ||
        !p
    ) {
        return;
    }

    let v = photosGetLayout(p);

    if (photosPage === "library") {
        let grid = getPhotosGrid(v);

        let area = grid.area;

        if (
            !photosHover(
                area.x,
                area.y,
                area.w,
                area.h
            )
        ) {
            return;
        }

        for (let item of grid.items) {
            if (
                photosHover(
                    item.x,
                    item.y,
                    item.w,
                    item.h
                )
            ) {
                photosSelectedIndex =
                    item.index;

                photosPage = "detail";

                playButtonSound();

                return;
            }
        }

    } else if (photosPage === "detail") {
        if (
            photosHover(
                v.x + v.w * 0.025,
                v.y + v.h * 0.08,
                v.w * 0.30,
                v.h * 0.08
            )
        ) {
            photosPage = "library";

            playButtonSound();

            return;
        }

        if (
            photosHover(
                v.x + v.w * 0.07,
                v.y + v.h * 0.715,
                v.w * 0.20,
                v.h * 0.08
            )
        ) {
            photosPrevious();

            return;
        }

        if (
            photosHover(
                v.x + v.w * 0.73,
                v.y + v.h * 0.715,
                v.w * 0.20,
                v.h * 0.08
            )
        ) {
            photosNext();

            return;
        }

        let items =
            getPhotosFilmstrip(v);

        for (let item of items) {
            if (
                photosHover(
                    item.x,
                    item.y,
                    item.w,
                    item.h
                )
            ) {
                photosSelectedIndex =
                    item.index;

                playButtonSound();

                return;
            }
        }
    }
}

function photosPrevious() {
    if (
        photosSelectedIndex <= 0
    ) {
        return;
    }

    photosSelectedIndex--;

    playButtonSound();
}

function photosNext() {
    if (
        photosSelectedIndex >=
        photosData.length - 1
    ) {
        return;
    }

    photosSelectedIndex++;

    playButtonSound();
}

function photosMouseWheel(p, event) {
    if (
        !photosActive ||
        photosPage !== "library" ||
        !p
    ) {
        return;
    }

    let v = photosGetLayout(p);

    let area = getPhotosLibraryArea(v);

    if (
        photosHover(
            area.x,
            area.y,
            area.w,
            area.h
        )
    ) {
        let delta =
            Number(
                event.deltaY ??
                event.delta ??
                0
            ) || 0;

        photosScroll = constrain(
            photosScroll + delta * 0.6,

            0,
            photosMaxScroll
        );

        return false;
    }
}

window.addEventListener(
    "keydown",

    event => {
        if (
            !photosActive ||
            gameState !== "phone" ||
            phonePage !== "photos" ||
            photosPage !== "detail"
        ) {
            return;
        }

        if (event.code === "ArrowLeft") {
            photosPrevious();

            event.preventDefault();
        }

        if (event.code === "ArrowRight") {
            photosNext();

            event.preventDefault();
        }
    }
);

phoneBranchHandlers.photos = {
    start: startPhotosBranch,
    draw: drawPhotosScreen,
    click: photosMousePressed,
    wheel: photosMouseWheel,
    stop: stopPhotosBranch
};