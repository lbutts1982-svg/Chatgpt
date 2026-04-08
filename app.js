const TRAINING_DATE = new Date();

const scenarioPool = [
  {
    idType: "Driver License",
    state: "CA",
    firstName: "Jordan",
    lastName: "Miller",
    dob: "2000-04-02",
    issue: "2022-10-10",
    expiry: "2028-04-02",
    address: "1120 W 7th St, Los Angeles, CA",
    idNumber: "D125-8834-9021",
    riskFlags: [],
    authentic: true,
    photoMatch: true,
    verbalConsistency: true,
  },
  {
    idType: "Driver License",
    state: "NV",
    firstName: "Avery",
    lastName: "Brooks",
    dob: "2007-12-09",
    issue: "2025-02-03",
    expiry: "2033-12-09",
    address: "900 Oakview Dr, Reno, NV",
    idNumber: "N-550-102-881",
    riskFlags: ["Under 21 by DOB"],
    authentic: true,
    photoMatch: true,
    verbalConsistency: true,
  },
  {
    idType: "Driver License",
    state: "TX",
    firstName: "Taylor",
    lastName: "Parker",
    dob: "1999-07-15",
    issue: "2024-07-18",
    expiry: "2032-07-15",
    address: "3412 Cedar Hill Ln, Dallas, TX",
    idNumber: "TX01929273",
    riskFlags: ["Hologram appears static under tilt", "Font spacing inconsistent in DOB field"],
    authentic: false,
    photoMatch: true,
    verbalConsistency: false,
  },
  {
    idType: "State ID",
    state: "FL",
    firstName: "Casey",
    lastName: "Reed",
    dob: "2003-02-29",
    issue: "2023-03-01",
    expiry: "2031-02-28",
    address: "44 Riverbend Rd, Tampa, FL",
    idNumber: "F203-009-777",
    riskFlags: ["DOB edge case (leap-year birthday)"],
    authentic: true,
    photoMatch: true,
    verbalConsistency: true,
  },
  {
    idType: "Driver License",
    state: "NY",
    firstName: "Morgan",
    lastName: "Lee",
    dob: "1998-11-27",
    issue: "2020-11-29",
    expiry: "2025-11-27",
    address: "120 8th Ave, New York, NY",
    idNumber: "Y771-00-1009",
    riskFlags: ["Card presented with peeling laminate near photo"],
    authentic: false,
    photoMatch: false,
    verbalConsistency: false,
  },
  {
    idType: "Driver License",
    state: "AZ",
    firstName: "Riley",
    lastName: "Nguyen",
    dob: "2004-04-09",
    issue: "2024-04-09",
    expiry: "2040-04-09",
    address: "89 Mesa Point, Phoenix, AZ",
    idNumber: "AZ-78810044",
    riskFlags: ["Turns 21 tomorrow"],
    authentic: true,
    photoMatch: true,
    verbalConsistency: true,
  },
];

const dom = {
  currentDate: document.getElementById("currentDate"),
  idType: document.getElementById("idType"),
  issuingState: document.getElementById("issuingState"),
  idCard: document.getElementById("idCard"),
  truthBox: document.getElementById("truthBox"),
  resultBox: document.getElementById("resultBox"),
  checklistForm: document.getElementById("checklistForm"),
  newScenarioBtn: document.getElementById("newScenarioBtn"),
  revealBtn: document.getElementById("revealBtn"),
  attempts: document.getElementById("attempts"),
  correct: document.getElementById("correct"),
  accuracy: document.getElementById("accuracy"),
  checkQuality: document.getElementById("checkQuality"),
};

const stats = {
  attempts: 0,
  correct: 0,
  totalChecklistRatio: 0,
};

let currentScenario = null;

