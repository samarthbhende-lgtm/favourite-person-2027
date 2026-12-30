(function () {

    const finale = document.getElementById("grandFinale");
    const canvas = document.getElementById("finaleFireworks");
    const ctx = canvas.getContext("2d");

    const year = document.getElementById("finaleYear");
    const celebration = document.getElementById("finaleCelebration");
    const wishStar = document.getElementById("wishStar");
    const wishHint = document.getElementById("wishHint");
    const finalMessage = document.getElementById("finalMessage");

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let particles = [];
    let animationFrame = null;
    let fireworkTimer = null;
    let celebrationTimer = null;

    let started = false;
    let wishSent = false;

    const timers = new Set();

    const colors = [
        "#c89b62",
        "#e8bb75",
        "#b97978",
        "#edb6b1",
        "#f4d99c",
        "#bda3d1",
        "#d5a16e"
    ];

    function later(callback, delay) {

        const timer = setTimeout(function () {

            timers.delete(timer);
            callback();

        }, delay);

        timers.add(timer);
    }

    function resizeCanvas() {

        width = window.innerWidth;
        height = window.innerHeight;

        const ratio = Math.min(
            window.devicePixelRatio || 1,
            2
        );

        canvas.width = width * ratio;
        canvas.height = height * ratio;

        ctx.setTransform(
            ratio, 0, 0, ratio, 0, 0
        );
    }

    function random(min, max) {

        return Math.random() * (max - min) + min;
    }

    function createFirework(x, y) {

        if (reducedMotion) return;

        const color = colors[
            Math.floor(Math.random() * colors.length)
        ];

        const count = Math.floor(random(45, 75));

        for (let i = 0; i < count; i++) {

            const angle =
                (Math.PI * 2 * i) / count;

            const speed = random(1.5, 5.5);

            particles.push({

                x: x,
                y: y,

                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,

                life: 1,
                decay: random(0.008, 0.018),

                size: random(1.5, 3),
                color: color

            });
        }

        if (particles.length > 1400) {

            particles = particles.slice(-1400);
        }
    }

    function randomFirework() {

        createFirework(

            random(width * 0.08, width * 0.92),

            random(height * 0.08, height * 0.65)

        );
    }

    function animateFireworks() {

        ctx.clearRect(0, 0, width, height);

        particles = particles.filter(function (p) {

            return p.life > 0;
        });

        particles.forEach(function (p) {

            p.x += p.vx;
            p.y += p.vy;

            p.vx *= 0.985;
            p.vy *= 0.985;

            p.vy += 0.025;
            p.life -= p.decay;

            ctx.globalAlpha = Math.max(0, p.life);

            ctx.fillStyle = p.color;
            ctx.shadowBlur = 8;
            ctx.shadowColor = p.color;

            ctx.beginPath();

            ctx.arc(
                p.x,
                p.y,
                p.size,
                0,
                Math.PI * 2
            );

            ctx.fill();
        });

        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;

        if (finale.classList.contains("active")) {

            animationFrame = requestAnimationFrame(
                animateFireworks
            );

        } else {

            animationFrame = null;
        }
    }

    function startFireworks() {

        if (reducedMotion) return;

        if (animationFrame === null) {

            animationFrame = requestAnimationFrame(
                animateFireworks
            );
        }

        clearInterval(fireworkTimer);

        fireworkTimer = setInterval(function () {

            if (finale.classList.contains("active")) {

                randomFirework();
            }

        }, 1500);

        clearTimeout(celebrationTimer);

        celebrationTimer = setTimeout(function () {

            clearInterval(fireworkTimer);

            fireworkTimer = null;

        }, 15000);
    }

    function stopFireworks() {

        clearInterval(fireworkTimer);
        clearTimeout(celebrationTimer);

        fireworkTimer = null;

        if (animationFrame !== null) {

            cancelAnimationFrame(animationFrame);

            animationFrame = null;
        }

        particles = [];

        ctx.clearRect(0, 0, width, height);
    }

    function celebrate() {

        if (reducedMotion) return;

        startFireworks();

        for (let i = 0; i < 8; i++) {

            later(function () {

                if (finale.classList.contains("active")) {

                    randomFirework();
                }

            }, i * 220);
        }
    }

    function revealYear() {

        year.textContent = "2027";

        year.classList.remove("disappearing");
        year.classList.add("arriving");

        celebration.hidden = false;

        celebrate();
    }

    function startFinale() {

        resizeCanvas();

        if (started) {

            revealYear();
            return;
        }

        started = true;

        if (reducedMotion) {

            revealYear();
            return;
        }

        later(function () {

            year.classList.add("disappearing");

            createFirework(
                width / 2,
                height * 0.25
            );

            startFireworks();

            later(revealYear, 850);

        }, 1800);
    }

    function revealFinalMessage() {

        wishHint.textContent =
            "Your little wish is on its way. ✨";

        finalMessage.hidden = false;

        celebrate();

        finalMessage.scrollIntoView({

            behavior: reducedMotion
                ? "instant"
                : "smooth",

            block: "start"
        });
    }

    wishStar.addEventListener("click", function () {

        if (wishSent) return;

        wishSent = true;

        wishStar.disabled = true;

        wishStar.classList.add("star-sent");

        wishHint.textContent =
            "Sending your wish to the stars...";

        if (reducedMotion) {

            revealFinalMessage();

        } else {

            later(revealFinalMessage, 1800);
        }
    });

    document.getElementById("celebrateAgain")
        .addEventListener("click", function () {

            celebrate();
        });

    document.getElementById("reliveJourney")
        .addEventListener("click", function () {

            window.location.reload();
        });

    const observer = new MutationObserver(function () {

        if (finale.classList.contains("active")) {

            startFinale();

            if (wishSent && finalMessage.hidden) {

                revealFinalMessage();
            }

        } else {

            timers.forEach(function (timer) {

                clearTimeout(timer);
            });

            timers.clear();

            stopFireworks();
        }
    });

    observer.observe(finale, {

        attributes: true,
        attributeFilter: ["class"]

    });

    window.addEventListener("resize", resizeCanvas);

    resizeCanvas();

    if (finale.classList.contains("active")) {

        startFinale();
    }

})();