/* ESCAPEVERSE - LEVEL 3: PHARAOH'S TOMB
   Puzzles: hieroglyph matching, stone tile arrangement,
   Egyptian numerals, final gate code.
   Loaded by game.html?level=3
*/

const TOMB_TIME = 420; // 7 minutes
const TOMB_CODE = "4923";

let tombTimeLeft = TOMB_TIME;
let tombXP = 0;
let tombHints = 3;
let tombFinished = false;
let tombTimerId;

// Progress flags
let papyrusFound = false;
let glyphsSolved = false;
let tilesSolved = false;
let numeralSolved = false;

// HTML elements
const tombTimer = document.getElementById("timer");
const tombXPLabel = document.getElementById("xp");
const tombHintButton = document.getElementById("hint-button");
const tombInventory = document.getElementById("inventory");
const tombModal = document.getElementById("puzzle-modal");
const tombTitle = document.getElementById("puzzle-title");
const tombDescription = document.getElementById("puzzle-description");
const tombArea = document.getElementById("puzzle-area");
const tombMessage = document.getElementById("puzzle-message");
const tombClose = document.getElementById("close-modal");
const tombHotspots = document.querySelectorAll(".hotspot");

// Set up the room
document.getElementById("level-number").textContent = "LEVEL 03";
document.getElementById("level-title").textContent = "PHARAOH'S TOMB";
document.getElementById("room-image").src = "images/tomb-room.jpg";
document.getElementById("room-image").alt = "Pharaoh's Tomb escape room";
document.getElementById("game-instructions").textContent =
    "Explore the ancient tomb. Decode the hieroglyphs and open the Pharaoh's gate before the sand runs out.";
document.title = "Pharaoh's Tomb - EscapeVerse";

// Show only this level's objects
tombHotspots.forEach(function(button) {
    button.hidden = !button.classList.contains("tomb-object");
});

/* ---------- Helpers ---------- */

function showTombTime() {
    const minutes = Math.floor(tombTimeLeft / 60);
    const seconds = tombTimeLeft % 60;
    tombTimer.textContent =
        String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
}

function showTombInventory() {
    const clues = [];
    if (papyrusFound) clues.push("📜 Papyrus: ☀️ → 👁️ → 🐍 → 🪲 | ∩ = 10, | = 1");
    if (glyphsSolved) clues.push("👁️ Hieroglyph digit: 4");
    if (tilesSolved) clues.push("🧱 Stone digit: 9");
    if (numeralSolved) clues.push("⚰️ Pharaoh's number: 23");

    tombInventory.textContent = clues.length ? clues.join("  |  ") : "No clues collected yet.";
    tombXPLabel.textContent = tombXP;
}

function openTombModal(title, description) {
    tombTitle.textContent = title;
    tombDescription.textContent = description;
    tombArea.replaceChildren();
    tombMessage.textContent = "";
    tombModal.hidden = false;
}

function closeTombModal() {
    tombModal.hidden = true;
}

function tombSay(text, success) {
    tombMessage.textContent = text;
    tombMessage.style.color = success ? "#78e6aa" : "#ff727a";
}

function makeTombButton(text, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = text;
    button.addEventListener("click", onClick);
    return button;
}

function addTombXP(points) {
    tombXP = Math.max(0, tombXP + points);
    showTombInventory();
}

// Shuffle an array (Fisher-Yates)
function shuffle(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const temp = copy[i];
        copy[i] = copy[j];
        copy[j] = temp;
    }
    return copy;
}

/* ---------- Object 1: Anubis statue (hidden clue) ---------- */

function inspectStatue() {
    openTombModal("ANUBIS STATUE",
        "Behind the statue's hand you find a rolled papyrus.");

    const note = document.createElement("div");
    note.className = "puzzle-note";
    note.innerHTML =
        "“The <strong>sun</strong> rises, the <strong>eye</strong> watches,<br>" +
        "the <strong>snake</strong> strikes, the <strong>scarab</strong> returns.”<br><br>" +
        "Pharaoh's numbers: <strong>∩ = 10</strong> &nbsp; <strong>| = 1</strong>";
    tombArea.appendChild(note);

    if (!papyrusFound) {
        papyrusFound = true;
        addTombXP(50);
        tombSay("Papyrus added to your inventory.", true);
    }
}

/* ---------- Object 2: Hieroglyph wall (matching game) ---------- */

