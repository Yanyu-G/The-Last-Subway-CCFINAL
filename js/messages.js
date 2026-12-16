
let msgActive = false;
let msgPage = "inbox";
let msgSelectedContact = null;

let msgScroll = 0;
let msgScrollMax = 0;
let msgInboxScroll = 0;

let msgDraft = "";
let msgInputFocused = false;
let msgInputElement = null;

let msgDragging = false;
let msgDragMoved = false;
let msgDragStartY = 0;
let msgDragStartScroll = 0;

let msgUnread = new Set(["mom"]);

let msgImageFolder = "./assets/image_messages/";
let msgImageCache = {};
let msgUserReplies = {};

let msgSendDelay = 1100;
let msgMaxLength = 500;

let msgColors = {
    background: 17,
    incoming: 48,
    outgoing: 94,
    text: 235,
    secondary: 145,
    divider: 55,
    error: [211, 100, 100]
};

function makeMessage(
    date,
    time,
    sender,
    content,
    photo = null
) {
    return {
        date,
        time,
        sender,
        content,
        photo,
        failed: false
    };
}


let msgContacts = [
    {
        id: "mom",
        name: "Mom",
        initials: "M",

        messages: [
            makeMessage(
                "12/05",
                "2:14 PM",
                "Mom",
                "",
                {
                    file: "mom_dog.png",
                    description: "A little brown dog in a yellow sweater, nose almost touching the camera."
                }
            ),

            makeMessage(
                "12/05",
                "2:15 PM",
                "Mom",
                "This is the best one I got. He kept sniffing my phone."
            ),

            makeMessage(
                "12/05",
                "3:06 PM",
                "You",
                "All nose 😂 Whose dog is that?"
            ),

            makeMessage(
                "12/05",
                "3:18 PM",
                "Mom",
                "He belongs to the lady down the hall. Her daughter brought him in to visit."
            ),

            makeMessage(
                "12/05",
                "3:19 PM",
                "Mom",
                "Took her twenty minutes to get that sweater on him, apparently."
            ),

            makeMessage(
                "12/05",
                "4:42 PM",
                "You",
                "He’s dressed warmer than I am. Just went out for coffee in a hoodie. When did it get this cold??"
            ),

            makeMessage(
                "12/05",
                "5:10 PM",
                "Mom",
                "Is it that cold already? I haven’t had a chance to get outside lately. It does look pretty gray out my window."
            ),

            makeMessage(
                "12/05",
                "5:11 PM",
                "Mom",
                "Wear that thick jacket tomorrow, okay?"
            ),

            makeMessage(
                "12/06",
                "9:32 AM",
                "You",
                "Happy now?",
                {
                    file: "thick_jacket.png",
                    description: "Elevator mirror photo, wearing the thick jacket."
                }
            ),

            makeMessage(
                "12/06",
                "10:07 AM",
                "Mom",
                "Reacted ❤️ to your photo."
            ),

            makeMessage(
                "12/08",
                "12:16 PM",
                "You",
                "",
                {
                    file: "noodle.png",
                    description: "Leftover chicken Alfredo in a lunch container."
                }
            ),

            makeMessage(
                "12/08",
                "12:43 PM",
                "Mom",
                "Is that the pasta you made last night?"
            ),

            makeMessage(
                "12/08",
                "12:46 PM",
                "You",
                "Yeah. Tipped the container over and the whole thing came out in one piece lol"
            ),

            makeMessage(
                "12/08",
                "12:48 PM",
                "Mom",
                "Add a splash of milk before you heat it up."
            ),

            makeMessage(
                "12/08",
                "1:27 PM",
                "You",
                "Found some by the coffee machine. That actually worked."
            ),

            makeMessage(
                "12/11",
                "4:20 PM",
                "Mom",
                "How’d it go with that thing you stayed up working on?"
            ),

            makeMessage(
                "12/11",
                "6:35 PM",
                "You",
                "My boss wants me to change the first page again."
            ),

            makeMessage(
                "12/11",
                "6:51 PM",
                "Mom",
                "The one with the big blue letters?"
            ),

            makeMessage(
                "12/11",
                "7:08 PM",
                "You",
                "Yeah lol. How do you remember that?"
            ),

            makeMessage(
                "12/11",
                "7:12 PM",
                "Mom",
                "You sent me three versions. I liked the second one."
            ),

            makeMessage(
                "12/12",
                "10:34 AM",
                "You",
                "You’ll never guess which one he wants back."
            ),

            makeMessage(
                "12/12",
                "11:02 AM",
                "Mom",
                "Should’ve asked me first 😂"
            ),

            makeMessage(
                "12/16",
                "3:12 PM",
                "Mom",
                "Next time you visit, can you bring the long charging cable?"
            ),

            makeMessage(
                "12/16",
                "5:44 PM",
                "You",
                "The white one by your bed?"
            ),

            makeMessage(
                "12/16",
                "6:03 PM",
                "Mom",
                "That’s the one. The nurse plugged my phone in for me, but the cord barely reaches."
            ),

            makeMessage(
                "12/16",
                "8:26 PM",
                "You",
                "Found it. It’s in my bag."
            ),

            makeMessage(
                "12/17",
                "8:12 AM",
                "Mom",
                "Morning ☀️"
            ),

            makeMessage(
                "12/17",
                "9:01 AM",
                "You",
                "Morning! Almost slept through my alarm. Made it to work with a minute to spare."
            ),

            makeMessage(
                "12/17",
                "9:24 AM",
                "Mom",
                "Bet that woke you up 😂"
            ),

            makeMessage(
                "12/17",
                "10:17 AM",
                "You",
                "Didn’t even need coffee today lol"
            ),

            makeMessage(
                "12/17",
                "8:32 PM",
                "Mom",
                "Did you get anything to eat?"
            ),

            makeMessage(
                "12/17",
                "9:16 PM",
                "You",
                "Dumplings with Maya. She ordered way too many."
            ),

            makeMessage(
                "12/17",
                "9:40 PM",
                "Mom",
                "What kind?"
            ),

            makeMessage(
                "12/17",
                "10:08 PM",
                "You",
                "Pork and cabbage. I’ve got six left for lunch tomorrow."
            ),

            makeMessage(
    "12/17",
    "10:28 PM",
    "You",
    "I'm exhausted. Haven't been sleeping much lately."
),

makeMessage(
    "12/17",
    "10:32 PM",
    "Mom",
    "Remember that little star song I used to sing you to sleep? You always asked me to sing it again."
),

makeMessage(
    "12/17",
    "10:33 PM",
    "Mom",
    "I think you still have it in your music library. Maybe it'll help you sleep."
),

makeMessage(
    "12/17",
    "10:41 PM",
    "Mom",
    "Did you get on the subway yet?"
)
        ]
    },

    {
        id: "dad",
        name: "Dad",
        initials: "D",

        messages: [
            makeMessage(
                "12/09",
                "7:42 PM",
                "Dad",
                "You there?"
            ),

            makeMessage(
                "12/09",
                "9:16 PM",
                "You",
                "What is it?"
            ),

            makeMessage(
                "12/09",
                "9:24 PM",
                "Dad",
                "How’s your mom doing? Any word from the doctor?"
            ),

            makeMessage(
                "12/10",
                "11:52 AM",
                "Dad",
                "Hello?"
            )
        ]
    },

    {
        id: "work",
        name: "Work Group",
        initials: "WG",

        messages: [
            makeMessage(
                "12/10",
                "3:46 PM",
                "Manager",
                "The client saw the old cover in today’s meeting. Please double-check which file is in the shared folder before you sign off."
            ),

            makeMessage(
                "12/10",
                "4:19 PM",
                "You",
                "I updated the deck this morning. I’ll check the PDF too."
            ),

            makeMessage(
                "12/11",
                "5:36 PM",
                "Manager",
                "Three more comments on the first page. Can you get those in tonight?"
            ),

            makeMessage(
                "12/11",
                "5:42 PM",
                "You",
                "I need to leave at six. Visiting hours end at seven. Can I send it after that?"
            ),

            makeMessage(
                "12/11",
                "5:50 PM",
                "Manager",
                "I need to send it before the client logs off. Please do the cover first."
            ),

            makeMessage(
                "12/11",
                "6:28 PM",
                "You",
                "Updated PDF is in the folder now."
            ),

            makeMessage(
                "12/12",
                "9:41 AM",
                "Manager",
                "Let’s go back to the second cover. The one with the blue type."
            )
        ]
    },

    {
        id: "maya",
        name: "Maya",
        initials: "M",

        messages: [
            makeMessage(
                "12/07",
                "8:34 PM",
                "Maya",
                "I was clearing out my old phone and found that video of your mom singing. Want me to send it?"
            ),

            makeMessage(
                "12/07",
                "10:08 PM",
                "You",
                "Still have it. You can hear me feeding her the wrong line lol"
            ),

            makeMessage(
                "12/08",
                "8:17 AM",
                "Maya",
                "Oh THAT’S why she starts laughing"
            ),

            makeMessage(
                "12/08",
                "12:03 PM",
                "You",
                "Yeah. That’s my favorite part."
            ),

            makeMessage(
                "12/12",
                "10:38 AM",
                "You",
                "Remember that cover I spent all week changing? He just asked for version two."
            ),

            makeMessage(
                "12/12",
                "10:55 AM",
                "Maya",
                "The one he spent an entire meeting telling you to change?"
            ),

            makeMessage(
                "12/12",
                "10:56 AM",
                "You",
                "That exact file. I just changed the name and sent it back.",
                {
                    file: "desktop.png",
                    description: "A screenshot of my desktop filled with different versions of the same design."
                }
            ),

            makeMessage(
                "12/12",
                "11:03 AM",
                "Maya",
                "Please tell me he said it looks better now"
            ),

            makeMessage(
                "12/12",
                "11:05 AM",
                "You",
                "“Much cleaner.”"
            ),

            makeMessage(
                "12/12",
                "11:06 AM",
                "Maya",
                "Oh for fuck’s sake. I’d have to put my phone down."
            ),

            makeMessage(
                "12/12",
                "11:18 AM",
                "You",
                "I gave him a thumbs up. Very professional of me."
            ),

            makeMessage(
                "12/14",
                "6:22 PM",
                "Maya",
                "Are you around over Christmas? I kind of want to go up to Beacon for a night."
            ),

            makeMessage(
                "12/14",
                "7:46 PM",
                "You",
                "That place with the bathtub in the middle of the bedroom?"
            ),

            makeMessage(
                "12/14",
                "7:52 PM",
                "Maya",
                "Yes and I still think that’s a selling point"
            ),

            makeMessage(
                "12/14",
                "8:13 PM",
                "You",
                "I’d go, but I already said I’d cover Christmas Day at the café."
            ),

            makeMessage(
                "12/14",
                "8:15 PM",
                "Maya",
                "Even the opening shift? What time do you have to be there?"
            ),

            makeMessage(
                "12/14",
                "8:19 PM",
                "You",
                "Six. She offered double pay for the whole shift, so I said yes before she could finish asking."
            ),

            makeMessage(
                "12/14",
                "8:24 PM",
                "Maya",
                "Okay, skipping the 6 am coffee. What time do you get off?"
            ),

            makeMessage(
                "12/14",
                "8:32 PM",
                "You",
                "Two, unless somebody calls out."
            ),

            makeMessage(
                "12/14",
                "8:34 PM",
                "Maya",
                "I can meet you at two. We could go look at the Christmas lights in Brooklyn."
            ),

            makeMessage(
                "12/14",
                "8:40 PM",
                "You",
                "That I can do. Come by at 1:55 and I can still get you a free coffee."
            ),

            makeMessage(
                "12/14",
                "8:42 PM",
                "Maya",
                "The big one please"
            ),

            makeMessage(
                "12/17",
                "4:52 PM",
                "Maya",
                "Dumplings later? I’ll be near your office around eight."
            ),

            makeMessage(
                "12/17",
                "6:11 PM",
                "You",
                "Please. I’m so tired of eating at my desk."
            ),

            makeMessage(
                "12/17",
                "7:58 PM",
                "Maya",
                "Got us a table. I may have overordered."
            ),

            makeMessage(
                "12/17",
                "8:02 PM",
                "You",
                "You always say “may have.” Be there in five."
            )
        ]
    },

    {
        id: "landlord",
        name: "Landlord",
        initials: "L",

        messages: [
            makeMessage(
                "12/06",
                "9:15 AM",
                "Landlord",
                "Morning. Just checking in on this month’s rent."
            ),

            makeMessage(
                "12/06",
                "12:38 PM",
                "You",
                "Could I send half today and the rest on Friday? That’s when I get paid."
            ),

            makeMessage(
                "12/06",
                "2:06 PM",
                "Landlord",
                "Friday works. Send me a text when it’s through, please."
            ),

            makeMessage(
                "12/06",
                "6:42 PM",
                "You",
                "Just sent the first half. Thanks for giving me a few days."
            ),

            makeMessage(
                "12/11",
                "8:03 AM",
                "You",
                "Sent the rest this morning."
            ),

            makeMessage(
                "12/11",
                "11:25 AM",
                "Landlord",
                "Got it, thank you."
            )
        ]
    },

    {
        id: "doctor",
        name: "Dr. Elena Park",
        initials: "EP",

        messages: [
            makeMessage(
                "12/14",
                "10:14 AM",
                "Dr. Park",
                "Hi, how’s it going? Have you been taking your meds on time?"
            ),

            makeMessage(
                "12/14",
                "12:36 PM",
                "You",
                "Mostly. I took them late yesterday."
            ),

            makeMessage(
                "12/14",
                "12:42 PM",
                "Dr. Park",
                "How are you sleeping? Still waking up at night?"
            ),

            makeMessage(
                "12/14",
                "12:45 PM",
                "You",
                "Yeah, sometimes. I woke up around three last night and couldn’t get back to sleep."
            ),

            makeMessage(
                "12/14",
                "12:51 PM",
                "Dr. Park",
                "Okay, let’s talk more when I see you. Your next appointment is Wed, Dec 23 at 4:30 PM."
            )
        ]
    },

    {
        id: "billing",
        name: "Patient Billing",
        initials: "PB",

        messages: [
            makeMessage(
                "12/13",
                "10:12 AM",
                "Patient Billing",
                "You have a new billing statement. Amount due: $759.63. Sign in to your patient portal to view your statement or make a payment."
            )
        ]
    },

    {
        id: "bank",
        name: "Bank Alerts",
        initials: "BA",

        messages: [
            makeMessage(
                "12/17",
                "2:17 PM",
                "Bank Alerts",
                "Debit card purchase: $843.00. Available balance: $279.00."
            )
        ]
    },

    {
        id: "carrier",
        name: "Mobile Carrier",
        initials: "MC",

        messages: [
            makeMessage(
                "12/15",
                "11:30 AM",
                "Mobile Carrier",
                "Your wireless bill of $43.00 is past due. Sign in to your account to make a payment."
            ),

            makeMessage(
                "12/17",
                "10:26 PM",
                "Mobile Carrier",
                "Outgoing text messages are suspended. Pay your outstanding balance of $43.00 to restore service."
            )
        ]
    }
];

