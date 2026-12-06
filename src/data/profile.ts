/**
 * Personal details used across the site (hero, about, contact, metadata).
 * Edit here; nothing else needs to change.
 *
 * Privacy: do NOT add a phone number, student number or home address here
 * unless you decide to publish it.
 */
export const profile = {
  name: "Tafadzwa Musendo",
  shortName: "T. Musendo",
  roles: ["Electronic Engineer", "Embedded Systems Developer", "IoT Engineer"],
  location: "Harare, Zimbabwe",
  email: "tafadzwa.musendo@gmail.com",
  githubUser: "AZOSTATIONZ",
  githubUrl: "https://github.com/AZOSTATIONZ",

  /** One sentence under the name in the hero. */
  intro:
    "I design and build embedded and IoT systems — from hardware counters on a PIC to LoRa links that keep working without the cloud, with a Raspberry Pi as the hub that ties it together.",

  /** Used for <meta name="description"> and social cards. */
  description:
    "Portfolio of Tafadzwa Musendo, an Electronic Engineering student at NUST in Harare, Zimbabwe, building embedded systems and IoT: PIC16F877A, Arduino, ESP32, Raspberry Pi and LoRa, plus web software such as EngiSync.",

  about: [
    "I'm an Electronic Engineering student at the National University of Science and Technology (NUST), based in Harare. I build embedded and IoT systems: microcontroller firmware, sensor interfaces, wireless links and the control logic that ties them together. My work so far spans the PIC16F877A in mikroC, Arduino Uno and Mega, the ESP32 and the Raspberry Pi — from simulating in Proteus and Wokwi to wiring and testing on the bench. The Raspberry Pi 5 is the hub of AZO AI, my offline voice-assistant and IoT platform, which is still in development. I also write software: EngiSync, a collaboration app for students' engineering groups, is live, and VoiceFlow AI is a local voice-dictation tool.",
    "I'm drawn to problems where reliability matters more than novelty: a gate that must close before a train arrives, a monitor that must keep working when the internet doesn't. Fail-safes, watchdogs, interlocks and offline-first design recur through my projects for that reason.",
    "I'm still a student, and I try to be exact about what each project proves. This site separates what has been tested on hardware from what has been simulated, reported by a group, or is still in development.",
  ],

  interests: [
    "Electronics",
    "Embedded systems",
    "Microcontrollers",
    "Raspberry Pi",
    "Wireless communication",
    "IoT",
    "Engineering problem-solving",
  ],
} as const;

export const navigation = [
  { href: "/#about", label: "About", id: "about" },
  { href: "/#skills", label: "Skills", id: "skills" },
  { href: "/#capabilities", label: "Systems", id: "capabilities" },
  { href: "/projects", label: "Projects", id: "projects" },
  { href: "/#education", label: "Education", id: "education" },
  { href: "/#github", label: "GitHub", id: "github" },
  { href: "/#contact", label: "Contact", id: "contact" },
] as const;

/**
 * Optional headshot for the hero. Leave as `null` to show the circuit-board
 * monogram instead (no stock photo is ever used). To add a photo, put the file in
 * `public/` (for example `public/profile/tafadzwa.jpg`, square, at least 800 px)
 * and set, for example:
 *   export const profilePhoto = { src: "/profile/tafadzwa.jpg", alt: "Tafadzwa Musendo" };
 */
export const profilePhoto: { src: string; alt: string } | null = null;
