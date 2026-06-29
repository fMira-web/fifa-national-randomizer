const teams = [
  { name: "Бразилия", code: "BRA", rating: 92, style: "техника и прессинг" },
  { name: "Франция", code: "FRA", rating: 91, style: "скорость и глубина" },
  { name: "Аргентина", code: "ARG", rating: 90, style: "контроль мяча" },
  { name: "Англия", code: "ENG", rating: 89, style: "мощная атака" },
  { name: "Португалия", code: "POR", rating: 88, style: "удары издали" },
  { name: "Испания", code: "ESP", rating: 88, style: "пас и терпение" },
  { name: "Германия", code: "GER", rating: 87, style: "темп и стандарты" },
  { name: "Нидерланды", code: "NED", rating: 86, style: "фланги и баланс" },
  { name: "Италия", code: "ITA", rating: 85, style: "защита и рывки" },
  { name: "Бельгия", code: "BEL", rating: 85, style: "вертикальная игра" },
  { name: "Хорватия", code: "CRO", rating: 84, style: "центр поля" },
  { name: "Уругвай", code: "URU", rating: 83, style: "жесткая дуэль" },
  { name: "Марокко", code: "MAR", rating: 82, style: "контратаки" },
  { name: "Япония", code: "JPN", rating: 81, style: "быстрый пас" },
  { name: "Мексика", code: "MEX", rating: 80, style: "агрессивный темп" },
  { name: "США", code: "USA", rating: 79, style: "атлетизм" },
  { name: "Дания", code: "DEN", rating: 82, style: "компактная игра" },
  { name: "Швейцария", code: "SUI", rating: 81, style: "организация" },
  { name: "Сенегал", code: "SEN", rating: 80, style: "физика и фланги" },
  { name: "Польша", code: "POL", rating: 80, style: "игра через форварда" },
  { name: "Корея", code: "KOR", rating: 79, style: "рывки за спину" },
  { name: "Норвегия", code: "NOR", rating: 79, style: "силовая атака" },
  { name: "Швеция", code: "SWE", rating: 78, style: "плотная оборона" },
  { name: "Турция", code: "TUR", rating: 78, style: "эмоциональный прессинг" }
];

const roundNames = ["1/8 финала", "1/4 финала", "Полуфинал", "Финал"];
const rollButton = document.querySelector("#rollButton");
const shuffleOnlyButton = document.querySelector("#shuffleOnlyButton");
const teamGrid = document.querySelector("#teamGrid");
const bracket = document.querySelector("#bracket");
const yourTeam = document.querySelector("#yourTeam");
const yourTeamMeta = document.querySelector("#yourTeamMeta");
const finalScore = document.querySelector("#finalScore");
const finalTeams = document.querySelector("#finalTeams");
const winnerTeam = document.querySelector("#winnerTeam");
const winnerChance = document.querySelector("#winnerChance");
const seedLabel = document.querySelector("#seedLabel");

let currentDraft = [];
let currentPlayerTeam = null;

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const target = randomInt(0, index);
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}

function chooseTeams() {
  return shuffle(teams).slice(0, 16);
}

function predictMatch(home, away, stageIndex) {
  const ratingGap = home.rating - away.rating;
  const homeBoost = randomInt(-10, 10);
  const awayBoost = randomInt(-10, 10);
  const homePower = home.rating + homeBoost + (stageIndex * 1.2);
  const awayPower = away.rating + awayBoost + (stageIndex * 1.2);
  let homeGoals = Math.max(0, Math.round((homePower - 73) / 10 + randomInt(0, 2)));
  let awayGoals = Math.max(0, Math.round((awayPower - 73) / 10 + randomInt(0, 2)));

  if (homeGoals === awayGoals) {
    if (ratingGap + homeBoost - awayBoost >= 0) {
      homeGoals += 1;
    } else {
      awayGoals += 1;
    }
  }

  const winner = homeGoals > awayGoals ? home : away;
  const loser = homeGoals > awayGoals ? away : home;
  const chance = Math.min(91, Math.max(52, Math.round(58 + Math.abs(ratingGap) * 2 + randomInt(-4, 8))));
  const note = `${winner.name}: ${chance}% за счет ${winner.style}`;

  return {
    home,
    away,
    homeGoals,
    awayGoals,
    winner,
    loser,
    note,
    chance
  };
}