function msgGetAllMessages(contact) {
    if (!contact) return [];

    return [
        ...contact.messages,
        ...(msgUserReplies[contact.id] || [])
    ];
}


function msgTimeValue(message) {
    if (!message) return 0;

    let [month, day] =
        message.date.split("/").map(Number);

    let match = message.time.match(
        /^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i
    );

    let dateValue =
        (month * 32 + day) * 1440;

    if (!match) {
        return dateValue;
    }

    let hour = Number(match[1]);
    let minute = Number(match[2]);

    if (match[3]) {
        hour %= 12;

        if (match[3].toUpperCase() === "PM") {
            hour += 12;
        }
    }

    let fraction =
        (message.sentAtElapsed || 0)
        % 60000 / 60000;

    return (
        dateValue +
        hour * 60 +
        minute +
        fraction
    );
}


function msgGetSortedContacts() {
    return [...msgContacts].sort((a, b) => {
        let aa = msgGetAllMessages(a);
        let bb = msgGetAllMessages(b);

        return (
            msgTimeValue(bb[bb.length - 1]) -
            msgTimeValue(aa[aa.length - 1])
        );
    });
}

function msgGetPreview(contact) {
    let messages = msgGetAllMessages(contact);

    let last = messages[messages.length - 1];

    if (!last) return "";

    let preview = last.content ||
        (last.photo ? "Photo" : "");

    if (last.sender === "You") {
        preview = "You: " + preview;
    }

    return preview;
}


