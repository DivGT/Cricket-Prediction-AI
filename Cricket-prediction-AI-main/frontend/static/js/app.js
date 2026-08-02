// Chart instances storage
const charts = {
    accuracy: null,
    format: null,
    form: null,
    venue: null,
    h2h: null,
    runrate: null
};

// Mock data (realistic cricket stats)
const teamsList = ["India", "Australia", "England", "South Africa", "New Zealand", "Pakistan", "Sri Lanka", "Bangladesh"];
const venuesList = ["Wankhede Stadium", "Eden Gardens", "MCG", "Lord's", "The Oval", "Dubai International", "SCG", "Kolkata"];
const pitchTypes = {
    "Wankhede Stadium": "Batting",
    "Eden Gardens": "Balanced",
    "MCG": "Bouncy",
    "Lord's": "Seam",
    "The Oval": "Spin",
    "Dubai International": "Dry",
    "SCG": "Spin",
    "Kolkata": "Batting"
};

// Team form data
const teamFormData = {
    "India": {
        wins: 12, losses: 5, avgRuns: 285, avgConceded: 260,
        recent: [
            { date: "2025-02-10", opponent: "Australia", result: "W", runs: 310, wickets: 5, target: 295 },
            { date: "2025-02-05", opponent: "England", result: "W", runs: 280, wickets: 4, target: 275 },
            { date: "2025-01-28", opponent: "New Zealand", result: "L", runs: 245, wickets: 9, target: 250 },
            { date: "2025-01-20", opponent: "South Africa", result: "W", runs: 300, wickets: 6, target: 299 },
            { date: "2025-01-15", opponent: "Pakistan", result: "W", runs: 265, wickets: 3, target: 262 }
        ]
    },
    "Australia": {
        wins: 10, losses: 7, avgRuns: 278, avgConceded: 270,
        recent: [
            { date: "2025-02-12", opponent: "India", result: "L", runs: 295, wickets: 8, target: 310 },
            { date: "2025-02-07", opponent: "England", result: "W", runs: 320, wickets: 4, target: 315 },
            { date: "2025-01-30", opponent: "South Africa", result: "W", runs: 290, wickets: 5, target: 285 },
            { date: "2025-01-22", opponent: "New Zealand", result: "L", runs: 255, wickets: 10, target: 260 },
            { date: "2025-01-17", opponent: "Sri Lanka", result: "W", runs: 305, wickets: 2, target: 302 }
        ]
    },
    "England": {
        wins: 9, losses: 8, avgRuns: 290, avgConceded: 280,
        recent: [
            { date: "2025-02-11", opponent: "Australia", result: "L", runs: 315, wickets: 7, target: 320 },
            { date: "2025-02-06", opponent: "India", result: "L", runs: 275, wickets: 9, target: 280 },
            { date: "2025-01-29", opponent: "New Zealand", result: "W", runs: 330, wickets: 3, target: 328 },
            { date: "2025-01-21", opponent: "South Africa", result: "W", runs: 298, wickets: 6, target: 295 },
            { date: "2025-01-16", opponent: "Pakistan", result: "L", runs: 260, wickets: 8, target: 265 }
        ]
    }
};
function getTeamForm(team) {
    return teamFormData[team] || {
        wins: 5, losses: 5, avgRuns: 250, avgConceded: 250,
        recent: Array(5).fill().map((_, i) => ({
            date: "2025-01-01",
            opponent: "Opponent",
            result: i % 2 === 0 ? "W" : "L",
            runs: 250 + i * 10,
            wickets: 5,
            target: 260 + i * 10
        }))
    };
}

// Player data
const playersBatsmen = [
    { name: "Virat Kohli", runs: 845, form: 92, strike_rate: 138 },
    { name: "Babar Azam", runs: 780, form: 88, strike_rate: 132 },
    { name: "Rohit Sharma", runs: 720, form: 85, strike_rate: 145 },
    { name: "David Warner", runs: 690, form: 82, strike_rate: 141 },
    { name: "Kane Williamson", runs: 650, form: 79, strike_rate: 128 }
];
const playersBowlers = [
    { name: "Jasprit Bumrah", wickets: 28, economy: 6.8, form: 94 },
    { name: "Pat Cummins", wickets: 26, economy: 7.1, form: 89 },
    { name: "Rashid Khan", wickets: 32, economy: 6.2, form: 96 },
    { name: "Trent Boult", wickets: 24, economy: 7.5, form: 85 },
    { name: "Shaheen Afridi", wickets: 29, economy: 7.0, form: 91 }
];

