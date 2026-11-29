/* ESCAPEVERSE - LEVEL 5: FINAL VAULT
   Puzzles: combine clues from all previous levels,
   laser security pattern, advanced keypad.
   Loaded by game.html?level=5
*/

const VAULT_TIME = 600; // 10 minutes
const VAULT_CODE = "794716";

let vaultTimeLeft = VAULT_TIME;
let vaultXP = 0;
let vaultHints = 3;
let vaultFinished = false;
let vaultTimerId;

// Progress flags
let filesRead = false;
let archiveSolved = false;
let lasersOff = false;

// Exit codes of the previous four rooms
const previousCodes = [
    { room: "SECRET LABORATORY", code: "742" },
    { room: "HAUNTED LIBRARY", code: "9153" },
    { room: "PHARAOH'S TOMB", code: "4923" },
    { room: "SPACE STATION", code: "7582" }
];

const laserColors = { RED: "#e53935", BLUE: "#1e88e5", GREEN: "#43a047", YELLOW: "#fdd835" };

// HTML elements
const vaultTimer = document.getElementById("timer");
const vaultXPLabel = document.getElementById("xp");
const vaultHintButton = document.getElementById("hint-button");
const vaultInventory = document.getElementById("inventory");
const vaultModal = document.getElementById("puzzle-modal");
const vaultTitle = document.getElementById("puzzle-title");
const vaultDescription = document.getElementById("puzzle-description");
const vaultArea = document.getElementById("puzzle-area");
const vaultMessage = document.getElementById("puzzle-message");
const vaultClose = document.getElementById("close-modal");
const vaultHotspots = document.querySelectorAll(".hotspot");

// Set up the room
document.getElementById("level-number").textContent = "LEVEL 05";
document.getElementById("level-title").textContent = "FINAL VAULT";
document.getElementById("room-image").src = "images/vault-room.jpg";
document.getElementById("room-image").alt = "Final Vault escape room";
document.getElementById("game-instructions").textContent =
    "Everything you learned leads here. Combine your past escapes, beat the security system and crack the vault.";
document.title = "Final Vault - EscapeVerse";

vaultHotspots.forEach(function(button) {
    button.hidden = !button.classList.contains("vault-object");
});

/* ---------- Helpers ---------- */

function showVaultTime() {
    const minutes = Math.floor(vaultTimeLeft / 60);
    const seconds = vaultTimeLeft % 60;
    vaultTimer.textContent =
        String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
}

function showVaultInventory() {
    const clues = [];
    if (filesRead) clues.push("🗄️ Rule: first digit of each past code + 2 security digits");
    if (archiveSolved) clues.push("🖥️ Vault digits 1-4: 7 9 4 7");
    if (lasersOff) clues.push("🎥 Last two digits: 1 and 6 (order scrambled)");

    vaultInventory.textContent = clues.length ? clues.join("  |  ") : "No clues collected yet.";
    vaultXPLabel.textContent = vaultXP;
}

function openVaultModal(title, description) {
    vaultTitle.textContent = title;
    vaultDescription.textContent = description;
    vaultArea.replaceChildren();
    vaultMessage.textContent = "";
    vaultModal.hidden = false;
}

function closeVaultModal() {
    vaultModal.hidden = true;
}

function vaultSay(text, success) {
    vaultMessage.textContent = text;
    vaultMessage.style.color = success ? "#78e6aa" : "#ff727a";
}

function makeVaultButton(text, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = text;
    button.addEventListener("click", onClick);
    return button;
}

function addVaultXP(points) {
    vaultXP = Math.max(0, vaultXP + points);
    showVaultInventory();
}

function loseVaultTime(seconds) {
    vaultTimeLeft = Math.max(0, vaultTimeLeft - seconds);
    showVaultTime();
    if (vaultTimeLeft === 0) finishVault(false);
}

/* ---------- Object 1: Case files (hidden clue) ---------- */

function inspectFiles() {
    openVaultModal("CASE FILES",
        "A box of classified files. One folder is marked “VAULT”.");

    const note = document.createElement("div");
    note.className = "puzzle-note";
    note.innerHTML =
        "The vault code has <strong>6 digits</strong>.<br>" +
        "Digits 1-4: the <strong>first digit</strong> of each exit code you used, in room order.<br>" +
        "Digits 5-6: held by the <strong>security system</strong>.<br><br>" +
        "<strong>Damaged records:</strong><br>" +
        "LAB 7_2 · LIBRARY 91_3 · TOMB 4_23 · STATION 75_2";
    vaultArea.appendChild(note);

    if (!filesRead) {
        filesRead = true;
        addVaultXP(50);
        vaultSay("Vault rule saved to your inventory.", true);
    }
}

/* ---------- Object 2: Archive terminal (combine past clues) ---------- */

