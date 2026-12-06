/** Education details. Edit here to update the Education section. */
export const education = {
  degree: {
    institution: "National University of Science and Technology (NUST)",
    qualification: "Bachelor of Engineering Honours in Electronic Engineering",
    period: "2024 – 2028 (expected)",
    current: "Currently in Part 3",
    highlights: [
      "Embedded Computer Systems (TEE3232) — PIC16F877A railway interlock in mikroC.",
      "Design and Project — group design of an automatic railway level-crossing gate controller.",
    ],
  },
  aLevel: {
    title: "Advanced Level",
    results: [
      { subject: "Mathematics", grade: "A" },
      { subject: "Physics", grade: "A" },
      { subject: "Computer Science", grade: "A" },
    ],
  },
  oLevel: {
    title: "Ordinary Level",
    summary: "13 subject passes",
  },
} as const;
