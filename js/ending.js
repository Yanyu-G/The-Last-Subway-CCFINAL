let endingConfig = {
    musicFile: "./assets/playlist/star.mp3",
    voicePauseAt: 12,
    voiceResumeAt: 12,
    cameraTimeout: 35000,
    starCount: 1100,
    requiredStars: 300,
    minPlayTime: 14000,
    beatSeconds: 0.46,
    phoneRiseTime: 1600,
    phoneSettleTime: 650,
    starFadeTime: 2500
};

let endingActive = false;
let endingPhase = "idle";
let endingStartTime = 0;
let endingPhaseStart = 0;
let endingSession = 0;
let endingPlayer = null;
let endingSynth = null;
let endingVoiceLength = 0;
let endingIntroLength = 12000;
let endingVoiceStarted = false;
let endingVoiceStartedAt = 0;
let endingAudioPending = false;
let endingRealAudio = false;
let endingStarsDone = 0;
let endingLitStars = new Set();
let endingTouchLatch = new Set();
let endingStarFlash = new Map();
let endingLastTouch = -Infinity;
let endingFirstTouch = -1;
let endingPreviousBrush = null;
let endingLastBrushTime = -1;
let endingNextNoteTime = 0;
let endingStarLayout = [];
let endingParticles = [];
let endingDust = [];
let endingTrail = [];
let endingHoldStart = -1;
let endingHand = null;
let endingHandSeen = 0;
let endingTrackSession = 0;
let endingTrackState = "idle";
let endingTrackStart = 0;
let endingTrackLast = 0;
let endingStream = null;
let endingVideo = null;
let endingModel = null;
let endingModelPromise = null;
let endingDetecting = false;
let endingMouseMode = false;
let endingFailedMessages = [];
let endingPhoneClock = "--:--";
let endingPhoneBattery = null;
let endingHands = [];
let endingPreviousHands = new Map();
let endingHandId = 0;
let endingPhraseUntil = 0;
let endingLastStar = 0;
let endingNebula = null;
let endingMemoryIllustration = null;
let endingMemoryIllustrationLoading = false;
let endingMemory = [
    "When I was little, Mom used to sing me to sleep.",
    "It was always this song.",
    "I'd almost forgotten what it sounded like..."
];
let endingNotes = [
    ["C4"], ["C4"], ["G4"], ["G4"], ["A4"], ["A4"], ["G4"],
    ["F4"], ["F4"], ["E4"], ["E4"], ["D4"], ["D4"], ["C4"]
];

function endingGenerateStars() {
    let palette = [[255,222,154],[165,204,255],[205,177,255],[255,183,184],[162,231,223],[255,240,208]];
    endingStarLayout = [];
    for (let i=0; i<endingConfig.starCount; i++) {
        let x=random(), y=random();
        if (i%3===0) {
            let center=0.68-0.38*x+0.09*Math.sin(x*6);
            y=endingClamp(center+(random()+random()+random()-1.5)*0.36,0.01,0.99);
        }
        let depth=random(), bright=random();
        let size=depth>0.98?random(2.0,3.6):depth>0.87?random(1.0,1.8):random(0.35,1.05);
        let hue=Math.floor(endingClamp(x*0.52+y*0.26+random()*0.38,0,0.999)*palette.length);
        endingStarLayout.push({x,y,size,phase:random(TWO_PI),speed:random(0.55,2.1),brightness:0.15+bright*0.85,rgb:palette[hue],depth});
    }
    endingStarLayout[0]={x:0.5,y:0.46,size:3.2,phase:0,speed:1.2,brightness:1,rgb:palette[0],depth:1};
    endingNebula=null;
}

function endingClamp(v, low = 0, high = 1) {
    return Math.max(low, Math.min(high, v));
}

function endingEase(v) {
    v = endingClamp(v);
    return v * v * (3 - 2 * v);
}

function endingElapsed() {
    return millis() - endingPhaseStart;
}

function endingSetPhase(phase) {
    endingPhase = phase;
    endingPhaseStart = millis();
    endingHoldStart = -1;
    endingTrail = [];
    endingPreviousBrush = null;
    endingLastBrushTime = -1;
    endingPreviousHands.clear();
}

function startEnding() {
    if (endingActive) return;
    stopEnding();
    if (typeof updateBatterySystem === "function") updateBatterySystem();
    endingPhoneClock = typeof getPhoneClock === "function" ? String(getPhoneClock()) : "--:--";
    endingPhoneBattery = typeof getPhoneBattery === "function" ? getPhoneBattery() : null;
    endingPhraseUntil = 0;
    endingLastStar = 0;
    endingActive = true;
    endingStartTime = millis();
    endingStarsDone = 0;
    endingLitStars.clear();
    endingTouchLatch.clear();
    endingStarFlash.clear();
    endingLastTouch = -Infinity;
    endingMouseMode = false;
    endingParticles = [];
    endingGenerateStars();
    endingLoadMemoryIllustration();
    endingDust = [];
    endingFirstTouch = -1;
    endingNextNoteTime = 0;
    endingFailedMessages = typeof msgUserReplies !== "undefined"
        ? (msgUserReplies.mom || []).filter(m => m.failed).slice(-2).map(m => String(m.content || ""))
        : [];
    if (typeof stopPhoneBranch === "function") stopPhoneBranch();
    if (typeof stopMusicPlayback === "function") stopMusicPlayback();
    if (typeof removeMusicSearchInput === "function") removeMusicSearchInput();
    if (typeof stopMonsterGrowl === "function") stopMonsterGrowl();
    if (typeof stopStoryAudio === "function") stopStoryAudio();
    if (typeof stopGameDeathSound === "function") stopGameDeathSound();
    if (typeof stopBatterySystem === "function") stopBatterySystem();
    gameState = "ending";
    if (typeof updateMenuMusic === "function") updateMenuMusic();
    endingSetPhase("loading");
    startEndingMusic();
    startEndingTracking();
}

