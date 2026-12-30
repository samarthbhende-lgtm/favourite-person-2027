
// ======================================
// FLOATING GOLDEN PARTICLES
// ======================================

const particles = document.getElementById("particles");

for (let i = 0; i < 45; i++) {

    const particle = document.createElement("div");

    particle.className = "particle";

    const size = 2 + Math.random() * 5;

    particle.style.width = size + "px";
    particle.style.height = size + "px";
    particle.style.left = Math.random() * 100 + "%";

    particle.style.animationDuration =
        8 + Math.random() * 12 + "s";

    particle.style.animationDelay =
        -Math.random() * 15 + "s";

    particles.appendChild(particle);
}


// ======================================
// FLOATING PETALS
// ======================================

for (let i = 0; i < 16; i++) {

    const petal = document.createElement("div");

    petal.className = "petal";

    petal.style.left = Math.random() * 100 + "%";

    petal.style.animationDuration =
        10 + Math.random() * 12 + "s";

    petal.style.animationDelay =
        -Math.random() * 20 + "s";

    particles.appendChild(petal);
}


// ======================================
// ANIMATED BUTTERFLIES
// ======================================

const butterflyContainer =
    document.getElementById("butterflies");

const butterflyColors = [
    "#e5a6b5",
    "#eac17e",
    "#d7b3dc",
    "#f1c0a7"
];

for (let i = 0; i < 7; i++) {

    const butterfly = document.createElement("div");

    butterfly.className = "butterfly";

    butterfly.innerHTML = `
        <div class="wing left"></div>
        <div class="wing right"></div>
        <div class="butterfly-body"></div>
    `;

    butterfly.style.left =
        Math.random() * 65 + "%";

    butterfly.style.top =
        5 + Math.random() * 65 + "%";

    butterfly.style.animationDuration =
        12 + Math.random() * 12 + "s";

    butterfly.style.animationDelay =
        -Math.random() * 15 + "s";

    butterfly.style.setProperty(
        "--wing-color",
        butterflyColors[i % butterflyColors.length]
    );

    butterflyContainer.appendChild(butterfly);
}


// ======================================
// PAGE TRANSITIONS
// ======================================

let transitioning = false;

function changePage(id) {

    if (transitioning) return;

    transitioning = true;

    const transition =
        document.getElementById("transition");

    transition.classList.add("visible");

    setTimeout(() => {

        document.querySelectorAll(".page")
            .forEach(page => {
                page.classList.remove("active");
            });

        document.getElementById(id)
            .classList.add("active");

        window.scrollTo(0, 0);

        transition.classList.remove("visible");

        transitioning = false;

    }, 600);
}

document.getElementById("enterBtn")
    .addEventListener("click", () => {
        changePage("chapterOne");
    });

document.getElementById("backBtn")
    .addEventListener("click", () => {
        changePage("welcome");
    });


// ======================================
// ACTUAL THREE.JS 3D BOB
// ======================================

