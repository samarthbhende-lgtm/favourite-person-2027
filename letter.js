(function () {

    const paragraphs = [

        {
            text: "If 2026 were a book, our friendship would be one of those chapters I would happily read again. 📖✨"
        },

        {
            text: "Some people make memories beautiful without even realising they're doing it. You have a little magic like that. 🦋"
        },

        {
            text: "There is something genuinely beautiful about having someone with whom you can share your thoughts without rehearsing your words, express your emotions without hesitation and be yourself without worrying about being judged."
        },

        {
            text: "For me, you're one of those rare people. 🌷",
            className: "letter-highlight"
        },

        {
            text: "You have a beautiful way of making ordinary moments feel extraordinary. Sometimes, it's not even about what we talk about; it's simply the happiness that comes from having a conversation with you."
        },

        {
            text: "If happiness had a notification sound, I think a few of your messages would qualify. 🤭💛"
        },

        {
            text: "And if someone asked me what sunshine looks like on an ordinary day, I'd probably tell them about your cheerful little conversations. 🌻"
        },

        {
            text: "I hope you always see the wonderful qualities in yourself that the people who appreciate you get to see."
        },

        {
            text: "Thank you for being yourself, Princess. Thank you for the conversations, the understanding, the laughter and all those little moments that quietly became meaningful memories. 🫶🏻"
        },

        {
            text: "Perhaps the most beautiful thing about certain people is that they leave a little sunshine in the memories they become a part of. And when I look back at 2026, I'm grateful for the sunshine your friendship brought into it."
        },

        {
            text: "As we turn the page to 2027, I hope life unfolds beautifully for you. May your dreams find their direction, your efforts find their rewards and even the simplest days give you unexpected reasons to smile. 🦋"
        },

        {
            text: "May the coming year be gentle with your worries, generous with your happiness and extraordinary with your opportunities. May you find courage when things get difficult and little moments of peace when the world gets too loud. 🍀"
        },

        {
            text: "Because someone who brings so much kindness into the world deserves to experience plenty of it in return. 🌷",
            className: "letter-highlight"
        },

        {
            text: "And when the sky lights up to welcome 2027, somewhere among those beautiful fireworks will be a little wish from me — that this new chapter brings you everything you've been hoping for, along with beautiful things you haven't even imagined yet. 🎆✨"
        },

        {
            text: "So here's to another year of laughter, meaningful conversations, unexpected adventures and memories worth keeping."
        },

        {
            text: "And if this little corner of the internet manages to make you smile, then every moment spent creating it was worth it. 💛"
        },

        {
            text: "Happy New Year, My Dearest Princess! 👑✨",
            className: "letter-new-year"
        },

        {
            text: "As this letter comes to an end and your new chapter begins, take these words with you as a little reminder that your friendship is truly cherished."
        },

        {
            text: "Wishing you a year as wonderful as the kindness you carry within you. 🌸"
        },

        {
            text: "With warmth, gratitude and a thousand little wishes for your happiness,",
            className: "letter-highlight"
        },

        {
            text: "Smazy Pie 💌",
            className: "letter-final-signature"
        }

    ];

    const letterPage = document.getElementById("letterPage");
    const typedLetter = document.getElementById("typedLetter");
    const pauseButton = document.getElementById("pauseLetter");
    const skipButton = document.getElementById("skipLetter");
    const letterEnding = document.getElementById("letterEnding");
    const revealPS = document.getElementById("revealPS");
    const letterPS = document.getElementById("letterPS");
    const letterNext = document.getElementById("letterNext");

    const typingSpeed = 80;

    let paragraphIndex = 0;
    let characterIndex = 0;
    let characters = [];
    let currentParagraph = null;
    let typingTimer = null;

    let started = false;
    let paused = false;
    let finished = false;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    function splitCharacters(text) {

        if (typeof Intl.Segmenter === "function") {

            const segmenter = new Intl.Segmenter(
                undefined,
                { granularity: "grapheme" }
            );

            return Array.from(
                segmenter.segment(text),
                item => item.segment
            );
        }

        return Array.from(text);
    }

    function followLetter() {

        if (!currentParagraph) return;

        const rect = currentParagraph.getBoundingClientRect();

        if (rect.bottom > window.innerHeight * 0.82) {

            window.scrollBy({
                top: rect.bottom - window.innerHeight * 0.72,
                behavior: "instant"
            });
        }
    }

    function createParagraph() {

        const data = paragraphs[paragraphIndex];

        currentParagraph = document.createElement("p");

        if (data.className) {
            currentParagraph.classList.add(data.className);
        }

        currentParagraph.classList.add("typing-cursor");

        typedLetter.appendChild(currentParagraph);

        characters = splitCharacters(data.text);

        characterIndex = 0;
    }

    function scheduleTyping(delay) {

        clearTimeout(typingTimer);

        typingTimer = setTimeout(typeCharacter, delay);
    }

    function typeCharacter() {

        if (paused || finished) return;

        if (!letterPage.classList.contains("active")) return;

        if (paragraphIndex >= paragraphs.length) {

            finishLetter();
            return;
        }

        if (!currentParagraph) {
            createParagraph();
        }

        if (characterIndex < characters.length) {

            const character = characters[characterIndex];

            currentParagraph.textContent += character;

            characterIndex++;

            followLetter();

            let delay = typingSpeed;

            if (character === ",") {
                delay = 160;
            }

            if ([".", "!", "?", "—"].includes(character)) {
                delay = 380;
            }

            scheduleTyping(delay);

        } else {

            currentParagraph.classList.remove("typing-cursor");

            paragraphIndex++;

            currentParagraph = null;

            scheduleTyping(850);
        }
    }

    function finishLetter() {

        clearTimeout(typingTimer);

        finished = true;
        paused = false;

        document.querySelectorAll(
            "#typedLetter .typing-cursor"
        ).forEach(element => {
            element.classList.remove("typing-cursor");
        });

        pauseButton.hidden = true;
        skipButton.hidden = true;
        letterEnding.hidden = false;
    }

    function showFullLetter() {

        clearTimeout(typingTimer);

        typedLetter.replaceChildren();

        paragraphs.forEach(data => {

            const paragraph = document.createElement("p");

            paragraph.textContent = data.text;

            if (data.className) {
                paragraph.classList.add(data.className);
            }

            typedLetter.appendChild(paragraph);
        });

        finishLetter();
    }

    function startLetter() {

        if (started) return;

        started = true;

        if (reducedMotion) {

            showFullLetter();

        } else {

            scheduleTyping(1200);
        }
    }

    pauseButton.addEventListener("click", function () {

        if (finished) return;

        paused = !paused;

        if (paused) {

            clearTimeout(typingTimer);

            pauseButton.textContent = "▶ Resume";

        } else {

            pauseButton.textContent = "⏸ Pause";

            scheduleTyping(100);
        }
    });

    skipButton.addEventListener("click", function () {

        showFullLetter();
    });

    revealPS.addEventListener("click", function () {

        revealPS.hidden = true;

        letterPS.hidden = false;

        letterNext.hidden = false;

        letterPS.scrollIntoView({
            behavior: reducedMotion ? "instant" : "smooth",
            block: "center"
        });
    });

    letterNext.addEventListener("click", function () {

        changePage("grandFinale");
    });

    document.getElementById("finaleBack")
        .addEventListener("click", function () {

            changePage("letterPage");
        });

    const observer = new MutationObserver(function () {

        if (letterPage.classList.contains("active")) {

            if (!started) {

                startLetter();

            } else if (!paused && !finished) {

                scheduleTyping(500);
            }

        } else {

            clearTimeout(typingTimer);
        }
    });

    observer.observe(letterPage, {
        attributes: true,
        attributeFilter: ["class"]
    });

    if (letterPage.classList.contains("active")) {
        startLetter();
    }

})();