function inspectWall() {
    openTombModal("HIEROGLYPH WALL",
        "Flip the stones two at a time and match every pair of symbols.");

    if (glyphsSolved) {
        tombArea.textContent = "All symbols matched. A hidden carving shows the digit 4.";
        return;
    }

    const symbols = shuffle(["👁️", "👁️", "🐍", "🐍", "☀️", "☀️", "🪲", "🪲"]);
    const grid = document.createElement("div");
    grid.className = "memory-grid";

    let firstCard = null;
    let busy = false;
    let matches = 0;

    symbols.forEach(function(symbol) {
        const card = makeTombButton("☥", function() {
            if (busy || tombFinished) return;
            if (card.classList.contains("flipped") || card.classList.contains("matched")) return;

            card.textContent = symbol;
            card.classList.add("flipped");

            if (!firstCard) {
                firstCard = card;
                return;
            }

            // Second card: check for a match
            if (firstCard.dataset.symbol === symbol) {
                firstCard.classList.add("matched");
                card.classList.add("matched");
                firstCard = null;
                matches++;

                if (matches === 4) {
                    glyphsSolved = true;
                    addTombXP(100);
                    tombSay("The wall shakes! A carving reveals the digit 4.", true);
                }
            } else {
                busy = true;
                const other = firstCard;
                firstCard = null;

                setTimeout(function() {
                    card.textContent = "☥";
                    other.textContent = "☥";
                    card.classList.remove("flipped");
                    other.classList.remove("flipped");
                    busy = false;
                }, 700);
            }
        });

        card.className = "memory-card";
        card.dataset.symbol = symbol;
        card.setAttribute("aria-label", "Hidden stone");
        grid.appendChild(card);
    });

    tombArea.appendChild(grid);
}

/* ---------- Object 3: Stone tiles (arrangement) ---------- */

function inspectTiles() {
    openTombModal("STONE TILES",
        "Four floor tiles are carved with symbols. Click two tiles to swap them into the right order.");

    if (tilesSolved) {
        tombArea.textContent = "The tiles are locked in place. Under them is the digit 9.";
        return;
    }

    const correctOrder = ["☀️", "👁️", "🐍", "🪲"];
    let order = shuffle(correctOrder);

    // Make sure it does not start already solved
    while (order.join() === correctOrder.join()) {
        order = shuffle(correctOrder);
    }

    const row = document.createElement("div");
    row.className = "puzzle-row";
    let selectedIndex = null;

    function drawTiles() {
        row.replaceChildren();

        order.forEach(function(symbol, index) {
            const tile = makeTombButton(symbol, function() {
                if (tilesSolved || tombFinished) return;

                if (selectedIndex === null) {
                    selectedIndex = index;
                } else {
                    // Swap the two tiles
                    const temp = order[selectedIndex];
                    order[selectedIndex] = order[index];
                    order[index] = temp;
                    selectedIndex = null;
                    checkTiles();
                }
                drawTiles();
            });

            tile.className = "stone-tile" + (index === selectedIndex ? " selected" : "");
            row.appendChild(tile);
        });
    }

    function checkTiles() {
        if (order.join() === correctOrder.join()) {
            tilesSolved = true;
            addTombXP(100);
            tombSay("CLICK! The tiles sink into the floor. The digit 9 is revealed.", true);
        }
    }

    drawTiles();
    tombArea.appendChild(row);

    if (!papyrusFound) {
        const tip = document.createElement("p");
        tip.textContent = "Maybe someone in this tomb knows the right order...";
        tombArea.appendChild(tip);
    }
}

/* ---------- Object 4: Sarcophagus (Egyptian numerals) ---------- */

function inspectSarcophagus() {
    openTombModal("THE SARCOPHAGUS",
        "The lid is sealed by an ancient mechanism.");

    if (!glyphsSolved || !tilesSolved) {
        tombSay("The seal will not move. Solve the hieroglyph wall and the stone tiles first.", false);
        return;
    }

    if (numeralSolved) {
        tombArea.textContent = "The lid is open. The Pharaoh ruled for 23 years.";
        return;
    }

    tombDescription.textContent =
        "The seal breaks! On the lid: “The Pharaoh ruled for this many years.” Convert it to a number.";

    const numeral = document.createElement("div");
    numeral.className = "puzzle-note";
    numeral.style.fontSize = "38px";
    numeral.style.letterSpacing = "8px";
    numeral.textContent = "∩∩|||";
    tombArea.appendChild(numeral);

    const input = document.createElement("input");
    input.type = "text";
    input.inputMode = "numeric";
    input.maxLength = 3;
    input.placeholder = "Enter the number";
    input.setAttribute("aria-label", "Pharaoh's number");
    tombArea.appendChild(input);

    tombArea.appendChild(makeTombButton("READ INSCRIPTION", function() {
        if (tombFinished) return;

        if (input.value.trim() === "23") {
            numeralSolved = true;
            addTombXP(100);
            tombSay("Correct! The Pharaoh's number is 23.", true);
            input.disabled = true;
        } else {
            tombSay(papyrusFound
                ? "Wrong number. Use the papyrus symbols."
                : "You cannot read these symbols yet. Search the tomb.", false);
        }
    }));
}