function endingStopVoice() {
    if (endingPlayer) {
        try { endingPlayer.stop(); } catch (e) { console.error(e); }
    }
    endingVoiceStarted = false;
}

function endingDisposeVoice() {
    endingStopVoice();
    if (endingPlayer) {
        try { endingPlayer.dispose(); } catch (e) { console.error(e); }
    }
    endingPlayer = null;
}

function endingEnsureSynth() {
    if (endingSynth) return endingSynth;
    endingSynth = new Tone.PolySynth(Tone.Synth, {
        oscillator: {type: "sine"},
        envelope: {attack: 0.005, decay: 0.42, sustain: 0.04, release: 0.85},
        volume: -16
    }).toDestination();
    return endingSynth;
}

async function startEndingMusic() {
    let session = endingSession;
    endingAudioPending = true;
    try {
        await Tone.start();
        if (!endingActive || session !== endingSession || endingPhase !== "loading") return;
        endingEnsureSynth();
        let player = new Tone.Player({loop: false, volume: -8, fadeIn: 0.15, fadeOut: 0.4}).toDestination();
        endingPlayer = player;
        await player.load(endingConfig.musicFile);
        if (!endingActive || session !== endingSession || endingPlayer !== player || endingPhase !== "loading") return;
        endingVoiceLength = player.buffer.duration;
        if (!Number.isFinite(endingVoiceLength) || endingVoiceLength <= 0) throw new Error("Invalid ending audio");
        endingIntroLength = Math.max(1000, Math.min(endingConfig.voicePauseAt, endingVoiceLength) * 1000);
        let now = Tone.now();
        player.start(now, 0);
        endingVoiceStarted = true;
        endingVoiceStartedAt = now;
        endingSetPhase("intro");
    } catch (error) {
        console.error("Ending music:", error);
        if (endingActive && session === endingSession && endingPhase === "loading") {
            endingDisposeVoice();
            endingVoiceLength = 0;
            endingIntroLength = 8000;
            endingSetPhase("intro");
            endingPlayNotes(["C4","C4","G4","G4","A4","A4","G4"], 0.5, true);
        }
    } finally {
        if (session === endingSession) endingAudioPending = false;
    }
}

function endingResumeVoice() {
    if (!endingPlayer || !endingPlayer.loaded) return;
    let offset = endingClamp(endingConfig.voiceResumeAt, 0, Math.max(0, endingVoiceLength - 0.1));
    try {
        endingPlayer.volume.value = -10;
        let now = Tone.now();
        endingPlayer.start(now, offset);
        endingVoiceStarted = true;
        endingVoiceStartedAt = now - offset;
    } catch (error) { console.error(error); }
}

function endingPlayNotes(notes, delay = 0, longLast = false) {
    try {
        let synth = endingEnsureSynth();
        let now = Tone.now() + 0.025 + delay;
        notes.forEach((note, i) => {
            let duration = longLast && i === notes.length - 1 ? 0.65 : 0.22;
            synth.triggerAttackRelease(note, duration, now + i * 0.3, 0.75);
        });
    } catch (error) { console.error(error); }
}

function endingModelReady() {
    if (endingModel) return Promise.resolve(endingModel);
    if (!endingModelPromise) {
        endingModelPromise = new Promise((resolve, reject) => {
            let timeout = setTimeout(() => reject(new Error("Hand model timeout")), 30000);
            let model;
            const done = result => { clearTimeout(timeout); resolve(result); };
            const fail = error => { clearTimeout(timeout); reject(error); };
            try {
                model = ml5.handPose({maxHands: 2, flipped: false}, () => Promise.resolve(model).then(done, fail));
                if (model && typeof model.then === "function") model.then(done, fail);
            } catch (error) { fail(error); }
        }).catch(error => { endingModelPromise = null; throw error; });
    }
    return endingModelPromise;
}