function msgGetContactTime(contact) {
    let messages =
        msgGetAllMessages(contact);

    let last =
        messages[messages.length - 1];

    if (!last) return "";

    if (
        last.failed ||
        last.date === getPhoneMessageDate() ||
        last.date === "12/17"
    ) {
        return last.time;
    }

    return last.date;
}


function msgLoadImages() {
    for (let contact of msgContacts) {
        for (let message of contact.messages) {
            if (!message.photo) continue;

            let file = message.photo.file;

            if (msgImageCache[file]) continue;

            msgImageCache[file] = {
                image: null,
                loaded: false
            };

            fetch(
                msgImageFolder + file,
                {
                    method: "HEAD"
                }
            ).then(response => {
                if (!response.ok) return;

                loadImage(
                    msgImageFolder + file,

                    img => {
                        msgImageCache[file] = {
                            image: img,
                            loaded: true
                        };
                    },

                    () => {}
                );
            }).catch(() => {});
        }
    }
}

function startMessagesBranch() {
    stopMessagesBranch();

    msgActive = true;
    msgPage = "inbox";

    msgSelectedContact = null;

    msgScroll = 0;
    msgScrollMax = 0;
    msgInboxScroll = 0;

    msgDraft = "";
    msgInputFocused = false;

    msgDragging = false;
    msgDragMoved = false;

    msgCreateInput();
    msgLoadImages();
}

function msgGetLayout(p) {
    return {
        x: p.screenX,
        y: p.screenY,
        w: p.screenW,
        h: p.screenH
    };
}

function msgGetInboxViewport(v) {
    return {
        x: v.x,
        y: v.y + v.h * 0.195,
        w: v.w,
        h: v.h * 0.705
    };
}

function msgGetChatViewport(v) {
    return {
        x: v.x,
        y: v.y + v.h * 0.225,
        w: v.w,
        h: v.h * 0.555
    };
}

function msgGetComposer(v) {
    return {
        x: v.x + v.w * 0.055,
        y: v.y + v.h * 0.815,
        w: v.w * 0.745,
        h: v.h * 0.075
    };
}

function msgGetSendButton(v) {
    return {
        x: v.x + v.w * 0.89,
        y: v.y + v.h * 0.8525,

        size: min(
            v.w * 0.13,
            v.h * 0.064
        )
    };
}

function msgPointInside(x, y, box) {
    return (
        x >= box.x &&
        x <= box.x + box.w &&
        y >= box.y &&
        y <= box.y + box.h
    );
}

function msgHover(box) {
    return msgPointInside(
        mouseX,
        mouseY,
        box
    );
}

function msgBeginClip(box) {
    drawingContext.save();

    drawingContext.beginPath();

    drawingContext.rect(
        box.x,
        box.y,
        box.w,
        box.h
    );

    drawingContext.clip();
}

function msgEndClip() {
    drawingContext.restore();
}

function msgDrawLabel(
    content,
    x,
    y,
    size,
    brightness = 235,
    alignment = LEFT
) {
    push();

    textFont("Arial");
    textStyle(NORMAL);
    textSize(size);

    textAlign(
        alignment,
        CENTER
    );

    noStroke();

    fill(brightness);

    text(
        content,
        x,
        y
    );

    pop();
}

