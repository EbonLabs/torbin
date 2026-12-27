// Light or dark. It follows the computer until somebody uses the switch. It runs before the page is drawn, so nothing flashes.
{
    const root = document.documentElement, system = matchMedia("(prefers-color-scheme: light)"), usual = () => system.matches ? "light" : "dark"; let chosen = null
    const read = () => { try { chosen = localStorage.getItem("theme") } catch {} }   // Nightboot's page remembers it in the same place
    const show = () => { const now = chosen === "light" || chosen === "dark" ? chosen : usual(); root.dataset.theme = now; document.querySelector("meta[name=theme-color]")?.setAttribute("content", now === "light" ? "#f8f7fb" : "#07060c")
        for (const b of document.querySelectorAll(".theme")) { b.hidden = false; b.title = now === "light" ? "Switch to dark" : "Switch to light"; b.setAttribute("aria-label", b.title) } }
    read(); show(); system.addEventListener("change", show); addEventListener("storage", () => { read(); show() })
    document.addEventListener("DOMContentLoaded", () => { show(); for (const b of document.querySelectorAll(".theme")) b.addEventListener("click", () => { const next = root.dataset.theme === "light" ? "dark" : "light"; chosen = next === usual() ? null : next; try { chosen ? localStorage.setItem("theme", chosen) : localStorage.removeItem("theme") } catch {}; show() }) })
}