async function startEndingTracking() {
    let session = ++endingTrackSession;
    endingTrackState = "loading";
    endingTrackStart = millis();
    let stream = null;
    try {
        if (!navigator.mediaDevices?.getUserMedia || typeof ml5 === "undefined") throw new Error("Hand tracking unavailable");
        stream = await navigator.mediaDevices.getUserMedia({
            video: {width: {ideal: 640}, height: {ideal: 480}, facingMode: "user"}, audio: false
        });
        if (!endingActive || session !== endingTrackSession) {
            stream.getTracks().forEach(t => t.stop());
            return;
        }
        endingStream = stream;
        let video = createVideo([]);
        endingVideo = video;
        video.hide();
        video.elt.muted = true;
        video.elt.autoplay = true;
        video.elt.playsInline = true;
        video.elt.srcObject = stream;
        await video.elt.play();
        await new Promise((resolve, reject) => {
            let begin = performance.now();
            function check() {
                if (!endingActive || session !== endingTrackSession) return reject(new Error("Cancelled"));
                if (video.elt.readyState >= 2 && video.elt.videoWidth > 0) {
                    video.size(video.elt.videoWidth, video.elt.videoHeight);
                    return resolve();
                }
                if (performance.now() - begin > 12000) return reject(new Error("Video timeout"));
                requestAnimationFrame(check);
            }
            check();
        });
        let model = await endingModelReady();
        if (!endingActive || session !== endingTrackSession) return;
        endingModel = model;
        endingDetecting = true;
        endingTrackLast = millis();
        model.detectStart(video, hands => {
            if (!endingActive || session !== endingTrackSession) return;
            endingTrackState = "live";
            endingTrackLast = millis();
            endingGotHands(hands || []);
        });
    } catch (error) {
        if (session === endingTrackSession && endingActive) {
            console.error("Ending camera:", error);
            endingUseMouse();
        } else if (stream) {
            stream.getTracks().forEach(t => t.stop());
        }
    }
}

function stopEndingTracking() {
    endingTrackSession++;
    if (endingDetecting && endingModel) {
        try { endingModel.detectStop(); } catch (error) { console.error(error); }
    }
    endingDetecting = false;
    if (endingStream) endingStream.getTracks().forEach(t => t.stop());
    if (endingVideo) {
        endingVideo.elt.pause();
        endingVideo.elt.srcObject = null;
        endingVideo.remove();
    }
    endingStream = null;
    endingVideo = null;
    endingHand = null;
    endingHands = [];
    endingPreviousHands.clear();
    endingTrackState = "idle";
}

function endingUseMouse() {
    stopEndingTracking();
    endingMouseMode = true;
    endingHoldStart = -1;
    endingTrackState = "mouse";
}

function endingGotHands(hands) {
    if (!endingVideo) return;
    let vw=endingVideo.elt.videoWidth||640, vh=endingVideo.elt.videoHeight||480;
    let previous=millis()-endingHandSeen<450?endingHands:[];
    let used=new Set();
    let next=[];
    for (let hand of hands.slice(0,2)) {
        let k=hand.keypoints;
        if (!k||k.length<21) continue;
        let center=[0,5,9,13,17].reduce((a,i)=>({x:a.x+k[i].x/5,y:a.y+k[i].y/5}),{x:0,y:0});
        let x=endingClamp((0.92-center.x/vw)/0.84), y=endingClamp((center.y/vh-0.08)/0.84);
        let match=null, best=0.28;
        for(let p of previous) {
            if(used.has(p.id)) continue;
            let d=Math.hypot(x-p.x,y-p.y);
            if(d<best){best=d;match=p;}
        }
        let id=match?match.id:++endingHandId;
        if(match){used.add(id); x=lerp(match.x,x,0.52); y=lerp(match.y,y,0.52);}
        next.push({id,x,y});
    }
    endingHands=next;
    endingHandSeen=millis();
}

function endingPointer() {
    return endingContactPoints()[0] || null;
}

function endingContactPoints() {
    if(endingMouseMode) return [{id:"mouse",x:mouseX,y:mouseY}];
    if(millis()-endingHandSeen>450) return [];
    return endingHands.map(p=>({id:p.id,x:p.x*width,y:p.y*height}));
}

function endingStarPoints() {
    return endingStarLayout.map(s => ({...s, x:s.x*width, y:s.y*height}));
}

function endingHitRadius() { return endingClamp(min(width,height)*0.065,24,65); }
function endingReachRadius() { return min(width, height) * 0.105; }

function endingBurst(x, y, count = 24) {
    for (let i = 0; i < count; i++) {
        let angle = random(TWO_PI);
        let speed = random(15, 90);
        endingParticles.push({x, y, vx: cos(angle)*speed, vy: sin(angle)*speed, size: random(1, 3.5), born: millis(), duration: random(650, 1400)});
    }
    if (endingParticles.length > 250) endingParticles.splice(0, endingParticles.length - 250);
}

function endingHitStar(index, points) {
    if(endingPhase!=="stars"||endingLitStars.has(index)||!points[index]) return;
    let now=millis();
    if(endingFirstTouch<0) endingFirstTouch=now;
    endingLastTouch=now;
    endingLitStars.add(index);
    endingStarFlash.set(index,now);
    endingLastStar=index;
    endingStarsDone++;
}

function endingReachStar() {
    if (endingPhase !== "reach") return;
    endingBurst(width / 2, height * 0.46, 65);
    stopEndingTracking();
    endingSetPhase("white");
}