function msgTruncate(content, maxWidth, size) {
    push();

    textFont("Arial");
    textStyle(NORMAL);
    textSize(size);

    let result = String(content);

    if (textWidth(result) > maxWidth) {
        while (
            result.length > 0 &&
            textWidth(result + "…") > maxWidth
        ) {
            result = result.slice(0, -1);
        }

        result += "…";
    }

    pop();

    return result;
}

function msgWrapText(content, maxWidth, size) {
    push();

    textFont("Arial");
    textStyle(NORMAL);
    textSize(size);

    let lines = [];

    let paragraphs =
        String(content).split("\n");

    for (let paragraph of paragraphs) {
        let words =
            paragraph.split(/\s+/);

        let current = "";

        for (let word of words) {
            if (!word) continue;

            let candidate = current
                ? current + " " + word
                : word;

            if (
                textWidth(candidate) <= maxWidth
            ) {
                current = candidate;

            } else {
                if (current) {
                    lines.push(current);
                }

                current = "";

                if (
                    textWidth(word) <= maxWidth
                ) {
                    current = word;

                } else {
                    for (
                        let character of Array.from(word)
                    ) {
                        if (
                            current &&
                            textWidth(
                                current + character
                            ) > maxWidth
                        ) {
                            lines.push(current);

                            current = character;

                        } else {
                            current += character;
                        }
                    }
                }
            }
        }

        lines.push(current);
    }

    pop();

    return lines.length
        ? lines
        : [""];
}

function msgDrawAvatar(x, y, size, initials) {
    push();

    noStroke();

    let ctx = drawingContext;

    let gradient =
        ctx.createLinearGradient(
            x,
            y - size / 2,
            x,
            y + size / 2
        );

    gradient.addColorStop(
        0,
        "#777777"
    );

    gradient.addColorStop(
        1,
        "#393939"
    );

    ctx.save();

    ctx.fillStyle = gradient;

    ctx.beginPath();

    ctx.arc(
        x,
        y,
        size / 2,
        0,
        TWO_PI
    );

    ctx.fill();

    ctx.restore();

    textFont("Arial");
    textStyle(NORMAL);

    textAlign(
        CENTER,
        CENTER
    );

    textSize(size * 0.37);

    fill(235);

    text(
        initials,
        x,
        y
    );

    pop();
}

function drawMessagesScreen(p) {
    if (!msgActive) {
        msgHideInput();

        return;
    }

    let v = msgGetLayout(p);

    push();

    rectMode(CORNER);

    noStroke();

    fill(msgColors.background);

    rect(
        v.x,
        v.y + v.h * 0.065,
        v.w,
        v.h * 0.845
    );

    pop();

    msgUpdateRetry();

    if (msgPage === "inbox") {
        msgHideInput();

        msgDrawInbox(v);

    } else if (msgPage === "chat") {
        msgDrawChat(v);
    }
}

function msgDrawInbox(v) {
    push();

    textFont("Arial");
    textStyle(BOLD);

    textAlign(
        LEFT,
        CENTER
    );

    noStroke();
    fill(240);

    textSize(v.w * 0.105);

    text(
        "Messages",
        v.x + v.w * 0.065,
        v.y + v.h * 0.135
    );

    pop();

    let viewport =
        msgGetInboxViewport(v);

    let contacts =
        msgGetSortedContacts();

    let rowH =
        v.h * 0.138;

    let contentH =
        rowH * contacts.length;

    msgScrollMax = max(
        0,
        contentH - viewport.h
    );

    msgScroll = constrain(
        msgScroll,
        0,
        msgScrollMax
    );

    push();

    msgBeginClip(viewport);

    for (
        let i = 0;
        i < contacts.length;
        i++
    ) {
        let contact = contacts[i];

        let row = {
            x: viewport.x,

            y:
                viewport.y +
                i * rowH -
                msgScroll,

            w: viewport.w,
            h: rowH
        };

        if (
            row.y + row.h < viewport.y ||
            row.y > viewport.y + viewport.h
        ) {
            continue;
        }

        msgDrawInboxRow(
            v,
            viewport,
            row,
            contact
        );
    }

    msgEndClip();

    pop();

    msgDrawScrollbar(viewport);
}

function msgDrawInboxRow(
    v,
    viewport,
    row,
    contact
) {
    let cy =
        row.y + row.h / 2;

    let hover =
        msgHover(row) &&
        msgHover(viewport);

    push();

    rectMode(CORNER);

    noStroke();

    if (hover) {
        fill(255, 10);

        rect(
            row.x,
            row.y,
            row.w,
            row.h
        );

        cursor(HAND);
    }

    if (msgUnread.has(contact.id)) {
        fill(133, 160, 190);

        circle(
            v.x + v.w * 0.035,
            cy,
            v.w * 0.018
        );
    }

    msgDrawAvatar(
        v.x + v.w * 0.135,
        cy,
        v.w * 0.155,
        contact.initials
    );

    let textX =
        v.x + v.w * 0.24;

    let nameSize =
        v.w * 0.052;

    let name = msgTruncate(
        contact.name,
        v.w * 0.48,
        nameSize
    );

    textFont("Arial");
    textStyle(BOLD);

    textAlign(
        LEFT,
        CENTER
    );

    fill(235);

    textSize(nameSize);

    text(
        name,
        textX,
        cy - row.h * 0.21
    );

    let timeSize =
        v.w * 0.030;

    msgDrawLabel(
        msgGetContactTime(contact),

        v.x + v.w * 0.91,

        cy - row.h * 0.21,

        timeSize,

        140,

        RIGHT
    );

    let preview =
        msgGetPreview(contact);

    let previewSize =
        v.w * 0.039;

    let lines = msgWrapText(
        preview,
        v.w * 0.65,
        previewSize
    );

    textFont("Arial");
    textStyle(NORMAL);

    textSize(previewSize);

    textAlign(
        LEFT,
        TOP
    );

    fill(150);

    for (
        let i = 0;
        i < min(2, lines.length);
        i++
    ) {
        let lineText = lines[i];

        if (
            i === 1 &&
            lines.length > 2
        ) {
            lineText = msgTruncate(
                lineText + "…",

                v.w * 0.65,

                previewSize
            );
        }

        text(
            lineText,

            textX,

            cy +
                row.h * 0.04 +
                i * previewSize * 1.28
        );
    }

    noFill();

    stroke(120);
    strokeWeight(1.2);

    let arrowX =
        v.x + v.w * 0.953;

    let arrowY = cy;

    let arrowSize =
        v.w * 0.018;

    line(
        arrowX - arrowSize,
        arrowY - arrowSize,
        arrowX,
        arrowY
    );

    line(
        arrowX,
        arrowY,
        arrowX - arrowSize,
        arrowY + arrowSize
    );

    stroke(msgColors.divider);
    strokeWeight(0.6);

    line(
        textX,
        row.y + row.h,
        v.x + v.w * 0.97,
        row.y + row.h
    );

    pop();
}