function buildTournament(seedTeams) {
  const rounds = [];
  let contenders = [...seedTeams];

  for (let stageIndex = 0; stageIndex < 4; stageIndex += 1) {
    const matches = [];
    for (let index = 0; index < contenders.length; index += 2) {
      matches.push(predictMatch(contenders[index], contenders[index + 1], stageIndex));
    }
    rounds.push(matches);
    contenders = matches.map((match) => match.winner);
  }

  return rounds;
}

function renderTeams(seedTeams) {
  teamGrid.innerHTML = "";
  seedTeams.forEach((team, index) => {
    const card = document.createElement("article");
    card.className = `team-card${team.name === currentPlayerTeam.name ? " team-card--mine" : ""}`;
    card.innerHTML = `
        <div class="team-card__flag">${team.code}</div>
      <div>
        <div class="team-card__name">${index + 1}. ${team.name}</div>
        <div class="team-card__rating">${team.style}</div>
      </div>
      <strong>${team.rating}</strong>
    `;
    teamGrid.append(card);
  });
}

function renderMatch(match, stageName, isChampion = false) {
  const article = document.createElement("article");
  article.className = `match${isChampion ? " match--champion" : ""}`;
  article.innerHTML = `
    <div class="match__stage">${stageName}</div>
    <div class="match__teams">
      <div class="team-row${match.winner.name === match.home.name ? " team-row--win" : ""}">
        <span><b class="code-badge">${match.home.code}</b> ${match.home.name}</span>
        <span class="match__score">${match.homeGoals}</span>
      </div>
      <div class="team-row${match.winner.name === match.away.name ? " team-row--win" : ""}">
        <span><b class="code-badge">${match.away.code}</b> ${match.away.name}</span>
        <span class="match__score">${match.awayGoals}</span>
      </div>
    </div>
    <div class="match__note">${match.note}</div>
  `;
  return article;
}

function renderBracket(rounds) {
  bracket.innerHTML = "";
  rounds.forEach((matches, index) => {
    const round = document.createElement("div");
    round.className = "round";
    const title = document.createElement("div");
    title.className = "round__title";
    title.textContent = roundNames[index];
    round.append(title);
    matches.forEach((match) => {
      round.append(renderMatch(match, roundNames[index], index === 3));
    });
    bracket.append(round);
  });
}

function updateHighlights(rounds) {
  const final = rounds[3][0];
  const winner = final.winner;
  const playerSeed = currentDraft.findIndex((team) => team.name === currentPlayerTeam.name) + 1;

  yourTeam.textContent = `${currentPlayerTeam.code} ${currentPlayerTeam.name}`;
  yourTeamMeta.textContent = `Посев #${playerSeed}, стиль: ${currentPlayerTeam.style}`;
  finalScore.textContent = `${final.homeGoals}:${final.awayGoals}`;
  finalTeams.textContent = `${final.home.name} против ${final.away.name}`;
  winnerTeam.textContent = `${winner.code} ${winner.name}`;
  winnerChance.textContent = `Финальный шанс: ${final.chance}%`;
  seedLabel.textContent = `${currentDraft.length} команд`;
}

function generateTournament(keepPlayer = false) {
  currentDraft = chooseTeams();
  if (!keepPlayer || !currentPlayerTeam || !currentDraft.some((team) => team.name === currentPlayerTeam.name)) {
    currentPlayerTeam = currentDraft[randomInt(0, currentDraft.length - 1)];
  }

  const rounds = buildTournament(currentDraft);
  renderTeams(currentDraft);
  renderBracket(rounds);
  updateHighlights(rounds);
}

rollButton.addEventListener("click", () => generateTournament(false));
shuffleOnlyButton.addEventListener("click", () => generateTournament(true));

generateTournament(false);
