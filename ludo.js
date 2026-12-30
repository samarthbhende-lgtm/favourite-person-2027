
// ====================================
// LUDO - MINION VS SAMRY
// ====================================

(() => {

    const board =
        document.getElementById("ludoBoard");

    const rollButton =
        document.getElementById("rollDice");

    const diceFace =
        document.getElementById("diceFace");

    const instruction =
        document.getElementById("ludoInstruction");

    const samryMessage =
        document.getElementById("samryMessage");

    const turnIndicator =
        document.getElementById("turnIndicator");

    const diceSymbols = [
        "⚀", "⚁", "⚂",
        "⚃", "⚄", "⚅"
    ];

    const wait = ms =>
        new Promise(resolve => setTimeout(resolve, ms));


    // ====================================
    // STANDARD 52-SQUARE LUDO TRACK
    // ====================================

    const track = [

        [6,1], [6,2], [6,3], [6,4], [6,5],

        [5,6], [4,6], [3,6], [2,6],
        [1,6], [0,6], [0,7], [0,8],

        [1,8], [2,8], [3,8], [4,8],
        [5,8],

        [6,9], [6,10], [6,11], [6,12],
        [6,13], [6,14], [7,14], [8,14],

        [8,13], [8,12], [8,11], [8,10],
        [8,9],

        [9,8], [10,8], [11,8], [12,8],
        [13,8], [14,8], [14,7], [14,6],

        [13,6], [12,6], [11,6], [10,6],
        [9,6],

        [8,5], [8,4], [8,3], [8,2],
        [8,1], [8,0], [7,0], [6,0]

    ];

    const safeSquares = new Set([
        0, 8, 13, 21,
        26, 34, 39, 47
    ]);

    const homeLanes = {

        yellow: [
            [7,1], [7,2], [7,3],
            [7,4], [7,5], [7,6]
        ],

        blue: [
            [7,13], [7,12], [7,11],
            [7,10], [7,9], [7,8]
        ]

    };

    const FINISH = 56;

    const startOffsets = {
        yellow: 0,
        blue: 26
    };


    // ====================================
    // GAME STATE
    // ====================================

    let tokens = [];

    let turn = "yellow";

    let dice = 1;

    let phase = "idle";

    let gameVersion = 0;

    let princessRolls = 0;

    let gameOver = false;

    let finished = {
        yellow: 2,
        blue: 2
    };

    const randomDice = () =>
        Math.floor(Math.random() * 6) + 1;


    // ====================================
    // SAMRY'S FUNNY REACTIONS
    // ====================================

    const reactions = {

        normal: [
            "I'm just warming up.",
            "Observe the professional.",
            "This is called strategy.",
            "The comeback is loading...",
            "Don't underestimate me!",
            "Everything is under control. Probably."
        ],

        princessSix: [
            "Another six? Excuse me?",
            "The dice clearly have favourites.",
            "I would like to file a complaint.",
            "Okay, that was suspiciously lucky."
        ],

        captured: [
            "PRINCESS! That was unnecessary.",
            "My poor token!",
            "This friendship is being tested.",
            "Wow. Absolutely no mercy."
        ],

        samryCapture: [
            "A little tactical brilliance!",
            "And THAT is how it's done.",
            "Please don't start an argument now."
        ],

        princessHome: [
            "Wait. How are you doing this?",
            "I'm starting to regret this challenge.",
            "Okay, you're actually good at this."
        ],

        samryHome: [
            "One step closer to greatness!",
            "The champion has arrived.",
            "Not bad for a professional nuisance."
        ]

    };

    function say(category) {

        const options = reactions[category];

        samryMessage.textContent =
            options[
                Math.floor(Math.random() * options.length)
            ];

    }


    // ====================================
    // BUILD BOARD
    // ====================================

    function buildBoard() {

        board.innerHTML = "";

        for (let row = 0; row < 15; row++) {

            for (let col = 0; col < 15; col++) {

                const cell =
                    document.createElement("div");

                cell.className = "ludo-cell";

                const isTrack =
                    (row >= 6 && row <= 8) ||
                    (col >= 6 && col <= 8);

                if (!isTrack) {
                    cell.classList.add("empty-cell");
                }

                if (
                    (row === 7 && col >= 1 && col <= 5) ||
                    (row === 6 && col === 1)
                ) {
                    cell.classList.add("yellow-cell");
                }

                if (
                    (row === 7 && col >= 9 && col <= 13) ||
                    (row === 8 && col === 13)
                ) {
                    cell.classList.add("blue-cell");
                }

                if (
                    (col === 7 && row >= 1 && row <= 5) ||
                    (row === 1 && col === 8)
                ) {
                    cell.classList.add("green-cell");
                }

                if (
                    (col === 7 && row >= 9 && row <= 13) ||
                    (row === 13 && col === 6)
                ) {
                    cell.classList.add("pink-cell");
                }

                const trackIndex =
                    track.findIndex(position =>
                        position[0] === row &&
                        position[1] === col
                    );

                if (safeSquares.has(trackIndex)) {

                    cell.classList.add("safe-cell");

                    cell.textContent = "★";

                }

                board.appendChild(cell);

            }

        }

        ["yellow", "green", "pink", "blue"]
            .forEach(color => {

                const yard =
                    document.createElement("div");

                yard.className =
                    "ludo-yard yard-" + color;

                const inner =
                    document.createElement("div");

                inner.className = "yard-inner";

                for (let i = 0; i < 4; i++) {

                    const circle =
                        document.createElement("div");

                    circle.className = "yard-circle";

                    if (
                        (color === "yellow" ||
                         color === "blue") &&
                        i < 2
                    ) {
                        circle.textContent = "✓";
                    }

                    inner.appendChild(circle);

                }

                yard.appendChild(inner);

                board.appendChild(yard);

            });

        const centre =
            document.createElement("div");

        centre.className = "ludo-centre";

        centre.innerHTML = "<span>🏠</span>";

        board.appendChild(centre);

    }


    // ====================================
    // TOKEN CREATION
    // ====================================

    function createToken(color, index, progress) {

        const element =
            document.createElement("button");

        element.className =
            "ludo-token " + color;

        element.type = "button";

        element.disabled = true;

        element.setAttribute(
            "aria-label",
            color + " token " + (index + 1)
        );

        const token = {

            color,
            index,
            progress,
            element,
            home: false

        };

        element.addEventListener("click", () => {

            if (
                turn !== "yellow" ||
                phase !== "select" ||
                token.color !== "yellow" ||
                !canMove(token, dice)
            ) {
                return;
            }

            executeMove(token, dice, gameVersion);

        });

        board.appendChild(element);

        return token;

    }


    // ====================================
    // TOKEN POSITION
    // ====================================

    function globalIndex(token) {

        if (
            token.progress < 0 ||
            token.progress >= 51
        ) {
            return -1;
        }

        return (
            startOffsets[token.color] +
            token.progress
        ) % 52;

    }

    function coordinates(token) {

        if (token.progress === -1) {

            if (token.color === "yellow") {
                return [4, 1.5 + token.index * 2];
            }

            return [13, 10.5 + token.index * 2];

        }

        if (token.progress >= 51) {

            return homeLanes[token.color][
                Math.min(token.progress - 51, 5)
            ];

        }

        return track[globalIndex(token)];

    }

    function positionTokens() {

        tokens.forEach(token => {

            if (token.home) {

                token.element.classList.add("finished");

                return;

            }

            const [row, col] = coordinates(token);

            const neighbours = tokens.filter(other => {

                if (other.home) return false;

                const position = coordinates(other);

                return (
                    position[0] === row &&
                    position[1] === col
                );

            });

            const order = neighbours.indexOf(token);

            const offset =
                (order - (neighbours.length - 1) / 2)
                * 0.19;

            token.element.style.left =
                ((col + 0.5 + offset) / 15 * 100)
                + "%";

            token.element.style.top =
                ((row + 0.5 - offset) / 15 * 100)
                + "%";

        });

    }


    // ====================================
    // VALID MOVES
    // ====================================

    function canMove(token, roll) {

        if (token.home) return false;

        if (token.progress === -1) {
            return roll === 6;
        }

        return token.progress + roll <= FINISH;

    }

    function availableMoves(color, roll) {

        return tokens.filter(token =>
            token.color === color &&
            canMove(token, roll)
        );

    }

    function clearSelection() {

        tokens.forEach(token => {

            token.element.classList.remove(
                "selectable"
            );

            token.element.disabled = true;

        });

    }


    // ====================================
    // UPDATE SCOREBOARD
    // ====================================

    function updateScores() {

        document.getElementById("princessHome")
            .textContent =
            finished.yellow + " / 4 Home";

        document.getElementById("samryHome")
            .textContent =
            finished.blue + " / 4 Home";

        document.getElementById("princessScore")
            .classList.toggle(
                "current-player",
                turn === "yellow"
            );

        document.getElementById("samryScore")
            .classList.toggle(
                "current-player",
                turn === "blue"
            );

    }


    // ====================================
    // START OR RESTART MATCH
    // ====================================

    function startMatch() {

        gameVersion++;

        gameOver = false;

        princessRolls = 0;

        turn = "yellow";

        phase = "idle";

        finished = {
            yellow: 2,
            blue: 2
        };

        buildBoard();

        tokens = [

            createToken("yellow", 0, 34),

            createToken("yellow", 1, 49),

            createToken("blue", 0, 27),

            createToken("blue", 1, 47)

        ];

        positionTokens();

        updateScores();

        diceFace.classList.remove("rolling");

        diceFace.textContent = "⚀";

        samryMessage.textContent =
            "Don't celebrate too early, Princess!";

        beginTurn("yellow", gameVersion);

    }


    // ====================================
    // TURN MANAGEMENT
    // ====================================

    function beginTurn(color, version) {

        if (
            version !== gameVersion ||
            gameOver
        ) return;

        turn = color;

        clearSelection();

        updateScores();

        if (color === "yellow") {

            phase = "awaitRoll";

            turnIndicator.textContent =
                "👑 Princess's turn";

            instruction.textContent =
                "Roll the dice, Your Majesty.";

            rollButton.disabled = false;

        } else {

            phase = "computer";

            turnIndicator.textContent =
                "😎 Samry's turn";

            instruction.textContent =
                "Samry is planning his next move...";

            rollButton.disabled = true;

            setTimeout(() => {

                if (version === gameVersion) {

                    performRoll("blue", version);

                }

            }, 950);

        }

    }


    // ====================================
    // GIFT-MODE DICE LOGIC
    // ====================================

    function chooseDice(color) {

        let result = randomDice();

        if (color === "yellow") {

            princessRolls++;

            const activeTokens = tokens.filter(token =>
                token.color === "yellow" &&
                !token.home
            );

            const exactFinish = activeTokens.find(token =>

                token.progress >= FINISH - 6 &&
                token.progress < FINISH

            );

            // Increasing assistance as the game progresses.

            if (
                exactFinish &&
                (
                    princessRolls >= 10 ||
                    Math.random() < 0.35
                )
            ) {

                return FINISH - exactFinish.progress;

            }

            if (princessRolls >= 16) {

                if (
                    activeTokens.some(token =>
                        token.progress === -1
                    )
                ) {

                    return 6;

                }

                return Math.min(
                    6,
                    Math.max(
                        1,
                        FINISH - activeTokens[0].progress
                    )
                );

            }

            if (
                activeTokens.some(token =>
                    token.progress === -1
                ) &&
                Math.random() < 0.5
            ) {

                result = 6;

            }

        } else {

            // Samry can compete, capture and finish
            // his third token, but not win the match.

            if (finished.blue === 3) {

                const lastToken = tokens.find(token =>
                    token.color === "blue" &&
                    !token.home
                );

                if (
                    lastToken &&
                    lastToken.progress >= 0 &&
                    lastToken.progress + result === FINISH
                ) {

                    const alternatives =
                        [1, 2, 3, 4, 5, 6].filter(value =>

                            lastToken.progress + value
                            !== FINISH

                        );

                    result = alternatives[
                        Math.floor(
                            Math.random() *
                            alternatives.length
                        )
                    ];

                }

            }

        }

        return result;

    }


    // ====================================
    // ANIMATED DICE ROLL
    // ====================================

    async function performRoll(color, version) {

        if (
            version !== gameVersion ||
            gameOver ||
            color !== turn
        ) return;

        phase = "rolling";

        rollButton.disabled = true;

        diceFace.classList.add("rolling");

        for (let i = 0; i < 9; i++) {

            if (version !== gameVersion) return;

            diceFace.textContent =
                diceSymbols[randomDice() - 1];

            await wait(75);

        }

        if (version !== gameVersion) return;

        dice = chooseDice(color);

        diceFace.classList.remove("rolling");

        diceFace.textContent =
            diceSymbols[dice - 1];

        const moves = availableMoves(color, dice);

        if (moves.length === 0) {

            instruction.textContent =
                "No valid moves. Turn passed.";

            await wait(900);

            if (version !== gameVersion) return;

            beginTurn(
                color === "yellow" ? "blue" : "yellow",
                version
            );

            return;

        }

        if (color === "yellow") {

            if (dice === 6) {

                say("princessSix");

            }

            phase = "select";

            instruction.textContent =
                "You rolled " + dice +
                "! Choose a glowing yellow token.";

            moves.forEach(token => {

                token.element.classList.add(
                    "selectable"
                );

                token.element.disabled = false;

            });

        } else {

            instruction.textContent =
                "Samry rolled " + dice + ".";

            await wait(650);

            if (version !== gameVersion) return;

            const selected = chooseComputerMove(moves);

            executeMove(selected, dice, version);

        }

    }


    // ====================================
    // COMPUTER STRATEGY
    // ====================================

    function chooseComputerMove(moves) {

        function evaluate(token) {

            const destination =
                token.progress === -1
                    ? 0
                    : token.progress + dice;

            let score = destination * 0.3;

            if (destination === FINISH) {
                score += 100;
            }

            if (token.progress === -1) {
                score += 25;
            }

            if (destination < 51) {

                const target =
                    (26 + destination) % 52;

                if (safeSquares.has(target)) {

                    score += 12;

                } else {

                    const victim = tokens.some(other =>

                        other.color === "yellow" &&
                        !other.home &&
                        globalIndex(other) === target

                    );

                    if (victim) {

                        score +=
                            princessRolls < 12
                                ? 40
                                : -100;

                    }

                }

            }

            return score;

        }

        return [...moves].sort(
            (a, b) => evaluate(b) - evaluate(a)
        )[0];

    }


    // ====================================
    // MOVE TOKENS
    // ====================================

    async function executeMove(token, roll, version) {

        if (
            version !== gameVersion ||
            gameOver ||
            phase === "moving" ||
            !canMove(token, roll)
        ) return;

        phase = "moving";

        clearSelection();

        rollButton.disabled = true;

        const color = token.color;

        let captured = false;

        let reachedHome = false;

        if (token.progress === -1) {

            token.progress = 0;

            positionTokens();

            await wait(200);

        } else {

            for (let step = 0; step < roll; step++) {

                if (version !== gameVersion) return;

                token.progress++;

                positionTokens();

                await wait(190);

            }

        }

        if (version !== gameVersion) return;


        // HOME CHECK

        if (token.progress === FINISH) {

            token.home = true;

            finished[color]++;

            reachedHome = true;

            positionTokens();

            updateScores();

            if (color === "yellow") {

                say("princessHome");

                instruction.textContent =
                    "Your token reached home!";

            } else {

                say("samryHome");

                instruction.textContent =
                    "Samry's token reached home.";

            }

        }


        // CAPTURE CHECK

        const landing = globalIndex(token);

        if (
            landing >= 0 &&
            !safeSquares.has(landing)
        ) {

            tokens.forEach(other => {

                if (
                    other.color !== color &&
                    !other.home &&
                    globalIndex(other) === landing
                ) {

                    // Prevent endless setbacks in gift mode.

                    if (
                        color === "blue" &&
                        princessRolls >= 12
                    ) return;

                    other.progress = -1;

                    captured = true;

                }

            });

            if (captured) {

                positionTokens();

                if (color === "yellow") {

                    say("captured");

                    instruction.textContent =
                        "You captured Samry's token!";

                } else {

                    say("samryCapture");

                    instruction.textContent =
                        "Samry captured your token!";

                }

            }

        }


        // VICTORY CHECK

        if (finished.yellow === 4) {

            gameOver = true;

            phase = "finished";

            instruction.textContent =
                "Princess wins!";

            await wait(900);

            if (version !== gameVersion) return;

            changePage("ludoVictory");

            celebrateVictory();

            return;

        }

        if (
            color === "blue" &&
            !captured &&
            !reachedHome
        ) {

            say("normal");

        }

        await wait(650);

        if (version !== gameVersion) return;


        // BONUS TURN

        if (
            roll === 6 ||
            captured ||
            reachedHome
        ) {

            beginTurn(color, version);

        } else {

            beginTurn(
                color === "yellow" ? "blue" : "yellow",
                version
            );

        }

    }


    // ====================================
    // VICTORY CONFETTI
    // ====================================

    function celebrateVictory() {

        const container =
            document.getElementById("victoryConfetti");

        container.innerHTML = "";

        const colors = [

            "#e7ba43",
            "#c98d99",
            "#9fbfe5",
            "#e8c3a4",
            "#b7cba3"

        ];

        for (let i = 0; i < 100; i++) {

            const piece =
                document.createElement("div");

            piece.className = "confetti-piece";

            piece.style.left =
                Math.random() * 100 + "%";

            piece.style.background =
                colors[i % colors.length];

            piece.style.animationDuration =
                3 + Math.random() * 4 + "s";

            piece.style.animationDelay =
                Math.random() * 2 + "s";

            piece.style.setProperty(
                "--drift",
                (Math.random() * 200 - 100) + "px"
            );

            container.appendChild(piece);

        }

    }


    // ====================================
    // BUTTON EVENTS
    // ====================================

    document.getElementById("startLudo")
        .addEventListener("click", () => {

            startMatch();

            changePage("ludoPage");

        });

    rollButton.addEventListener("click", () => {

        if (
            turn === "yellow" &&
            phase === "awaitRoll" &&
            !gameOver
        ) {

            performRoll("yellow", gameVersion);

        }

    });

    document.getElementById("restartLudo")
        .addEventListener("click", () => {

            if (confirm("Restart the Ludo match?")) {

                startMatch();

            }

        });

    document.getElementById("victoryNext")
        .addEventListener("click", () => {

            changePage("nextSurprise");

        });

    document.getElementById("surpriseBack")
        .addEventListener("click", () => {

            changePage("ludoVictory");

            celebrateVictory();

        });

})();
