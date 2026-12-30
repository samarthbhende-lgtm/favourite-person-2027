
// ====================================
// STAGE 4 - MAGICAL GIFT BOX
// ====================================

(() => {

    const openGift =
        document.getElementById("openGift");

    const giftStage =
        document.getElementById("giftStage");

    const giftCollection =
        document.getElementById("giftCollection");

    const giftCount =
        document.getElementById("giftCount");

    const letterUnlock =
        document.getElementById("letterUnlock");

    const littleGifts =
        document.querySelectorAll(".little-gift");

    const discoveredGifts = new Set();

    let giftOpened = false;


    // ====================================
    // UNWRAP THE GIFT
    // ====================================

    openGift.addEventListener("click", () => {

        if (giftOpened) return;

        giftOpened = true;

        openGift.disabled = true;

        openGift.classList.add("unwrapping");

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        setTimeout(() => {

            giftStage.hidden = true;

            giftCollection.hidden = false;

            littleGifts[0].focus({
                preventScroll: true
            });

        }, reducedMotion ? 0 : 1200);

    });


    // ====================================
    // DISCOVER FIVE LITTLE GIFTS
    // ====================================

    littleGifts.forEach((gift, index) => {

        gift.setAttribute("aria-expanded", "false");

        gift.addEventListener("click", () => {

            if (discoveredGifts.has(index)) return;

            discoveredGifts.add(index);

            gift.classList.add("revealed");

            gift.setAttribute(
                "aria-expanded",
                "true"
            );

            giftCount.textContent =
                discoveredGifts.size +
                " of 5 surprises discovered";

            if (
                discoveredGifts.size ===
                littleGifts.length
            ) {

                giftCount.textContent =
                    "Five little wishes, just for you ✨";

                letterUnlock.hidden = false;

                letterUnlock.scrollIntoView({

                    behavior: window.matchMedia(
                        "(prefers-reduced-motion: reduce)"
                    ).matches ? "auto" : "smooth",

                    block: "nearest"

                });

            }

        });

    });


    // ====================================
    // UNLOCK THE PERSONAL LETTER
    // ====================================

    document.getElementById("openLetter")
        .addEventListener("click", () => {

            if (
                discoveredGifts.size ===
                littleGifts.length
            ) {

                changePage("letterPage");

            }

        });


    document.getElementById("letterBack")
        .addEventListener("click", () => {

            changePage("nextSurprise");

        });

})();