let recentPredictions = []; // store for dashboard table



// Helper to destroy charts
function destroyChart(chartId) {
    if (charts[chartId]) {
        charts[chartId].destroy();
        charts[chartId] = null;
    }
}

// ========== Populate dropdowns ==========
function loadTeamsAndVenues() {
    const team1 = document.getElementById('team1');
    const team2 = document.getElementById('team2');
    const tossWinner = document.getElementById('toss-winner');
    const venue = document.getElementById('venue');
    const venueSelector = document.getElementById('venue-selector');
    const teamFormSelect = document.getElementById('team-form-select');

    // Teams
    teamsList.forEach(team => {
        [team1, team2, tossWinner].forEach(select => {
            const opt = document.createElement('option');
            opt.value = team;
            opt.textContent = team;
            select.appendChild(opt);
        });
    });

    // Venues
    venuesList.forEach(v => {
        const optVenue = document.createElement('option');
        optVenue.value = v;
        optVenue.textContent = v;
        venue.appendChild(optVenue);

        const optVenueSel = document.createElement('option');
        optVenueSel.value = v;
        optVenueSel.textContent = v;
        venueSelector.appendChild(optVenueSel);
    });

    // Team form select
    teamsList.forEach(team => {
        const opt = document.createElement('option');
        opt.value = team;
        opt.textContent = team;
        teamFormSelect.appendChild(opt);
    });
    teamFormSelect.value = "India";
    loadTeamForm(); // initial load
}