function msgOpenContact(contact) {
    msgInboxScroll = msgScroll;

    msgSelectedContact = contact;

    msgPage = "chat";

    msgUnread.delete(contact.id);

    msgDraft = "";

    msgScroll =
        Number.MAX_SAFE_INTEGER;

    msgInputFocused = false;

    msgCreateInput();

    if (msgInputElement) {
        msgInputElement.value = "";
    }

    playButtonSound();
}

function msgReturnInbox() {
    msgBlurInput();

    msgHideInput();

    if (msgInputElement) {
        msgInputElement.value = "";
    }

    msgPage = "inbox";

    msgSelectedContact = null;

    msgDraft = "";

    msgScroll = msgInboxScroll;

    msgDragging = false;

    playButtonSound();
}

function msgGetBackButton(v) {
    return {
        x: v.x + v.w * 0.025,

        y: v.y + v.h * 0.085,

        w: v.w * 0.21,

        h: v.h * 0.115
    };
}

function msgDrawChatHeader(v) {
    let header = {
        x: v.x,

        y: v.y + v.h * 0.065,

        w: v.w,

        h: v.h * 0.16
    };

    push();

    rectMode(CORNER);

    noStroke();

    fill(25);

    rect(
        header.x,
        header.y,
        header.w,
        header.h
    );

    let back =
        msgGetBackButton(v);

    let hover =
        msgHover(back);

    if (hover) {
        cursor(HAND);
    }

    let arrowX =
        back.x + v.w * 0.035;

    let arrowY =
        back.y + back.h / 2;

    stroke(
        hover ? 255 : 195
    );

    strokeWeight(
        max(1.2, v.w * 0.007)
    );

    noFill();

    line(
        arrowX + v.w * 0.035,
        arrowY - v.w * 0.035,
        arrowX,
        arrowY
    );

    line(
        arrowX,
        arrowY,
        arrowX + v.w * 0.035,
        arrowY + v.w * 0.035
    );

    msgDrawAvatar(
        v.x + v.w / 2,

        v.y + v.h * 0.115,

        v.w * 0.145,

        msgSelectedContact.initials
    );

    msgDrawLabel(
        msgSelectedContact.name,

        v.x + v.w / 2,

        v.y + v.h * 0.19,

        v.w * 0.048,

        235,

        CENTER
    );

    stroke(65);
    strokeWeight(0.7);

    line(
        v.x,
        header.y + header.h,
        v.x + v.w,
        header.y + header.h
    );

    pop();
}

function msgBuildChatLayout(v) {
    let messages =
        msgGetAllMessages(
            msgSelectedContact
        );

    let entries = [];

    let fontSize =
        v.w * 0.049;

    let lineH =
        fontSize * 1.38;

    let pad =
        v.w * 0.036;

    let maxBubbleW =
        v.w * 0.79;

    let photoW =
        v.w * 0.70;

    let photoH =
        photoW * 0.75;

    let y =
        v.w * 0.035;

    let previousDate = "";

    for (let message of messages) {
        let outgoing =
            message.sender === "You";

        if (
            message.date !== previousDate
        ) {
            entries.push({
                type: "date",

                content:
                    "Dec " +
                    Number(
                        message.date.split("/")[1]
                    ),

                y,

                h: fontSize * 2.0
            });

            y += fontSize * 2.3;

            previousDate =
                message.date;
        }

        entries.push({
            type: "time",

            content: message.time,

            y,

            h: fontSize * 1.2
        });

        y += fontSize * 1.35;

        if (
            msgSelectedContact.id === "work" &&
            !outgoing
        ) {
            entries.push({
                type: "sender",

                content: message.sender,

                y,

                h: fontSize * 1.2
            });

            y += fontSize * 1.25;
        }

        if (message.photo) {
            entries.push({
                type: "photo",

                message,

                x: outgoing
                    ? v.w - photoW - pad
                    : pad,

                y,

                w: photoW,

                h: photoH,

                outgoing
            });

            y += photoH + pad * 0.55;
        }

        if (message.content) {
            let lines =
                msgWrapText(
                    message.content,

                    maxBubbleW - pad * 2,

                    fontSize
                );

            push();

            textFont("Arial");
            textStyle(NORMAL);
            textSize(fontSize);

            let widest = 0;

            for (let lineText of lines) {
                widest = max(
                    widest,
                    textWidth(lineText)
                );
            }

            pop();

            let bubbleW = constrain(
                widest + pad * 2,

                v.w * 0.15,

                maxBubbleW
            );

            let bubbleH =
                lines.length * lineH +
                pad * 1.65;

            entries.push({
                type: "bubble",

                message,

                lines,

                outgoing,

                x: outgoing
                    ? v.w - bubbleW - pad
                    : pad,

                y,

                w: bubbleW,

                h: bubbleH,

                fontSize,

                lineH,

                pad
            });

            y += bubbleH;
        }

        if (message.failed) {
            entries.push({
                type: "failed",

                message,

                x: v.w * 0.16,

                y: y + fontSize * 0.25,

                w: v.w * 0.80,

                h: fontSize * 1.6
            });

            y += fontSize * 1.85;
        }

        y += pad * 0.85;
    }

    y += pad;

    return {
        entries,

        contentH: y
    };
}

function msgDrawChat(v) {
    if (!msgSelectedContact) return;

    let viewport =
        msgGetChatViewport(v);

    let layout =
        msgBuildChatLayout(v);

    msgScrollMax = max(
        0,

        layout.contentH -
        viewport.h
    );

    msgScroll = constrain(
        msgScroll,

        0,

        msgScrollMax
    );

    push();

    msgBeginClip(viewport);

    for (let entry of layout.entries) {
        let drawY =
            viewport.y +
            entry.y -
            msgScroll;

        if (
            drawY + entry.h < viewport.y ||
            drawY > viewport.y + viewport.h
        ) {
            continue;
        }

        if (entry.type === "date") {
            msgDrawLabel(
                entry.content,

                v.x + v.w / 2,

                drawY + entry.h / 2,

                v.w * 0.043,

                175,

                CENTER
            );

        } else if (entry.type === "time") {
            msgDrawLabel(
                entry.content,

                v.x + v.w / 2,

                drawY + entry.h / 2,

                v.w * 0.030,

                120,

                CENTER
            );

        } else if (entry.type === "sender") {
            msgDrawLabel(
                entry.content,

                v.x + v.w * 0.065,

                drawY + entry.h / 2,

                v.w * 0.036,

                150,

                LEFT
            );

        } else if (entry.type === "bubble") {
            msgDrawBubble(
                v,
                entry,
                drawY
            );

        } else if (entry.type === "photo") {
            msgDrawPhoto(
                v,
                entry,
                drawY
            );

        } else if (entry.type === "failed") {
            msgDrawFailed(
                v,
                viewport,
                entry,
                drawY
            );
        }
    }

    msgEndClip();

    pop();

    msgDrawScrollbar(viewport);

    msgDrawChatHeader(v);

    msgDrawComposer(v);
}

