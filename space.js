/* ESCAPEVERSE - LEVEL 4: SPACE STATION
   Puzzles: circuit connection, Morse code radio,
   hidden clues, airlock code.
   Loaded by game.html?level=4
*/

const SPACE_TIME = 480; // 8 minutes
const SPACE_CODE = "7582";

let spaceTimeLeft = SPACE_TIME;
let spaceXP = 0;
let spaceHints = 3;
let spaceFinished = false;
let spaceTimerId;

// Progress flags
let logRead = false;
let powerOn = false;
let signalDecoded = false;
let oxygenChecked = false;

// Correct wiring from the captain's log
const correctWiring = { RED: 3, BLUE: 1, GREEN: 4, YELLOW: 2 };
const wireColors = { RED: "#e53935", BLUE: "#1e88e5", GREEN: "#43a047", YELLOW: "#fdd835" };

// Morse signal for the word SEVEN
const morseSignal = ["...", ".", "...-", ".", "-."];

// HTML elements
const spaceTimer = document.getElementById("timer");
const spaceXPLabel = document.getElementById("xp");
const spaceHintButton = document.getElementById("hint-button");
const spaceInventory = document.getElementById("inventory");
const spaceModal = document.getElementById("puzzle-modal");
const spaceTitle = document.getElementById("puzzle-title");
const spaceDescription = document.getElementById("puzzle-description");
const spaceArea = document.getElementById("puzzle-area");
const spaceMessage = document.getElementById("puzzle-message");
const spaceClose = document.getElementById("close-modal");
const spaceHotspots = document.querySelectorAll(".hotspot");

// Set up the room
document.getElementById("level-number").textContent = "LEVEL 04";
document.getElementById("level-title").textContent = "SPACE STATION";
document.getElementById("room-image").src = "images/space-room.jpg";
document.getElementById("room-image").alt = "Space Station escape room";
document.getElementById("game-instructions").textContent =
    "The station has lost power. Restore the circuits, decode the signal and open the airlock before the oxygen runs out.";
document.title = "Space Station - EscapeVerse";

spaceHotspots.forEach(function(button) {
    button.hidden = !button.classList.contains("space-object");
});

/* ---------- Helpers ---------- */

function showSpaceTime() {
    const minutes = Math.floor(spaceTimeLeft / 60);
    const seconds = spaceTimeLeft % 60;
    spaceTimer.textContent =
        String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
}

function showSpaceInventory() {
    const clues = [];
    if (logRead) clues.push("💾 Wiring manual + Morse chart");
    if (powerOn) clues.push("⚡ Panel display: 582");
    if (signalDecoded) clues.push("📡 Signal: SEVEN = 7");
    if (oxygenChecked) clues.push("🧯 Override: radio number, then panel display");

    spaceInventory.textContent = clues.length ? clues.join("  |  ") : "No clues collected yet.";
    spaceXPLabel.textContent = spaceXP;
}

function openSpaceModal(title, description) {
    spaceTitle.textContent = title;
    spaceDescription.textContent = description;
    spaceArea.replaceChildren();
    spaceMessage.textContent = "";
    spaceModal.hidden = false;
}

function closeSpaceModal() {
    spaceModal.hidden = true;
}

function spaceSay(text, success) {
    spaceMessage.textContent = text;
    spaceMessage.style.color = success ? "#78e6aa" : "#ff727a";
}

function makeSpaceButton(text, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = text;
    button.addEventListener("click", onClick);
    return button;
}

function addSpaceXP(points) {
    spaceXP = Math.max(0, spaceXP + points);
    showSpaceInventory();
}

function loseSpaceTime(seconds) {
    spaceTimeLeft = Math.max(0, spaceTimeLeft - seconds);
    showSpaceTime();
    if (spaceTimeLeft === 0) finishSpace(false);
}

/* ---------- Object 1: Captain's log (hidden clue) ---------- */

