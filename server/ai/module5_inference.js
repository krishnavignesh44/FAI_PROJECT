/**
 * MODULE V – INFERENCES
 * Rule-Based Forward Chaining Inference Engine.
 * Starts from known facts (user requirements + DB state) and repeatedly fires
 * IF-THEN production rules to derive new facts and final recommendations.
 */

const PRODUCTION_RULES = [
  {
    id: 'R1',
    name: 'Large Audience Seminar Rule',
    description: 'IF participants > 100 AND a seminar hall is available THEN recommend Seminar Hall.',
    condition: (facts) => facts.participants > 100 && facts.hasAvailableSeminarHall,
    action: (facts) => {
      facts.recommendedCategory = 'Seminar Hall';
      facts.derivedFacts.push('Audience exceeds 100 → Seminar Hall required');
    },
  },
  {
    id: 'R2',
    name: 'Computer Lab Practical Rule',
    description: 'IF computers are required AND participants <= 45 THEN recommend Computer Laboratory.',
    condition: (facts) => facts.needsComputers && facts.participants <= 45,
    action: (facts) => {
      facts.recommendedCategory = 'Computer Laboratory';
      facts.derivedFacts.push('Workstations required for ≤ 45 users → Computer Laboratory');
    },
  },
  {
    id: 'R3',
    name: 'Large Practical Split Rule',
    description: 'IF computers are required AND participants > 45 THEN recommend combining Seminar Hall + Computer Lab.',
    condition: (facts) => facts.needsComputers && facts.participants > 45,
    action: (facts) => {
      facts.recommendedCategory = 'Seminar Hall';
      facts.suggestSplitSession = true;
      facts.derivedFacts.push('Over 45 users need PCs → Split into Seminar Hall + Computer Lab');
    },
  },
  {
    id: 'R4',
    name: 'Projector Requirement Rule',
    description: 'IF a projector is required THEN filter resources with Projector facility.',
    condition: (facts) => facts.needsProjector,
    action: (facts) => {
      facts.mandatoryFacilities.add('Projector');
      facts.derivedFacts.push('Presentation mode active → Projector facility mandatory');
    },
  },
  {
    id: 'R5',
    name: 'Small Group Meeting Rule',
    description: 'IF participants <= 16 AND NOT needsComputers AND purpose is meeting/review THEN recommend Meeting Room.',
    condition: (facts) =>
      facts.participants <= 16 &&
      !facts.needsComputers &&
      /meeting|review|viva|discussion|committee/i.test(facts.purpose || ''),
    action: (facts) => {
      facts.recommendedCategory = 'Meeting Room';
      facts.derivedFacts.push('Small discussion group → Meeting Room');
    },
  },
  {
    id: 'R6',
    name: 'Study Space Rule',
    description: 'IF participants <= 12 AND purpose is study/revision/reading THEN recommend Study Space.',
    condition: (facts) =>
      facts.participants <= 12 &&
      !facts.needsComputers &&
      /study|revision|exam|reading|prep/i.test(facts.purpose || ''),
    action: (facts) => {
      facts.recommendedCategory = 'Study Space';
      facts.derivedFacts.push('Quiet small-group study → Study Space');
    },
  },
  {
    id: 'R7',
    name: 'Sports Activity Rule',
    description: 'IF purpose mentions sports/badminton/match/gym THEN recommend Sports Facility.',
    condition: (facts) => /sport|badminton|match|gym|game|fitness/i.test(facts.purpose || ''),
    action: (facts) => {
      facts.recommendedCategory = 'Sports Facility';
      facts.derivedFacts.push('Athletic activity detected → Sports Facility');
    },
  },
  {
    id: 'R8',
    name: 'Standard Workshop/Lecture Rule',
    description: 'IF no specialized category derived AND participants > 45 THEN recommend Seminar Hall (or Classroom if <= 70).',
    condition: (facts) => !facts.recommendedCategory && facts.participants > 45,
    action: (facts) => {
      facts.recommendedCategory = facts.participants > 70 ? 'Seminar Hall' : 'Classroom';
      facts.derivedFacts.push(`Group size ${facts.participants} → ${facts.recommendedCategory}`);
    },
  },
  {
    id: 'R9',
    name: 'Default Classroom Rule',
    description: 'IF no category derived AND participants <= 45 THEN recommend Classroom.',
    condition: (facts) => !facts.recommendedCategory,
    action: (facts) => {
      facts.recommendedCategory = 'Classroom';
      facts.derivedFacts.push('General academic request → Classroom');
    },
  },
  {
    id: 'R10',
    name: 'Conflict Alternative Rule',
    description: 'IF selected resource is already booked/unavailable THEN search for alternative compatible resources.',
    condition: (facts) => Boolean(facts.selectedResourceUnavailable),
    action: (facts) => {
      facts.searchAlternatives = true;
      facts.derivedFacts.push('Preferred resource unavailable → Triggered alternative resource search');
    },
  },
];