function endingUpdateHand() {
    let pointers=endingContactPoints().filter(p=>p.x>=0&&p.x<=width&&p.y>=0&&p.y<=height);
    let now=millis(), current=new Map(), points=endingStarPoints(), radius=endingHitRadius();
    for(let p of pointers) {
        let prev=endingPreviousHands.get(p.id);
        if(!prev||now-prev.time>250||Math.hypot(p.x-prev.x,p.y-prev.y)>Math.hypot(width,height)*0.40) prev=p;
        current.set(p.id,{...p,time:now});
        if(endingPhase!=="stars"||endingElapsed()<350) continue;
        let dx=p.x-prev.x,dy=p.y-prev.y,len=dx*dx+dy*dy;
        for(let i=0;i<points.length;i++) {
            if(endingLitStars.has(i)) continue;
            let q=points[i];
            let a=len?endingClamp(((q.x-prev.x)*dx+(q.y-prev.y)*dy)/len):0;
            if(Math.hypot(q.x-prev.x-dx*a,q.y-prev.y-dy*a)<=radius+q.size) endingHitStar(i,points);
        }
    }
    endingPreviousHands=current;
}

function endingStartPhrase() {
    let beat=endingConfig.beatSeconds;
    endingPhraseUntil=millis()+beat*16*1000+120;
    try {
        let synth=endingEnsureSynth();
        let start=Tone.now()+0.06;
        let notes=endingNotes.flat();
        for(let i=0;i<notes.length;i++) {
            let slot=i+(i>=7?1:0);
            let long=i===6||i===13;
            synth.triggerAttackRelease(notes[i],beat*(long?1.65:0.78),start+slot*beat,0.56);
        }
    } catch(error){console.error(error);}
}

function endingStartRealAudio() {
    try {
        let passenger = typeof storySounds !== "undefined" ? storySounds.passengers : null;
        if (passenger?.loaded && passenger.state !== "started") {
            passenger.start();
            endingRealAudio = true;
        }
    } catch (error) { console.error(error); }
}

function endingUpdate() {
    let t = endingElapsed();
    if (!endingMouseMode && (endingTrackState === "loading" || endingTrackState === "live")) {
        if (endingTrackState === "loading" && millis() - endingTrackStart > endingConfig.cameraTimeout ||
            endingDetecting && millis() - endingTrackLast > 12000) endingUseMouse();
    }
    if (endingPhase === "loading" && t >= 15000) {
        endingDisposeVoice();
        endingAudioPending = false;
        endingVoiceLength = 0;
        endingIntroLength = 8000;
        endingSetPhase("intro");
        endingPlayNotes(["C4","C4","G4","G4","A4","A4","G4"], 0.5, true);
    } else if (endingPhase === "intro" && t >= endingIntroLength) {
        endingStopVoice();
        endingSetPhase("stars");
        endingStartPhrase();
    } else if (endingPhase === "stars") {
        endingUpdateHand();
        if(millis()>=endingPhraseUntil) {
            if(endingStarsDone>=Math.min(endingConfig.requiredStars,endingStarLayout.length)&&t>=endingConfig.minPlayTime) {
                stopEndingTracking();
                endingResumeVoice();
                endingSetPhase("starFade");
            } else endingStartPhrase();
        }
    } else if (endingPhase === "starFade" && t >= endingConfig.starFadeTime) {
        endingSetPhase("memory");
    } else if (endingPhase === "memory") {
        if (t >= 9000 && endingPlayer && endingVoiceStarted) {
            endingPlayer.volume.value = lerp(-10, -42, endingClamp((t - 9000) / 8000));
        }
        if (t >= 17000) {
            endingStopVoice();
            endingStartRealAudio();
            endingSetPhase("wake");
        }
    } else if (endingPhase === "wake" && t >= 5500) {
        endingSetPhase("phoneRise");
    } else if (endingPhase === "phoneRise" && t >= endingConfig.phoneRiseTime + endingConfig.phoneSettleTime) {
        endingSetPhase("notification");
        endingPlayNotes(["C5", "G5"]);
    } else if (endingPhase === "sending" && t >= 800) {
        endingSetPhase("delivered");
    } else if (endingPhase === "delivered" && t >= 3000) {
        endingSetPhase("fadeout");
    } else if (endingPhase === "fadeout" && t >= 1600) {
        if (endingRealAudio && typeof stopStorySound === "function") stopStorySound("passengers");
        endingRealAudio = false;
        endingPlayNotes(["G4", "E4", "D4", "C4"], 0.3, true);
        endingSetPhase("credits");
    }
}

function endingText(content, x, y, size, alpha = 235, font = bodyFont) {
    push();
    textFont(font); textStyle(NORMAL); textAlign(CENTER, CENTER); textSize(size);
    while (textWidth(content) > width * 0.91 && size > 10) textSize(--size);
    noStroke(); fill(235, endingClamp(alpha,0,255));
    drawingContext.shadowColor = "rgba(0,0,0,0.65)";
    drawingContext.shadowBlur = 5;
    text(content, x, y);
    pop();
}

function endingOverlay(gray, alpha) {
    push(); rectMode(CORNER); noStroke(); fill(gray, endingClamp(alpha,0,255)); rect(0,0,width,height); pop();
}

function endingDrawDust(alpha = 1) {
    push(); noStroke();
    let t = millis()/1000;
    for (let d of endingDust) {
        let a = (0.35 + 0.65*(sin(t*d.speed+d.phase)+1)/2)*95*alpha;
        fill(225, a);
        circle(d.x*width + sin(t*0.25+d.phase)*5, d.y*height, d.size);
    }
    pop();
}

