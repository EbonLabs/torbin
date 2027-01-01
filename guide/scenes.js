// The scenes at the top of the pages. Each one acts out its topic, and can be poked
const scene = $(".scene"), line = $("#line"), button = $("#do"), cast = Object.fromEntries($$(".actor", scene).map(e => [e.dataset.id, e])), pos = new Map(), wait = ms => new Promise(r => setTimeout(r, calm.matches ? 0 : ms))
let k = 1, touched = 0
const fit = () => { const s = scene.parentElement; k = Math.min(1.42, s.clientWidth / 560); scene.style.transform = `scale(${k})`; s.style.height = `${350 * k}px` }; fit(); addEventListener("resize", fit)
const spot = e => pos.get(e) ?? { x: 0, y: 0, s: 1, r: 0, o: 1 }, mouthOf = (e, m) => $(".mouth", e)?.setAttribute("d", MOUTH[m])
// Moves something to a place measured from where it started: up, over and down, with a bounce
function send(e, to, { high = 70, late = 0, time = 650 } = {}) {
    const a = spot(e), b = { ...a, ...to }, css = p => `translate(${p.x}px, ${p.y}px) rotate(${p.r}deg) scale(${p.s})`; pos.set(e, b); e.style.transform = css(b); e.style.opacity = b.o; e.classList.toggle("away", !b.o); if (calm.matches) return Promise.resolve()
    const mid = { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - high, r: (a.r + b.r) / 2, s: Math.max(a.s, b.s) }
    return e.animate([{ transform: css(a), opacity: a.o, easing: "cubic-bezier(.2, .7, .5, 1)" }, { transform: css(mid), opacity: 1, offset: .5, easing: "cubic-bezier(.5, 0, .9, .5)" }, { transform: css(b), opacity: b.o || 1, offset: .92 }, { transform: css(b), opacity: b.o }], { duration: time, delay: late, fill: "backwards" }).finished.catch(() => {})
}
const hop = (e, high = 26) => send(e, {}, { high, time: 380 })
// A speech bubble over somebody, always inside the scene
function talk(e, text, mine = true) {
    if (mine) { touched = Date.now(); line.setAttribute("role", "status") } line.hidden = false; line.textContent = text; line.style.maxWidth = ""
    const p = spot(e), x = e.offsetLeft + p.x + e.offsetWidth / 2, top = 350 - e.offsetTop - p.y - (e.offsetHeight) * (p.s - 1) / 2, left = Math.max(8, Math.min(552 - line.offsetWidth, x - 32)); line.style.left = `${left}px`; line.style.bottom = `${Math.max(20, Math.min(342 - line.offsetHeight, top + 12))}px`; line.style.setProperty("--tail", `${Math.max(14, Math.min(line.offsetWidth - 26, x - left - 5))}px`); pop(line)
}
// What they say when nobody has touched anything for a while
function idle(list, every = 3600) { let i = 0; const next = () => { if (document.hidden || Date.now() - touched < 6000) return; const [who, t] = list[i++ % list.length](); if (who) talk(who, t, false) }; next(); if (!calm.matches) setInterval(next, every) }
const click = (e, f) => e?.addEventListener("click", () => f(e)), c = cast

