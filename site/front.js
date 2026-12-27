// The moving sky and the boot menu to try. The page says everything without them.
const calm = matchMedia("(prefers-reduced-motion: reduce)"), space = document.querySelector(".space"), tiles = [...document.querySelectorAll(".tile")], canvas = space.querySelector("canvas"), pen = canvas.getContext("2d")
const phone = matchMedia("(max-width: 720px)")

// Where the hole is in the picture, and how its disc lies, as shares of the width
const HOLE = { x: .7365, y: .272, tilt: -.3, flat: .3 }, COUNT = 9
const bits = tiles.map((e, i) => ({ e, far: .13 + .2 * (i % COUNT) / COUNT, turn: i * 2.4, on: i < COUNT })), rest = bits.filter(b => !b.on)
const stars = Array.from({ length: 130 }, () => ({ x: Math.random(), y: Math.random(), r: .4 + Math.random() * 1.1, p: Math.random() * 6.3, s: .4 + Math.random() * 1.6 })); let comet = null
let wide = 0, last = 0, seen = true, inked = "", ink = ""

function size() { const r = space.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2); wide = r.width; canvas.width = r.width * k; canvas.height = r.height * k; pen.setTransform(k, 0, 0, k, 0, 0) }
function place(b) {
    const X = Math.cos(b.turn) * b.far, Y = Math.sin(b.turn) * b.far * HOLE.flat, front = Math.sin(b.turn), c = Math.cos(HOLE.tilt), s = Math.sin(HOLE.tilt)
    const x = X * c - Y * s, y = X * s + Y * c, near = Math.min(1, (b.far - .075) / .05), born = Math.min(1, (.345 - b.far) / .03)
    const hidden = front < 0 ? Math.max(0, Math.min(1, (Math.hypot(x, y) - .085) / .03)) : 1   // it goes behind the hole
    b.e.style.opacity = Math.max(0, Math.min(near, born) * hidden * (.72 + front * .28)); b.e.style.zIndex = front > 0 ? 2 : 1
    b.e.style.transform = `translate(${(HOLE.x + x) * wide}px, ${(HOLE.y + y) * wide}px) scale(${(.72 + front * .2) * (.35 + .65 * Math.min(1, b.far / .2))}) rotate(${(.13 - Math.min(.13, b.far)) * 400}deg)`
}
function sky(now) {
    const high = wide * 10 / 16, look = document.documentElement.dataset.look + document.documentElement.dataset.theme; pen.clearRect(0, 0, wide, high)
    if (look !== inked) { inked = look; ink = getComputedStyle(document.documentElement).getPropertyValue("--icon") }
    pen.fillStyle = pen.strokeStyle = ink
    for (const s of stars) { pen.globalAlpha = .15 + .45 * (1 + Math.sin(now / 1000 * s.s + s.p)) / 2; pen.beginPath(); pen.arc(s.x * wide, s.y * high, s.r, 0, 7); pen.fill() }
    if (!comet && !calm.matches && Math.random() < .0025) comet = { x: .3 + Math.random() * .5, y: .05 + Math.random() * .2, at: now }
    if (comet) { const t = (now - comet.at) / 900; if (t > 1) comet = null; else { const x = (comet.x - t * .2) * wide, y = (comet.y + t * .07) * wide; pen.globalAlpha = Math.sin(t * 3.14); pen.lineWidth = 1.6; pen.beginPath(); pen.moveTo(x, y); pen.lineTo(x + 60, y - 21); pen.stroke() } }
}
function frame(now) {
    if (!seen || document.hidden || calm.matches) { last = 0; return }
    const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now; const pull = fall > 0 ? 14 : 1; fall -= dt
    for (const b of bits) if (b.on) {
        b.turn += dt * .19 * Math.pow(.2 / b.far, 1.5); b.far -= dt * .0042 * pull * Math.pow(.2 / b.far, 2)   // quicker and closer, until it is gone
        if (b.far < .076) { b.on = false; b.e.style.opacity = 0; rest.push(b); const n = rest.shift(); n.on = true; n.far = .345; n.turn = Math.random() * 6.3 }
        place(b)
    }
    sky(now); requestAnimationFrame(frame)
}
const go = () => { last = 0; if (calm.matches) { for (const b of bits) { if (b.on) place(b); else b.e.style.opacity = 0 }; sky(0) } else requestAnimationFrame(frame) }
// Go too near the hole and everything goes in, which takes longer than it feels
let fall = 0
document.querySelector(".hero").addEventListener("click", e => {
    const r = space.getBoundingClientRect(), x = (e.clientX - r.left) / wide - HOLE.x, y = (e.clientY - r.top) / wide - HOLE.y
    if (e.target.closest("a, button, .looks") || Math.hypot(x, y) > .075 || document.querySelector(".hero .lost")) return
    fall = 2.6; const p = document.createElement("p"); p.className = "lost"; p.setAttribute("role", "status"); p.textContent = "That little detour cost you 51 years."; p.style.left = (HOLE.x * wide + r.left) + "px"; p.style.top = (HOLE.y * wide + r.top - space.parentElement.getBoundingClientRect().top) + "px"
    space.parentElement.append(p); setTimeout(() => p.remove(), 5200)
})
size(); for (const b of bits) if (b.on) place(b)
sky(0); go()
new IntersectionObserver(l => { const was = seen; seen = l[0].isIntersecting; if (seen && !was) go() }).observe(space.parentElement)
document.addEventListener("visibilitychange", () => { if (!document.hidden) go() }); calm.addEventListener("change", go); addEventListener("resize", () => { size(); if (calm.matches) go() })
new MutationObserver(() => { if (calm.matches) go() }).observe(document.documentElement, { attributeFilter: ["data-look", "data-theme"] })