function createBob() {

    const container =
        document.getElementById("bobCanvas");

    const speech =
        document.getElementById("bobSpeech");

    if (typeof THREE === "undefined") {
        speech.textContent = "Bob couldn't load!";
        return;
    }

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
        36, 1, 0.1, 100
    );

    camera.position.set(0, 2.1, 8.5);
    camera.lookAt(0, 1.65, 0);

    let renderer;

    try {
        renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true
        });
    } catch (error) {
        speech.textContent = "3D is unavailable.";
        return;
    }

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

    renderer.shadowMap.enabled = true;

    renderer.shadowMap.type =
        THREE.PCFSoftShadowMap;

    renderer.toneMapping =
        THREE.ACESFilmicToneMapping;

    renderer.toneMappingExposure = 1.3;

    container.appendChild(renderer.domElement);


    // ==================================
    // LIGHTING
    // ==================================

    scene.add(
        new THREE.HemisphereLight(
            0xfff8e9, 0xb9a28d, 2.3
        )
    );

    const mainLight =
        new THREE.DirectionalLight(0xfff2d5, 3);

    mainLight.position.set(4, 7, 5);

    mainLight.castShadow = true;

    mainLight.shadow.mapSize.set(1024, 1024);

    scene.add(mainLight);

    const rimLight =
        new THREE.DirectionalLight(0xffd2a5, 2);

    rimLight.position.set(-4, 3, -4);

    scene.add(rimLight);


    // ==================================
    // MATERIALS
    // ==================================

    function material(color, roughness = 0.45,
                      metalness = 0) {

        return new THREE.MeshStandardMaterial({
            color,
            roughness,
            metalness
        });
    }

    const yellow = material(0xf4c52d, 0.35);
    const blue = material(0x315f9a, 0.8);
    const black = material(0x242424, 0.6);
    const silver = material(0xbfc4c9, 0.22, 0.75);
    const white = material(0xfffdf4, 0.25);
    const brown = material(0x80502d);
    const green = material(0x64843b);
    const pupil = material(0x161616);
    const mouthMaterial = material(0x492b20);


    // ==================================
    // GEOMETRY HELPER
    // ==================================

    function mesh(geometry, mat, x, y, z, parent) {

        const object = new THREE.Mesh(
            geometry, mat
        );

        object.position.set(x, y, z);

        object.castShadow = true;
        object.receiveShadow = true;

        parent.add(object);

        return object;
    }

    function sphere(mat, x, y, z, sx, sy, sz, parent) {

        const object = mesh(
            new THREE.SphereGeometry(1, 32, 24),
            mat, x, y, z, parent
        );

        object.scale.set(sx, sy, sz);

        return object;
    }


    // ==================================
    // BOB'S BODY
    // ==================================

    const bob = new THREE.Group();

    scene.add(bob);

    const torso = new THREE.Group();

    bob.add(torso);

    mesh(
        new THREE.CapsuleGeometry(
            0.79, 0.95, 16, 48
        ),
        yellow,
        0, 1.72, 0,
        torso
    );


    // ==================================
    // BLUE OVERALLS
    // ==================================

    sphere(
        blue,
        0, 0.91, 0,
        0.8, 0.52, 0.79,
        torso
    );

    mesh(
        new THREE.CylinderGeometry(
            0.79, 0.75, 0.48, 48
        ),
        blue,
        0, 1.13, 0,
        torso
    );

    const bib = mesh(
        new THREE.BoxGeometry(
            0.98, 0.65, 0.12
        ),
        blue,
        0, 1.42, 0.73,
        torso
    );

    const pocket = mesh(
        new THREE.BoxGeometry(
            0.38, 0.27, 0.07
        ),
        material(0x254c81),
        0, 1.37, 0.81,
        torso
    );

    [-1, 1].forEach(side => {

        const strap = mesh(
            new THREE.BoxGeometry(
                0.17, 0.82, 0.09
            ),
            blue,
            side * 0.57, 1.73, 0.53,
            torso
        );

        strap.rotation.z = side * -0.32;

        sphere(
            silver,
            side * 0.43, 1.64, 0.82,
            0.075, 0.075, 0.04,
            torso
        );
    });


    // ==================================
    // GOGGLE STRAP
    // ==================================

    mesh(
        new THREE.CylinderGeometry(
            0.8, 0.8, 0.18, 48
        ),
        black,
        0, 2.12, 0,
        torso
    );


    // ==================================
    // BOB'S TWO DIFFERENT COLOURED EYES
    // ==================================

    const eyes = [];

    [-1, 1].forEach((side, index) => {

        const x = side * 0.34;

        mesh(
            new THREE.CylinderGeometry(
                0.34, 0.34, 0.22, 48
            ),
            silver,
            x, 2.13, 0.77,
            torso
        ).rotation.x = Math.PI / 2;

        mesh(
            new THREE.TorusGeometry(
                0.285, 0.065, 16, 48
            ),
            silver,
            x, 2.13, 0.91,
            torso
        );

        const eye = new THREE.Group();

        eye.position.set(x, 2.13, 0.9);

        torso.add(eye);

        sphere(
            white,
            0, 0, 0,
            0.245, 0.245, 0.10,
            eye
        );

        sphere(
            index === 0 ? green : brown,
            0, 0, 0.095,
            0.115, 0.115, 0.035,
            eye
        );

        sphere(
            pupil,
            0, 0, 0.125,
            0.061, 0.061, 0.02,
            eye
        );

        sphere(
            white,
            -0.025, 0.03, 0.145,
            0.024, 0.024, 0.012,
            eye
        );

        eyes.push(eye);
    });


    // ==================================
    // SMILING MOUTH
    // ==================================

    const smile = new THREE.Shape();

    smile.moveTo(-0.27, 0.07);

    smile.quadraticCurveTo(
        0, -0.015, 0.27, 0.07
    );

    smile.quadraticCurveTo(
        0.2, -0.23, 0, -0.23
    );

    smile.quadraticCurveTo(
        -0.2, -0.23, -0.27, 0.07
    );

    mesh(
        new THREE.ShapeGeometry(smile, 32),
        mouthMaterial,
        0, 1.73, 0.797,
        torso
    );

    mesh(
        new THREE.BoxGeometry(
            0.28, 0.065, 0.025
        ),
        white,
        0, 1.74, 0.81,
        torso
    );


    // ==================================
    // ARMS AND GLOVES
    // ==================================

    const arms = [];

    [-1, 1].forEach(side => {

        const arm = new THREE.Group();

        arm.position.set(
            side * 0.73, 1.64, 0
        );

        torso.add(arm);

        mesh(
            new THREE.CapsuleGeometry(
                0.115, 0.53, 8, 20
            ),
            yellow,
            0, -0.32, 0,
            arm
        );

        sphere(
            black,
            0, -0.68, 0,
            0.17, 0.20, 0.15,
            arm
        );

        sphere(
            black,
            -side * 0.12, -0.63, 0.05,
            0.09, 0.13, 0.09,
            arm
        );

        arms.push(arm);
    });


    // ==================================
    // LEGS AND SHOES
    // ==================================

    const legs = [];

    [-1, 1].forEach(side => {

        const leg = new THREE.Group();

        leg.position.set(
            side * 0.35, 0.66, 0
        );

        bob.add(leg);

        mesh(
            new THREE.CapsuleGeometry(
                0.19, 0.22, 8, 24
            ),
            blue,
            0, -0.18, 0,
            leg
        );

        sphere(
            black,
            0, -0.43, 0.13,
            0.25, 0.16, 0.35,
            leg
        );

        legs.push(leg);
    });


    // ==================================
    // SOFT FLOOR SHADOW
    // ==================================

    const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(20, 20),
        new THREE.ShadowMaterial({
            opacity: 0.18
        })
    );

    floor.rotation.x = -Math.PI / 2;

    floor.receiveShadow = true;

    scene.add(floor);


    // ==================================
    // INTERACTIVE DANCING
    // ==================================

    let danceUntil = 0;

    let messageIndex = 0;

    const messages = [
        "Bello!",
        "Bananaaa!",
        "Hehehe!",
        "No spoilers!",
        "Tap the button!",
        "Surprise!"
    ];

    function react() {

        danceUntil = performance.now() + 3500;

        messageIndex =
            (messageIndex + 1) % messages.length;

        speech.textContent = messages[messageIndex];
    }

    container.addEventListener("click", react);

    container.addEventListener("keydown", event => {

        if (event.key === "Enter" ||
            event.key === " ") {

            event.preventDefault();
            react();
        }
    });


    // ==================================
    // RESPONSIVE 3D CANVAS
    // ==================================

    function resize() {

        const width = container.clientWidth;
        const height = container.clientHeight;

        if (!width || !height) return;

        renderer.setSize(width, height, false);

        camera.aspect = width / height;

        camera.position.z = Math.max(
            8.5,
            7.5 / camera.aspect
        );

        camera.updateProjectionMatrix();
    }

    new ResizeObserver(resize).observe(container);

    resize();


    // ==================================
    // ANIMATION LOOP
    // ==================================

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    function animate(now) {

        requestAnimationFrame(animate);

        if (!document.getElementById("welcome")
            .classList.contains("active")) {
            return;
        }

        const t = now * 0.001;

        const dancing = now < danceUntil;

        const speed = dancing ? 7 : 2.5;

        const motion = reducedMotion ? 0 : 1;

        bob.position.y = Math.abs(
            Math.sin(t * speed)
        ) * (dancing ? 0.30 : 0.06) * motion;

        bob.rotation.y =
            Math.sin(t * 1.4) *
            (dancing ? 0.55 : 0.14) * motion;

        torso.rotation.z =
            Math.sin(t * speed) *
            (dancing ? 0.16 : 0.035) * motion;

        arms[0].rotation.z =
            -0.35 -
            (Math.sin(t * speed) + 1) *
            (dancing ? 0.9 : 0.25) * motion;

        arms[1].rotation.z =
            0.35 +
            (Math.cos(t * speed) + 1) *
            (dancing ? 0.9 : 0.25) * motion;

        legs[0].rotation.x =
            Math.sin(t * speed) *
            (dancing ? 0.3 : 0.04) * motion;

        legs[1].rotation.x =
            -legs[0].rotation.x;

        // Natural blinking

        const blink = t % 4.5;

        eyes.forEach(eye => {

            eye.scale.y =
                blink > 4.3 && !reducedMotion
                    ? Math.max(
                        0.08,
                        Math.abs(blink - 4.4) * 10
                    )
                    : 1;
        });

        renderer.render(scene, camera);
    }

    requestAnimationFrame(animate);
}

