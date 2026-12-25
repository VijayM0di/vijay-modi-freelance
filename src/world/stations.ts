// Each station in the 3D world and the projects it shows.

export type StationKind =
  | "invoice"
  | "ledger"
  | "vision"
  | "voice"
  | "forecast"
  | "assistant"
  | "agents"
  | "contact";

export type Station = {
  id: StationKind;
  sign: string;
  title: string;
  line: string;
  color: number;
  x: number;
  z: number;
  projectIds: string[];
};

/** The colour of the building a project lives in */
export const toneOf = (projectId: string) =>
  `#${(stations.find((s) => s.projectIds.includes(projectId))?.color ?? 0xff7a3d).toString(16).padStart(6, "0")}`;

export const stations: Station[] = [
  {
    id: "invoice",
    sign: "INVOICE GATE",
    title: "Invoice Gate",
    line: "AI checks each invoice. Anything that does not match goes to a person.",
    color: 0x4ade80,
    x: -16,
    z: -9,
    projectIds: ["accounts-payable"],
  },
  {
    id: "ledger",
    sign: "LEDGER TOWERS",
    title: "Ledger Towers",
    line: "Two sets of books matched line by line, and a starter kit for new apps.",
    color: 0x60a5fa,
    x: 0,
    z: -20,
    projectIds: ["reconciliation", "command-center-starter"],
  },
  {
    id: "vision",
    sign: "WATCHTOWER",
    title: "Watchtower",
    line: "Safety checks on live cameras and on chat messages.",
    color: 0xfbbf24,
    x: 16,
    z: -9,
    projectIds: ["vision-safety", "conversation-safety"],
  },
  {
    id: "voice",
    sign: "VOICE TOWER",
    title: "Voice Tower",
    line: "AI agents that talk to callers and get things done.",
    color: 0xf472b6,
    x: 22,
    z: 8,
    projectIds: ["voice-agents"],
  },
  {
    id: "forecast",
    sign: "FORECAST YARD",
    title: "Forecast Yard",
    line: "Sales data turned into forecasts, and plain questions into charts.",
    color: 0x22d3ee,
    x: 10,
    z: 21,
    projectIds: ["demand-forecasting", "conversational-analytics"],
  },
  {
    id: "agents",
    sign: "AGENT WORKSHOP",
    title: "Agent Workshop",
    line: "AI agents: a team, a personal helper and a testing lab.",
    color: 0xa78bfa,
    x: -11,
    z: 21,
    projectIds: ["multi-agent", "personal-assistant", "agent-lab"],
  },
  {
    id: "assistant",
    sign: "KNOWLEDGE HUB",
    title: "Knowledge Hub",
    line: "Answers from documents and the web, and a learning platform.",
    color: 0x2dd4bf,
    x: -22,
    z: 7,
    projectIds: ["knowledge-assistant", "test-prep"],
  },
  {
    id: "contact",
    sign: "WORK WITH ME",
    title: "Work with me",
    line: "Start with a pilot on your own documents.",
    color: 0xff7a3d,
    x: -1,
    z: 27,
    projectIds: [],
  },
];