function endingGlow(x, y, radius, alpha, warm = false) {
    if (radius <= 0 || alpha <= 0) return;
    let ctx = drawingContext;
    ctx.save();
    let g = ctx.createRadialGradient(x,y,0,x,y,radius);
    let c = warm ? "255,219,120" : "235,235,235";
    g.addColorStop(0, `rgba(${c},${endingClamp(alpha)})`);
    g.addColorStop(0.25, `rgba(${c},${endingClamp(alpha)*0.30})`);
    g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
    ctx.restore();
}

function endingDrawStar(x,y,r,alpha=1,warm=false) {
    if (r <= 0 || alpha <= 0) return;
    endingGlow(x,y,r*3.7,alpha*0.68,warm);
    push(); noStroke();
    if (warm) fill(255,233,160,alpha*255); else fill(245,245,245,alpha*255);
    beginShape();
    for (let i=0;i<10;i++) {
        let a = -HALF_PI+i*PI/5;
        let rr = i%2===0 ? r : r*0.42;
        vertex(x+cos(a)*rr,y+sin(a)*rr);
    }
    endShape(CLOSE); pop();
}

function endingDrawParticles() {
    endingParticles = endingParticles.filter(p => millis()-p.born < p.duration);
    push(); noStroke();
    for (let p of endingParticles) {
        let q = (millis()-p.born)/p.duration;
        fill(255, 223, 140, (1-q)*190);
        circle(p.x+p.vx*q,p.y+p.vy*q,p.size*(1-q*0.6));
    }
    pop();
}

function endingDrawPointer() {
    for(let p of endingContactPoints()) {
        if(p.x<0||p.x>width||p.y<0||p.y>height) continue;
        endingGlow(p.x,p.y,endingHitRadius()*1.4,0.055,false);
    }
}

function endingPhoneLayout(offset = 0) {
    let ratio = typeof phoneImage !== "undefined" && phoneImage ? phoneImage.width/phoneImage.height : 0.6;
    let h = min(height*0.9,width*0.9/ratio);
    let w = h*ratio;
    let x = (width-w)/2, y = (height-h)/2+offset;
    let a = typeof phoneScreenArea !== "undefined" ? phoneScreenArea : {x:0.21,y:0.19,w:0.58,h:0.60};
    return {x,y,w,h,screenX:x+w*a.x,screenY:y+h*a.y,screenW:w*a.w,screenH:h*a.h};
}

function endingPhoneShell(p) {
    push(); imageMode(CORNER); rectMode(CORNER); noStroke();
    if (typeof phoneImage !== "undefined" && phoneImage) image(phoneImage,p.x,p.y,p.w,p.h);
    else {fill(35); rect(p.x,p.y,p.w,p.h,20);}
    fill(15); rect(p.screenX,p.screenY,p.screenW,p.screenH);
    pop();
}

function endingPhoneText(p, content, nx, ny, size=0.045, gray=235, align=CENTER, bold=false) {
    push(); textFont("Arial"); textStyle(bold?BOLD:NORMAL); textAlign(align,CENTER); textSize(p.screenW*size);
    noStroke(); fill(gray); text(content,p.screenX+p.screenW*nx,p.screenY+p.screenH*ny); pop();
}

function endingPhoneRect(p,nx,ny,nw,nh,shade,r=0.035) {
    push(); rectMode(CORNER); noStroke(); fill(shade);
    rect(p.screenX+p.screenW*nx,p.screenY+p.screenH*ny,p.screenW*nw,p.screenH*nh,p.screenW*r); pop();
}

function endingPhoneStatus(p,real=false) {
    endingPhoneText(p,real?"5G":"No Signal",0.045,0.035,0.034,210,LEFT);
    endingPhoneText(p,endingPhoneClock,0.5,0.035,0.034,210);
    let level=endingPhoneBattery;
    endingPhoneText(p,level===null?"--%":level+"%",0.95,0.035,0.034,level!==null&&level<=3?color(210,90,90):210,RIGHT);
}

function endingDrawPlayer(p,progress) {
    endingPhoneShell(p); endingPhoneStatus(p);
    let v = {x:p.screenX,y:p.screenY,w:p.screenW,h:p.screenH};
    endingPhoneText(p,"‹ Library",0.045,0.115,0.045,190,LEFT);
    endingPhoneText(p,"Now Playing",0.65,0.115,0.05,220,CENTER,true);
    let cover = min(v.w*0.60,v.h*0.25);
    if (typeof drawMusicCover === "function") drawMusicCover(v.x+v.w*0.5,v.y+v.h*0.31,cover);
    else endingPhoneText(p,"♪",0.5,0.31,0.2);
    endingPhoneText(p,"Twinkle, Twinkle, Little Star",0.5,0.47,0.048,235,CENTER,true);
    endingPhoneText(p,"Traditional",0.5,0.515,0.04,155);
    let x1=v.x+v.w*0.10,x2=v.x+v.w*0.90,y=v.y+v.h*0.58;
    let knobX=lerp(x1,x2,progress);
    push(); strokeCap(ROUND); stroke(65); strokeWeight(max(2,v.w*0.012)); line(x1,y,x2,y);
    stroke(220); line(x1,y,knobX,y); noStroke(); fill(235); circle(knobX,y,v.w*0.035);
    circle(v.x+v.w*0.5,v.y+v.h*0.69,v.w*0.18); fill(25); rectMode(CENTER);
    let s=v.w*0.18; rect(v.x+v.w*0.5-s*0.12,v.y+v.h*0.69,s*0.10,s*0.35,1);
    rect(v.x+v.w*0.5+s*0.12,v.y+v.h*0.69,s*0.10,s*0.35,1); pop();
    if (typeof formatMusicTime === "function") {
        endingPhoneText(p,formatMusicTime(progress*endingVoiceLength),0.10,0.61,0.034,145,LEFT);
        endingPhoneText(p,formatMusicTime(endingVoiceLength),0.90,0.61,0.034,145,RIGHT);
    }
    endingPhoneText(p,"Lyrics",0.5,0.825,0.05,180);
    return {x:knobX,y,r:v.w*0.0175};
}