createBob();

// ======================================
// STAGE 2 - FRIENDSHIP MEMORIES
// ======================================

const friendshipMemories = [

    "From meaningful conversations to completely random nonsense, somehow there is always something more to talk about.",

    "The silly jokes, teasing and absolutely unnecessary drama. Honestly, normal conversations would be too boring for us.",

    "We disagree, get annoyed and sometimes argue over the smallest things. But what matters is that we try to sort things out together.",

    "Not every beautiful memory needs a photograph. Some are hidden in ordinary conversations."

];

const discoveredMemories = new Set();

const memoryMessage =
    document.getElementById("memoryMessage");

const memoryProgress =
    document.getElementById("memoryProgress");

const memoryCount =
    document.getElementById("memoryCount");

const journeyNext =
    document.getElementById("journeyNext");


document.querySelectorAll(".memory-node")
    .forEach(node => {

        node.addEventListener("click", () => {

            const index =
                Number(node.dataset.memory);

            discoveredMemories.add(index);

            document.querySelectorAll(".memory-node")
                .forEach(item => {
                    item.classList.remove("selected");
                });

            node.classList.add(
                "discovered",
                "selected"
            );

            node.querySelector("small")
                .textContent = "Discovered ✓";

            memoryMessage.classList.remove(
                "message-pop"
            );

            memoryMessage.textContent =
                friendshipMemories[index];

            void memoryMessage.offsetWidth;

            memoryMessage.classList.add(
                "message-pop"
            );

            memoryProgress.style.width =
                (discoveredMemories.size / 4 * 100)
                + "%";

            memoryCount.textContent =
                discoveredMemories.size
                + " of 4 memories discovered";

            if (discoveredMemories.size === 4) {

                journeyNext.disabled = false;

                memoryCount.textContent =
                    "All memories discovered ✨";

            }

        });

    });