function inspectLog() {
    openSpaceModal("CAPTAIN'S LOG",
        "The last entry on the computer before the power failed:");

    const note = document.createElement("div");
    note.className = "puzzle-note";
    note.innerHTML =
        "<strong>WIRING MANUAL</strong><br>" +
        "RED → Port 3 &nbsp;·&nbsp; BLUE → Port 1<br>" +
        "GREEN → Port 4 &nbsp;·&nbsp; YELLOW → Port 2<br><br>" +
        "<strong>MORSE CHART</strong><br>" +
        "A .- &nbsp; E . &nbsp; I .. &nbsp; N -. &nbsp; O ---<br>" +
        "R .-. &nbsp; S ... &nbsp; T - &nbsp; V ...-";
    spaceArea.appendChild(note);

    if (!logRead) {
        logRead = true;
        addSpaceXP(50);
        spaceSay("Manual and Morse chart saved to your inventory.", true);
    }
}

/* ---------- Object 2: Circuit panel (connect the wires) ---------- */

function inspectPanel() {
    openSpaceModal("CIRCUIT PANEL",
        "Click a wire, then click a port to connect it. Connect all four wires, then test the circuit.");

    if (powerOn) {
        spaceArea.textContent = "Power is online. The panel display shows: 582";
        return;
    }

    const connections = {};
    let selectedWire = null;

    const board = document.createElement("div");
    board.className = "wire-board";

    const status = document.createElement("p");
    status.className = "connections";

    function showConnections() {
        const parts = Object.keys(connections).map(function(wire) {
            return wire + " → " + connections[wire];
        });
        status.textContent = parts.length ? parts.join("  ·  ") : "No wires connected.";
    }

    const wireButtons = [];

    Object.keys(correctWiring).forEach(function(wire, index) {
        // Left side: wire
        const wireButton = makeSpaceButton(wire, function() {
            selectedWire = wire;
            wireButtons.forEach(function(b) { b.classList.remove("selected"); });
            wireButton.classList.add("selected");
        });
        wireButton.className = "wire";
        wireButton.style.background = wireColors[wire];
        wireButton.style.color = wire === "YELLOW" ? "#000" : "#fff";
        wireButtons.push(wireButton);

        // Right side: port
        const portNumber = index + 1;
        const portButton = makeSpaceButton("PORT " + portNumber, function() {
            if (!selectedWire) {
                spaceSay("Select a wire first.", false);
                return;
            }

            // Free this port if another wire was using it
            Object.keys(connections).forEach(function(w) {
                if (connections[w] === portNumber) delete connections[w];
            });

            connections[selectedWire] = portNumber;
            selectedWire = null;
            wireButtons.forEach(function(b) { b.classList.remove("selected"); });
            spaceMessage.textContent = "";
            showConnections();
        });
        portButton.className = "port";

        board.append(wireButton, portButton);
    });

    showConnections();
    spaceArea.append(board, status);

    spaceArea.appendChild(makeSpaceButton("TEST CIRCUIT", function() {
        if (spaceFinished) return;

        if (Object.keys(connections).length < 4) {
            spaceSay("Connect all four wires first.", false);
            return;
        }

        const allCorrect = Object.keys(correctWiring).every(function(wire) {
            return connections[wire] === correctWiring[wire];
        });

        if (allCorrect) {
            powerOn = true;
            addSpaceXP(120);
            spaceSay("POWER RESTORED! The panel display lights up: 582", true);
        } else {
            loseSpaceTime(10);
            spaceSay("SHORT CIRCUIT! Sparks fly. -10 seconds.", false);
        }
    }));
}

/* ---------- Object 3: Radio (Morse code) ---------- */

let audioContext = null;

