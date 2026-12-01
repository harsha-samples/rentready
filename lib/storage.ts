import type { ScenarioInput } from "./domain/types";

const SCENARIO_KEY = "rentready_scenario_v1";
const NOTE_KEY = "rentready_decision_note_v1";

export interface StoredState {
  scenario: ScenarioInput;
  note: string;
}

const DEFAULT_SCENARIO: ScenarioInput = {
  baselineRent: 5665,
  candidateRent: 6000,
  baselineVacancy: 0,
  candidateVacancy: 30,
  concessions: 0,
};

export function loadStoredState(): StoredState {
  if (typeof window === "undefined") {
    return { scenario: DEFAULT_SCENARIO, note: "" };
  }
  try {
    const rawScenario = localStorage.getItem(SCENARIO_KEY);
    const rawNote = localStorage.getItem(NOTE_KEY);
    const scenario = rawScenario ? (JSON.parse(rawScenario) as ScenarioInput) : DEFAULT_SCENARIO;
    const note = rawNote ?? "";
    return { scenario, note };
  } catch {
    return { scenario: DEFAULT_SCENARIO, note: "" };
  }
}

export function saveScenario(scenario: ScenarioInput): boolean {
  if (typeof window === "undefined") return false;
  try {
    localStorage.setItem(SCENARIO_KEY, JSON.stringify(scenario));
    return true;
  } catch {
    return false;
  }
}

export function saveNote(note: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    localStorage.setItem(NOTE_KEY, note);
    return true;
  } catch {
    return false;
  }
}

export function clearStoredState(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(SCENARIO_KEY);
    localStorage.removeItem(NOTE_KEY);
  } catch {
    // ignore
  }
}