// ========== Dashboard ==========
function loadDashboard() {
    // Stats (mock)
    document.getElementById('total-matches').textContent = "128";
    document.getElementById('accuracy').textContent = "87%";
    document.getElementById('teams-count').textContent = teamsList.length;
    document.getElementById('players-count').textContent = "48";

    // Accuracy trend data
    const accuracyTrend = [78, 82, 79, 85, 83, 88, 86, 89, 91, 90];
    const formatStats = { T20: 45, ODI: 38, Test: 22, IPL: 28 };

    const isDark = !document.body.classList.contains('light-mode');
    const textColor = isDark ? '#a8b0b8' : '#495057';
    const gridColor = isDark ? '#404040' : '#e0e0e0';
    const accentColor = isDark ? '#4da3ff' : '#0069d9';

    // Accuracy chart
    destroyChart('accuracy');
    const ctxAcc = document.getElementById('accuracy-chart').getContext('2d');
    charts.accuracy = new Chart(ctxAcc, {
        type: 'line',
        data: {
            labels: Array.from({ length: 10 }, (_, i) => `Match ${i + 1}`),
            datasets: [{
                label: 'Accuracy (%)',
                data: accuracyTrend,
                borderColor: accentColor,
                backgroundColor: 'rgba(0, 123, 255, 0.1)',
                borderWidth: 3,
                pointBackgroundColor: accentColor,
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                pointRadius: 5,
                pointHoverRadius: 7,
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { labels: { color: textColor, font: { size: 12, weight: 600 } } },
                title: { display: true, text: 'Prediction Accuracy Trend', color: textColor, font: { size: 14, weight: 600 } }
            },
            scales: {
                x: { ticks: { color: textColor, font: { size: 11 } }, grid: { color: gridColor } },
                y: { ticks: { color: textColor, font: { size: 11 } }, grid: { color: gridColor }, max: 100, beginAtZero: true }
            }
        }
    });

    // Format chart
    destroyChart('format');
    const ctxFormat = document.getElementById('format-chart').getContext('2d');
    charts.format = new Chart(ctxFormat, {
        type: 'doughnut',
        data: {
            labels: ['T20', 'ODI', 'Test', 'IPL'],
            datasets: [{
                data: [formatStats.T20, formatStats.ODI, formatStats.Test, formatStats.IPL],
                backgroundColor: ['#007bff', '#28a745', '#ffc107', '#dc3545'],
                borderColor: isDark ? '#1a1a1a' : '#ffffff',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { labels: { color: textColor, font: { size: 12, weight: 600 }, padding: 15 } },
                title: { display: true, text: 'Matches by Format (Total Predictions)', color: textColor, font: { size: 14, weight: 600 } }
            }
        }
    });

    // Recent predictions table (mock)
    const tbody = document.getElementById('predictions-table');
    if (recentPredictions.length === 0) {
        tbody.innerHTML = `
            <tr><td colspan="5" class="text-center text-muted">No predictions yet. Go to Prediction tab to make one!</td></tr>
        `;
    } else {
        tbody.innerHTML = recentPredictions.map(p => `
            <tr>
                <td><strong>${p.team1}</strong></td>
                <td><strong>${p.team2}</strong></td>
                <td><span class="badge bg-primary">${p.predicted}</span></td>
                <td><span class="badge bg-secondary">${p.actual || 'Pending'}</span></td>
                <td><span class="badge ${p.actual ? 'bg-success' : 'bg-warning'}">${p.actual ? 'Completed' : 'Upcoming'}</span></td>
            </tr>
        `).join('');
    }
}

// ========== Prediction ==========
function predictWinner(team1, team2, venue, tossWinner, decision, format) {
    // Simple mock prediction logic
    let prob = 55 + (Math.random() * 30);
    let winner = prob > 65 ? team1 : team2;
    // Toss influence
    if (decision === 'bat' && tossWinner === team1) winner = team1;
    if (decision === 'bowl' && tossWinner === team2) winner = team2;
    prob = Math.min(95, Math.max(55, prob));
    return { winner, confidence: Math.floor(prob) };
}

const searchInput = document.querySelector(".search-bar");
const searchBtn = document.getElementById("button-search");
const searchResults = document.getElementById("search-results");

let debounceTimer;

// -------------------------------
// FETCH SEARCH RESULTS
// -------------------------------
async function fetchSearch(query) {
    try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();

        if (!res.ok) throw new Error(data.error || "Search failed");

        renderResults(data.results);
    } catch (err) {
        console.error("❌ Search Error:", err);
        searchResults.innerHTML = `<div class="list-group-item text-danger">Error loading results</div>`;
    }
}

// -------------------------------
// RENDER RESULTS
// -------------------------------
function renderResults(results) {
    searchResults.innerHTML = "";

    if (!results || results.length === 0) {
        searchResults.innerHTML = `
            <div class="list-group-item text-muted">
                No results found
            </div>`;
        return;
    }

    results.forEach(item => {
        const el = document.createElement("div");
        el.className = "list-group-item list-group-item-action";

        el.innerHTML = `
            <div class="fw-bold">${item.team1} vs ${item.team2}</div>
            <small class="text-muted">${item.venue}</small><br>
            <span class="text-success">Winner: ${item.winner}</span>
        `;

        // CLICK BEHAVIOR
        el.addEventListener("click", () => {
            // Autofill prediction form (🔥 PRO FEATURE)
            document.getElementById("team1").value = item.team1;
            document.getElementById("team2").value = item.team2;
            document.getElementById("venue").value = item.venue;

            // Switch to prediction tab
            document.querySelectorAll(".section").forEach(s => s.classList.add("d-none"));
            document.getElementById("prediction").classList.remove("d-none");

            searchResults.innerHTML = "";
            searchInput.value = "";
        });

        searchResults.appendChild(el);
    });
}

// -------------------------------
// INPUT SEARCH (LIVE)
// -------------------------------
searchInput.addEventListener("input", () => {
    clearTimeout(debounceTimer);

    const query = searchInput.value.trim();

    if (query.length < 2) {
        searchResults.innerHTML = "";
        return;
    }

    debounceTimer = setTimeout(() => {
        fetchSearch(query);
    }, 300);
});

// -------------------------------
// BUTTON SEARCH CLICK
// -------------------------------
searchBtn.addEventListener("click", () => {
    const query = searchInput.value.trim();
    if (query.length >= 2) {
        fetchSearch(query);
    }
});

// -------------------------------
// ENTER KEY SEARCH
// -------------------------------
searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        e.preventDefault();
        const query = searchInput.value.trim();
        if (query.length >= 2) {
            fetchSearch(query);
        }
    }
});