function msgDrawBubble(
    v,
    entry,
    y
) {
    let x =
        v.x + entry.x;

    push();

    rectMode(CORNER);

    noStroke();

    fill(
        entry.outgoing
            ? msgColors.outgoing
            : msgColors.incoming
    );

    rect(
        x,
        y,
        entry.w,
        entry.h,
        v.w * 0.048
    );

    let tail =
        v.w * 0.022;

    if (entry.outgoing) {
        triangle(
            x + entry.w - tail * 1.4,
            y + entry.h - tail,

            x + entry.w + tail * 0.3,
            y + entry.h,

            x + entry.w - tail * 0.6,
            y + entry.h - tail * 2.4
        );

    } else {
        triangle(
            x + tail * 1.4,
            y + entry.h - tail,

            x - tail * 0.3,
            y + entry.h,

            x + tail * 0.6,
            y + entry.h - tail * 2.4
        );
    }

    textFont("Arial");
    textStyle(NORMAL);

    textSize(entry.fontSize);

    textAlign(
        LEFT,
        TOP
    );

    fill(240);

    for (
        let i = 0;
        i < entry.lines.length;
        i++
    ) {
        text(
            entry.lines[i],

            x + entry.pad,

            y +
                entry.pad * 0.72 +
                i * entry.lineH
        );
    }

    pop();
}

function msgDrawPhoto(
    v,
    entry,
    y
) {
    let x =
        v.x + entry.x;

    let photo =
        entry.message.photo;

    let cached =
        msgImageCache[photo.file];

    push();

    rectMode(CORNER);

    if (
        cached?.loaded &&
        cached.image
    ) {
        msgBeginClip({
            x,
            y,
            w: entry.w,
            h: entry.h
        });

        let img =
            cached.image;

        let factor = max(
            entry.w / img.width,

            entry.h / img.height
        );

        imageMode(CENTER);

        image(
            img,

            x + entry.w / 2,

            y + entry.h / 2,

            img.width * factor,

            img.height * factor
        );

        msgEndClip();

    } else {
        fill(36);

        stroke(100);
        strokeWeight(0.8);

        rect(
            x,
            y,
            entry.w,
            entry.h,
            v.w * 0.035
        );

        let cx =
            x + entry.w / 2;

        let cy =
            y + entry.h * 0.23;

        msgDrawImageIcon(
            cx,

            cy,

            entry.w * 0.15
        );

        let fontSize =
            v.w * 0.039;

        let lines =
            msgWrapText(
                photo.description,

                entry.w * 0.83,

                fontSize
            );

        let lineH =
            fontSize * 1.4;

        textFont("Arial");
        textStyle(NORMAL);

        textAlign(
            CENTER,
            CENTER
        );

        textSize(fontSize);

        noStroke();

        fill(185);

        let startY =
            y +
            entry.h * 0.59 -
            (lines.length - 1) *
            lineH / 2;

        for (
            let i = 0;
            i < lines.length;
            i++
        ) {
            text(
                lines[i],

                cx,

                startY +
                    i * lineH
            );
        }
    }

    pop();
}

function msgDrawImageIcon(
    x,
    y,
    size
) {
    push();

    translate(
        x,
        y
    );

    rectMode(CENTER);

    stroke(135);
    strokeWeight(1.1);

    noFill();

    rect(
        0,
        0,
        size,
        size * 0.76,
        2
    );

    circle(
        -size * 0.21,

        -size * 0.15,

        size * 0.15
    );

    beginShape();

    vertex(
        -size * 0.45,

        size * 0.27
    );

    vertex(
        -size * 0.13,

        -size * 0.03
    );

    vertex(
        size * 0.04,

        size * 0.12
    );

    vertex(
        size * 0.24,

        -size * 0.10
    );

    vertex(
        size * 0.45,

        size * 0.27
    );

    endShape();

    pop();
}

function msgDrawFailed(
    v,
    viewport,
    entry,
    y
) {
    let box = {
        x: v.x + entry.x,

        y,

        w: entry.w,

        h: entry.h
    };

    let hover =
        msgHover(box) &&
        msgHover(viewport);

    let message =
        entry.message;

    let status =
        message.retrying
            ? "Sending..."
            : "Not Delivered · Tap to Retry";

    push();

    textFont("Arial");
    textStyle(NORMAL);

    textAlign(
        RIGHT,
        CENTER
    );

    textSize(v.w * 0.035);

    noStroke();

    if (message.retrying) {
        fill(155);

    } else {
        fill(
            hover
                ? 240
                : msgColors.error[0],

            msgColors.error[1],

            msgColors.error[2]
        );
    }

    text(
        status,

        box.x + box.w,

        box.y + box.h / 2
    );

    if (
        hover &&
        !message.retrying
    ) {
        cursor(HAND);
    }

    pop();
}

function msgDrawComposer(v) {
    let field =
        msgGetComposer(v);

    let button =
        msgGetSendButton(v);

    push();

    rectMode(CORNER);

    noStroke();

    fill(20);

    rect(
        v.x,

        v.y + v.h * 0.785,

        v.w,

        v.h * 0.125
    );

    stroke(
        msgInputFocused
            ? 155
            : 80
    );

    strokeWeight(0.9);

    noFill();

    rect(
        field.x,
        field.y,
        field.w,
        field.h,
        field.h / 2
    );

    if (msgHover(field)) {
        cursor(TEXT);
    }

    let enabled =
        msgDraft.trim().length > 0;

    let hover = dist(
        mouseX,
        mouseY,
        button.x,
        button.y
    ) <= button.size / 2;

    noStroke();

    fill(
        enabled
            ? hover ? 155 : 110
            : 45
    );

    circle(
        button.x,
        button.y,
        button.size
    );

    stroke(
        enabled
            ? 245
            : 115
    );

    strokeWeight(
        max(
            1,
            button.size * 0.07
        )
    );

    let arrow =
        button.size * 0.20;

    line(
        button.x,

        button.y + arrow,

        button.x,

        button.y - arrow
    );

    line(
        button.x,

        button.y - arrow,

        button.x - arrow,

        button.y
    );

    line(
        button.x,

        button.y - arrow,

        button.x + arrow,

        button.y
    );

    if (
        enabled &&
        hover
    ) {
        cursor(HAND);
    }

    pop();

    msgUpdateInputPosition(v);
}

