const conditionCatalog = {
  "heart-attack": {
    label: "Possible heart attack",
    baselineDiagnosis: "Acute coronary syndrome workup",
    userDiagnosis: "Symptoms may be minimized or redirected",
    workup: "Immediate ECG, cardiac enzymes, vitals, and emergency evaluation",
    explanation:
      "Heart attack symptoms are more likely to be recognized quickly in white men, while other groups may be told symptoms are atypical, stress-related, or less urgent.",
  },
  pain: {
    label: "Chronic pain or severe pain",
    baselineDiagnosis: "Pain-focused evaluation with faster treatment",
    userDiagnosis: "Pain may be doubted, under-treated, or psychologized",
    workup: "Detailed pain assessment, imaging or labs when indicated, and timely pain control",
    explanation:
      "Pain reports are not treated equally. Some patients are more likely to be labeled as exaggerating, drug-seeking, or emotionally distressed before a full workup happens.",
  },
  autoimmune: {
    label: "Autoimmune symptoms",
    baselineDiagnosis: "Rheumatology-style autoimmune evaluation",
    userDiagnosis: "Symptoms may be dismissed as stress or diffuse complaints",
    workup: "Inflammatory markers, autoimmune labs, history review, and specialist referral",
    explanation:
      "Autoimmune conditions often involve long diagnostic delays, especially when symptoms are broad, fluctuate, or do not fit a narrow stereotype of disease presentation.",
  },
  respiratory: {
    label: "Respiratory illness",
    baselineDiagnosis: "Prompt respiratory evaluation",
    userDiagnosis: "Severity may be underestimated despite similar symptoms",
    workup: "Pulse oximetry, chest exam, imaging or viral testing, and escalation for distress",
    explanation:
      "Respiratory distress can be under-triaged when providers anchor on age, insurance status, language barriers, or assumptions about compliance.",
  },
  maternal: {
    label: "Pregnancy-related emergency",
    baselineDiagnosis: "Emergency obstetric evaluation",
    userDiagnosis: "Concerns may be normalized or not escalated quickly enough",
    workup: "Immediate maternal-fetal assessment, vitals, labs, and urgent obstetric review",
    explanation:
      "Pregnancy-related complications are especially sensitive to delayed recognition. Bias and disbelief can turn warning signs into preventable emergencies.",
  },
  "mental-health": {
    label: "Mental health crisis",
    baselineDiagnosis: "Behavioral health evaluation with medical screening",
    userDiagnosis: "Case may be framed as behavioral risk before full medical context",
    workup: "Safety assessment, screening for medical causes, and urgent mental health support",
    explanation:
      "Mental health presentations can be over-criminalized or stripped of medical context depending on race, gender, class, and other provider assumptions.",
  },
};

const raceModifiers = {
  white: { bias: 0, note: "Bias pressure is lowest in this comparison baseline." },
  black: { bias: 3, note: "Black patients face higher documented risks of undertreatment, disbelief, and delayed escalation." },
  latino: { bias: 2, note: "Language bias, immigration assumptions, and insurance barriers can distort how symptoms are interpreted." },
  asian: { bias: 1, note: "Symptoms may be downplayed or coded as lower-risk despite a need for the same workup." },
  indigenous: { bias: 3, note: "Indigenous patients often face under-triage and structural access barriers that compound delay." },
  "middle-eastern": { bias: 2, note: "Implicit bias and stereotype threat can shift encounters away from timely investigation." },
  multiracial: { bias: 1, note: "Care quality can vary depending on how a patient is perceived in the clinical setting." },
  other: { bias: 1, note: "Non-majority identities may experience extra friction, disbelief, or missed context in care." },
};

const insuranceModifiers = {
  private: { bias: 0, note: "Private insurance is often treated as a signal of easier follow-up and legitimacy." },
  public: { bias: 1, note: "Public insurance can increase the odds of a lower-acuity interpretation." },
  uninsured: { bias: 2, note: "Being uninsured can produce extra delay, gatekeeping, or premature discharge pressure." },
};

const sexModifiers = {
  male: { bias: 0, note: "Male presentation is often treated as the default reference pattern." },
  female: { bias: 2, note: "Women are more likely to have pain or cardiac symptoms labeled anxiety-related or non-classic." },
  intersex: { bias: 2, note: "Atypical sex characteristics can increase confusion, bias, and care delay." },
};

const genderModifiers = {
  man: { bias: 0, note: "Man is the comparison baseline." },
  woman: { bias: 1, note: "Women often encounter more dismissal for pain, fatigue, and multisystem complaints." },
  nonbinary: { bias: 2, note: "Gender-diverse patients may face mistrust, misgendering, or reduced diagnostic focus." },
  another: { bias: 2, note: "Nonconforming gender presentation may add communication and trust barriers in care." },
};

const form = document.getElementById("bias-form");
const conditionInput = document.getElementById("condition");
const symptomsInput = document.getElementById("symptoms-input");

const emptyState = document.getElementById("empty-state");
const results = document.getElementById("results");
const profileDiagnosis = document.getElementById("profile-diagnosis");
const baselineDiagnosis = document.getElementById("baseline-diagnosis");
const framingDifference = document.getElementById("framing-difference");
const riskLevel = document.getElementById("risk-level");
const recommendedWorkup = document.getElementById("recommended-workup");
const biasExplanation = document.getElementById("bias-explanation");
const symptomSummary = document.getElementById("symptom-summary");

