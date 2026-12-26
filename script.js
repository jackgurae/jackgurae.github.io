/**
 * jackgu.dev — Interactive Behaviors
 * - Smooth typewriter + backspace role animation
 * - Light/Dark theme persistence
 * - Scroll progress indicator & active nav state
 * - IntersectionObserver staggered reveal animations
 * - Subtle cursor-tracking sheen on project cards
 * - One-click email copy with toast notification
 */

document.addEventListener("DOMContentLoaded", () => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ----------------------------------------------------------------------
       1. Typewriter Role Animation
       ---------------------------------------------------------------------- */
    const typingText = document.querySelector(".typing");
    const words = [
        "Data Scientist",
        "Machine Learning Engineer",
        "Financial Engineer",
        "Quantitative Developer"
    ];

    if (typingText && !prefersReducedMotion) {
        let wordIndex = 0;
        let charIndex = words[0].length;
        let isDeleting = false;

        const tick = () => {
            const currentWord = words[wordIndex];

            if (isDeleting) {
                charIndex--;
                typingText.textContent = currentWord.slice(0, charIndex);
            } else {
                charIndex++;
                typingText.textContent = currentWord.slice(0, charIndex);
            }

            let delay = isDeleting ? 32 : 58;

            if (!isDeleting && charIndex === currentWord.length) {
                isDeleting = true;
                delay = 2100;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                wordIndex = (wordIndex + 1) % words.length;
                delay = 320;
            }

            setTimeout(tick, delay);
        };

        // Start backspacing after an initial pause on the first role
        setTimeout(() => {
            isDeleting = true;
            tick();
        }, 2000);
    }

    /* ----------------------------------------------------------------------
       2. Theme Toggle (Light / Dark)
       ---------------------------------------------------------------------- */
    const themeToggle = document.getElementById("theme-toggle");
    if (themeToggle) {
        const updateThemeAria = () => {
            const isDark = document.documentElement.getAttribute("data-theme") === "dark";
            themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
        };

        updateThemeAria();

        themeToggle.addEventListener("click", () => {
            const isDark = document.documentElement.getAttribute("data-theme") === "dark";
            if (isDark) {
                document.documentElement.removeAttribute("data-theme");
                try { localStorage.setItem("jackgu-theme", "light"); } catch (e) { }
            } else {
                document.documentElement.setAttribute("data-theme", "dark");
                try { localStorage.setItem("jackgu-theme", "dark"); } catch (e) { }
            }
            updateThemeAria();
        });
    }

    /* ----------------------------------------------------------------------
       3. Scroll Progress Bar & Active Section Navigation
       ---------------------------------------------------------------------- */
    const progressBar = document.getElementById("scroll-progress");
    const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
    const sections = navLinks
        .map((link) => document.querySelector(link.getAttribute("href")))
        .filter(Boolean);

    const onScroll = () => {
        if (progressBar) {
            const scrollTop = window.scrollY || document.documentElement.scrollTop;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
            progressBar.style.width = `${pct}%`;
        }

        if (sections.length) {
            const offset = 160;
            let activeId = "";
            for (const sec of sections) {
                if (window.scrollY + offset >= sec.offsetTop) {
                    activeId = sec.id;
                }
            }
            navLinks.forEach((link) => {
                const isMatch = link.getAttribute("href") === `#${activeId}`;
                link.classList.toggle("active", isMatch);
            });
        }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* ----------------------------------------------------------------------
       4. Scroll-Triggered Reveal Animations
       ---------------------------------------------------------------------- */
    const revealEls = document.querySelectorAll(".reveal");
    if (revealEls.length && "IntersectionObserver" in window && !prefersReducedMotion) {
        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        // Gentle stagger for sibling cards inside grids
                        const parent = entry.target.parentElement;
                        if (parent && (parent.classList.contains("project-grid") || parent.classList.contains("credentials-grid"))) {
                            const index = Array.from(parent.children).indexOf(entry.target);
                            entry.target.style.transitionDelay = `${(index % 2) * 80}ms`;
                        }
                        entry.target.classList.add("is-visible");
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
        );

        revealEls.forEach((el) => observer.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add("is-visible"));
    }

    /* ----------------------------------------------------------------------
       5. Subtle Pointer-Tracking Sheen on Project Cards
       ---------------------------------------------------------------------- */
    if (!prefersReducedMotion) {
        document.querySelectorAll(".project-card").forEach((card) => {
            card.addEventListener("pointermove", (e) => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
                card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
            });
        });
    }

    /* ----------------------------------------------------------------------
       6. Copy Email Button + Toast Feedback
       ---------------------------------------------------------------------- */
    const copyBtn = document.getElementById("copy-email-btn");
    const toast = document.getElementById("copy-toast");

    if (copyBtn && toast) {
        let toastTimer = null;
        copyBtn.addEventListener("click", async () => {
            const email = copyBtn.dataset.email || "jack.woraphon.t@gmail.com";
            try {
                await navigator.clipboard.writeText(email);
            } catch (e) {
                const ta = document.createElement("textarea");
                ta.value = email;
                ta.style.position = "fixed";
                ta.style.opacity = "0";
                document.body.appendChild(ta);
                ta.select();
                document.execCommand("copy");
                document.body.removeChild(ta);
            }

            copyBtn.textContent = "Copied!";
            toast.classList.add("show");
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => {
                toast.classList.remove("show");
                copyBtn.textContent = "Copy Email";
            }, 2200);
        });
    }
});
