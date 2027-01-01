// What every page shares, and the cupboard. Everything can be read without it.
const $ = (s, a = document) => a.querySelector(s), $$ = (s, a = document) => [...a.querySelectorAll(s)], calm = matchMedia("(prefers-reduced-motion: reduce)"), rand = (a, b) => a + Math.random() * (b - a)
const MOUTH = { smile: "M-6 0Q0 6 6 0", o: "M-2.8 2A2.8 2.8 0 1 0 2.8 2A2.8 2.8 0 1 0 -2.8 2", flat: "M-5 2H5", sad: "M-6 4Q0 -2 6 4" }
const pop = e => { e.classList.remove("pop"); void e.offsetWidth; e.classList.add("pop") }
{   // eyes follow the pointer
    const pupils = $$(".pupils"); let at, due
    addEventListener("pointermove", e => { at = e; due ||= requestAnimationFrame(() => { due = 0; for (const p of pupils) { const b = p.getBoundingClientRect(); if (!b.width || b.bottom < 0 || b.top > innerHeight) continue; const a = Math.atan2(at.clientY - b.top - b.height / 2, at.clientX - b.left - b.width / 2), t = p.closest(".who"), turn = t ? +(t.dataset.r || 0) * Math.PI / 180 : 0; p.setAttribute("transform", `translate(${(Math.cos(a - turn) * 2.6).toFixed(1)} ${(Math.sin(a - turn) * 2.6).toFixed(1)})`) } }) }, { passive: true })
}
const room = $("#room")
if (room) {
    const cup = $(".cup"), items = $$(".it"), go = $("#go"), find = $("#find"), says = $("#says"), mouth = $(".crown .mouth"); let state = "shut", moved = false
    const say = (t, m = "smile") => { says.hidden = false; says.textContent = t; pop(says); mouth.setAttribute("d", MOUTH[m]) }
    const where = new Map(items.map(i => [i, { x: 0, y: 0, r: 0 }]))
    // Where a thing is, and how it got there: up and over, then a bounce
    function put(el, x, y, r, late = 0, high = 110) {
        const was = where.get(el), who = $(".who", el), to = `translate(${x}px, ${y}px)`; where.set(el, { x, y, r }); el.classList.toggle("out", !!(x || y)); who.dataset.r = r; who.style.rotate = `${r}deg`; el.style.transform = x || y ? to : ""
        if (calm.matches) return; const mx = was.x + (x - was.x) * .55, my = Math.min(was.y, y) - high
        el.animate([{ transform: `translate(${was.x}px, ${was.y}px)`, easing: "cubic-bezier(.2, .7, .5, 1)" }, { transform: `translate(${mx}px, ${my}px)`, offset: .42, easing: "cubic-bezier(.5, 0, .9, .5)" }, { transform: to, offset: .76, easing: "ease-out" }, { transform: `translate(${x}px, ${y - 13}px)`, offset: .87, easing: "ease-in" }, { transform: to }], { duration: 850, delay: late, fill: "backwards" })
        who.animate([{ rotate: `${was.r}deg` }, { rotate: `${r + (r < 0 ? -360 : 360) * (high > 60 ? 1 : 0)}deg`, offset: .76 }, { rotate: `${r}deg`, offset: .761 }, { rotate: `${r}deg` }], { duration: 850, delay: late, fill: "backwards" })
    }
    // Two rows of places on the floor each side, as many as fit, so no name is ever under another
    const spots = () => { const b = cup.getBoundingClientRect(), w = room.clientWidth, side = (w - b.width) / 2 - 24, n = Math.min(2, Math.floor(side / 122)), out = []; if (n < 1) return out
        const step = side / n, base = b.bottom - 12; for (let row = 0; row < 2; row++) for (let i = 0; i < n; i++) { const x = 12 + step * (i + .5); out.push([x, base + row * 108 - 8], [w - x, base + row * 108 - 8]) } return out }
    function mess(quiet) {
        state = "mess"; room.className = "room open"; go.textContent = "Tidy it"; const s = spots(), order = [...items].sort(() => Math.random() - .5), left = room.getBoundingClientRect().left
        order.forEach((el, i) => { const r = rand(10, 24) * (i % 2 ? 1 : -1); if (!s[i]) { const top = s.length ? 0 : 1; put(el, 0, 0, top && i % 5 === 0 ? 180 : r, i * 25, 26); return }
            const b = el.getBoundingClientRect(), now = where.get(el); el.getAnimations().forEach(a => a.cancel()); const c = el.getBoundingClientRect(); put(el, s[i][0] + left - c.left - c.width / 2 + now.x, s[i][1] - c.bottom + now.y, r, quiet ? 0 : 130 + i * 55) })
        if (!quiet) say(["I did warn you", "And there it goes", "Oh no. Not again"][Math.floor(Math.random() * 3)], "o")
    }
    function tidy(t) { state = "tidy"; room.className = "room open"; go.textContent = "Mess it up"; items.filter(i => { const w = where.get(i); return w.x || w.y || w.r }).forEach((el, i) => put(el, 0, 0, 0, i * 60, 90)); say(t || ["Ooh, I can breathe", "Everything in its place", "That's better"][Math.floor(Math.random() * 3)]) }
    go.addEventListener("click", () => { find.value = ""; seek(); state === "mess" ? tidy() : mess() }); for (const d of $$(".door")) d.addEventListener("click", () => mess())
    // Type, and the right ones stick their heads out
    const plain = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'\u2019]/g, "")
    const pages = new Map(items.map(el => [el, { href: el.href, name: plain(el.getAttribute("aria-label") + " " + $(".tag", el).textContent), about: plain(el.title), parts: JSON.parse(el.dataset.find).map(([id, t]) => [id, plain(t)]) }]))
    // How well a page matches, and the part of it that does
    function score(el, all) { const p = pages.get(el); if (all.every(w => p.name.includes(w))) return [3, ""]; if (all.every(w => p.about.includes(w))) return [2, ""]; const part = p.parts.find(([, t]) => all.every(w => t.includes(w))); return part ? [1, part[0]] : [0, ""] }
    let best; function seek() { const w = plain(find.value.trim()), all = w.split(/\s+/); best = null; for (const el of items) { el.classList.remove("hit", "far"); el.href = pages.get(el).href } if (w.length < 2) return
        if (state === "shut") tidy("Let me have a look"); const m = items.map(el => [el, ...score(el, all)]).sort((a, b) => b[1] - a[1]), h = m.filter(x => x[1]); if (!h.length) { say("It's not in here. Try another word?", "flat"); return }
        for (const [el, n, part] of m) { el.classList.add(n ? "hit" : "far"); if (part) el.href += "#" + part } best = h[0][0]; say(h.length === 1 ? `Got it. ${best.getAttribute("aria-label")}` : h.length < 6 ? "It's one of these" : "That's nearly everything") }
    find.addEventListener("input", seek); find.addEventListener("keydown", e => { if (e.key === "Enter" && best) location.href = best.href; if (e.key === "Escape") { find.value = ""; seek() } })
    // Things can be picked up and dropped. Over the cupboard they go back on their shelf
    for (const el of items) { let from, hold
        el.addEventListener("dragstart", e => e.preventDefault()); el.addEventListener("pointerdown", e => { if (e.button || e.pointerType === "touch") return; const w = where.get(el); from = { x: e.clientX - w.x, y: e.clientY - w.y, sx: e.clientX, sy: e.clientY }; hold = false })
        el.addEventListener("pointermove", e => { if (!from) return; if (!hold && Math.hypot(e.clientX - from.sx, e.clientY - from.sy) > 6) { hold = true; el.setPointerCapture(e.pointerId); el.getAnimations().forEach(a => a.cancel()); el.style.zIndex = 20 } if (hold) { const w = where.get(el); w.x = e.clientX - from.x; w.y = e.clientY - from.y; el.style.transform = `translate(${w.x}px, ${w.y}px)` } })
        const end = e => { if (!from) return; from = null; if (!hold) return; moved = true; setTimeout(() => moved = false); el.style.zIndex = ""; const b = cup.getBoundingClientRect(); el.classList.add("out"); if (e.clientX > b.left && e.clientX < b.right && e.clientY > b.top && e.clientY < b.bottom) { put(el, 0, 0, 0, 0, 20); if (items.every(i => { const w = where.get(i); return !w.x && !w.y })) tidy("You did that by hand?"); else say("In you go") } else if (state === "tidy") { state = "mess"; go.textContent = "Tidy it"; say("I'd only just tidied that", "flat") } }
        el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end); el.addEventListener("click", e => { if (moved) e.preventDefault() }) }
    room.classList.add("shut"); say("Don't open me", "flat"); let wide = innerWidth; addEventListener("resize", () => { if (innerWidth === wide) return; wide = innerWidth; if (state === "mess") { for (const el of items) put(el, 0, 0, 0, 0, 0); mess(true) } })
}
function party(el) { if (calm.matches) return; const b = el.getBoundingClientRect(); for (let i = 0; i < 46; i++) { const d = document.createElement("i"); d.className = "bit"; d.style.cssText = `left:${b.left + b.width / 2}px;top:${b.top}px;background:${["#a78bfa", "#ff7eb6", "#5ed6c0", "#ffb454", "#6cb6ff"][i % 5]}`; document.body.append(d); const x = rand(-300, 300), y = rand(-340, -120); d.animate([{ transform: "none" }, { transform: `translate(${x * .7}px, ${y}px) rotate(${rand(-300, 300)}deg)`, offset: .4, easing: "ease-in" }, { transform: `translate(${x}px, 420px) rotate(${rand(-900, 900)}deg)`, opacity: 0 }], { duration: rand(1200, 2000), easing: "cubic-bezier(.1, .8, .5, 1)" }).onfinish = () => d.remove() } }
// A link to something in a closed drawer opens it
function unfold() { let id; try { id = decodeURIComponent(location.hash.slice(1)) } catch { return } const e = id && document.getElementById(id); if (e?.tagName === "DETAILS") { e.open = true; e.scrollIntoView() } }
addEventListener("hashchange", unfold); unfold()
// Ticking off the steps empties the disk, and they stay ticked until the tab is closed
$$(".job").forEach((job, n) => {
    const steps = $$(".step", job), sum = $(".sum span", job), fill = $(".disk i", job), key = `steps ${location.pathname} ${n}`; let did = []; try { did = JSON.parse(sessionStorage.getItem(key)) ?? [] } catch {}
    const show = () => { for (const s of steps) { const done = s.classList.contains("done"), b = $(".tickoff", s); b.textContent = done ? "Done" : "Done that"; b.setAttribute("aria-pressed", done) } const left = steps.filter(s => !s.classList.contains("done")).length; fill.style.width = `${left / steps.length * 100}%`; sum.textContent = !left ? "All clear" : left === steps.length ? `${left} things to do` : `${left} ${left === 1 ? "thing" : "things"} to go`; return left }
    steps.forEach((s, i) => { s.classList.toggle("done", did.includes(i)); $(".tickoff", s).addEventListener("click", e => { s.classList.toggle("done"); if (!show()) party(e.currentTarget); try { sessionStorage.setItem(key, JSON.stringify(steps.flatMap((s, i) => s.classList.contains("done") ? [i] : []))) } catch {} }) }); show()
})
