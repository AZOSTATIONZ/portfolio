/**
 * A saved copy of the public GitHub data, taken on 6 Dec 2026.
 * The GitHub section fetches live data and falls back to this snapshot if the API
 * is unreachable or rate-limited, so the section never renders empty or broken.
 * Public repositories only — a private repository must never appear here.
 */
export interface GithubRepo {
  name: string;
  description: string | null;
  language: string | null;
  topics: string[];
  pushedAt: string;
  url: string;
  homepage?: string | null;
}

export const GITHUB_SNAPSHOT_DATE = "2026-12-06";

/**
 * Repository names to keep out of the GitHub section even when the API returns
 * them (for example, a repository you made public but don't want to feature).
 * Case-insensitive.
 */
export const hiddenRepos: string[] = [];

export const githubSnapshot: GithubRepo[] = [
  {
    name: "lorasense",
    description:
      "Offline-first IoT monitoring platform built on LoRa radio and ESP32. Full dashboard, automation engine, role-based auth — no cloud required.",
    language: "Python",
    topics: ["arduino", "automation", "dashboard", "embedded-systems", "esp32", "iot", "lora", "offline-first", "sensor-monitoring"],
    pushedAt: "2026-10-29T18:43:09Z",
    url: "https://github.com/AZOSTATIONZ/lorasense",
  },
  {
    name: "engisync",
    description: "EngiSync — collaboration & productivity platform for university engineering teams",
    language: "TypeScript",
    topics: [],
    pushedAt: "2026-10-28T08:13:46Z",
    url: "https://github.com/AZOSTATIONZ/engisync",
    homepage: "https://engisync.vercel.app",
  },
  {
    name: "voiceflow-ai",
    description:
      "Privacy-first Windows voice dictation — hold Ctrl+Win, speak, release. Local Whisper STT + context-aware AI cleanup. Free, offline, no cloud required.",
    language: "Python",
    topics: [],
    pushedAt: "2026-10-27T19:36:21Z",
    url: "https://github.com/AZOSTATIONZ/voiceflow-ai",
  },
  {
    name: "railway-level-crossing-controller",
    description:
      "Arduino Mega automatic railway level crossing gate controller with directional train detection, OLED status display, and limit-switch-based open/close control",
    language: null,
    topics: [],
    pushedAt: "2026-07-11T20:04:01Z",
    url: "https://github.com/AZOSTATIONZ/railway-level-crossing-controller",
  },
  {
    name: "DIGITAL-VOTING-SYSTEM",
    description:
      "Digital Voting System using Arduino Uno with RFID authentication. Provides secure voter identification, prevents duplicate votes, records results reliably, and displays outcomes clearly. Designed for transparency, portability, and high-level security.",
    language: null,
    topics: [],
    pushedAt: "2026-06-19T21:37:48Z",
    url: "https://github.com/AZOSTATIONZ/DIGITAL-VOTING-SYSTEM",
  },
];
