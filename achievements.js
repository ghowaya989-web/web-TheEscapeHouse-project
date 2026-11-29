/* ESCAPEVERSE - ACHIEVEMENTS PAGE
   Reads the progress saved in localStorage by each level.
*/

const levels = [
    { number: 1, name: "Secret Laboratory" },
    { number: 2, name: "Haunted Library" },
    { number: 3, name: "Pharaoh's Tomb" },
    { number: 4, name: "Space Station" },
    { number: 5, name: "Final Vault" }
];

// Read saved data for each level
let totalXP = 0;
let levelsDone = 0;
let fastEscape = false;

levels.forEach(function(level) {
    level.xp = Number(localStorage.getItem("escapeverseXP_" + level.number)) || 0;
    level.time = Number(localStorage.getItem("escapeverseBestTime_" + level.number)) || 0;

    if (level.time > 0) {
        levelsDone++;
        totalXP += level.xp;

        if (level.time <= 60) {
            fastEscape = true;
        }
    }
});

// Badge list: each badge has a condition
const badges = [
    { icon: "🧪", title: "LAB ESCAPEE", text: "Escape the Secret Laboratory.", earned: levels[0].time > 0 },
    { icon: "📚", title: "BOOKWORM", text: "Escape the Haunted Library.", earned: levels[1].time > 0 },
    { icon: "🏺", title: "TOMB RAIDER", text: "Escape the Pharaoh's Tomb.", earned: levels[2].time > 0 },
    { icon: "🚀", title: "ASTRONAUT", text: "Escape the Space Station.", earned: levels[3].time > 0 },
    { icon: "⚡", title: "SPEED RUNNER", text: "Escape any room in under 1 minute.", earned: fastEscape },
    { icon: "⭐", title: "XP HUNTER", text: "Collect 2500 XP in total.", earned: totalXP >= 2500 },
    { icon: "🏆", title: "MASTER ESCAPER", text: "Escape all five rooms.", earned: levelsDone === 5 }
];

// Format seconds as mm:ss
function formatTime(seconds) {
    if (!seconds) return "—";

    const minutes = Math.floor(seconds / 60);
    const rest = seconds % 60;

    return String(minutes).padStart(2, "0") + ":" +
        String(rest).padStart(2, "0");
}

// Show stats
const earnedCount = badges.filter(function(badge) {
    return badge.earned;
}).length;

document.getElementById("total-xp").textContent = totalXP;
document.getElementById("levels-done").textContent = levelsDone + " / 5";
document.getElementById("badges-count").textContent = earnedCount;

// Small delay so the bar animates
setTimeout(function() {
    document.getElementById("progress-fill").style.width =
        (levelsDone / 5 * 100) + "%";
}, 200);

// Show badges
const badgesBox = document.getElementById("badges");

badges.forEach(function(badge) {
    const card = document.createElement("article");
    card.className = "info-card badge" + (badge.earned ? "" : " locked");

    card.innerHTML =
        '<span class="icon">' + badge.icon + '</span>' +
        '<h3>' + badge.title + '</h3>' +
        '<p>' + badge.text + '</p>' +
        '<span class="status">' + (badge.earned ? "✔ EARNED" : "🔒 LOCKED") + '</span>';

    badgesBox.appendChild(card);
});

// Show level table
const rows = document.getElementById("level-rows");

levels.forEach(function(level) {
    const row = document.createElement("tr");

    row.innerHTML =
        "<td>LEVEL 0" + level.number + "</td>" +
        "<td>" + level.name + "</td>" +
        "<td>" + (level.time ? level.xp : "—") + "</td>" +
        "<td>" + formatTime(level.time) + "</td>";

    rows.appendChild(row);
});

// Reset all saved progress
document.getElementById("reset-button").addEventListener("click", function() {
    const sure = confirm("Reset all progress? Your levels, XP and times will be deleted.");

    if (sure) {
        Object.keys(localStorage).forEach(function(key) {
            if (key.startsWith("escapeverse")) {
                localStorage.removeItem(key);
            }
        });

        window.location.reload();
    }
});