function msgCreateInput() {
    if (msgInputElement) return;

    msgInputElement =
        document.createElement("input");

    msgInputElement.type = "text";

    msgInputElement.id =
        "subway-message-input";

    msgInputElement.placeholder =
        "Text Message";

    msgInputElement.maxLength =
        msgMaxLength;

    msgInputElement.autocomplete =
        "off";

    msgInputElement.spellcheck =
        false;

    msgInputElement.setAttribute(
        "aria-label",
        "Text Message"
    );

    msgInputElement.setAttribute(
        "autocapitalize",
        "sentences"
    );

    Object.assign(
        msgInputElement.style,
        {
            position: "fixed",
            display: "none",
            background: "transparent",
            color: "#eeeeee",
            caretColor: "#eeeeee",
            border: "none",
            borderRadius: "0",
            outline: "none",
            boxShadow: "none",
            padding: "0",
            margin: "0",
            fontFamily: "Arial, sans-serif",
            fontWeight: "normal",
            boxSizing: "border-box",
            zIndex: "99999",
            pointerEvents: "auto",
            userSelect: "text",
            webkitUserSelect: "text",
            cursor: "text",
            opacity: "1"
        }
    );

    msgInputElement.addEventListener(
        "input",
        () => {
            msgDraft =
                msgInputElement.value;
        }
    );

    msgInputElement.addEventListener(
        "focus",
        () => {
            msgInputFocused = true;
        }
    );

    msgInputElement.addEventListener(
        "blur",
        () => {
            msgInputFocused = false;
        }
    );

    let stopInputEvent = event => {
        event.stopPropagation();
    };

    msgInputElement.addEventListener(
        "pointerdown",
        stopInputEvent
    );

    msgInputElement.addEventListener(
        "pointerup",
        stopInputEvent
    );

    msgInputElement.addEventListener(
        "mousedown",
        stopInputEvent
    );

    msgInputElement.addEventListener(
        "mouseup",
        stopInputEvent
    );

    msgInputElement.addEventListener(
        "click",
        stopInputEvent
    );

    msgInputElement.addEventListener(
        "touchstart",
        stopInputEvent
    );

    msgInputElement.addEventListener(
        "touchend",
        stopInputEvent
    );

    msgInputElement.addEventListener(
        "keydown",
        event => {
            event.stopPropagation();

            if (
                event.key === "Enter" &&
                !event.isComposing
            ) {
                event.preventDefault();

                msgSendMessage();

                return;
            }

            if (event.key === "Escape") {
                event.preventDefault();

                msgBlurInput();
            }
        }
    );

    msgInputElement.addEventListener(
        "keypress",
        stopInputEvent
    );

    msgInputElement.addEventListener(
        "keyup",
        stopInputEvent
    );

    document.body.appendChild(
        msgInputElement
    );
}

function msgUpdateInputPosition(v) {
    if (
        !msgActive ||
        gameState !== "phone" ||
        phonePage !== "messages" ||
        msgPage !== "chat"
    ) {
        msgHideInput();

        return;
    }

    if (!msgInputElement) {
        msgCreateInput();
    }

    let field =
        msgGetComposer(v);

    let canvas =
        document.querySelector("canvas");

    if (
        !canvas ||
        width <= 0 ||
        height <= 0
    ) {
        return;
    }

    let bounds =
        canvas.getBoundingClientRect();

    let scaleX =
        bounds.width / width;

    let scaleY =
        bounds.height / height;

    let padding =
        v.w * 0.04;

    let inputX =
        bounds.left +
        (field.x + padding) *
        scaleX;

    let inputY =
        bounds.top +
        field.y * scaleY;

    let inputW =
        (field.w - padding * 2) *
        scaleX;

    let inputH =
        field.h * scaleY;

    let fontSize =
        v.w * 0.044 *
        scaleY;

    Object.assign(
        msgInputElement.style,
        {
            display: "block",

            left:
                inputX + "px",

            top:
                inputY + "px",

            width:
                inputW + "px",

            height:
                inputH + "px",

            lineHeight:
                inputH + "px",

            fontSize:
                fontSize + "px"
        }
    );
}

function msgFocusInput() {
    if (
        !msgActive ||
        msgPage !== "chat"
    ) {
        return;
    }

    msgCreateInput();

    if (
        typeof getPhoneLayout === "function"
    ) {
        let p = getPhoneLayout();

        if (p) {
            let v =
                msgGetLayout(p);

            msgUpdateInputPosition(v);
        }
    }

    msgInputElement.focus({
        preventScroll: true
    });

    msgInputFocused =
        document.activeElement ===
        msgInputElement;
}

function msgBlurInput() {
    msgInputFocused = false;

    if (msgInputElement) {
        msgInputElement.blur();
    }
}

function msgHideInput() {
    if (!msgInputElement) return;

    msgBlurInput();

    msgInputElement.style.display =
        "none";
}


function msgSendMessage() {
    if (
        !msgActive ||
        gameState !== "phone" ||
        phonePage !== "messages" ||
        msgPage !== "chat" ||
        !msgSelectedContact
    ) {
        return;
    }

    if (getPhoneBattery() <= 0) {
        return;
    }

    let content =
        msgInputElement
            ? msgInputElement.value.trim()
            : msgDraft.trim();

    if (!content) return;

    let id =
        msgSelectedContact.id;

    if (!msgUserReplies[id]) {
        msgUserReplies[id] = [];
    }

    let message = {
        date: getPhoneMessageDate(),

        time: getPhoneMessageTime(),

        sender: "You",

        content,

        photo: null,

        failed: true,

        retrying: true,

        sendTime: millis(),

        sentAtElapsed: getBatteryElapsedTime()
    };

    msgUserReplies[id].push(
        message
    );

    msgDraft = "";

    if (msgInputElement) {
        msgInputElement.value = "";
    }

    msgScroll =
        Number.MAX_SAFE_INTEGER;

    msgDragging = false;
    msgDragMoved = false;

    msgBlurInput();

    playButtonSound();
}


