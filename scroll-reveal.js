(() => {
    const targets = [...document.querySelectorAll("[data-reveal]")];
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Content stays visible when animation is unavailable or unwanted.
    if (!targets.length || motionPreference.matches || !("IntersectionObserver" in window)) return;

    const reveal = element => {
        element.classList.add("is-visible");
    };

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) reveal(entry.target);
        });
    }, {
        rootMargin: "0px 0px -32px 0px",
        threshold: 0
    });

    // Reset only after the whole element has moved well outside the screen.
    // This buffer exceeds the slide distance, avoiding boundary flicker when
    // the translated element changes its own intersection area.
    const resetObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting && !entry.target.contains(document.activeElement)) {
                entry.target.classList.remove("is-visible");
            }
        });
    }, {
        rootMargin: "96px 0px 96px 0px",
        threshold: 0
    });

    targets.forEach(element => {
        const delay = Number(element.dataset.revealDelay) || 0;
        element.style.setProperty("--reveal-delay", `${Math.min(240, Math.max(0, delay))}ms`);
        observer.observe(element);
        resetObserver.observe(element);
    });
    document.documentElement.classList.add("scroll-animations");

    // Keyboard navigation must never leave a focused control invisible.
    document.addEventListener("focusin", event => {
        const target = event.target.closest("[data-reveal]");
        if (target) reveal(target);
    });

    motionPreference.addEventListener("change", event => {
        if (!event.matches) return;
        document.documentElement.classList.remove("scroll-animations");
        observer.disconnect();
        resetObserver.disconnect();
    });
})();