function playMorse(light, playButton) {
    const unit = 220; // milliseconds for one dot
    const steps = [];

    // Build a list of [on/off, duration] steps
    morseSignal.forEach(function(letter, letterIndex) {
        letter.split("").forEach(function(symbol, symbolIndex) {
            steps.push([true, symbol === "." ? unit : unit * 3]);
            if (symbolIndex < letter.length - 1) steps.push([false, unit]);
        });
        if (letterIndex < morseSignal.length - 1) steps.push([false, unit * 3]);
    });

    try {
        audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
    } catch (error) {
        audioContext = null; // no sound, the light still works
    }

    playButton.disabled = true;
    let delay = 0;

    steps.forEach(function(step) {
        const isOn = step[0];
        const duration = step[1];

        if (isOn) {
            setTimeout(function() { light.classList.add("on"); }, delay);
            setTimeout(function() { light.classList.remove("on"); }, delay + duration);

            if (audioContext) {
                const oscillator = audioContext.createOscillator();
                const gain = audioContext.createGain();
                oscillator.frequency.value = 650;
                gain.gain.value = 0.15;
                oscillator.connect(gain).connect(audioContext.destination);
                const start = audioContext.currentTime + delay / 1000;
                oscillator.start(start);
                oscillator.stop(start + duration / 1000);
            }
        }
        delay += duration;
    });

    setTimeout(function() { playButton.disabled = false; }, delay);
}

function inspectRadio() {
    openSpaceModal("RADIO TRANSMITTER",
        "A distress signal is repeating from Earth.");

    if (!powerOn) {
        spaceSay("The radio has no power. Fix the circuit panel first.", false);
        return;
    }

    if (signalDecoded) {
        spaceArea.textContent = "Signal decoded: SEVEN (7).";
        return;
    }

    spaceDescription.textContent =
        "Decode the Morse signal into a word. Letters are separated by spaces.";

    const light = document.createElement("div");
    light.className = "morse-light";

    const code = document.createElement("p");
    code.className = "morse-code";
    code.textContent = morseSignal.join("   ");

    const playButton = makeSpaceButton("▶ PLAY SIGNAL", function() {
        playMorse(light, playButton);
    });

    const input = document.createElement("input");
    input.type = "text";
    input.maxLength = 10;
    input.placeholder = "Decoded word";
    input.setAttribute("aria-label", "Decoded Morse word");

    const decodeButton = makeSpaceButton("DECODE", function() {
        if (spaceFinished) return;

        if (input.value.trim().toUpperCase() === "SEVEN") {
            signalDecoded = true;
            addSpaceXP(120);
            spaceSay("Signal decoded: SEVEN. The number is 7.", true);
            input.disabled = true;
        } else {
            spaceSay(logRead
                ? "Static... wrong word. Check the Morse chart again."
                : "You need a Morse chart. Search the station.", false);
        }
    });

    spaceArea.append(light, code, playButton, input, decodeButton);
}

/* ---------- Object 4: Oxygen tanks (hidden clue) ---------- */

function inspectOxygen() {
    openSpaceModal("OXYGEN TANKS",
        "Oxygen is dropping. A warning label is taped to the tanks:");

    const note = document.createElement("div");
    note.className = "puzzle-note";
    note.innerHTML =
        "<strong>AIRLOCK OVERRIDE</strong><br>" +
        "Enter the <strong>radio number</strong> first,<br>" +
        "then the <strong>panel display</strong>.";
    spaceArea.appendChild(note);

    if (!oxygenChecked) {
        oxygenChecked = true;
        addSpaceXP(50);
        spaceSay("Override instructions saved.", true);
    }
}

/* ---------- Object 5: Airlock door (final code) ---------- */

function inspectAirlock() {
    openSpaceModal("AIRLOCK A-07",
        "Enter the 4-digit override code to open the airlock.");

    if (!powerOn || !signalDecoded || !oxygenChecked) {
        spaceSay("ACCESS DENIED. Restore power, decode the signal and find the override instructions.", false);
        return;
    }

    const input = document.createElement("input");
    input.type = "text";
    input.inputMode = "numeric";
    input.maxLength = 4;
    input.placeholder = "4-digit code";
    input.setAttribute("aria-label", "Airlock code");
    spaceArea.appendChild(input);

    spaceArea.appendChild(makeSpaceButton("OPEN AIRLOCK", function() {
        if (spaceFinished) return;

        if (input.value.trim() === SPACE_CODE) {
            finishSpace(true);
        } else {
            spaceSay("WRONG CODE! Oxygen leak, -20 seconds.", false);
            loseSpaceTime(20);
        }
    }));
}