function runForwardChaining({
  resources = [],
  participants = 30,
  needsComputers = false,
  needsProjector = true,
  purpose = 'lecture',
  selectedResourceUnavailable = false,
}) {
  const hasAvailableSeminarHall = resources.some(
    (r) => r.category === 'Seminar Hall' && r.availability_status === 'available'
  );

  // Initial Working Memory (known facts)
  const facts = {
    participants: Number(participants || 1),
    needsComputers: Boolean(needsComputers),
    needsProjector: Boolean(needsProjector),
    purpose: String(purpose || ''),
    hasAvailableSeminarHall,
    selectedResourceUnavailable: Boolean(selectedResourceUnavailable),
    recommendedCategory: null,
    mandatoryFacilities: new Set(),
    suggestSplitSession: false,
    searchAlternatives: false,
    derivedFacts: [],
  };

  const initialFacts = [
    `participants = ${facts.participants}`,
    `needsComputers = ${facts.needsComputers}`,
    `needsProjector = ${facts.needsProjector}`,
    `purpose = "${facts.purpose}"`,
    `hasAvailableSeminarHall = ${facts.hasAvailableSeminarHall}`,
    `selectedResourceUnavailable = ${facts.selectedResourceUnavailable}`,
  ];

  // Forward Chaining loop: fire every rule whose antecedents hold (once per rule)
  const firedRules = [];
  const firedIds = new Set();
  let changed = true;
  let iterations = 0;

  while (changed && iterations < 5) {
    changed = false;
    iterations++;
    for (const rule of PRODUCTION_RULES) {
      if (firedIds.has(rule.id)) continue;
      if (rule.condition(facts)) {
        rule.action(facts);
        firedIds.add(rule.id);
        firedRules.push({
          iteration: iterations,
          ruleId: rule.id,
          name: rule.name,
          description: rule.description,
          conclusion: facts.derivedFacts[facts.derivedFacts.length - 1],
        });
        changed = true;
      }
    }
  }

  // Match resources from DB based on inferred category & facilities
  const mandatoryList = Array.from(facts.mandatoryFacilities);
  const matchingResources = resources
    .filter((r) => {
      if (r.availability_status !== 'available') return false;
      if (r.category !== facts.recommendedCategory) return false;
      if (r.capacity < Math.min(facts.participants, facts.suggestSplitSession ? 45 : facts.participants)) return false;
      const resFacLower = (r.facilities || []).map((f) => f.toLowerCase());
      return mandatoryList.every((mf) => resFacLower.includes(mf.toLowerCase()));
    })
    .slice(0, 5);

  return {
    algorithm: 'Forward Chaining Inference Engine',
    module: 'Module V – Inferences',
    initialFacts,
    rulesEvaluated: PRODUCTION_RULES.length,
    rulesTriggered: firedRules,
    derivedFacts: facts.derivedFacts,
    inferredCategory: facts.recommendedCategory,
    mandatoryFacilities: mandatoryList,
    suggestSplitSession: facts.suggestSplitSession,
    searchAlternatives: facts.searchAlternatives,
    matchingResources,
    explanation: `Forward chaining executed ${iterations} cycle(s), fired ${firedRules.length} of ${PRODUCTION_RULES.length} rules, and inferred category "${facts.recommendedCategory}"${mandatoryList.length ? ` requiring [${mandatoryList.join(', ')}]` : ''}.`,
  };
}

module.exports = { runForwardChaining, PRODUCTION_RULES };