function inspectTerminal() {
    openVaultModal("ARCHIVE TERMINAL",
        "Prove you escaped every room. Enter the exit code of each previous level.");

    if (archiveSolved) {
        vaultArea.textContent = "Archive verified. Vault digits 1-4: 7 9 4 7";
        return;
    }

    const form = document.createElement("div");
    form.className = "archive-form";
    const inputs = [];

    previousCodes.forEach(function(item) {
        const label = document.createElement("label");
        label.textContent = item.room;

        const input = document.createElement("input");
        input.type = "text";
        input.inputMode = "numeric";
        input.maxLength = 4;
        input.placeholder = "Exit code";
        input.setAttribute("aria-label", item.room + " exit code");

        label.appendChild(input);
        form.appendChild(label);
        inputs.push(input);
    });

    vaultArea.appendChild(form);

    vaultArea.appendChild(makeVaultButton("VERIFY", function() {
        if (vaultFinished) return;
        let correct = 0;

        inputs.forEach(function(input, index) {
            const ok = input.value.trim() === previousCodes[index].code;
            input.classList.toggle("correct", ok);
            input.classList.toggle("wrong", !ok);
            if (ok) correct++;
        });

        if (correct === 4) {
            archiveSolved = true;
            addVaultXP(150);
            vaultSay("ARCHIVE VERIFIED! Vault digits 1-4: 7 9 4 7", true);
            inputs.forEach(function(input) { input.disabled = true; });
        } else {
            vaultSay(correct + " of 4 codes correct. Check the case files.", false);
        }
    }));
}

/* ---------- Object 3: Security system (laser pattern) ---------- */

function inspectCamera() {
    openVaultModal("LASER SECURITY",
        "Watch the laser pattern, then repeat it exactly. One mistake triggers the alarm.");

    if (lasersOff) {
        vaultArea.textContent = "Lasers disabled. Security digits: 1 and 6 (order scrambled).";
        return;
    }

    const names = Object.keys(laserColors);
    const grid = document.createElement("div");
    grid.className = "simon-grid";

    const buttons = {};
    let pattern = [];
    let playerStep = 0;
    let watching = false;

    names.forEach(function(name) {
        const button = makeVaultButton("", function() {
            if (watching || vaultFinished || pattern.length === 0) return;
            flashLaser(name, 250);

            if (name === pattern[playerStep]) {
                playerStep++;
                if (playerStep === pattern.length) {
                    lasersOff = true;
                    addVaultXP(150);
                    vaultSay("LASERS DISABLED! Security digits: 1 and 6, but the order is scrambled.", true);
                    pattern = [];
                }
            } else {
                pattern = [];
                vaultSay("ALARM! Wrong laser, -15 seconds. Watch a new pattern.", false);
                loseVaultTime(15);
            }
        });

        button.className = "simon-button";
        button.style.background = laserColors[name];
        button.style.color = laserColors[name];
        button.setAttribute("aria-label", name + " laser");
        buttons[name] = button;
        grid.appendChild(button);
    });

    function flashLaser(name, duration) {
        buttons[name].classList.add("lit");
        setTimeout(function() {
            buttons[name].classList.remove("lit");
        }, duration);
    }

    const watchButton = makeVaultButton("▶ WATCH PATTERN", function() {
        if (watching || lasersOff) return;

        // New random pattern of 6 lasers
        pattern = [];
        for (let i = 0; i < 6; i++) {
            pattern.push(names[Math.floor(Math.random() * names.length)]);
        }

        playerStep = 0;
        watching = true;
        watchButton.disabled = true;
        vaultSay("Watch carefully...", true);

        pattern.forEach(function(name, index) {
            setTimeout(function() { flashLaser(name, 400); }, index * 650 + 300);
        });

        setTimeout(function() {
            watching = false;
            watchButton.disabled = false;
            vaultSay("Your turn! Repeat the pattern.", true);
        }, pattern.length * 650 + 300);
    });

    vaultArea.append(grid, watchButton);
}

/* ---------- Object 4: Vault keypad (advanced keypad) ---------- */