// -------------------------------
// CLICK OUTSIDE TO CLOSE
// -------------------------------
document.addEventListener("click", (e) => {
    if (!searchInput.contains(e.target) && !searchResults.contains(e.target)) {
        searchResults.innerHTML = "";
    }
});

// ========== Team Form ==========
function loadTeamForm() {
    const team = document.getElementById('team-form-select').value || 'India';
    const data = getTeamForm(team);

    // Recent matches table
    const tbody = document.getElementById('team-form-list');
    tbody.innerHTML = data.recent.map(m => `
        <tr>
            <td>${m.date}</td>
            <td><strong>${m.opponent}</strong></td>
            <td><span class="badge ${m.result === 'W' ? 'bg-success' : 'bg-danger'}">${m.result === 'W' ? 'WIN' : 'LOSS'}</span></td>
            <td>${m.runs}</td>
            <td>${m.wickets}</td>
            <td>${m.target}</td>
        </tr>
    `).join('');

    // Stats
    const total = data.wins + data.losses;
    const winRate = total ? Math.round((data.wins / total) * 100) : 0;
    document.getElementById('team-win-rate').textContent = `${winRate}%`;
    document.getElementById('team-avg-runs').textContent = data.avgRuns;
    document.getElementById('team-avg-conceded').textContent = data.avgConceded;
    document.getElementById('team-wins').textContent = data.wins;
    document.getElementById('team-losses').textContent = data.losses;

    // Form trend chart (runs scored in last 5 matches)
    const formValues = data.recent.map(m => m.runs);
    const isDark = !document.body.classList.contains('light-mode');
    const textColor = isDark ? '#a8b0b8' : '#495057';
    const gridColor = isDark ? '#404040' : '#e0e0e0';
    const accentColor = isDark ? '#5dd477' : '#198754';

    destroyChart('form');
    const ctx = document.getElementById('form-chart').getContext('2d');
    charts.form = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.recent.map((_, i) => `Match ${i + 1}`),
            datasets: [{
                label: 'Runs Scored',
                data: formValues,
                borderColor: accentColor,
                backgroundColor: 'rgba(40, 167, 69, 0.1)',
                borderWidth: 3,
                pointBackgroundColor: accentColor,
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                pointRadius: 5,
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { labels: { color: textColor, font: { size: 12, weight: 600 } } },
                title: { display: true, text: `${team} - Recent Form Trend`, color: textColor, font: { size: 14, weight: 600 } }
            },
            scales: {
                x: { ticks: { color: textColor, font: { size: 11 } }, grid: { color: gridColor } },
                y: { ticks: { color: textColor, font: { size: 11 } }, grid: { color: gridColor }, beginAtZero: true }
            }
        }
    });
}

// ========== Player Momentum ==========
function loadPlayerMomentum() {
    const batsmenTbody = document.getElementById('top-batsmen');
    batsmenTbody.innerHTML = playersBatsmen.map(b => `
        <tr>
            <td><strong>${b.name}</strong></td>
            <td>${b.runs}</td>
            <td><span class="badge bg-info">${b.form}%</span></td>
            <td>${b.strike_rate}</td>
        </tr>
    `).join('');

    const bowlersTbody = document.getElementById('top-bowlers');
    bowlersTbody.innerHTML = playersBowlers.map(b => `
        <tr>
            <td><strong>${b.name}</strong></td>
            <td>${b.wickets}</td>
            <td>${b.economy}</td>
            <td><span class="badge bg-warning">${b.form}%</span></td>
        </tr>
    `).join('');
}