const SCENES = {
    install() {
        const { guard, torbin } = c; let inside = false, asked = 0
        const open = async () => { if (!inside) { inside = true; button.textContent = "Go again"; scene.classList.add("opened"); talk(guard, "You said so. In you go, then"); mouthOf(guard, "smile"); send(guard, { x: -76, y: 0 }, { high: 30 }); await wait(500); send(torbin, { x: 336, y: -18, s: .8 }, { high: 90, time: 900 }) } else { inside = false; button.textContent = "Open Anyway"; scene.classList.remove("opened"); mouthOf(guard, "flat"); send(torbin, { x: 0, y: 0, s: 1 }, { high: 90 }); await wait(300); send(guard, { x: 0 }, { high: 20 }); talk(guard, "Name?") } }
        click(button, open); click(guard, () => inside ? talk(guard, "I only ask once") : (hop(guard, 10), talk(guard, ["Not on my list", "It has to come from you", "Try Open Anyway"][asked++ % 3]))); click(torbin, () => { hop(torbin); talk(torbin, inside ? "Lovely in here" : "I only want to help you tidy") })
        idle([() => inside ? [torbin, "Lovely in here"] : [guard, "Not notarised, not coming in"], () => inside ? [guard, "Next"] : [torbin, "I did queue"]])
    },
    big() {
        const { huge, sd, pot, doc } = c; let n = 0
        const hide = () => { send(huge, { x: 0, y: 0, s: 1, r: 0 }, { high: 10 }); send(pot, { x: 0, y: 0, r: 0, o: 1 }, { high: 60 }); n = 0 }
        click(huge, () => { n++; if (n === 1) { talk(huge, "There's nobody here"); hop(huge, 8) } else if (n === 2) { talk(huge, "I'm a plant"); send(huge, { r: 2 }, { high: 4 }) } else if (n === 3) { send(pot, { x: 330, y: -40, r: 200, o: 0 }, { high: 110 }); hop(huge, 18); talk(huge, "All right. I'm 48 GB") } else { hide(); talk(huge, "You saw nothing") } })
        click(pot, () => { send(pot, { r: spot(pot).r ? 0 : 8 }, { high: 30 }); talk(pot, "Don't look behind me") }); click(sd, () => { hop(sd); talk(sd, "It isn't me. I'm tiny") }); click(doc, () => { hop(doc); talk(doc, "Look behind the plant") })
        idle([() => [sd, "Nobody big here"], () => [doc, "Just us little ones"], () => n < 3 ? [huge, "Shh"] : [huge, "I was so well hidden"]])
    },
    bin() {
        const { torbin } = c, all = ["t0", "t1", "t2", "t3"].map(i => c[i]), gone = new Set(), mid = e => torbin.offsetLeft + torbin.offsetWidth / 2 - e.offsetLeft - e.offsetWidth / 2
        const show = () => button.disabled = !gone.size; show()
        for (const e of all) click(e, async () => { if (gone.has(e)) return; gone.add(e); show(); mouthOf(e, "o"); send(e, { x: mid(e), y: 40, r: 200, s: .3, o: 0 }, { high: 90, time: 800 }); await wait(720); hop(torbin, 14); talk(torbin, gone.size === 4 ? "That's the lot. Want them back?" : ["Got it. You can have it back", "Still here if you need it", "Safe with me"][gone.size - 1]) })
        const back = async () => { if (!gone.size) { hop(torbin, 14); talk(torbin, "Nothing in here. You pick, not me"); return } talk(torbin, "Right back where it was"); [...gone].reverse().forEach((e, i) => { send(e, { x: 0, y: 0, r: 0, s: 1, o: 1 }, { high: 120, late: i * 110, time: 800 }); mouthOf(e, "smile") }); gone.clear(); show() }
        click(button, back); click(torbin, back); idle([() => gone.size ? [torbin, "Changed your mind?"] : [torbin, "Anything for me?"], () => gone.size ? [torbin, "I never empty myself"] : [c.t1, "Not me, I'm a nice one"]])
    },
    tidy() {
        const goes = [1, 0, 2, 0, 1, 2], folders = ["images", "documents", "audio"].map(i => c[i]), files = goes.map((_, i) => c[`m${i}`]), gone = new Set()
        const pack = async (e, late = 0) => { if (gone.has(e)) return; gone.add(e); const f = folders[goes[files.indexOf(e)]]; await send(e, { x: f.offsetLeft + f.offsetWidth / 2 - e.offsetLeft - e.offsetWidth / 2, y: -128, r: 20, s: .35, o: 0 }, { high: 70, late, time: 700 }); hop(f, 12); mouthOf(f, "smile") }, show = () => button.textContent = gone.size === 6 ? "Undo" : "Move them"
        const all = async () => { if (gone.size === 6) { gone.clear(); files.forEach((e, i) => send(e, { x: 0, y: 0, r: 0, s: 1, o: 1 }, { high: 90, late: i * 70 })); for (const f of folders) mouthOf(f, "flat"); show(); talk(folders[1], "As if it never happened"); return } const list = files.filter(e => !gone.has(e)), jobs = list.map((e, i) => pack(e, i * 110)); show(); touched = Date.now(); await Promise.all(jobs); if (gone.size === 6) talk(folders[1], "A place for everything") }
        click(button, all); for (const e of files) click(e, async () => { await pack(e); show(); talk(folders[goes[files.indexOf(e)]], gone.size === 6 ? "That's the last one" : "That's one of mine") }); for (const [i, f] of folders.entries()) click(f, () => { hop(f, 14); talk(f, [`Pictures only, please`, "PDFs, letters, that sort of thing", "I've got a song stuck in me"][i]) })
        idle([() => gone.size === 6 ? [folders[0], "Everybody in?"] : [files.find(e => !gone.has(e)), "Where do I go?"], () => gone.size === 6 ? [folders[2], "Nice and quiet"] : [folders[1], "Look at the state of it"]])
    },
    apps() {
        const { app, caches, settings, data } = c, boxes = [caches, settings, data]; let out = false, sure = false; const gone = new Set()
        const reset = () => { out = sure = false; gone.clear(); app.classList.remove("packed"); button.textContent = "Uninstall"; for (const b of boxes) send(b, { x: 0, y: 0, s: 1, r: 0, o: 1 }, { high: 60 }); send(app, { x: 0, y: 0, o: 1 }, { high: 40 }); talk(app, "I'm home") }
        const leave = async () => { if (out) return reset(); out = true; button.textContent = "Move back in"; app.classList.add("packed"); talk(app, "I know when I'm not wanted"); await wait(1100); if (!out) return; send(app, { x: 300, y: 0 }, { high: 40, time: 600 }); await wait(620); if (!out) return; await send(app, { x: 480, o: 0 }, { high: 40, time: 600 }); if (out) talk(settings, "It's left us behind") }
        click(button, leave); click(app, () => { hop(app); talk(app, out ? "I'm going" : "You haven't opened me since 2021") })
        for (const b of boxes) click(b, () => { if (!out) { hop(b); talk(b, b === data ? "I might be your work" : b === caches ? "I'm only here to save time" : "I know how you like things"); return } if (b === data && !sure) { sure = true; hop(b); mouthOf(b, "o"); talk(b, "I might be your work. Check first"); return } gone.add(b); send(b, { y: -60, s: .2, r: 160, o: 0 }, { high: 90 }); const left = boxes.find(x => !gone.has(x)); if (left) talk(left, "Me too?"); else { line.hidden = true; touched = Date.now(); party(button) } })
        idle([() => out ? [boxes.find(b => !gone.has(b)), "What about us?"] : [app, "Is it about the rent?"], () => out ? [data.classList.contains("away") ? null : data, "Mind me. I could be drawings"] : [caches, "We came with the app"]])
    },
    starts() {
        const { clock } = c, all = ["s0", "s1", "s2", "s3"].map(i => c[i]), off = new Set(); let busy = false
        const ring = async mine => { if (busy) return; busy = true; const up = all.filter(s => !off.has(s)); clock.classList.add("ring"); talk(clock, up.length ? "Morning!" : "Anybody?", mine); await wait(300); for (const s of up) { s.classList.remove("asleep"); mouthOf(s, "o"); send(s, {}, { high: 46, time: 460 }) } await wait(900); clock.classList.remove("ring"); await wait(1500); for (const s of up) { s.classList.add("asleep"); mouthOf(s, "smile") } busy = false }
        for (const s of all) click(s, () => { const is = off.has(s); is ? off.delete(s) : off.add(s); s.classList.toggle("off", !is); hop(s, 10); talk(s, is ? "Fine, I'll get up" : off.size === 4 ? "Lie in for everybody" : "Ooh, a lie in") })
        click(button, () => ring(true)); click(clock, () => ring(true)); let n = 0; talk(clock, "Nearly time", false); if (!calm.matches) setInterval(() => { if (document.hidden || busy || Date.now() - touched < 5000) return; if (n++ % 2) ring(false); else talk(all[n % 4], "Zzz", false) }, 3800)
    },
    cloud() {
        const { cloud } = c, all = [0, 1, 2, 3].map(i => c[`c${i}`]), spots = $$(".spot"), up = new Set()
        const lift = (e, late = 0) => { const i = all.indexOf(e); up.add(e); setTimeout(() => spots[i].classList.add("up"), late); send(e, { x: cloud.offsetLeft + 105 - e.offsetLeft - e.offsetWidth / 2, y: -196, s: .3, o: 0 }, { high: 0, late, time: 900 }) }, drop = (e, late = 0) => { up.delete(e); spots[all.indexOf(e)].classList.remove("up"); send(e, { x: 0, y: 0, s: 1, o: 1 }, { high: 0, late, time: 800 }) }, show = () => button.textContent = up.size === 4 ? "Download them again" : "Keep in the cloud only"
        for (const [i, e] of all.entries()) { click(e, () => { lift(e); show(); talk(cloud, up.size === 4 ? "Room for more" : "I've got you") }); const g = document.createElement("button"); g.type = "button"; g.className = "fetch"; g.setAttribute("aria-label", `${e.getAttribute("aria-label")}, in the cloud. Bring it back`); g.style.cssText = "position:absolute;inset:0;border:0;background:none;cursor:pointer"; spots[i].append(g); click(g, () => { if (!up.has(e)) return; drop(e); show(); talk(cloud, "There you are. Mind the wifi") }) }
        click(button, () => { if (up.size === 4) { all.forEach((e, i) => drop(e, i * 100)); talk(cloud, "All yours again") } else { all.filter(e => !up.has(e)).forEach((e, i) => lift(e, i * 130)); talk(cloud, "Up you come") } show() }); click(cloud, () => { hop(cloud, 10); talk(cloud, up.size ? "All here, safe and dry" : "I'm very roomy") })
        idle([() => [cloud, up.size ? "Still yours, just up here" : "Anyone want a lift?"], () => up.size === 4 ? [cloud, "Click a gap to get one back"] : [all.find(e => !up.has(e)), "I'm taking up room"]])
    },
    regrows() {
        const { plant } = c, leaves = $$(".leaf", plant), n = $(".meter span"), size = v => n.textContent = v; let busy = false, times = 0
        const trim = async () => { if (busy) return; busy = true; button.disabled = true; leaves.forEach(l => l.classList.add("cut")); size(0); mouthOf(plant, "o"); hop(plant, 12); talk(plant, ["Oi. I was growing that", "Again?", "You know how this goes"][times++ % 3]); await wait(1900); mouthOf(plant, "smile"); for (const [i, l] of leaves.entries()) { await wait(620); l.classList.remove("cut"); size([2, 5, 7, 10, 12][i]) } await wait(300); talk(plant, "See? It all comes back"); busy = false; button.disabled = false }
        click(button, trim); click(plant, trim); idle([() => busy ? [] : [plant, "I'm just temporary files"], () => busy ? [] : [plant, "Go on, trim me. I don't mind"]])
    },
    rest() {
        const dim = $(".dim"), all = $$(".lamp .hid"), say = { files: "That's you, mostly", library: "I hold things for your apps", macos: "I live here. I have to stay", memory: "I shrink when you restart", scenes: "Nobody ever comes back here", clears: "I'll pop when you need the room", unsure: "Nobody knows what I am" }; let on = 0
        if (calm.matches) { dim.remove(); return }
        const aim = (x, y, held) => { dim.classList.toggle("held", held); dim.style.setProperty("--tx", `${x}px`); dim.style.setProperty("--ty", `${y}px`) }, near = (x, y) => all.find(e => x > e.offsetLeft - 8 && x < e.offsetLeft + e.offsetWidth + 8 && y > e.offsetTop - 8 && y < e.offsetTop + e.offsetHeight + 8); let last
        const light = (e, mine) => { if (e === last) return; last = e; if (e) talk2(e, say[e.dataset.id], mine); else line.hidden = true }, talk2 = (e, t, mine) => { if (mine) touched = Date.now(); line.hidden = false; line.textContent = t; const x = e.offsetLeft + e.offsetWidth / 2, high = e.offsetTop > 130, left = Math.max(8, Math.min(552 - line.offsetWidth, x - 32)); line.classList.toggle("under", !high); line.style.left = `${left}px`; line.style.bottom = high ? `${330 - e.offsetTop + 10}px` : `${330 - e.offsetTop - e.offsetHeight - line.offsetHeight - 12}px`; line.style.setProperty("--tail", `${Math.max(14, Math.min(line.offsetWidth - 26, x - left - 5))}px`); pop(line) }
        const at = e => { touched = Date.now(); const b = dim.getBoundingClientRect(), x = (e.clientX - b.left) / k, y = (e.clientY - b.top) / k; aim(x, y, true); light(near(x, y), true) }; dim.addEventListener("pointermove", at); dim.addEventListener("pointerdown", at)
        const next = () => { if (document.hidden || Date.now() - touched < 2500) return; const e = all[on++ % all.length]; aim(e.offsetLeft + e.offsetWidth / 2, e.offsetTop + e.offsetHeight / 2, false); light(e, false) }; next(); setInterval(next, 2800)
    },
    permissions() {
        const { torbin } = c, doors = $$(".leafdoor"); let n = 0
        for (const [i, d] of doors.entries()) click(d, async () => { const open = d.getAttribute("aria-pressed") !== "true"; touched = Date.now(); line.hidden = true; await send(torbin, { x: i * 176 }, { high: 30, time: 420 }); d.setAttribute("aria-pressed", open); mouthOf(torbin, open ? "smile" : "flat"); const all = doors.every(x => x.getAttribute("aria-pressed") === "true"); talk(torbin, !open ? "Fair enough. I'll skip that one" : all ? "The run of the place" : ["Thank you. Just looking", "Very kind", "I won't touch a thing"][n++ % 3]) })
        click(torbin, () => { hop(torbin); talk(torbin, "I always knock first") }); idle([() => [torbin, doors.every(d => d.getAttribute("aria-pressed") === "true") ? "Shut one if you'd rather" : "May I?"], () => [torbin, "You can say no"]])
    },
    trouble() {
        const { nurse } = c, all = [0, 1, 2, 3].map(i => c[`p${i}`]), well = () => all.filter(p => p.classList.contains("better")), show = () => button.textContent = well().length === 4 ? "Start again" : "Next, please"
        const heal = async p => { if (p.classList.contains("better")) { hop(p); talk(p, "Good as new"); return } touched = Date.now(); line.hidden = true; await send(nurse, { x: p.offsetLeft - nurse.offsetLeft + 40, y: 0 }, { high: 60, time: 480 }); p.classList.add("better"); mouthOf(p, "smile"); hop(p); show(); talk(p, ["Oh, that's better", "Didn't feel a thing", "Can I have a sticker?", "All better"][all.indexOf(p)]); await wait(700); send(nurse, { x: 0 }, { high: 40 }); if (well().length === 4) party(button) }
        for (const p of all) click(p, heal); click(button, () => { const p = all.find(p => !p.classList.contains("better")); if (p) heal(p); else { for (const p of all) { p.classList.remove("better"); mouthOf(p, "sad") } show(); talk(nurse, "Not you lot again") } }); click(nurse, () => { hop(nurse); talk(nurse, "Nothing a plaster can't fix") })
        idle([() => { const p = all.find(p => !p.classList.contains("better")); return p ? [p, ["I feel funny", "I've gone all slow", "I keep going off", "I can't be found"][all.indexOf(p)]] : [nurse, "Everybody's fine"] }, () => [nurse, well().length === 4 ? "Time for a cup of tea" : "Who's next?"]])
    },
    copies() {
        const sus = $$(".sus"), lines = ["It wasn't me", "I'm the original", "Is it warm in here?", "Never seen them before", "They copied me"]; let n = 0
        sus.forEach((s, i) => click(s, () => talk(s, ["All five of us are the same file", "Torbin read all of me. Every last byte", "Fine. I'm a copy"][n++ % 3])))
        talk(sus[0], lines[0], false); if (!calm.matches) { const start = performance.now(); let last = 0; setInterval(() => { const i = Math.floor((performance.now() - start) / 2000 % 5); if (i !== last && Date.now() - touched > 3500) talk(sus[last = i], lines[i], false) }, 200) }
        const play = $("#play"), ph = $$(".ph"), bin = $("#bin"), tell = $("#tell"); play.hidden = false; let gone = false
        const on = () => ph.filter(p => p.getAttribute("aria-pressed") === "true")
        for (const p of ph) p.addEventListener("click", () => { if (gone) return; const is = p.getAttribute("aria-pressed") === "true"; if (!is && on().length === 3) { p.classList.remove("no"); void p.offsetWidth; p.classList.add("no"); tell.textContent = "One always stays. Untick another first if you want this one gone."; return }
            p.setAttribute("aria-pressed", !is); const n = on().length; bin.disabled = !n; tell.textContent = n ? `${n} ticked. ${n === 3 ? "The last one stays, whatever happens." : "Go on."}` : "Nothing's ticked. Torbin never ticks anything for you." })
        bin.addEventListener("click", () => { if (gone) { for (const p of ph) { p.classList.remove("gone"); p.setAttribute("aria-pressed", "false") } gone = false; bin.textContent = "Move to the Trash"; bin.disabled = true; tell.textContent = "All back. That works in the real one too, until you empty the Trash."; return }
            const list = on(), kept = ph.filter(p => !list.includes(p)); for (const p of list) p.classList.add("gone"); gone = true; bin.textContent = "Put them back"; tell.textContent = kept.length > 1 ? `You kept ${kept.length}. Nobody's judging.` : kept[0] === ph[0] ? "You kept the largest, and the cat's blinking. The largest isn't always the best." : "Good choice. Eyes open and everything."; if (kept.length === 1 && kept[0] !== ph[0]) party(bin) })
    }
}
// Once everything has its size, or the bubbles don't know where anybody is
const start = () => { fit(); SCENES[scene.dataset.scene]?.() }; document.readyState === "complete" ? start() : addEventListener("load", start)
