
document.documentElement.classList.add("js");

const text = document.getElementById("description");
if (text) {
    const messages = [
        "สวัสดีค่ะ มีอะไรให้แคนดี้ช่วยไหมคะ",
        "แคนดี้พร้อมดูแลเซิร์ฟเวอร์ของเธอแล้วนะคะ 🩷",
        "อย่าลืมใช้คำสั่ง /help เพื่อดูคำสั่งทั้งหมดนะคะ ✨"
    ];
    let m = 0, c = 0, deleting = false;
    text.textContent = "";
    (function tick() {
        const msg = messages[m];
        if (!deleting) {
            text.textContent = msg.slice(0, ++c);
            if (c === msg.length) { deleting = true; return setTimeout(tick, 2000); }
            return setTimeout(tick, 70);
        }
        text.textContent = msg.slice(0, --c);
        if (c === 0) { deleting = false; m = (m + 1) % messages.length; return setTimeout(tick, 600); }
        setTimeout(tick, 35);
    })();
}

const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    revealEls.forEach((el, i) => { el.style.transitionDelay = (i % 3) * 80 + "ms"; io.observe(el); });
} else {
    revealEls.forEach((el) => el.classList.add("in"));
}

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const counters = document.querySelectorAll("[data-count]");
if (!reduce && "IntersectionObserver" in window) {
    const co = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
            if (!e.isIntersecting) return;
            co.unobserve(e.target);
            const el = e.target, end = Number(el.dataset.count), suffix = el.dataset.suffix || "";
            const start = performance.now(), dur = 1400;
            (function step(now) {
                const p = Math.min((now - start) / dur, 1);
                el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString("en-US") + suffix;
                if (p < 1) requestAnimationFrame(step);
            })(start);
        });
    }, { threshold: 0.6 });
    counters.forEach((el) => co.observe(el));
}

/* เคอร์เซอร์เคลื่อนไหว (แปลงจาก pink-girl-anim-256.webp: 2 เฟรม 1000ms / 450ms, จุดคลิกอยู่ปลายลูกศร) */
(function () {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const frames = [
        { ms: 1000, img: "data:image/png;base64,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" },
        { ms: 450, img: "data:image/png;base64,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" }
    ];
    const hotspot = "1 2";
    frames.forEach((f) => { new Image().src = f.img; });          // โหลดล่วงหน้า กันเคอร์เซอร์กะพริบ

    const style = document.createElement("style");
    document.head.appendChild(style);
    const apply = (f) => {
        style.textContent = '*, *::before, *::after { cursor: url("' + f.img + '") ' + hotspot + ', auto !important; }';
    };
    apply(frames[0]);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;   // ลดการเคลื่อนไหว = ภาพนิ่ง

    let i = 0;
    (function next() {
        const f = frames[i];
        apply(f);
        i = (i + 1) % frames.length;
        setTimeout(next, f.ms);
    })();
})();


document.getElementById('loginBtn').onclick = () => {
    window.location.href = "http://localhost:3100/auth/discord/login";
}