function endingDrawIntro() {
    let t=endingPhase==="loading"?0:endingElapsed()/endingIntroLength;
    let p=endingPhoneLayout();
    drawStoryImage(storyImages.dark,1.065); drawStoryLighting();
    let audioTime=endingVoiceStarted?Math.max(0,Tone.now()-endingVoiceStartedAt):0;
    let progress=endingVoiceLength>0?endingClamp(audioTime/endingVoiceLength):0;
    let dot=endingDrawPlayer(p,progress);
    let fade=endingEase((t-0.24)/0.43);
    endingOverlay(0,fade*255);
    if(t>=0.24) {
        let q=endingEase((t-0.24)/0.43);
        let x=lerp(dot.x,width/2,q), y=lerp(dot.y,height*0.46,q);
        let top=endingStarPoints()[0];
        let lift=endingEase((t-0.69)/0.31);
        x=lerp(x,top.x,lift); y=lerp(y,top.y,lift);
        endingGlow(x,y,18+35*q,0.8);
        if(q<0.8) {push();noStroke();fill(245);circle(x,y,lerp(dot.r*2,10,q));pop();}
        else endingDrawFieldStar(top,x,y,1,0,0);
        endingDrawDust(endingEase((t-0.68)/0.32));
        let points = endingStarPoints();
        push();
        for (let i = 1; i < points.length; i++) {
            let a = endingEase((t - 0.68 - (i % 17) * 0.005) / 0.19);
            endingDrawFieldStar(points[i], points[i].x, points[i].y, a, 0, 0);
        }
        pop();
    }
}

function endingDrawFieldStar(p,x,y,opacity,warm,flash) {
    let t=millis()/1000;
    let pulse=0.5+0.5*Math.sin(t*p.speed+p.phase);
    let a=endingClamp((0.12+p.brightness*0.38+pulse*0.15+warm*0.48)*opacity);
    let r=p.size*(0.87+pulse*0.2+warm*0.35+flash*0.12);
    let rgb=p.rgb||[255,224,160];
    let gray=145+p.brightness*80;
    let c=rgb.map(v=>Math.round(lerp(gray,v,warm)));
    let ctx=drawingContext;
    if(p.depth>0.98 || (warm>0.05&&p.depth>0.84)) {
        let radius=r*(warm>0.05?8:5), g=ctx.createRadialGradient(x,y,0,x,y,radius);
        g.addColorStop(0,`rgba(${c.join(',')},${a*(0.19+warm*0.25)})`);
        g.addColorStop(0.24,`rgba(${c.join(',')},${a*0.075})`);
        g.addColorStop(1,`rgba(${c.join(',')},0)`);
        ctx.fillStyle=g; ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
    }
    ctx.fillStyle=`rgba(${c.join(',')},${a})`;
    ctx.beginPath();ctx.arc(x,y,Math.max(0.32,r),0,Math.PI*2);ctx.fill();
    if(p.depth>0.988) {
        let spike=r*(2.0+pulse*1.8);
        ctx.strokeStyle=`rgba(${c.join(',')},${a*0.35})`;ctx.lineWidth=0.65;
        ctx.beginPath();ctx.moveTo(x-spike*0.72,y);ctx.lineTo(x+spike*0.72,y);ctx.moveTo(x,y-spike);ctx.lineTo(x,y+spike);ctx.stroke();
    }
}

function endingDrawConstellation() {
    background(2,3,6);
    let ctx=drawingContext, t=endingElapsed();
    ctx.save();
    for(let i=0;i<7;i++) {
        let x=width*(0.06+i*0.15), y=height*(0.68-0.38*(0.06+i*0.15)+0.09*Math.sin((0.06+i*0.15)*6));
        let r=Math.max(width,height)*0.23;
        let g=ctx.createRadialGradient(x,y,0,x,y,r);
        g.addColorStop(0,"rgba(115,115,115,0.036)");g.addColorStop(1,"rgba(115,115,115,0)");
        ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
    }
    let points=endingStarPoints();
    for(let i=0;i<points.length;i++) {
        let p=points[i];
        let age=endingStarFlash.has(i)?millis()-endingStarFlash.get(i):0;
        let warm=endingLitStars.has(i)?endingEase(age/650):0;
        let flash=endingLitStars.has(i)?Math.exp(-age/750):0;
        endingDrawFieldStar(p,p.x,p.y,1,warm,flash);
    }
    ctx.restore();
    if(endingPhase==="stars") {
        endingDrawPointer();
        if(t<5200 || !endingContactPoints().length) endingDrawTrackingHint();
    }
}