function msgUpdateRetry() {
    for (
        let messages of Object.values(
            msgUserReplies
        )
    ) {
        for (let message of messages) {
            if (
                message.retrying &&
                millis() - message.sendTime >=
                    msgSendDelay
            ) {
                message.retrying = false;

                message.failed = true;
            }
        }
    }
}

function msgRetry(message) {
    if (
        !message ||
        message.retrying ||
        !message.failed
    ) {
        return;
    }

    message.retrying = true;

    message.sendTime = millis();

    playButtonSound();
}

function msgDrawScrollbar(viewport) {
    if (msgScrollMax <= 0) return;

    let totalH =
        viewport.h +
        msgScrollMax;

    let thumbH = max(
        viewport.h * 0.08,

        viewport.h *
        viewport.h / totalH
    );

    let travel =
        viewport.h - thumbH;

    let thumbY =
        viewport.y +
        travel *
        (
            msgScroll /
            msgScrollMax
        );

    push();

    rectMode(CORNER);

    noStroke();

    fill(150, 125);

    rect(
        viewport.x +
            viewport.w * 0.98,

        thumbY,

        max(
            1.5,
            viewport.w * 0.009
        ),

        thumbH,

        3
    );

    pop();
}

function msgScrollBy(amount) {
    msgScroll = constrain(
        msgScroll + amount,

        0,

        msgScrollMax
    );
}

function messagesMouseWheel(
    p,
    event
) {
    if (
        !msgActive ||
        !p
    ) {
        return;
    }

    let v =
        msgGetLayout(p);

    let viewport =
        msgPage === "inbox"
            ? msgGetInboxViewport(v)
            : msgGetChatViewport(v);

    if (!msgHover(viewport)) return;

    let amount =
        event.deltaY ??
        event.delta ??
        0;

    msgScrollBy(
        amount * 0.65
    );

    return false;
}

function messagesMousePressed(p) {
    if (
        !msgActive ||
        !p
    ) {
        return;
    }

    let v =
        msgGetLayout(p);

    msgDragging = false;
    msgDragMoved = false;

    if (msgPage === "inbox") {
        let viewport =
            msgGetInboxViewport(v);

        if (msgHover(viewport)) {
            msgDragging = true;

            msgDragStartY =
                mouseY;

            msgDragStartScroll =
                msgScroll;
        }

        return;
    }

    if (msgPage !== "chat") return;

    if (
        msgHover(
            msgGetBackButton(v)
        )
    ) {
        msgReturnInbox();

        return;
    }

    let field =
        msgGetComposer(v);

    if (msgHover(field)) {
        msgFocusInput();

        return;
    }

    let send =
        msgGetSendButton(v);

    if (
        dist(
            mouseX,
            mouseY,
            send.x,
            send.y
        ) <= send.size / 2
    ) {
        msgSendMessage();

        return;
    }

    msgBlurInput();

    let viewport =
        msgGetChatViewport(v);

    if (msgHover(viewport)) {
        msgDragging = true;

        msgDragStartY =
            mouseY;

        msgDragStartScroll =
            msgScroll;
    }
}

function messagesMouseDragged(p) {
    if (
        !msgActive ||
        !msgDragging
    ) {
        return;
    }

    let movement =
        mouseY - msgDragStartY;

    if (
        abs(movement) > 5
    ) {
        msgDragMoved = true;
    }

    if (msgDragMoved) {
        msgScroll = constrain(
            msgDragStartScroll -
            movement,

            0,

            msgScrollMax
        );
    }
}

function messagesMouseReleased(p) {
    if (
        !msgActive ||
        !msgDragging ||
        !p
    ) {
        return;
    }

    msgDragging = false;

    if (msgDragMoved) {
        msgDragMoved = false;

        return;
    }

    let v =
        msgGetLayout(p);

    if (msgPage === "inbox") {
        let viewport =
            msgGetInboxViewport(v);

        if (!msgHover(viewport)) return;

        let rowH =
            v.h * 0.138;

        let index = floor(
            (
                mouseY -
                viewport.y +
                msgScroll
            ) / rowH
        );

        let contacts =
            msgGetSortedContacts();

        if (
            index >= 0 &&
            index < contacts.length
        ) {
            msgOpenContact(
                contacts[index]
            );
        }

        return;
    }

    if (msgPage === "chat") {
        let viewport =
            msgGetChatViewport(v);

        if (!msgHover(viewport)) return;

        let layout =
            msgBuildChatLayout(v);

        for (
            let entry of layout.entries
        ) {
            if (
                entry.type !== "failed"
            ) {
                continue;
            }

            let box = {
                x:
                    v.x + entry.x,

                y:
                    viewport.y +
                    entry.y -
                    msgScroll,

                w: entry.w,

                h: entry.h
            };

            if (
                msgHover(box)
            ) {
                msgRetry(
                    entry.message
                );

                return;
            }
        }
    }
}

function messagesKeyboardScroll(event) {
    if (
        !msgActive ||
        gameState !== "phone" ||
        phonePage !== "messages" ||
        msgInputFocused ||
        document.activeElement ===
            msgInputElement
    ) {
        return;
    }

    if (event.key === "ArrowUp") {
        msgScrollBy(-35);

        event.preventDefault();
    }

    if (event.key === "ArrowDown") {
        msgScrollBy(35);

        event.preventDefault();
    }

    if (event.key === "PageUp") {
        msgScrollBy(-150);

        event.preventDefault();
    }

    if (event.key === "PageDown") {
        msgScrollBy(150);

        event.preventDefault();
    }

    if (event.key === "Home") {
        msgScroll = 0;

        event.preventDefault();
    }

    if (event.key === "End") {
        msgScroll = msgScrollMax;

        event.preventDefault();
    }
}

function stopMessagesBranch() {
    msgActive = false;

    msgBlurInput();

    if (msgInputElement) {
        msgInputElement.remove();

        msgInputElement = null;
    }

    msgDragging = false;
    msgDragMoved = false;

    msgPage = "inbox";

    msgSelectedContact = null;

    msgDraft = "";
}

function resetMessagesProgress() {
    stopMessagesBranch();

    msgUserReplies = {};

    msgUnread =
        new Set(["mom"]);

    msgScroll = 0;

    msgInboxScroll = 0;

    msgScrollMax = 0;
}

window.addEventListener(
    "keydown",
    messagesKeyboardScroll
);

window.addEventListener(
    "pagehide",
    stopMessagesBranch
);

phoneBranchHandlers.messages = {
    start: startMessagesBranch,

    draw: drawMessagesScreen,

    click: messagesMousePressed,

    drag: messagesMouseDragged,

    release: messagesMouseReleased,

    wheel: messagesMouseWheel,

    stop: stopMessagesBranch
};