function inspectKeypad() {
    openVaultModal("VAULT KEYPAD",
        "Enter the 6-digit code. After each try the keypad shows: green = right digit and place, yellow = digit in the wrong place, gray = not in the code.");

    if (!archiveSolved || !lasersOff) {
        vaultSay("The keypad is locked. Verify the archive and disable the lasers first.", false);
        return;
    }

    let entered = "";

    const display = document.createElement("div");
    display.className = "code-display";

    const attempts = document.createElement("div");
    attempts.className = "attempts";

    function drawDisplay() {
        display.replaceChildren();
        for (let i = 0; i < 6; i++) {
            const slot = document.createElement("span");
            slot.className = "code-slot";
            slot.textContent = entered[i] || "";
            display.appendChild(slot);
        }
    }

    // Colour feedback like Wordle
    function addAttempt(guess) {
        const row = document.createElement("div");
        row.className = "code-display";

        guess.split("").forEach(function(digit, i) {
            const slot = document.createElement("span");
            slot.textContent = digit;

            if (digit === VAULT_CODE[i]) slot.className = "code-slot green";
            else if (VAULT_CODE.includes(digit)) slot.className = "code-slot yellow";
            else slot.className = "code-slot gray";

            row.appendChild(slot);
        });

        attempts.prepend(row);
    }

    const keypad = document.createElement("div");
    keypad.className = "keypad";

    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "CLR", "0", "ENTER"].forEach(function(key) {
        keypad.appendChild(makeVaultButton(key, function() {
            if (vaultFinished) return;

            if (key === "CLR") {
                entered = "";
            } else if (key === "ENTER") {
                if (entered.length < 6) {
                    vaultSay("Enter all 6 digits.", false);
                    return;
                }

                if (entered === VAULT_CODE) {
                    finishVault(true);
                    return;
                }

                addAttempt(entered);
                entered = "";
                vaultSay("ACCESS DENIED! -20 seconds.", false);
                loseVaultTime(20);
            } else if (entered.length < 6) {
                entered += key;
            }

            drawDisplay();
        }));
    });

    drawDisplay();
    vaultArea.append(display, keypad, attempts);
}

/* ---------- Win / lose ---------- */

function saveVaultStats(earnedXP, secondsUsed) {
    const bestXP = Number(localStorage.getItem("escapeverseXP_5")) || 0;
    localStorage.setItem("escapeverseXP_5", String(Math.max(bestXP, earnedXP)));

    const bestTime = Number(localStorage.getItem("escapeverseBestTime_5"));
    if (!bestTime || secondsUsed < bestTime) {
        localStorage.setItem("escapeverseBestTime_5", String(secondsUsed));
    }
}

function finishVault(won) {
    if (vaultFinished) return;
    vaultFinished = true;
    clearInterval(vaultTimerId);
    vaultHotspots.forEach(function(button) { button.disabled = true; });
    vaultHintButton.disabled = true;

    if (won) {
        vaultXP += 500 + Math.floor(vaultTimeLeft / 5);
        showVaultInventory();
        saveVaultStats(vaultXP, VAULT_TIME - vaultTimeLeft);
        localStorage.setItem("escapeverseCompleted", "true");

        openVaultModal("🏆 YOU ESCAPED THE ESCAPEVERSE!",
            "The vault door swings open. You conquered all five rooms.");

        const note = document.createElement("div");
        note.className = "puzzle-note";
        note.innerHTML = "Final Vault XP: <strong>" + vaultXP + "</strong><br>" +
            "Time left: <strong>" + vaultTimer.textContent + "</strong>";
        vaultArea.appendChild(note);

        vaultArea.appendChild(makeVaultButton("VIEW ACHIEVEMENTS", function() {
            window.location.href = "achievements.html";
        }));
    } else {
        openVaultModal("TIME IS UP", "The vault alarms lock everything down. Your attempt has ended.");
        vaultArea.appendChild(makeVaultButton("TRY AGAIN", function() {
            window.location.reload();
        }));
    }
}

/* ---------- Events ---------- */

vaultClose.addEventListener("click", function() {
    if (!vaultFinished) closeVaultModal();
});

vaultModal.addEventListener("click", function(event) {
    if (event.target === vaultModal && !vaultFinished) closeVaultModal();
});

document.addEventListener("keydown", function(event) {
    if (event.key === "Escape" && !vaultFinished) closeVaultModal();
});

vaultHotspots.forEach(function(button) {
    if (!button.classList.contains("vault-object")) return;

    button.addEventListener("click", function() {
        if (vaultFinished) return;
        const object = button.dataset.object;

        if (object === "files") inspectFiles();
        if (object === "terminal") inspectTerminal();
        if (object === "camera") inspectCamera();
        if (object === "keypad") inspectKeypad();
    });
});

// Hints cost 25 XP each
vaultHintButton.addEventListener("click", function() {
    if (vaultFinished) return;

    if (vaultHints === 0) {
        alert("No hints left!");
        return;
    }

    vaultHints--;
    vaultHintButton.textContent = "💡 HINT (" + vaultHints + ")";
    addVaultXP(-25);

    if (!filesRead) alert("Hint: Search the case files on the shelf.");
    else if (!archiveSolved) alert("Hint: The missing digits are 4, 5, 9 and 8.");
    else if (!lasersOff) alert("Hint: Press WATCH, then click the same colours in the same order.");
    else alert("Hint: Start with 7947, then try 16 or 61.");
});

// Start the level
showVaultInventory();
showVaultTime();
vaultTimerId = setInterval(function() {
    if (vaultFinished) return;
    vaultTimeLeft = Math.max(0, vaultTimeLeft - 1);
    showVaultTime();
    if (vaultTimeLeft === 0) finishVault(false);
}, 1000);