function endingDrawTrackingHint() {
    let label=endingMouseMode?"Sweep your mouse across the stars.":endingTrackState==="loading"?"Connecting camera... / Press M for mouse mode":!endingContactPoints().length?"Show your hands to the camera. / Press M for mouse mode":"Let your hands drift through the stars.";
    let a=endingContactPoints().length?170*(1-endingEase((endingElapsed()-3800)/1400)):175;
    endingText(label,width/2,height*0.92,min(width*0.017,20),a);
}

function endingDrawReach() {
    background(0); endingDrawDust();
    let r=endingReachRadius();
    let pulse=1+sin(millis()*0.0028)*0.045;
    endingDrawStar(width/2,height*0.46,r*0.67*pulse,1,true);
    endingText("Reach out.",width/2,height*0.78,min(width*0.032,38));
    endingDrawTrackingHint(); endingDrawPointer();
}

function endingLoadMemoryIllustration() {
    if (endingMemoryIllustration || endingMemoryIllustrationLoading) return;
    endingMemoryIllustrationLoading = true;
    loadImage(
        "./assets/image_play/mom_me.jpg",
        img => {
            endingMemoryIllustration = img;
            endingMemoryIllustrationLoading = false;
        },
        error => {
            endingMemoryIllustrationLoading = false;
            console.error("Memory illustration failed to load:", error);
        }
    );
}

function endingDrawMemoryIllustration(elapsed) {
    if (!endingMemoryIllustration || !endingMemoryIllustration.width || !endingMemoryIllustration.height) return;
    let alpha = 255 * min(
        endingEase((elapsed - 1000) / 1600),
        endingEase((15000 - elapsed) / 1400)
    );
    if (alpha <= 0) return;
    let scaleValue = min(width / endingMemoryIllustration.width, height / endingMemoryIllustration.height);
    let w = endingMemoryIllustration.width * scaleValue;
    let h = endingMemoryIllustration.height * scaleValue;
    push();
    imageMode(CORNER);
    tint(255, alpha);
    image(endingMemoryIllustration, (width - w) / 2, height - h, w, h);
    pop();
}

function endingDrawMemory() {
    background(0);
    endingDrawMemoryIllustration(endingElapsed());
    let t=endingElapsed()-1000;
    let durations=[5000,4000,5000];
    for (let i=0;i<endingMemory.length;i++) {
        if (t>=0 && t<durations[i]) {
            let alpha=255*min(endingClamp(t/650),endingClamp((durations[i]-t)/650));
            endingText(endingMemory[i],width/2,height*0.5,min(width*0.030,36),alpha);
            break;
        }
        t-=durations[i];
    }
}

function endingDrawReality() {
    drawStoryImage(storyImages.bright,1.04);
    if(endingPhase==="wake") {
        let t=endingElapsed();
        drawStoryEyelids(1-endingEase(t/2400));
        if(t>2600) endingText("It was only a dream...",width/2,height*0.76,min(width*0.025,30),235*endingClamp((t-2600)/650));
    }
}

function endingPhoneHit(p,nx,ny,nw,nh) {
    return mouseX>=p.screenX+p.screenW*nx && mouseX<=p.screenX+p.screenW*(nx+nw) && mouseY>=p.screenY+p.screenH*ny && mouseY<=p.screenY+p.screenH*(ny+nh);
}

function endingDrawMessages() {
    endingDrawReality();
    let offset=endingPhase==="phoneRise"?height*(1-endingEase(endingElapsed()/endingConfig.phoneRiseTime)):0;
    let p=endingPhoneLayout(offset);
    endingPhoneShell(p); endingPhoneStatus(p,true);
    if(endingPhase==="phoneRise") return;
    if(endingPhase==="notification") {
        endingPhoneRect(p,0.05,0.11,0.90,0.21,color(52));
        endingPhoneText(p,"Mom",0.10,0.16,0.055,245,LEFT,true);
        endingPhoneText(p,"now",0.90,0.16,0.038,170,RIGHT);
        endingPhoneText(p,"Get home safe, honey.",0.10,0.23,0.045,235,LEFT);
        endingPhoneText(p,"Tap to open",0.5,0.29,0.032,175);
        if(endingPhoneHit(p,0.05,0.11,0.90,0.21)) cursor(HAND);
    } else {
        endingPhoneText(p,"Mom",0.5,0.11,0.065,240,CENTER,true);
        for(let i=0;i<endingFailedMessages.length;i++) {
            let msg=endingFailedMessages[i].replace(/\s+/g," ");
            if(msg.length>27) msg=msg.slice(0,26)+"…";
            let y=0.22+i*0.13;
            endingPhoneRect(p,0.24,y,0.63,0.09,color(76));
            endingPhoneText(p,msg,0.55,y+0.045,0.035,225);
            push();noStroke();fill(213,98,98);textFont("Arial");textAlign(CENTER,CENTER);textSize(p.screenW*0.055);text("!",p.screenX+p.screenW*0.92,p.screenY+p.screenH*(y+0.045));pop();
        }
        endingPhoneRect(p,0.07,0.49,0.74,0.09,color(49));
        endingPhoneText(p,"Get home safe, honey.",0.44,0.535,0.046,240);
        if(endingPhase==="message") {
            endingPhoneRect(p,0.10,0.72,0.80,0.10,color(73,90,83));
            endingPhoneText(p,"I'm coming home, Mom.",0.50,0.77,0.044,245);
            endingPhoneText(p,"Tap to send",0.5,0.85,0.034,160);
            if(endingPhoneHit(p,0.10,0.72,0.80,0.10)) cursor(HAND);
        } else {
            endingPhoneRect(p,0.19,0.67,0.74,0.09,color(65,96,77));
            endingPhoneText(p,"I'm coming home, Mom.",0.56,0.715,0.044,245);
            endingPhoneText(p,endingPhase==="sending"?"Sending...":"Delivered",0.92,0.80,0.036,175,RIGHT);
        }
    }
    if(endingPhase==="fadeout") endingOverlay(0,endingEase(endingElapsed()/1600)*255);
}