journeyNext.addEventListener("click", () => {

    if (discoveredMemories.size === 4) {

        changePage("chapterTwo");

    }

});


// ======================================
// APPRECIATION CARD REVEALS
// ======================================

const openedAppreciationCards = new Set();

const appreciationCount =
    document.getElementById("appreciationCount");

const appreciationNext =
    document.getElementById("appreciationNext");


document.querySelectorAll(".appreciation-card")
    .forEach(card => {

        card.addEventListener("click", () => {

            const index =
                Number(card.dataset.card);

            openedAppreciationCards.add(index);

            card.classList.add("opened");

            appreciationCount.textContent =
                openedAppreciationCards.size
                + " of 4 messages revealed";

            if (openedAppreciationCards.size === 4) {

                appreciationNext.disabled = false;

                appreciationCount.textContent =
                    "A little appreciation, just for you ✨";

            }

        });

    });


appreciationNext.addEventListener("click", () => {

    if (openedAppreciationCards.size === 4) {

        changePage("chapterThree");

    }

});


document.getElementById("appreciationBack")
    .addEventListener("click", () => {

        changePage("chapterOne");

    });


// ======================================
// WORD-BY-WORD QUOTE ANIMATION
// ======================================

const friendshipQuote =
    document.getElementById("friendshipQuote");

const finalQuote =
    "A new year means new memories, but some people are worth carrying into every chapter of life.";

friendshipQuote.textContent = "";

finalQuote.split(" ").forEach((word, index) => {

    const span = document.createElement("span");

    span.className = "quote-word";

    span.textContent = word;

    span.style.setProperty(
        "--delay",
        (1.5 + index * 0.13) + "s"
    );

    friendshipQuote.appendChild(span);

    friendshipQuote.appendChild(
        document.createTextNode(" ")
    );

});


// ======================================
// YEAR TRANSITION NAVIGATION
// ======================================

document.getElementById("yearNext")
    .addEventListener("click", () => {

        changePage("gameEntrance");

    });


document.getElementById("yearBack")
    .addEventListener("click", () => {

        changePage("chapterTwo");

    });


document.getElementById("gameBack")
    .addEventListener("click", () => {

        changePage("chapterThree");

    });