// ========== Venue Intelligence ==========
function loadVenueIntelligence() {
    const venue = document.getElementById('venue-selector').value;
    if (!venue) return;

    // Mock venue data
    const avgScore = Math.floor(Math.random() * 100) + 210;
    const matches = Math.floor(Math.random() * 50) + 20;
    const pitch = pitchTypes[venue] || "Balanced";
    const firstInnAvg = avgScore + 15;
    const secondInnAvg = avgScore - 10;
    const highest = avgScore + 65;
    const lowest = avgScore - 90;
    const battingWins = Math.floor(Math.random() * 40) + 20;
    const chasingWins = Math.floor(Math.random() * 30) + 10;

    document.getElementById('venue-avg-score').textContent = avgScore;
    document.getElementById('venue-matches').textContent = matches;
    document.getElementById('venue-pitch').textContent = pitch;
    document.getElementById('venue-first').textContent = firstInnAvg;
    document.getElementById('venue-second').textContent = secondInnAvg;
    document.getElementById('venue-high').textContent = highest;
    document.getElementById('venue-low').textContent = lowest;

    const isDark = !document.body.classList.contains('light-mode');
    const textColor = isDark ? '#a8b0b8' : '#495057';
    const gridColor = isDark ? '#404040' : '#e0e0e0';

    destroyChart('venue');
    const ctx = document.getElementById('venue-chart').getContext('2d');
    charts.venue = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Batting First Wins', 'Chasing Wins'],
            datasets: [{
                label: 'Wins Count',
                data: [battingWins, chasingWins],
                backgroundColor: ['#28a745', '#007bff'],
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { labels: { color: textColor, font: { size: 12, weight: 600 } } },
                title: { display: true, text: `${venue} - Win Mode Analysis`, color: textColor, font: { size: 14, weight: 600 } }
            },
            scales: {
                x: { ticks: { color: textColor, font: { size: 11 } }, grid: { color: gridColor } },
                y: { ticks: { color: textColor, font: { size: 11 } }, grid: { color: gridColor }, beginAtZero: true }
            }
        }
    });
}

// ========== Head-to-Head ==========
function loadHeadToHead() {
    const team1 = document.getElementById('team1').value;
    const team2 = document.getElementById('team2').value;

    if (!team1 || !team2 || team1 === team2) {
        document.getElementById('h2h-teams').textContent = '(Select two different teams from prediction)';
        return;
    }

    document.getElementById('h2h-team1').textContent = team1;
    document.getElementById('h2h-team2').textContent = team2;
    document.getElementById('h2h-teams').textContent = `(${team1} vs ${team2})`;

    // Mock H2H data
    const winsA = Math.floor(Math.random() * 15) + 5;
    const winsB = Math.floor(Math.random() * 12) + 3;
    const total = winsA + winsB;
    const ratio = total ? Math.round((winsA / total) * 100) : 0;

    document.getElementById('h2h-team1-wins').textContent = winsA;
    document.getElementById('h2h-team2-wins').textContent = winsB;
    document.getElementById('h2h-total').textContent = total;
    document.getElementById('h2h-ratio').textContent = `${ratio}%`;

    // Recent matches mock
    const recent = [
        { date: "2025-02-10", winner: team1, margin: "5 wickets" },
        { date: "2025-01-25", winner: team2, margin: "20 runs" },
        { date: "2024-12-15", winner: team1, margin: "3 wickets" },
        { date: "2024-11-05", winner: team2, margin: "10 runs" },
        { date: "2024-10-18", winner: team1, margin: "Super Over" }
    ];
    const recentTbody = document.getElementById('h2h-recent');
    recentTbody.innerHTML = recent.map(m => `
        <tr>
            <td>${m.date}</td>
            <td><strong>${m.winner}</strong> <span class="badge bg-success">WIN</span></td>
            <td>${m.margin}</td>
        </tr>
    `).join('');

    // H2H chart
    const isDark = !document.body.classList.contains('light-mode');
    const textColor = isDark ? '#a8b0b8' : '#495057';

    destroyChart('h2h');
    const ctx = document.getElementById('h2h-chart').getContext('2d');
    charts.h2h = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: [team1, team2],
            datasets: [{
                data: [winsA, winsB],
                backgroundColor: ['#28a745', '#dc3545'],
                borderColor: isDark ? '#1a1a1a' : '#ffffff',
                borderWidth: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { labels: { color: textColor, font: { size: 12, weight: 600 }, padding: 15 }, position: 'bottom' },
                title: { display: true, text: `Head-to-Head: Win Distribution`, color: textColor, font: { size: 14, weight: 600 } }
            }
        }
    });
}