function endingDrawCredits() {
    background(0);
    let a=255*endingClamp(endingElapsed()/1800);
    endingText("THE LAST SUBWAY",width/2,height*0.31,min(width*0.082,88),a,titleFont);
    endingText("THE END",width/2,height*0.46,min(width*0.036,36),a,titleFont);
    endingText("Created by Hanni & Yanyu",width/2,height*0.60,min(width*0.025,28),a);
    endingText("NYU IDM — Creative Coding · Fall 2026",width/2,height*0.66,min(width*0.018,20),a*0.8);
    if(endingElapsed()>=1800) {
        let hover=insideButton(width/2,height*0.80,min(width*0.6,300),60);
        endingText("Play Again",width/2,height*0.80,min(width*0.03,30),hover?255:180);
        if(hover) cursor(HAND);
    }
}

function drawEnding() {
    if (!endingActive) return;
    endingUpdate();
    cursor(ARROW); background(0);
    if(["loading","intro"].includes(endingPhase)) endingDrawIntro();
    else if(endingPhase==="stars") endingDrawConstellation();
    else if(endingPhase==="starFade") {
        endingDrawConstellation();
        endingOverlay(0, endingEase(endingElapsed()/endingConfig.starFadeTime)*255);
    }
    else if(endingPhase==="reach") endingDrawReach();
    else if(endingPhase==="memory") endingDrawMemory();
    else if(endingPhase==="wake") endingDrawReality();
    else if(["phoneRise","notification","message","sending","delivered","fadeout"].includes(endingPhase)) endingDrawMessages();
    else if(endingPhase==="credits") endingDrawCredits();
}

function endingMousePressed() {
    if (!endingActive || gameState!=="ending") return;
    if(endingPhase==="notification") {
        if(endingPhoneHit(endingPhoneLayout(),0.05,0.11,0.90,0.21)) endingSetPhase("message");
    } else if(endingPhase==="message") {
        if(endingPhoneHit(endingPhoneLayout(),0.10,0.72,0.80,0.10)) {
            if(typeof playButtonSound==="function") playButtonSound();
            endingSetPhase("sending");
        }
    } else if(endingPhase==="credits" && endingElapsed()>=1800 && insideButton(width/2,height*0.80,min(width*0.6,300),60)) {
        finishEnding();
    }
}

function stopEnding() {
    endingSession++;
    endingActive=false;
    stopEndingTracking();
    endingDisposeVoice();
    if(endingSynth) {
        try { endingSynth.releaseAll(); endingSynth.dispose(); } catch(error) { console.error(error); }
    }
    endingSynth=null;
    if(endingRealAudio && typeof stopStorySound==="function") stopStorySound("passengers");
    endingRealAudio=false;
    endingAudioPending=false;
    endingVoiceLength=0;
    endingVoiceStartedAt=0;
    endingPhase="idle";
    endingStarsDone=0;
    endingLitStars.clear();
    endingTouchLatch.clear();
    endingStarFlash.clear();
    endingLastTouch=-Infinity;
    endingFirstTouch=-1;
    endingNextNoteTime=0;
    endingPreviousBrush=null;
    endingLastBrushTime=-1;
    endingHand=null;
    endingHands=[];
    endingPreviousHands.clear();
    endingPhraseUntil=0;
    endingMouseMode=false;
    endingParticles=[];
    endingTrail=[];
    endingHoldStart=-1;
}

function finishEnding() {
    stopEnding();
    if(typeof resetGameProgress==="function") resetGameProgress();
    try { localStorage.removeItem("lastSubwaySave"); } catch(error) { console.error(error); }
    gameState="menu";
    if(typeof updateMenuMusic==="function") updateMenuMusic();
}

window.addEventListener("keydown", event=>{
    if(endingActive && gameState==="ending" && event.code==="KeyM" && !event.repeat && ["loading","intro","stars"].includes(endingPhase)) {
        event.preventDefault(); endingUseMouse();
    }
});
window.addEventListener("pagehide", stopEnding);