/* ---------- Win / lose ---------- */

function saveSpaceStats(earnedXP, secondsUsed) {
    const bestXP = Number(localStorage.getItem("escapeverseXP_4")) || 0;
    localStorage.setItem("escapeverseXP_4", String(Math.max(bestXP, earnedXP)));

    const bestTime = Number(localStorage.getItem("escapeverseBestTime_4"));
    if (!bestTime || secondsUsed < bestTime) {
        localStorage.setItem("escapeverseBestTime_4", String(secondsUsed));
    }
}

function finishSpace(won) {
    if (spaceFinished) return;
    spaceFinished = true;
    clearInterval(spaceTimerId);
    spaceHotspots.forEach(function(button) { button.disabled = true; });
    spaceHintButton.disabled = true;

    if (won) {
        spaceXP += 350 + Math.floor(spaceTimeLeft / 10);
        showSpaceInventory();

        const savedLevel = Number(localStorage.getItem("escapeverseUnlockedLevel")) || 1;
        localStorage.setItem("escapeverseUnlockedLevel", String(Math.max(savedLevel, 5)));
        saveSpaceStats(spaceXP, SPACE_TIME - spaceTimeLeft);

        alert("YOU ESCAPED THE SPACE STATION!\nXP: " + spaceXP + "\nThe Final Vault is unlocked!");
        window.location.href = "rooms.html";
    } else {
        openSpaceModal("OXYGEN DEPLETED", "The station went dark. Your attempt has ended.");
        spaceArea.appendChild(makeSpaceButton("TRY AGAIN", function() {
            window.location.reload();
        }));
    }
}

/* ---------- Events ---------- */

spaceClose.addEventListener("click", function() {
    if (!spaceFinished) closeSpaceModal();
});

spaceModal.addEventListener("click", function(event) {
    if (event.target === spaceModal && !spaceFinished) closeSpaceModal();
});

document.addEventListener("keydown", function(event) {
    if (event.key === "Escape" && !spaceFinished) closeSpaceModal();
});

spaceHotspots.forEach(function(button) {
    if (!button.classList.contains("space-object")) return;

    button.addEventListener("click", function() {
        if (spaceFinished) return;
        const object = button.dataset.object;

        if (object === "log") inspectLog();
        if (object === "panel") inspectPanel();
        if (object === "radio") inspectRadio();
        if (object === "oxygen") inspectOxygen();
        if (object === "airlock") inspectAirlock();
    });
});

// Hints cost 20 XP each
spaceHintButton.addEventListener("click", function() {
    if (spaceFinished) return;

    if (spaceHints === 0) {
        alert("No hints left!");
        return;
    }

    spaceHints--;
    spaceHintButton.textContent = "💡 HINT (" + spaceHints + ")";
    addSpaceXP(-20);

    if (!logRead) alert("Hint: Read the captain's log on the computer.");
    else if (!powerOn) alert("Hint: RED→3, BLUE→1, GREEN→4, YELLOW→2.");
    else if (!signalDecoded) alert("Hint: ... is S, . is E. Decode letter by letter.");
    else if (!oxygenChecked) alert("Hint: Check the oxygen tanks for the override order.");
    else alert("Hint: 7 from the radio, then 582 from the panel.");
});

// Start the level
showSpaceInventory();
showSpaceTime();
spaceTimerId = setInterval(function() {
    if (spaceFinished) return;
    spaceTimeLeft = Math.max(0, spaceTimeLeft - 1);
    showSpaceTime();
    if (spaceTimeLeft === 0) finishSpace(false);
}, 1000);
