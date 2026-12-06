/**
 * The "Embedded Systems and IoT" section: a signal chain from sensing to control.
 * Every point links to the project that supports it, and nothing is listed that
 * a project does not show. Slugs are checked by `npm run check:data`.
 */
export interface CapabilityPoint {
  text: string;
  /** Slug of the project that is the evidence for this statement. */
  project: string;
}

export interface Capability {
  id: string;
  /** Short stage name used on the chain. */
  stage: string;
  title: string;
  summary: string;
  points: CapabilityPoint[];
}

export const capabilities: Capability[] = [
  {
    id: "sense",
    stage: "Sense",
    title: "Sensor interfacing",
    summary: "Turning physical events into clean digital signals.",
    points: [
      {
        text: "DHT11/DHT22 temperature and humidity plus an analog input, read by an Arduino Mega node.",
        project: "lorasense",
      },
      {
        text: "Track short-circuit sensors and open/closed limit switches on active-low pull-up inputs, giving train direction.",
        project: "railway-level-crossing-controller",
      },
      {
        text: "Axle pulses wired straight into the Timer0 and Timer1 clock pins so that no pulse is missed.",
        project: "pic-railway-interlock",
      },
    ],
  },
  {
    id: "process",
    stage: "Process",
    title: "Microcontroller development and embedded programming",
    summary: "Firmware that stays predictable: timers, interrupts and state machines.",
    points: [
      {
        text: "mikroC on the PIC16F877A: hardware counters, a one-ISR design and a documented default pin map.",
        project: "pic16f877a-toolkit",
      },
      {
        text: "A non-blocking command state machine and an AVR watchdog on the Mega node.",
        project: "lorasense",
      },
      {
        text: "Direction-aware gate sequencing with limit-switch feedback in Arduino C++.",
        project: "railway-level-crossing-controller",
      },
    ],
  },
  {
    id: "transmit",
    stage: "Transmit",
    title: "Wireless communication",
    summary: "Getting data across a radio link and knowing that it arrived.",
    points: [
      {
        text: "A custom binary protocol over 433 MHz LoRa: addressing, sequence numbers, CRC-16, acknowledgements and retries.",
        project: "lorasense",
      },
      {
        text: "Configuration pushed from the gateway to the node over the radio and confirmed by version number.",
        project: "lorasense",
      },
    ],
  },
  {
    id: "gateway",
    stage: "Gateway",
    title: "IoT architectures",
    summary: "Where the data lands, and what runs the system when the cloud is not there.",
    points: [
      {
        text: "A node-and-gateway design in which the ESP32 serves its own dashboard over Wi-Fi from flash, with no cloud dependency.",
        project: "lorasense",
      },
      {
        text: "A Raspberry Pi 5 hub with an MQTT broker, ESP32 and Mega nodes, and a safety boundary between the AI and the actuators (in development).",
        project: "azo-ai",
      },
    ],
  },
  {
    id: "control",
    stage: "Control",
    title: "Monitoring and control systems",
    summary: "Acting on what was sensed, and failing safely when something goes wrong.",
    points: [
      {
        text: "Threshold rules with hysteresis, relay interlocks and a fail-safe that switches outputs off when data goes stale.",
        project: "lorasense",
      },
      {
        text: "An occupancy interlock that forces the points motor off while a track section is occupied.",
        project: "pic-railway-interlock",
      },
      {
        text: "A motor-driven gate using relays and contactors, with a manual/automatic override.",
        project: "railway-level-crossing-controller",
      },
    ],
  },
];

/** Shown beneath the chain, spanning every stage. */
export const integrationNote = {
  title: "Hardware–software integration",
  text: "It runs through every stage: pin maps and 3.3 V level shifting, radio power budgeting and firmware written alongside the wiring — for example the resistor-divider interface and radio supply notes in the LoRaSense pin map.",
  project: "lorasense",
};
