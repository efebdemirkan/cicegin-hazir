const FULL = Math.PI * 2;
const PITCH = { min: -0.12, max: 0.5 };
const FRICTION = 3.4;
const FASTEST = 4.5;
const STOPPED = 0.02;
const REST_MS = 80;
const RETURN_SPEED = 6;
const BACK_FROM = 0.9;
const KEY_STEP = Math.PI / 8;
const NUDGE = { seconds: 1.9, reach: 0.55 };
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const shortest = (angle) => angle - FULL * Math.round(angle / FULL);
export const makeTurnable = (node, { still, pixelsPerRadian, onMove, onFirstDrag }) => {
    let yaw = 0;
    let pitch = 0;
    let speed = 0;
    let target = null;
    let nudgeAt = null;
    let held = null;
    let hasDragged = false;
    const report = () => {
        const degrees = Math.round((((yaw % FULL) + FULL) % FULL) * (360 / FULL)) % 360;
        node.setAttribute('aria-valuenow', String(degrees));
        node.setAttribute('aria-valuetext', `${degrees} derece`);
    };
    const touched = () => {
        target = null;
        nudgeAt = null;
        if (hasDragged)
            return;
        hasDragged = true;
        onFirstDrag();
    };
    node.addEventListener('pointerdown', (event) => {
        if (held || event.button !== 0)
            return;
        held = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp };
        node.setPointerCapture(event.pointerId);
        speed = 0;
        target = null;
    });
    node.addEventListener('pointermove', (event) => {
        if (held?.id !== event.pointerId)
            return;
        const dx = (event.clientX - held.x) / pixelsPerRadian();
        const dy = (event.clientY - held.y) / pixelsPerRadian();
        if (dx === 0 && dy === 0)
            return;
        touched();
        yaw += dx;
        pitch = clamp(pitch + dy * 0.6, PITCH.min, PITCH.max);
        const seconds = Math.max(0.004, (event.timeStamp - held.time) / 1000);
        speed = clamp(speed * 0.5 + (dx / seconds) * 0.5, -FASTEST, FASTEST);
        held = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp };
        report();
        onMove();
    });
    const release = (event) => {
        if (held?.id !== event.pointerId)
            return;
        if (still || event.timeStamp - held.time > REST_MS)
            speed = 0;
        held = null;
        onMove();
    };
    node.addEventListener('pointerup', release);
    node.addEventListener('pointercancel', release);
    node.addEventListener('keydown', (event) => {
        const way = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
        if (way === undefined && event.key !== 'Home')
            return;
        event.preventDefault();
        const from = target ?? yaw;
        touched();
        speed = 0;
        target = way === undefined ? yaw - shortest(yaw) : from + way * KEY_STEP;
        onMove();
    });
    report();
    const step = (seconds) => {
        if (nudgeAt !== null) {
            nudgeAt += seconds;
            const k = Math.min(1, nudgeAt / NUDGE.seconds);
            yaw = NUDGE.reach * Math.sin(k * FULL) * (1 - k) * 1.4;
            if (k >= 1) {
                nudgeAt = null;
                yaw = 0;
            }
            return nudgeAt !== null;
        }
        if (target !== null) {
            const left = target - yaw;
            yaw = still || Math.abs(left) < 0.004 ? target : yaw + left * (1 - Math.exp(-RETURN_SPEED * seconds));
            if (yaw === target)
                target = null;
            report();
            return target !== null;
        }
        if (held || Math.abs(speed) < STOPPED) {
            if (!held)
                speed = 0;
            return false;
        }
        yaw += speed * seconds;
        speed *= Math.exp(-FRICTION * seconds);
        report();
        return true;
    };
    return {
        step,
        angle: () => ({ yaw, pitch }),
        faceFront: () => {
            const off = shortest(yaw);
            if (Math.abs(off) < BACK_FROM || held)
                return;
            speed = 0;
            target = yaw - off;
            onMove();
        },
        nudge: () => {
            if (still || hasDragged)
                return;
            nudgeAt = 0;
            onMove();
        },
    };
};