/* ---------- Object 5: Pharaoh's gate (final code) ---------- */

function inspectGate() {
    openTombModal("THE PHARAOH'S GATE",
        "Enter the 4-digit code: hieroglyph digit, stone digit, then the Pharaoh's number.");

    if (!glyphsSolved || !tilesSolved || !numeralSolved) {
        tombSay("The gate is sealed. You still need more clues.", false);
        return;
    }

    const input = document.createElement("input");
    input.type = "text";
    input.inputMode = "numeric";
    input.maxLength = 4;
    input.placeholder = "4-digit code";
    input.setAttribute("aria-label", "Gate code");
    tombArea.appendChild(input);

    tombArea.appendChild(makeTombButton("OPEN GATE", function() {
        if (tombFinished) return;

        if (input.value.trim() === TOMB_CODE) {
            finishTomb(true);
        } else {
            // Wrong code costs 15 seconds
            tombTimeLeft = Math.max(0, tombTimeLeft - 15);
            showTombTime();
            tombSay("Sand pours from the ceiling! Wrong code, -15 seconds.", false);
            if (tombTimeLeft === 0) finishTomb(false);
        }
    }));
}

/* ---------- Win / lose ---------- */

function saveTombStats(earnedXP, secondsUsed) {
    const bestXP = Number(localStorage.getItem("escapeverseXP_3")) || 0;
    localStorage.setItem("escapeverseXP_3", String(Math.max(bestXP, earnedXP)));

    const bestTime = Number(localStorage.getItem("escapeverseBestTime_3"));
    if (!bestTime || secondsUsed < bestTime) {
        localStorage.setItem("escapeverseBestTime_3", String(secondsUsed));
    }
}

function finishTomb(won) {
    tombFinished = true;
    clearInterval(tombTimerId);
    tombHotspots.forEach(function(button) { button.disabled = true; });
    tombHintButton.disabled = true;

    if (won) {
        tombXP += 300 + Math.floor(tombTimeLeft / 10);
        showTombInventory();

        const savedLevel = Number(localStorage.getItem("escapeverseUnlockedLevel")) || 1;
        localStorage.setItem("escapeverseUnlockedLevel", String(Math.max(savedLevel, 4)));
        saveTombStats(tombXP, TOMB_TIME - tombTimeLeft);

        alert("YOU ESCAPED THE PHARAOH'S TOMB!\nXP: " + tombXP + "\nLevel 4 is unlocked!");
        window.location.href = "rooms.html";
    } else {
        openTombModal("TIME IS UP", "The tomb is buried in sand. Your attempt has ended.");
        tombArea.appendChild(makeTombButton("TRY AGAIN", function() {
            window.location.reload();
        }));
    }
}

/* ---------- Events ---------- */

tombClose.addEventListener("click", function() {
    if (!tombFinished) closeTombModal();
});

tombModal.addEventListener("click", function(event) {
    if (event.target === tombModal && !tombFinished) closeTombModal();
});

document.addEventListener("keydown", function(event) {
    if (event.key === "Escape" && !tombFinished) closeTombModal();
});

tombHotspots.forEach(function(button) {
    if (!button.classList.contains("tomb-object")) return;

    button.addEventListener("click", function() {
        if (tombFinished) return;
        const object = button.dataset.object;

        if (object === "statue") inspectStatue();
        if (object === "wall") inspectWall();
        if (object === "tiles") inspectTiles();
        if (object === "sarcophagus") inspectSarcophagus();
        if (object === "tomb-door") inspectGate();
    });
});

// Hints cost 15 XP each
tombHintButton.addEventListener("click", function() {
    if (tombFinished) return;

    if (tombHints === 0) {
        alert("No hints left!");
        return;
    }

    tombHints--;
    tombHintButton.textContent = "💡 HINT (" + tombHints + ")";
    addTombXP(-15);

    if (!papyrusFound) alert("Hint: The Anubis statue is hiding something in its hand.");
    else if (!glyphsSolved) alert("Hint: Flip two stones at a time and remember where each symbol is.");
    else if (!tilesSolved) alert("Hint: Follow the papyrus: Sun, Eye, Snake, Scarab.");
    else if (!numeralSolved) alert("Hint: ∩∩||| means 10 + 10 + 1 + 1 + 1.");
    else alert("Hint: 4 from the wall, 9 from the tiles, then 23.");
});

// Start the level
showTombInventory();
showTombTime();
tombTimerId = setInterval(function() {
    if (tombFinished) return;
    tombTimeLeft = Math.max(0, tombTimeLeft - 1);
    showTombTime();
    if (tombTimeLeft === 0) finishTomb(false);
}, 1000);