// ========== Ball by Ball ==========
function loadBallByBall() {
    // Simulate a 20-over match
    const overs = 20;
    let runsPerOver = [];
    let wicketsPerOver = [];
    let totalRuns = 0;
    let totalWickets = 0;

    for (let i = 0; i < overs; i++) {
        let runs = Math.floor(Math.random() * 15) + 2;
        let wkts = Math.random() > 0.85 ? 1 : 0;
        if (totalWickets + wkts >= 10) wkts = 0;
        totalRuns += runs;
        totalWickets += wkts;
        runsPerOver.push(runs);
        wicketsPerOver.push(wkts);
    }

    const target = totalRuns + 25;
    const oversPlayed = overs;
    const crr = (totalRuns / oversPlayed).toFixed(2);
    const rrr = ((target - totalRuns) / (overs - oversPlayed)).toFixed(2);

    document.getElementById('bbb-total-runs').textContent = totalRuns;
    document.getElementById('bbb-total-wickets').textContent = totalWickets;
    document.getElementById('bbb-overs').textContent = oversPlayed;
    document.getElementById('bbb-target').textContent = target;
    document.getElementById('bbb-crrr').textContent = crr;
    document.getElementById('bbb-rrr').textContent = rrr;

    // Over table
    const tbody = document.getElementById('over-table');
    tbody.innerHTML = runsPerOver.map((r, i) => {
        const rr = (runsPerOver.slice(0, i + 1).reduce((a, b) => a + b, 0) / (i + 1)).toFixed(2);
        return `
            <tr>
                <td><strong>Over ${i + 1}</strong></td>
                <td>${r}</td>
                <td>${wicketsPerOver[i]}</td>
                <td>${Math.floor(Math.random() * 4)}</td>
                <td><strong>${rr}</strong></td>
            </tr>
        `;
    }).join('');

    // Run Rate Chart
    const runRateTrend = runsPerOver.map((_, i) => {
        const sum = runsPerOver.slice(0, i + 1).reduce((a, b) => a + b, 0);
        return (sum / (i + 1)).toFixed(2);
    });
    const requiredRate = Array(overs).fill().map((_, i) => {
        const runsSoFar = runsPerOver.slice(0, i + 1).reduce((a, b) => a + b, 0);
        return ((target - runsSoFar) / (overs - i - 1)).toFixed(2);
    });

    const isDark = !document.body.classList.contains('light-mode');
    const textColor = isDark ? '#a8b0b8' : '#495057';
    const gridColor = isDark ? '#404040' : '#e0e0e0';

    destroyChart('runrate');
    const ctx = document.getElementById('runrate-chart').getContext('2d');
    charts.runrate = new Chart(ctx, {
        type: 'line',
        data: {
            labels: Array.from({ length: overs }, (_, i) => `Over ${i + 1}`),
            datasets: [
                {
                    label: 'Current Run Rate',
                    data: runRateTrend,
                    borderColor: '#28a745',
                    backgroundColor: 'rgba(40, 167, 69, 0.1)',
                    borderWidth: 3,
                    pointBackgroundColor: '#28a745',
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'Required Rate',
                    data: requiredRate,
                    borderColor: '#dc3545',
                    borderDash: [5, 5],
                    borderWidth: 3,
                    pointBackgroundColor: '#dc3545',
                    pointRadius: 4,
                    fill: false
                }
            ]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { labels: { color: textColor, font: { size: 12, weight: 600 } } },
                title: { display: true, text: 'Run Rate Analysis - Current vs Required', color: textColor, font: { size: 14, weight: 600 } }
            },
            scales: {
                x: { ticks: { color: textColor, font: { size: 11 } }, grid: { color: gridColor } },
                y: { ticks: { color: textColor, font: { size: 11 } }, grid: { color: gridColor }, beginAtZero: true }
            }
        }
    });
}

