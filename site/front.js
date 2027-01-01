// The big bin in the banner, and what happens to anything thrown into it. The stars and the characters are in /shared/banner.js. The page says everything without them.
{
    const $ = s => document.querySelector(s), hero = $(".hero"), bin = $(".bigbin"), says = $("#says"), tells = $(".tells"), back = $(".back"), trash = $(".disk .trash"), used = $(".disk .used"), pupils = bin.querySelector(".pupils"), mouth = bin.querySelector(".mouth")
    const ALL = 500, FREE = 60, sizes = { laptop: 120, drive: 80, sd: 32, usb: 16, cd: .7, floppy: 0 }, binned = []; let sum = 0, twin = false, busy = false
    const say = t => { says.textContent = t; says.classList.remove("pop"); void says.offsetWidth; says.classList.add("pop") }, lid = open => { bin.classList.toggle("open", open); mouth.setAttribute("d", cast.mouths[open ? "o" : "smile"]) }
    const count = () => { sum = binned.reduce((n, s) => n + sizes[s.kind], 0); trash.style.width = `${sum / ALL * 100}%`; used.style.width = `${(ALL - FREE - sum) / ALL * 100}%`; back.hidden = !binned.length
        tells.textContent = binned.length ? `${FREE} GB free, and ${sum >= 1 ? Math.round(sum) + " GB" : "a tiny bit"} more once you empty the Trash` : `A pretend Mac with ${FREE} GB free` }
    const top = () => [bin.offsetLeft + bin.offsetWidth / 2, bin.offsetTop + bin.offsetHeight * .17]   // where things go in
    const lines = { laptop: "120 GB of somebody's holiday videos", drive: "80 GB of backups of backups", sd: "Forty photos of one sunset", cd: "Last opened in 2009", floppy: "1.44 MB. Every little helps" }
    const pull = s => s.kind === "usb" ? twin ? "You had two of those" : (twin = true, "Four installers for the same app") : lines[s.kind]

    async function go(s, { glide, wait, rand, feel, free }) {
        const [x, y] = top(), w = bin.offsetWidth / 164; busy = true; s.el.classList.add("over"); lid(true)
        await glide(s, { x, y: y - 75 * w, r: Math.round(s.r / 360) * 360, z: Math.min(1, .8 * w / s.size) }, 380); await glide(s, { y: y + 78 * w, z: .55 * w }, 300)
        s.el.style.opacity = 0; lid(false); bin.classList.remove("gulp"); void bin.offsetWidth; bin.classList.add("gulp")
        if (s.kind === "mug") {   // the one thing it won't take
            await wait(500); say("That's not a file. You'll want that"); lid(true); s.el.style.opacity = ""; feel(s, "o"); const way = Math.random() < .5 ? -1 : 1
            await glide(s, { y: y - 110 * w, x: x + way * 120 * w, z: 1, r: s.r + way * 360 }, 420); free(s, way * rand(420, 560), -rand(40, 120), way * rand(90, 180)); setTimeout(() => lid(false), 250)
        } else { s.held = true; s.el.style.visibility = "hidden"; binned.push(s); count(); say(stage.here().every(o => o.distant || o.kind === "mug" || binned.includes(o)) ? "That's the lot. It's all still here if you want it" : pull(s)) }   // held, so nothing moves it while it's in there
        busy = false
    }
    async function out() {
        if (busy || !binned.length) return; busy = true; const { glide, wait, rand, free, feel, still, rush, size } = stage, list = binned.splice(0), [x, y] = top(); twin = false; say("Right back where it came from"); lid(true); rush(); count(); hero.querySelector("button.thing")?.focus({ preventScroll: true }); lid(true)
        await Promise.all(list.map(async (s, i) => { await wait(still.matches ? 0 : i * 110); const way = i % 2 ? 1 : -1, [W, H] = size(); Object.assign(s, { x, y: y + 20, z: .4 }); s.el.style.visibility = s.el.style.opacity = ""; feel(s, "o"); s.busy = true; s.held = false
            await glide(s, still.matches ? { x: s.px * W, y: s.py * H, z: 1, r: 0 } : { x: x + way * rand(130, 260), y: y + rand(-50, 50), z: 1, r: way * rand(120, 300) }, 420); free(s, way * rand(380, 700), -rand(20, 120), way * rand(90, 200)); s.busy = false }))
        lid(false); busy = false
    }
    back.addEventListener("click", out); for (const e of ["pointerup", "pointercancel", "focusout"]) addEventListener(e, () => setTimeout(() => { if (!busy) lid(false) }, 60))
    addEventListener("pointermove", e => { const b = bin.getBoundingClientRect(), a = Math.atan2(e.clientY - b.top - b.height * .35, e.clientX - b.left - b.width / 2); pupils.setAttribute("transform", `translate(${(Math.cos(a) * 2.6).toFixed(1)} ${(Math.sin(a) * 2.6).toFixed(1)})`) }, { passive: true })
    bin.addEventListener("click", () => { if (busy) return; say(binned.length ? `${binned.length} ${binned.length === 1 ? "thing" : "things"} in here. I never empty it myself` : "Nothing in here yet"); bin.classList.remove("gulp"); void bin.offsetWidth; bin.classList.add("gulp") })

    const { violet, pink, teal, amber, blue, coral } = cast.colours, words = $(".hero .in"), tight = () => innerWidth < 1100   // no room beside the words, so they stay below
    const low = () => words.offsetTop + words.offsetHeight - parseFloat(getComputedStyle(words).paddingBottom)
    const stage = banner({ phone: 6, narrow: 1100, inks: ["--ownink", "--icon"], label: "Throw it in the bin", suit: s => { if (busy) return; lid(true); say(s.kind === "mug" ? "Is that coffee?" : s.kind === "floppy" ? "Ooh, vintage" : "Go on, in here") },
        near: [["laptop", amber, .88, .7, 1, "flat"], ["floppy", blue, .11, .66, 1, "o"], ["mug", coral, .93, .36, .9, "smile"], ["usb", teal, .06, .4, .95, "smile"], ["sd", violet, .19, .84, 1, "o"], ["drive", teal, .81, .9, .95, "smile"], ["cd", violet, .17, .3, .95], ["usb", teal, .95, .54, .95, "o"]].map(([k, c, x, y, ...rest]) => [k, c, x, tight() ? y * .6 : y, ...rest]),
        far: [["usb", pink, .04, .24, .42, "o"], ["laptop", violet, .95, .2, .5, "smile"], ["floppy", amber, .2, .5, .4, "smile"], ["cd", teal, .8, .5, .42], ["sd", coral, .97, .84, .45, "smile"], ["drive", blue, .05, .88, .42, "o"]],
        centre: () => { const [x, y] = top(); return [x / hero.clientWidth, y / hero.clientHeight] }, roof: () => tight() ? low() - 20 : 0,
        off: () => { const [x, y] = top(), h = low() - words.offsetTop, b = bin.offsetWidth; return [[x + b * .45, y + b * .5, b * 1.35, b * .95, 1.5, .3], [x, y + b * .2, b * .95, b * .9, 3, .6], [hero.clientWidth / 2, hero.clientHeight + 20, Math.min(420, hero.clientWidth * .8), 150, 2, .5], ...tight() ? [] : [[120, 70, 170, 80, 1, .3], [hero.clientWidth / 2, words.offsetTop + h / 2, words.offsetWidth * .5, h * .68, 1.3, .3]]] },
        into: { at: top, near: 165, go } })
    count(); say("Go on, feed me")
}
