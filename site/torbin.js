// The parts to try. The page says everything without them.
{
    // The pretend app, in a frame so its styles keep to themselves. It asks for the height it wants
    const box = document.querySelector("[data-torbin]"), frame = document.createElement("iframe"), root = document.documentElement
    frame.title = "A pretend Torbin to try"; frame.loading = "lazy"; frame.src = "demo/"
    const tell = () => frame.contentWindow?.postMessage({ theme: root.dataset.theme || "dark" }, "*")
    addEventListener("message", e => { if (e.source !== frame.contentWindow || !e.data?.torbin) return; if (e.data.torbin === "ready") tell(); else { frame.style.aspectRatio = "auto"; frame.style.height = `${Number(e.data.torbin)}px` } })
    new MutationObserver(tell).observe(root, { attributes: true, attributeFilter: ["data-theme"] }); box.replaceChildren(frame)
}
{
    // The messy folder. Everything is placed by its share of the width, so it fits a phone too
    const desk = document.querySelector(".desk"), area = desk.querySelector(".files"), says = desk.querySelector(".says"), button = desk.querySelector("button"), files = [...desk.querySelectorAll(".f")], piles = [...desk.querySelectorAll(".pile")]; desk.hidden = false
    const kinds = piles.map(p => p.dataset.k), mess = files.map((_, i) => ({ x: Math.sin(i * 7.3) * .018, y: Math.cos(i * 4.1) * 12, r: Math.sin(i * 12.9) * 15 })); let neat = false, times = 0
    const lay = () => { const w = area.clientWidth, h = area.clientHeight, small = w < 600, across = small ? 3 : 6, down = files.length / across, seen = {}
        files.forEach((f, i) => { const m = mess[i]; if (neat) { const k = f.dataset.k, n = seen[k] = (seen[k] ?? -1) + 1, at = kinds.indexOf(k); f.style.transform = `translate(${(at + .5) / 4 * w + n * 5 - 6}px, ${h * .42 - n * 9}px) rotate(${n * 3 - 4}deg)`; f.style.zIndex = n }
            else f.style.transform = `translate(${((i % across + .5) / across + m.x) * w}px, ${Math.floor(i / across) * h / down + 22 + m.y}px) rotate(${m.r}deg)` })
        piles.forEach((p, i) => { p.style.transform = `translateX(${(i + .5) / 4 * w}px)`; p.style.width = `${w / 4}px`; p.style.marginLeft = `${-w / 8}px`; p.style.fontSize = small ? "13px" : ""; p.style.bottom = `${h * .28}px` }) }
    const lines = ["Much better. Nothing was deleted.", "Tidy again. Three finals, though?", "You're just doing this for fun now."], back = ["Back to how it was. Your mess, your rules.", "Exactly where you left it.", "And back again."]
    button.addEventListener("click", () => { neat = !neat; desk.classList.toggle("neat", neat); const n = Math.min(times, 2); says.textContent = neat ? lines[n] : back[n]; if (!neat) times++; button.textContent = neat ? "Put it all back" : "Tidy it"; lay() })
    lay(); requestAnimationFrame(() => requestAnimationFrame(() => desk.classList.add("moves"))); addEventListener("resize", lay)
}