// ========== Navigation and Theme ==========
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.section');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const sectionId = link.getAttribute('data-section');
            if (!sectionId) return;

            sections.forEach(sec => sec.classList.add('d-none'));
            document.getElementById(sectionId).classList.remove('d-none');

            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            // Load section-specific data when opened
            if (sectionId === 'dashboard') loadDashboard();
            if (sectionId === 'team-form') loadTeamForm();
            if (sectionId === 'player-momentum') loadPlayerMomentum();
            if (sectionId === 'venue') loadVenueIntelligence();
            if (sectionId === 'head-to-head') loadHeadToHead();
            if (sectionId === 'ball-by-ball') loadBallByBall();
        });
    });

    // Theme toggle
    const themeToggle = document.getElementById('theme-toggle');
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('light-mode');
        const isLight = document.body.classList.contains('light-mode');
        localStorage.setItem('theme', isLight ? 'light' : 'dark');
        // Refresh all charts to apply new colors
        if (document.getElementById('dashboard').classList.contains('d-none') === false) loadDashboard();
        if (document.getElementById('team-form').classList.contains('d-none') === false) loadTeamForm();
        if (document.getElementById('venue').classList.contains('d-none') === false) loadVenueIntelligence();
        if (document.getElementById('head-to-head').classList.contains('d-none') === false) loadHeadToHead();
        if (document.getElementById('ball-by-ball').classList.contains('d-none') === false) loadBallByBall();
    });

    // Sign in button opens login modal
    const loginBtn = document.getElementById('login-btn');
    if (loginBtn) {
        loginBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const loginModalEl = document.getElementById('loginModal');
            if (loginModalEl) {
                const loginModal = new bootstrap.Modal(loginModalEl);
                loginModal.show();
            }
        });
    }

    // Mobile menu toggle (if needed)
    const mobileToggle = document.getElementById('mobileMenuToggle');
    const sidebar = document.getElementById('sidebar');
    if (mobileToggle) {
        mobileToggle.addEventListener('click', () => {
            sidebar.classList.toggle('show');
        });
    }
}