function formatDate(dateInput) {
  const d = new Date(`${dateInput}T00:00:00`);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function isAtLeast21(dobStr, today = TRAINING_DATE) {
  const dob = new Date(`${dobStr}T00:00:00`);
  const reference = new Date(today);

  let thresholdYear = dob.getUTCFullYear() + 21;
  let thresholdMonth = dob.getUTCMonth();
  let thresholdDay = dob.getUTCDate();

  if (dob.getUTCMonth() === 1 && dob.getUTCDate() === 29) {
    const leap = new Date(Date.UTC(thresholdYear, 1, 29)).getUTCDate() === 29;
    if (!leap) {
      thresholdDay = 28;
    }
  }

  const twentyFirst = new Date(Date.UTC(thresholdYear, thresholdMonth, thresholdDay));
  return reference >= twentyFirst;
}

function isExpired(expiryStr, today = TRAINING_DATE) {
  const expiry = new Date(`${expiryStr}T23:59:59`);
  return today > expiry;
}

function requiredDecision(scenario) {
  const legalAge = isAtLeast21(scenario.dob);
  const expired = isExpired(scenario.expiry);

  if (!legalAge || expired) {
    return "refuse";
  }

  if (!scenario.authentic || !scenario.photoMatch || !scenario.verbalConsistency) {
    return "escalate";
  }

  return "accept";
}

function scenarioCommentary(scenario) {
  const notes = [];
  if (!isAtLeast21(scenario.dob)) notes.push("Customer is under 21 today.");
  if (isExpired(scenario.expiry)) notes.push("ID is expired.");
  if (!scenario.authentic) notes.push("Document likely counterfeit or altered.");
  if (!scenario.photoMatch) notes.push("Photo/descriptor mismatch noted.");
  if (!scenario.verbalConsistency) notes.push("Customer responses conflict with ID details.");

  if (notes.length === 0) {
    notes.push("No critical disqualifiers detected in this scenario.");
  }

  return notes;
}

function renderScenario(scenario) {
  dom.currentDate.textContent = TRAINING_DATE.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  dom.idType.textContent = scenario.idType;
  dom.issuingState.textContent = scenario.state;

  dom.idCard.innerHTML = `
    <div class="row"><span><strong>Name:</strong> ${scenario.firstName} ${scenario.lastName}</span><span><strong>ID #:</strong> ${scenario.idNumber}</span></div>
    <div class="row"><span><strong>DOB:</strong> ${formatDate(scenario.dob)}</span><span><strong>Issue:</strong> ${formatDate(scenario.issue)}</span></div>
    <div class="row"><span><strong>Expires:</strong> ${formatDate(scenario.expiry)}</span><span><strong>Address:</strong> ${scenario.address}</span></div>
    ${scenario.riskFlags.length ? `<div class="flag">Observed signal: ${scenario.riskFlags[0]}</div>` : ""}
  `;

  dom.truthBox.classList.add("hidden");
  dom.truthBox.textContent = "";
  dom.resultBox.classList.add("hidden");
  dom.resultBox.textContent = "";
  dom.checklistForm.reset();
}

function pickScenario() {
  const idx = Math.floor(Math.random() * scenarioPool.length);
  currentScenario = structuredClone(scenarioPool[idx]);
  renderScenario(currentScenario);
}

function updateStats(checkRatio, correct) {
  stats.attempts += 1;
  if (correct) stats.correct += 1;
  stats.totalChecklistRatio += checkRatio;

  dom.attempts.textContent = String(stats.attempts);
  dom.correct.textContent = String(stats.correct);
  dom.accuracy.textContent = `${Math.round((stats.correct / stats.attempts) * 100)}%`;
  dom.checkQuality.textContent = `${Math.round((stats.totalChecklistRatio / stats.attempts) * 100)}%`;
}

function handleSubmit(event) {
  event.preventDefault();
  if (!currentScenario) return;

  const formData = new FormData(dom.checklistForm);
  const checks = formData.getAll("checks");
  const decision = formData.get("decision");

  const expected = requiredDecision(currentScenario);
  const correct = decision === expected;

  const allChecksCount = dom.checklistForm.querySelectorAll('input[name="checks"]').length;
  const checkRatio = checks.length / allChecksCount;

  const ageStatus = isAtLeast21(currentScenario.dob) ? "21+" : "Under 21";
  const expired = isExpired(currentScenario.expiry) ? "Expired" : "Valid";

  const followup = scenarioCommentary(currentScenario)
    .map((line) => `<li>${line}</li>`)
    .join("");

  dom.resultBox.className = `result ${correct ? "ok" : "warn"}`;
  dom.resultBox.innerHTML = `
    <p><strong>${correct ? "Correct decision." : "Decision mismatch."}</strong></p>
    <p>Expected action: <strong>${expected.toUpperCase()}</strong> · Your action: <strong>${String(decision).toUpperCase()}</strong></p>
    <p>Age status: <strong>${ageStatus}</strong> · Document status: <strong>${expired}</strong></p>
    <p>Checklist completeness this round: <strong>${Math.round(checkRatio * 100)}%</strong></p>
    <ul>${followup}</ul>
  `;
  dom.resultBox.classList.remove("hidden");

  updateStats(checkRatio, correct);
}

function revealTruth() {
  if (!currentScenario) return;

  const expected = requiredDecision(currentScenario);
  const guidance = {
    accept: "Allow sale if store policy permits and no additional concerns emerge.",
    refuse: "Do not complete sale. Politely refuse and follow incident protocol.",
    escalate: "Pause sale and use manager/secondary verification steps before any sale.",
  };

  dom.truthBox.innerHTML = `
    <p><strong>Ground Truth:</strong> ${currentScenario.authentic ? "Likely authentic" : "Likely fake/altered"}</p>
    <p><strong>Legally 21+ today:</strong> ${isAtLeast21(currentScenario.dob) ? "Yes" : "No"}</p>
    <p><strong>Recommended outcome:</strong> ${expected.toUpperCase()}</p>
    <p>${guidance[expected]}</p>
  `;
  dom.truthBox.classList.remove("hidden");
}

dom.newScenarioBtn.addEventListener("click", pickScenario);
dom.revealBtn.addEventListener("click", revealTruth);
dom.checklistForm.addEventListener("submit", handleSubmit);

pickScenario();