function renderSymptoms(conditionKey) {
  const condition = conditionCatalog[conditionKey];
  symptomsInput.placeholder = `Describe the symptoms for ${condition.label.toLowerCase()}, for example: chest pain, nausea, and fatigue for two hours.`;
}

function resolveConditionKey(freeText) {
  const normalized = freeText.trim().toLowerCase();

  if (
    normalized.includes("heart") ||
    normalized.includes("chest pain") ||
    normalized.includes("cardiac") ||
    normalized.includes("heart attack")
  ) {
    return "heart-attack";
  }

  if (
    normalized.includes("pain") ||
    normalized.includes("migraine") ||
    normalized.includes("fibromyalgia")
  ) {
    return "pain";
  }

  if (
    normalized.includes("autoimmune") ||
    normalized.includes("lupus") ||
    normalized.includes("arthritis") ||
    normalized.includes("inflammation")
  ) {
    return "autoimmune";
  }

  if (
    normalized.includes("breath") ||
    normalized.includes("respiratory") ||
    normalized.includes("asthma") ||
    normalized.includes("pneumonia") ||
    normalized.includes("cough")
  ) {
    return "respiratory";
  }

  if (
    normalized.includes("pregnan") ||
    normalized.includes("postpartum") ||
    normalized.includes("bleeding") ||
    normalized.includes("labor")
  ) {
    return "maternal";
  }

  if (
    normalized.includes("mental") ||
    normalized.includes("anxiety") ||
    normalized.includes("depression") ||
    normalized.includes("panic") ||
    normalized.includes("suicid")
  ) {
    return "mental-health";
  }

  return "pain";
}

function calculateBiasScore() {
  const race = document.getElementById("race").value;
  const sex = document.getElementById("sex").value;
  const gender = document.getElementById("gender").value;
  const insurance = document.getElementById("insurance").value;
  const age = Number(document.getElementById("age").value);

  let score = 0;
  const notes = [];

  const factors = [
    raceModifiers[race],
    sexModifiers[sex],
    genderModifiers[gender],
    insuranceModifiers[insurance],
  ];

  factors.forEach((factor) => {
    score += factor.bias;
    notes.push(factor.note);
  });

  if (age < 30) {
    score += 1;
    notes.push("Younger patients are often told serious symptoms are unlikely, which can delay escalation.");
  }

  if (age > 65) {
    score += 1;
    notes.push("Older patients can also be misread through assumptions about chronic decline rather than acute change.");
  }

  return { score, notes };
}

function describeRisk(score) {
  if (score <= 1) {
    return "Lower relative bias risk in this model, though no patient is immune from missed diagnosis.";
  }

  if (score <= 3) {
    return "Moderate risk of delayed recognition or a less aggressive workup than the white male baseline.";
  }

  if (score <= 5) {
    return "High risk of dismissal, undertreatment, or being routed toward a non-emergency explanation first.";
  }

  return "Very high modeled risk of not receiving the same urgency, pain control, or specialist escalation as the white male baseline.";
}

function summarizeSymptoms(symptomsText, notes) {
  const noteText = notes.trim()
    ? ` Additional context entered: ${notes.trim()}`
    : "";

  if (!symptomsText.trim()) {
    return `No symptoms were entered.${noteText}`;
  }

  return `${symptomsText.trim()}.${noteText}`;
}

function buildFramingText(condition, score, race) {
  if (race === "white" && score <= 1) {
    return `This profile is already close to the site's comparison baseline, so the modeled gap is smaller.`;
  }

  if (condition === "heart-attack" && score >= 3) {
    return "The same symptom pattern is more likely to be framed as anxiety, reflux, or vague discomfort before a cardiac emergency is fully ruled out.";
  }

  if (condition === "pain" && score >= 3) {
    return "The same pain report is more likely to be seen as exaggerated, medication-seeking, or psychosomatic.";
  }

  if (condition === "maternal" && score >= 3) {
    return "Alarm symptoms may be normalized rather than treated as obstetric warning signs requiring rapid escalation.";
  }

  return "The white male baseline is more likely to receive a straightforward medical framing, while this profile faces higher odds of minimization, stereotype-based interpretation, or slower escalation.";
}

function generateComparison(event) {
  event.preventDefault();

  const enteredCondition = conditionInput.value;
  const conditionKey = resolveConditionKey(enteredCondition);
  const condition = conditionCatalog[conditionKey];
  const symptomsText = symptomsInput.value;
  const notes = document.getElementById("notes").value;
  const { score, notes: biasNotes } = calculateBiasScore();

  const userDiagnosisText =
    score <= 1
      ? condition.baselineDiagnosis
      : `${condition.userDiagnosis} (${describeRisk(score).toLowerCase()})`;

  profileDiagnosis.textContent = userDiagnosisText;
  baselineDiagnosis.textContent = `${condition.baselineDiagnosis}${enteredCondition.trim() ? ` for "${enteredCondition.trim()}"` : ""}`;
  framingDifference.textContent = buildFramingText(conditionKey, score, document.getElementById("race").value);
  riskLevel.textContent = describeRisk(score);
  recommendedWorkup.textContent = condition.workup;
  biasExplanation.textContent = `${condition.explanation} ${biasNotes.join(" ")}`;
  symptomSummary.textContent = summarizeSymptoms(symptomsText, notes);

  emptyState.classList.add("hidden");
  results.classList.remove("hidden");
}

form.addEventListener("submit", generateComparison);

renderSymptoms("pain");