// ========== Success Toast Function ==========
function showSuccessToast(message) {
    // Remove existing toast if any
    const existingToast = document.getElementById('success-toast');
    if (existingToast) {
        existingToast.remove();
    }

    // Create toast element
    const toast = document.createElement('div');
    toast.id = 'success-toast';
    toast.innerHTML = `
        <div class="toast-content">
            <i class="bi bi-check-circle-fill me-2"></i>
            ${message}
        </div>
    `;

    // Style the toast
    toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: #28a745;
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: 9999;
        font-weight: 500;
        max-width: 300px;
        animation: slideInRight 0.3s ease-out;
    `;

    // Add to body
    document.body.appendChild(toast);

    // Auto remove after 3 seconds
    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease-in forwards';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }, 3000);
}

// ========== Login Form Submit ==========
function setupLoginForm() {
    const form = document.getElementById('login-form');
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        if (!email || !password) {
            alert('Please enter both email and password.');
            return;
        }

        // Mock login success (any email/password works)
        const userName = email.split('@')[0]; // Use part before @ as display name

        // Update header to show user name
        const userArea = document.getElementById('user-area');
        userArea.innerHTML = `
            <span class="text-success me-2"><i class="bi bi-person-check-fill"></i> Welcome, ${userName}</span>
            <button id="logout-btn" class="header-btn"><i class="bi bi-box-arrow-right"></i> Sign Out</button>
            <button id="theme-toggle" class="header-btn" title="Toggle Theme"><i class="bi bi-moon-fill"></i></button>
        `;

        // Re-attach theme toggle event
        const themeToggle = document.getElementById('theme-toggle');
        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('light-mode');
            const isLight = document.body.classList.contains('light-mode');
            localStorage.setItem('theme', isLight ? 'light' : 'dark');
            // Refresh all charts to apply new colors
            if (document.getElementById('dashboard').classList.contains('d-none') === false) loadDashboard();
            if (document.getElementById('team-form').classList.contains('d-none') === false) loadTeamForm();
            if (document.getElementById('venue').classList.contains('d-none') === false) loadVenueIntelligence();
            if (document.getElementById('head-to-head').classList.contains('d-none') === false) loadHeadToHead();
            if (document.getElementById('ball-by-ball').classList.contains('d-none') === false) loadBallByBall();
        });

        // Add logout functionality
        const logoutBtn = document.getElementById('logout-btn');
        logoutBtn.addEventListener('click', () => {
            userArea.innerHTML = `
                <button id="login-btn" class="header-btn"><i class="bi bi-box-arrow-in-right"></i> Sign In</button>
                <button id="theme-toggle" class="header-btn" title="Toggle Theme"><i class="bi bi-moon-fill"></i></button>
            `;
            // Re-attach login button event
            const loginBtn = document.getElementById('login-btn');
            loginBtn.addEventListener('click', (e) => {
                e.preventDefault();
                const loginModalEl = document.getElementById('loginModal');
                if (loginModalEl) {
                    const loginModal = new bootstrap.Modal(loginModalEl);
                    loginModal.show();
                }
            });
            // Re-attach theme toggle
            const themeToggle = document.getElementById('theme-toggle');
            themeToggle.addEventListener('click', () => {
                document.body.classList.toggle('light-mode');
                const isLight = document.body.classList.contains('light-mode');
                localStorage.setItem('theme', isLight ? 'light' : 'dark');
                // Refresh all charts
                if (document.getElementById('dashboard').classList.contains('d-none') === false) loadDashboard();
                if (document.getElementById('team-form').classList.contains('d-none') === false) loadTeamForm();
                if (document.getElementById('venue').classList.contains('d-none') === false) loadVenueIntelligence();
                if (document.getElementById('head-to-head').classList.contains('d-none') === false) loadHeadToHead();
                if (document.getElementById('ball-by-ball').classList.contains('d-none') === false) loadBallByBall();
            });
        });

        // Show success message and close modal
        showSuccessToast('Sign in successful! Welcome, ' + userName);

        // Close modal
        const loginModalEl = document.getElementById('loginModal');
        if (loginModalEl) {
            const loginModal = bootstrap.Modal.getInstance(loginModalEl);
            if (loginModal) {
                loginModal.hide();
            }
        }

        // Clear form
        form.reset();
    });
}

// ========== Prediction Form Submit ==========
function setupPredictionForm() {
    const form = document.getElementById('predict-form');
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const team1 = document.getElementById('team1').value;
        const team2 = document.getElementById('team2').value;
        const venue = document.getElementById('venue').value;
        const tossWinner = document.getElementById('toss-winner').value;
        const decision = document.getElementById('toss-decision').value;
        const format = document.getElementById('format').value;

        if (!team1 || !team2 || !venue || !tossWinner || !decision || !format) {
            alert('Please fill in all fields.');
            return;
        }
        if (team1 === team2) {
            alert('Team 1 and Team 2 must be different!');
            return;
        }

        const { winner, confidence } = predictWinner(team1, team2, venue, tossWinner, decision, format);

        document.getElementById('winner').textContent = winner;
        document.getElementById('probability').textContent = confidence;
        document.getElementById('result').classList.remove('d-none');

        // Add to recent predictions
        recentPredictions.unshift({
            team1, team2, predicted: winner, actual: null
        });
        if (recentPredictions.length > 5) recentPredictions.pop();

        // Always refresh dashboard cache so data is consistent the next time user views it
        loadDashboard();
        // Also update H2H (if head-to-head section is active it will refresh on navigation)
    });
}


// ========== Event Listeners for Venue & Refresh ==========
function setupEventListeners() {
    const venueSelector = document.getElementById('venue-selector');
    venueSelector.addEventListener('change', loadVenueIntelligence);

    const refreshBbb = document.getElementById('refresh-bbb');
    refreshBbb.addEventListener('click', loadBallByBall);

    const teamFormSelect = document.getElementById('team-form-select');
    teamFormSelect.addEventListener('change', loadTeamForm);
}

// ========== Initialization ==========
document.addEventListener('DOMContentLoaded', () => {
    // Theme from localStorage
    if (localStorage.getItem('theme') === 'light') {
        document.body.classList.add('light-mode');
    } else {
        document.body.classList.remove('light-mode'); // default dark
    }

    loadTeamsAndVenues();
    loadDashboard();
    loadPlayerMomentum(); // preload players (always ready)
    initNavigation();
    setupPredictionForm();
    setupLoginForm();
    setupEventListeners();

    // Default load for current active section (dashboard)
    // Optionally load ball-by-ball mock on start (optional)
    loadBallByBall(); // preload ball by ball data
});