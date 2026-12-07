/**
 * ============================================================================
 *  PROJECT DATA — the single source of truth for every project on the site.
 * ============================================================================
 *
 *  To add a project:
 *    1. Copy `_template` from src/data/project-template.ts into the array below
 *       (or run `npm run new:project -- my-project-name` to append a skeleton).
 *    2. Fill in what you can PROVE. Leave a field out rather than guessing.
 *    3. Put any images in public/projects/<slug>/ and list them under `images`.
 *    4. Run `npm run check:data` — it checks slugs, links, images and privacy.
 *
 *  That is all. The card, search index, filters, detail page, sitemap entry and
 *  skill cross-references are generated automatically.
 *
 *  Evidence rule: every statement below was taken from a file, repository or
 *  document that was read during discovery (see docs/PROJECT_INVENTORY.md).
 *  Anything stated by the author without supporting material is marked as such.
 */
import type { Project } from "../types/project.ts";

export const allProjects: Project[] = [
  // ---------------------------------------------------------------------------
  {
    id: "lorasense",
    slug: "lorasense",
    shortTitle: "LoRaSense",
    priority: 1,
    title: "LoRaSense",
    tagline: "Offline sensor monitoring and relay control over LoRa — no cloud, no internet.",
    category: "iot",
    secondaryCategories: ["wireless-communication", "monitoring-control", "embedded-systems"],
    shortDescription:
      "An Arduino Mega node reads sensors and switches relays; an ESP32 gateway serves a full dashboard from its own flash over Wi-Fi. The two talk over 433 MHz LoRa using a custom CRC-protected protocol.",
    detailedDescription: [
      "LoRaSense is built for places where reliable monitoring matters more than cloud connectivity: farms, greenhouses, workshops and labs. A sensor node (Arduino Mega 2560) reads a DHT11/DHT22 and an analog input and drives a 4-channel relay board. It exchanges frames with an ESP32 gateway over a 433 MHz LoRa link built from two SX1278 modules.",
      "The gateway creates its own Wi-Fi network and serves the dashboard at 192.168.4.1 straight from LittleFS flash, so there is no server, account or internet connection involved. On the gateway an automation engine evaluates threshold rules with hysteresis every five seconds, and configuration is stored as versioned JSON that can be pushed to the node over the radio.",
      "Frames carry destination, source, version, type and sequence bytes, up to 55 bytes of payload and a CRC-16/CCITT-FALSE. Readings are scaled to integers so no floating point travels over the air. Relay commands are acknowledged and retried up to three times, and if the node hears nothing from the gateway for 60 seconds it switches every relay off.",
    ],
    problem:
      "Cloud IoT platforms need internet access and subscriptions, and running sensor cables back to a server is expensive over distance.",
    purpose:
      "A self-contained monitoring and control platform that keeps working with no cloud, using inexpensive long-range radio modules and a sensor driver registry that is easy to extend.",
    approach: [
      "Custom binary protocol v2 over LoRa (433 MHz, spreading factor 9, 125 kHz bandwidth) with CRC-16 error detection and sequence numbers for command de-duplication.",
      "Non-blocking command handler on the node: idle → pending → sent → confirmed or failed, with acknowledgement and up to three retries.",
      "Gateway serves a single-page dashboard (HTML, CSS, JavaScript) from LittleFS and exposes a JSON REST API for status, history, configuration and relay control.",
      "Threshold automation with hysteresis, duration and cooldown guards, per-output manual override and mutually exclusive relay groups.",
      "Fail-safes at several levels: AVR watchdog (8 s), relays off after 60 s without gateway contact, and equipment off if sensor data is more than 10 minutes old.",
      "Separate hardware check sketches (LoRa check, ping-pong, relay test) isolate radio and relay faults from application code.",
    ],
    features: [
      "HTTP Digest authentication with Technician and User roles",
      "Six environment profiles: Home, Farm, Greenhouse, Industrial, Lab, Custom",
      "Canvas charts with no external charting library; history survives reboots",
      "Installable offline PWA, CSV export, configuration backup and restore",
      "Sensor driver catalogue of 13 types, of which 3 are implemented (DHT11, DHT22, analog)",
    ],
    technologies: [
      "LoRa",
      "SX1278",
      "ESP32",
      "Arduino Mega 2560",
      "LittleFS",
      "ArduinoJson",
      "REST API",
      "HTTP Digest authentication",
      "PWA",
      "CRC-16",
      "Wi-Fi access point",
      "Relay control",
    ],
    hardware: [
      "ESP32-WROOM-32 DevKit (gateway)",
      "Arduino Mega 2560 (node)",
      "2 × SX1278 / Ra-02 433 MHz LoRa modules",
      "DHT11 / DHT22 temperature and humidity sensor",
      "Analog sensor input",
      "4-channel relay module",
      "Resistor dividers for 3.3 V logic on the Mega's SPI lines",
    ],
    microcontrollers: ["ESP32", "Arduino Mega 2560"],
    software: [
      "Arduino IDE / arduino-cli",
      "ArduinoJson 7",
      "LoRa library",
      "DHT sensor library",
      "Python (host-side regression tests)",
    ],
    programmingLanguages: ["C++", "JavaScript", "Python"],
    communication: ["LoRa 433 MHz", "Wi-Fi", "SPI", "HTTP / REST"],
    architecture: {
      caption: "Node and gateway exchange frames over LoRa; the dashboard is served by the gateway itself.",
      nodes: [
        { id: "sensors", label: "Sensors", detail: "DHT11 / DHT22 · analog", col: 0, row: 0, tone: "io" },
        { id: "relays", label: "Relays", detail: "4-channel module", col: 0, row: 1, tone: "io" },
        { id: "mega", label: "Arduino Mega 2560", detail: "Node · watchdog · fail-safe", col: 1, row: 0.5, tone: "mcu" },
        { id: "lora", label: "LoRa link", detail: "SX1278 ⇄ SX1278 · 433 MHz", col: 2, row: 0.5, tone: "radio" },
        { id: "esp", label: "ESP32 gateway", detail: "Wi-Fi AP · REST · automation", col: 3, row: 0.5, tone: "mcu" },
        { id: "ui", label: "Phone or laptop", detail: "Dashboard at 192.168.4.1", col: 4, row: 0.5, tone: "ui" },
      ],
      links: [
        { from: "sensors", to: "mega", label: "reads" },
        { from: "mega", to: "relays", label: "switches" },
        { from: "mega", to: "lora", label: "SPI", both: true },
        { from: "lora", to: "esp", label: "SPI", both: true },
        { from: "esp", to: "ui", label: "Wi-Fi", both: true },
      ],
    },
    tables: [
      {
        title: "Frame format (protocol v2)",
        columns: ["Field", "Size", "Purpose"],
        rows: [
          ["dst", "1 byte", "Destination address (gateway, node or broadcast)"],
          ["src", "1 byte", "Source address"],
          ["ver", "1 byte", "Protocol version (must be 2)"],
          ["type", "1 byte", "Message type"],
          ["seq", "1 byte", "Sequence number, wraps at 255"],
          ["payload", "0–55 bytes", "Type-specific data"],
          ["crc", "2 bytes", "CRC-16/CCITT-FALSE over header and payload"],
        ],
      },
      {
        title: "Message types",
        columns: ["Type", "Code", "Direction", "Purpose"],
        rows: [
          ["CMD_SET", "0x10", "Gateway → node", "Switch a relay on or off"],
          ["ACK", "0x20", "Node → gateway", "Confirm the command result"],
          ["TELEMETRY", "0x30", "Node → gateway", "Sensor readings, about every 10 s"],
          ["HEARTBEAT", "0x40", "Node → gateway", "Alive signal, about every 30 s"],
          ["KEEPALIVE", "0x50", "Gateway → node", "Prevents the node's fail-safe"],
          ["CONFIG_PUSH", "0x60", "Gateway → node", "Send new configuration"],
          ["CONFIG_ACK", "0x61", "Node → gateway", "Confirm the configuration version"],
        ],
      },
      {
        title: "Radio wiring (SX1278 module)",
        columns: ["SX1278 signal", "ESP32 gateway", "Arduino Mega node"],
        rows: [
          ["SCK", "GPIO 18", "D52"],
          ["MISO", "GPIO 19", "D50"],
          ["MOSI", "GPIO 23", "D51"],
          ["NSS (chip select)", "GPIO 5", "D53"],
          ["RST (reset)", "GPIO 14", "D9"],
          ["DIO0 (RX/TX done)", "GPIO 26", "D2"],
        ],
        note: "Taken from the firmware's pin constants and the repository's wiring document. The module runs at 3.3 V only. On the Mega, the 5 V outputs (SCK, MOSI, NSS, RST) go through 1 kΩ/2 kΩ dividers, and the module is powered from the Mega's 3.3 V pin at 10 dBm.",
      },
    ],
    repositoryUrl: "https://github.com/AZOSTATIONZ/lorasense",
    status: "working-prototype",
    statusNote:
      "Bench-wired and verified on hardware: a live LoRa link, sensor readings and relay control (repository verification report, 19 Oct 2026). No long-term field deployment is recorded.",
    featured: true,
    year: 2026,
    period: "Oct 2026",
    context: "Personal engineering project",
    role: "Individual project — hardware, firmware, dashboard and tests",
    outcomes: [
      "Live LoRa link verified in both directions, with telemetry, heartbeats, relay commands and configuration sync exchanged between the Mega node and the ESP32 gateway.",
      "Host-side Python regression suite of more than 1,900 assertions covering the protocol, authentication, environment profiles and sensor catalogue. One stale firmware-version assertion currently fails.",
      "Firmware footprint at last report: gateway about 80 % of flash, node about 4 %.",
    ],
    limitations: [
      "Passwords are stored in plaintext on flash, and there is no HTTPS or brute-force lockout (documented in the repository's readiness notes).",
      "Only 3 of the 13 catalogued sensor drivers are implemented; the rest are roadmap items.",
      "Gateway flash is about 80 % full, so large additions would need a new partition layout.",
      "The node's radio runs from the Mega's 3.3 V pin at 10 dBm; a dedicated regulator is recommended if dropouts appear under relay load.",
    ],
    evidence: [
      "Public repository: README, ARCHITECTURE.md and docs/ (verification report, pin map, readiness assessment)",
      "58 commits in the repository history",
      "Radio pin assignments read from the firmware source (gateway-esp32.ino, hardware.h) and docs/wiring/pin-map.md",
      "Python regression scripts re-run on 6 Dec 2026",
    ],
  },

  // ---------------------------------------------------------------------------
  {
    id: "railway-level-crossing-controller",
    slug: "railway-level-crossing-controller",
    shortTitle: "Level-crossing gate",
    priority: 2,
    title: "Railway Level-Crossing Gate Controller",
    tagline: "Automatic gate and warning control, driven by an Arduino Mega.",
    category: "embedded-systems",
    secondaryCategories: ["industrial-automation", "monitoring-control"],
    shortDescription:
      "An Arduino Mega detects trains from either direction, closes a motor-driven gate before arrival, holds it shut while the train passes and reopens it after the track clears, with status on an OLED.",
    detailedDescription: [
      "A group design project for the BEng Electronic Engineering programme at NUST (Group 1, five students, with a supervisor). The brief: build a microcontroller-controlled automatic level-crossing gate and traffic-light system that works in automatic and manual modes.",
      "Three track sensors (A, B and a middle “passing” sensor) detect a train when its wheels short two rails, and the order in which they trigger gives the direction of travel. The Arduino Mega pulses a relay to run the gate motor forward until the closed limit switch trips, shows the state on a 128 × 64 OLED, and — once the train has left and a 5-second timer has run — pulses the reverse relay until the open limit switch trips.",
      "The design drives a three-phase induction motor through contactors using direct-on-line forward and reverse starters, with relay interlocking, overload protection and a manual/automatic selector. Later sketches add warning signals (two red LEDs and a buzzer, then a crossing-bell pattern) and an animated OLED display.",
    ],
    problem:
      "Manual level crossings depend on operator attention. Fatigue, poor visibility and delayed reactions contribute to crossing accidents.",
    purpose:
      "Automate gate and signal sequencing from real-time train detection, with automatic and manual safety modes, as a low-cost scaled prototype.",
    approach: [
      "Direction-aware train detection from three track sensors on INPUT_PULLUP inputs (active-low).",
      "Limit-switch feedback — a normally-open closed switch and a normally-closed open switch — stops the gate at each end.",
      "Pulse-driven relay control for close and open, with separate stop-pulse outputs.",
      "Simulated in Wokwi before hardware, schematic drawn in Proteus, logic planned with a flowchart and a UML use-case diagram.",
      "Sketch versions with and without the warning LEDs and buzzer.",
    ],
    technologies: [
      "Train detection",
      "Limit switches",
      "Relay control",
      "Contactors",
      "Three-phase induction motor",
      "SSD1306 OLED",
      "Direct-on-line starter",
      "Interlocking",
    ],
    hardware: [
      "Arduino Mega 2560",
      "3 × track short-circuit sensors (copper-rail model)",
      "4-channel relay module and 2 × single-channel relay modules",
      "Contactors and overload protection",
      "Three-phase induction motor (gate drive)",
      "Open and closed limit switches",
      "SSD1306 128 × 64 OLED (SPI)",
      "Red warning LEDs and a buzzer",
      "Manual / automatic selector switch",
    ],
    microcontrollers: ["Arduino Mega 2560"],
    software: [
      "Arduino IDE",
      "Wokwi simulation",
      "Proteus",
      "Adafruit GFX / SSD1306 libraries",
      "Lucid (flowcharts)",
    ],
    programmingLanguages: ["C++"],
    communication: ["SPI"],
    architecture: {
      caption: "Inputs on the left, the Mega in the middle, outputs and the motor drive on the right.",
      nodes: [
        { id: "track", label: "Track sensors", detail: "A · B · middle", col: 0, row: 0, tone: "io" },
        { id: "limits", label: "Limit switches", detail: "open · closed", col: 0, row: 1, tone: "io" },
        { id: "mode", label: "Mode selector", detail: "manual / automatic", col: 0, row: 2, tone: "io" },
        { id: "mega", label: "Arduino Mega 2560", detail: "Direction logic · 5 s reopen timer", col: 1, row: 1, tone: "mcu" },
        { id: "relays", label: "Relay modules", detail: "forward · reverse · stop", col: 2, row: 0, tone: "power" },
        { id: "oled", label: "OLED display", detail: "train and gate state", col: 2, row: 1, tone: "ui" },
        { id: "warn", label: "Warning signals", detail: "red LEDs · buzzer", col: 2, row: 2, tone: "ui" },
        { id: "contactors", label: "Contactors", detail: "DOL forward / reverse", col: 3, row: 0, tone: "power" },
        { id: "motor", label: "3-phase motor", detail: "drives the gate", col: 4, row: 0, tone: "power" },
      ],
      links: [
        { from: "track", to: "mega" },
        { from: "limits", to: "mega" },
        { from: "mode", to: "mega" },
        { from: "mega", to: "relays", label: "pulses" },
        { from: "mega", to: "oled", label: "SPI" },
        { from: "mega", to: "warn" },
        { from: "relays", to: "contactors" },
        { from: "contactors", to: "motor" },
      ],
    },
    images: [
      {
        src: "/projects/railway-level-crossing-controller/schematic.png",
        alt: "Schematic of the railway level-crossing control system: an Arduino Mega 2560 block on the left wired to five sensor and limit-switch inputs on top and six relay outputs on the right.",
        caption: "Control schematic, Arduino Mega 2560 (drawn in Proteus).",
        kind: "schematic",
        width: 1378,
        height: 954,
        credit: "Group project report",
      },
      {
        src: "/projects/railway-level-crossing-controller/wokwi-simulation.png",
        alt: "Wokwi simulation of the crossing controller showing an Arduino Mega, an OLED, relay modules, push buttons standing in for sensors and limit switches, and a breadboard.",
        caption: "Wokwi simulation — push buttons stand in for the track sensors and limit switches.",
        kind: "simulation",
        width: 1379,
        height: 954,
        credit: "Group project report",
      },
      {
        src: "/projects/railway-level-crossing-controller/flowchart.png",
        alt: "Flowchart of the control logic: detect train, determine direction, close gate, wait for the closed limit switch, show train passing, start the five-second timer after the train leaves, then open the gate.",
        caption: "System flowchart.",
        kind: "flowchart",
        width: 1471,
        height: 1104,
        credit: "Group project report",
      },
      {
        src: "/projects/railway-level-crossing-controller/use-case.png",
        alt: "UML use-case diagram for the Level Crossing Controller with actors Train, Road User and Maintenance Technician, and use cases such as detect approaching train, close gate, open gate and display status on OLED.",
        caption: "UML use-case diagram.",
        kind: "diagram",
        width: 2500,
        height: 1812,
        credit: "Group project report",
      },
    ],
    thumbnail: "/projects/railway-level-crossing-controller/wokwi-simulation.png",
    simulator: "railway-gate",
    repositoryUrl: "https://github.com/AZOSTATIONZ/railway-level-crossing-controller",
    repositoryNote:
      "The repository holds eight Arduino sketches (the newest dated 25 Jun 2026) and a README that lists each version, what changed and its timings.",
    links: [
      {
        label: "Firmware sketches on GitHub",
        url: "https://github.com/AZOSTATIONZ/railway-level-crossing-controller/tree/main/firmware",
      },
    ],
    status: "prototype",
    statusNote:
      "The group report describes a scaled prototype tested under simulated railway conditions, and the design was simulated in Wokwi.",
    featured: true,
    year: 2026,
    period: "2026",
    context: "BEng Electronic Engineering — Design and Project module, NUST",
    role: "Group project — five students and a supervisor",
    outcomes: [
      "The group report states that the scaled prototype showed reliable gate operation, accurate train detection and traffic lights synchronised with gate movement.",
    ],
    limitations: [
      "Scope excludes full-scale railway deployment and wireless communication with real train systems (per the report).",
      "The report documents a 5-second reopen delay, which the simulator above uses. The newest sketch in the repository (v3_1, 25 Jun 2026) waits 10 seconds instead; the other published sketches use 5.",
    ],
    evidence: [
      "Group project report (Group 1): abstract, system design, hardware table, pseudocode, schematic and Wokwi figures",
      "Eight Arduino sketches: with and without warning signals, with an animated OLED display, and earlier versions (published in the repository's firmware folder on 8 Dec 2026)",
      "Public repository (sketches and README)",
    ],
  },

  // ---------------------------------------------------------------------------
  {
    id: "pic-railway-interlock",
    slug: "pic-railway-interlock",
    shortTitle: "Axle-counter interlock",
    priority: 3,
    title: "Railway Points and Axle-Counter Interlock",
    tagline: "Hardware timers count axles in and out; the points motor locks whenever the section is occupied.",
    category: "embedded-systems",
    secondaryCategories: ["industrial-automation", "monitoring-control"],
    shortDescription:
      "A PIC16F877A interlock that counts axles entering and leaving a track section with Timer0 and Timer1 in counter mode, then locks the points motor and shows red whenever the counts differ.",
    detailedDescription: [
      "Written in mikroC PRO for the Embedded Computer Systems module (TEE3232). Two axle sensors feed the PIC's external clock inputs: Timer0 on RA4/T0CKI counts axles entering the section and Timer1 on RC0/T1CKI counts axles leaving. Because both timers count in hardware, no wheel pulse is lost while the CPU is busy updating the LCD or sitting in a delay.",
      "When the two counts match, the track is clear: green is on and the points motor follows the route switch (main or branch) through an L293D driver. When they differ, the section is occupied: red and amber light, the motor lines are forced low and the route switch is ignored. A station-master reset button on the RB0/INT pin zeroes both counters.",
      "The brief assigned RB0 to both the red LED and the reset interrupt. RB0 is the PIC16F877A's only external-interrupt pin, so the reset keeps it and the red LED moves to RB5 — a conflict resolved and documented in the source header.",
    ],
    problem:
      "A points motor must never move while the section ahead is occupied, and axle pulses must not be missed even when the microcontroller is busy.",
    purpose:
      "Use the PIC's hardware counters to implement a simple, deterministic occupancy interlock with clear signalling and a manual reset.",
    approach: [
      "Timer0 (RA4/T0CKI) and Timer1 (RC0/T1CKI, asynchronous counter mode) count entry and exit pulses entirely in hardware.",
      "Occupancy rule: IN equals OUT means clear; IN differs from OUT means occupied.",
      "Occupied state forces the L293D inputs low, so the route switch cannot move the points.",
      "Configuration bits: HS oscillator at 8 MHz, watchdog off, power-up timer and brown-out reset on, low-voltage programming off.",
      "16 × 2 LCD in 4-bit mode on RD2–RD7 using the mikroC Lcd library.",
    ],
    technologies: [
      "Hardware counters",
      "Timer0",
      "Timer1",
      "External interrupt",
      "L293D",
      "LCD",
      "Interlocking",
    ],
    hardware: [
      "PIC16F877A at 8 MHz (HS crystal)",
      "2 × axle sensors (active-low pulse, 10 kΩ pull-ups)",
      "L293D driver for the points motor",
      "16 × 2 LCD (4-bit mode)",
      "Red, amber and green LEDs",
      "Route-select switch and reset push-button",
    ],
    microcontrollers: ["PIC16F877A"],
    software: ["mikroC PRO for PIC", "Proteus"],
    programmingLanguages: ["C"],
    architecture: {
      caption: "Sensor pulses go straight into the timers' clock pins; outputs follow the occupancy state.",
      nodes: [
        { id: "entry", label: "Entry axle sensor", detail: "RA4 / T0CKI", col: 0, row: 0, tone: "io" },
        { id: "exit", label: "Exit axle sensor", detail: "RC0 / T1CKI", col: 0, row: 1, tone: "io" },
        { id: "route", label: "Route switch", detail: "RB4 · main / branch", col: 0, row: 2, tone: "io" },
        { id: "reset", label: "Reset button", detail: "RB0 / INT", col: 0, row: 3, tone: "io" },
        { id: "pic", label: "PIC16F877A", detail: "Timer0 = in · Timer1 = out", col: 1, row: 1.5, tone: "mcu" },
        { id: "leds", label: "Signal LEDs", detail: "green · amber · red", col: 2, row: 0.5, tone: "ui" },
        { id: "lcd", label: "16 × 2 LCD", detail: "RD2 – RD7", col: 2, row: 1.5, tone: "ui" },
        { id: "l293d", label: "L293D driver", detail: "RD0 · RD1", col: 2, row: 2.5, tone: "power" },
        { id: "motor", label: "Points motor", detail: "locked when occupied", col: 3, row: 2.5, tone: "power" },
      ],
      links: [
        { from: "entry", to: "pic", label: "pulses" },
        { from: "exit", to: "pic", label: "pulses" },
        { from: "route", to: "pic" },
        { from: "reset", to: "pic" },
        { from: "pic", to: "leds" },
        { from: "pic", to: "lcd" },
        { from: "pic", to: "l293d" },
        { from: "l293d", to: "motor" },
      ],
    },
    tables: [
      {
        title: "Pin map (from the source header)",
        columns: ["Pin", "Direction", "Function"],
        rows: [
          ["RA4 / T0CKI", "Input", "Entry axle sensor (10 kΩ pull-up, active-low)"],
          ["RC0 / T1CKI", "Input", "Exit axle sensor (10 kΩ pull-up, active-low)"],
          ["RB0 / INT", "Input", "Station-master reset (active-low)"],
          ["RB1", "Output", "Amber LED — points locked"],
          ["RB2", "Output", "Green LED — section clear"],
          ["RB4", "Input", "Route select: open = main, closed = branch"],
          ["RB5", "Output", "Red LED — section occupied"],
          ["RD0, RD1", "Output", "L293D IN1, IN2 (points motor)"],
          ["RD2 – RD7", "Output", "LCD RS, EN, D4 – D7 (RW tied to ground)"],
        ],
      },
    ],
    simulator: "axle-interlock",
    status: "simulated",
    statusNote:
      "Source is complete (version 1.1). A Proteus simulation project exists for the axle-counter core; a hardware build is not recorded.",
    featured: true,
    year: 2026,
    period: "Oct 2026",
    context: "TEE3232 Embedded Computer Systems, BEng Electronic Engineering, NUST",
    role: "Individual coursework project",
    outcomes: [
      "Complete mikroC PRO firmware of about 350 lines with a documented pin map, configuration bits and design decisions.",
    ],
    evidence: [
      "Source file Railway_Interlock.c (header, pin map, design notes, version 1.1)",
      "Related axle-counter working folder with compiled output and a Proteus project",
    ],
  },

  // ---------------------------------------------------------------------------
  {
    id: "pic16f877a-toolkit",
    slug: "pic16f877a-toolkit",
    shortTitle: "PIC16F877A toolkit",
    title: "PIC16F877A Modular Code Toolkit",
    tagline: "Reusable mikroC building blocks, and the three rules that keep them combinable.",
    category: "embedded-systems",
    secondaryCategories: ["electronics"],
    shortDescription:
      "Pasteable mikroC modules — LCD, buttons, LEDs, H-bridge motor, PWM, hardware counter, servo, ADC, UART and ultrasonic — backed by Proteus-simulated peripheral exercises.",
    detailedDescription: [
      "The toolkit packages peripheral code for the PIC16F877A as self-contained blocks. Each block is pasted into a project, the lines marked as changeable are adjusted, and its functions are called from main().",
      "Three rules keep the modules combinable. There is only one interrupt function, and its handler calls each module's own ISR routine. Each timer has one job: Timer0 as a 1 ms system tick, Timer1 for a servo, a counter or pulse measurement, Timer2 for hardware PWM. And each pin has one owner, backed by a default pin map for the whole chip.",
      "Alongside the document sit working folders for peripheral exercises, each a mikroC project with a Proteus simulation file: LCD output, PWM speed control, a servo, Timer1 counting, seven-segment displays, a speedometer, relay switching, H-bridge motor control and a wheelchair-style motor controller.",
    ],
    purpose:
      "Make common PIC16F877A peripheral tasks quick to assemble without module conflicts over interrupts, timers or pins.",
    approach: [
      "Default pin map covering ADC, LEDs and relays, external interrupt, buttons, Timer1 counter input, two PWM channels, ultrasonic trigger and echo, UART and an L298N driver.",
      "Project settings listed once (device, clock, configuration bits, which mikroC libraries to tick).",
      "Modular pattern: each block exposes its own ISR handler, which the single master interrupt() calls.",
    ],
    technologies: [
      "Timer0 tick",
      "Timer1 counter",
      "Timer2 PWM",
      "CCP PWM",
      "ADC",
      "UART",
      "External interrupt",
      "L298N H-bridge",
      "Servo control",
      "Seven-segment display",
      "LCD",
      "Ultrasonic ranging",
    ],
    hardware: [
      "PIC16F877A",
      "16 × 2 LCD",
      "L298N H-bridge motor driver",
      "Servo motor",
      "Seven-segment displays",
      "Relay",
      "Ultrasonic sensor",
      "Potentiometer or LM35 (ADC input)",
    ],
    microcontrollers: ["PIC16F877A"],
    software: ["mikroC PRO for PIC", "Proteus"],
    programmingLanguages: ["C"],
    tables: [
      {
        title: "Default pin map",
        columns: ["Pin(s)", "Used by"],
        rows: [
          ["RA0 / AN0", "ADC input (potentiometer, LM35)"],
          ["RA1 – RA3", "LEDs, relay or buzzer outputs"],
          ["RB0 / INT", "External interrupt (emergency stop, pulse input)"],
          ["RB1 – RB3", "Push buttons (internal pull-ups)"],
          ["RB4 – RB7", "Change-interrupt inputs (limit switches, sensors)"],
          ["RC0 / T1CKI", "Timer1 counter input (speed or encoder pulses)"],
          ["RC1 / CCP2", "PWM 2 → L298N ENB"],
          ["RC2 / CCP1", "PWM 1 → L298N ENA"],
          ["RC3, RC4", "Ultrasonic TRIG, ECHO"],
          ["RC6, RC7", "UART TX, RX"],
          ["RD0, RD1", "L298N IN1, IN2"],
          ["RD2 – RD7", "LCD RS, EN, D4 – D7"],
          ["RE0, RE1", "L298N IN3, IN4"],
        ],
        note: "Defaults from the toolkit document, which targets a 4 MHz crystal unless stated.",
      },
    ],
    status: "simulated",
    statusNote: "Reference material and exercises simulated in Proteus; not a single deployable product.",
    featured: false,
    year: 2026,
    period: "Oct – Nov 2026",
    context: "Embedded systems coursework and lab study",
    role: "Individual project",
    evidence: [
      "PIC16F877A_Modular_Code_Toolkit document (dated 23 Nov 2026)",
      "Working folders containing mikroC sources and Proteus projects for each exercise",
    ],
  },

  // ---------------------------------------------------------------------------
  {
    id: "azo-ai",
    slug: "azo-ai",
    shortTitle: "AZO AI",
    priority: 4,
    title: "AZO AI",
    tagline: "An offline-first edge-intelligence hub where the AI proposes and a deterministic engine decides.",
    category: "iot",
    secondaryCategories: ["embedded-systems"],
    shortDescription:
      "A Raspberry Pi 5 hub runs voice, a local language model, an MQTT broker and an automation engine, with ESP32 and Arduino Mega nodes handling hardware. A validator sits between the AI and every actuator.",
    detailedDescription: [
      "AZO AI is a phased build of an offline-first voice assistant and distributed IoT platform. The Raspberry Pi 5 is the central hub; ESP32 and Arduino Mega nodes handle low-level hardware; LoRa is planned to extend reach to remote sites. The immediate goal is a working offline “Hey Azo” voice assistant, built so that later domains — home, agriculture, industrial — plug into the same core.",
      "Safety is architectural. The AI only proposes actions; a deterministic validator approves them, and only the automation engine may publish command messages. The voice, core, broker and dashboard run as separate services, so a voice crash cannot stop monitoring or automation.",
      "The project is run like a lab: work proceeds in phases with measurable exit criteria, and nothing counts as working until it has been tested and the result is written in the project log.",
    ],
    problem:
      "Voice assistants and IoT platforms usually depend on the cloud, and letting a language model drive hardware directly is unsafe.",
    purpose:
      "A local-first assistant and automation hub in which the AI can suggest but never directly act on hardware.",
    approach: [
      "Deterministic “tier 0” intents run before any language model, for latency, offline operation and predictability.",
      "Uniform MQTT topic convention, azo/<site>/<device>/<class>/<name>, so wildcards and per-device access rules stay simple.",
      "Wake-word detection with openWakeWord (ONNX), using a stand-in model until a custom “Hey Azo” model exists.",
      "LoRa band and hardware deliberately deferred until the national regulator's rules are confirmed.",
    ],
    technologies: [
      "Edge AI",
      "Voice assistant",
      "Local LLM",
      "MQTT",
      "Mosquitto",
      "openWakeWord",
      "systemd services",
      "Offline-first",
    ],
    hardware: ["Raspberry Pi 5 (hub)", "ESP32 nodes", "Arduino Mega nodes"],
    microcontrollers: ["Raspberry Pi 5", "ESP32", "Arduino Mega 2560"],
    software: ["Python", "Mosquitto MQTT broker", "openWakeWord (ONNX)", "systemd"],
    programmingLanguages: ["Python", "C++"],
    communication: ["MQTT"],
    architecture: {
      caption: "The model proposes; the validator and automation engine are the only path to hardware. LoRa is planned, not built.",
      nodes: [
        { id: "voice", label: "Voice service", detail: "wake word · speech in and out", col: 0, row: 0.5, tone: "software" },
        { id: "brain", label: "Brain", detail: "tier-0 intents · local LLM · router", col: 1, row: 0, tone: "software" },
        { id: "validator", label: "Validator", detail: "deterministic approval", col: 1, row: 1, tone: "mcu" },
        { id: "engine", label: "Automation engine", detail: "only publisher of commands", col: 2, row: 0.5, tone: "mcu" },
        { id: "broker", label: "MQTT broker", detail: "Mosquitto on the Pi 5", col: 3, row: 0.5, tone: "radio" },
        { id: "nodes", label: "ESP32 / Mega nodes", detail: "sensors and actuators", col: 4, row: 0, tone: "io" },
        { id: "dash", label: "Dashboard", detail: "status and control", col: 4, row: 1, tone: "ui" },
      ],
      links: [
        { from: "voice", to: "brain", label: "text" },
        { from: "brain", to: "validator", label: "proposes" },
        { from: "validator", to: "engine", label: "approves" },
        { from: "engine", to: "broker", label: "cmd" },
        { from: "broker", to: "nodes", label: "MQTT", both: true },
        { from: "broker", to: "dash", label: "MQTT", planned: true },
      ],
    },
    status: "in-development",
    statusNote:
      "Phase 2. The audio foundation is verified and the voice-to-brain path is unit-tested; the live voice test and the MQTT/IoT loop are still pending.",
    featured: true,
    year: 2026,
    period: "Nov 2026 – ongoing",
    context: "Personal engineering project",
    role: "Individual project",
    outcomes: [
      "Milestone 1, audio foundation: done and verified.",
      "Milestone 2, local model, validator and router: done and unit-tested; live voice test pending.",
    ],
    limitations: [
      "Milestone 3 (Mosquitto, a node and the dashboard working end to end) is waiting on installation.",
      "No LoRa hardware has been chosen or bought yet.",
      "The source is a local repository and has not been published.",
    ],
    evidence: [
      "Local project repository: README, architecture notes and the project lab book (decisions, milestones, test results)",
    ],
  },

  // ---------------------------------------------------------------------------
  {
    id: "digital-voting-system",
    slug: "digital-voting-system",
    shortTitle: "Voting system",
    title: "Digital Voting System",
    tagline: "RFID-started voting sessions, button voting for three candidates, and an instant tally on an LCD.",
    category: "embedded-systems",
    secondaryCategories: ["electronics"],
    shortDescription:
      "An Arduino Uno system where an operations officer's RFID card opens a timed voting session, voters press one of three buttons, and the LCD announces the winner without any human counting.",
    detailedDescription: [
      "A group project for the BEng Electronic Engineering programme (Group 1, with a supervisor). The design aims to reduce human involvement in vote counting, after traditional voting raised concerns when vote totals did not match the number of voters.",
      "An RC522 RFID reader authenticates the operations officer, who starts a timed session. Voters choose one of three candidates with push buttons, and the Arduino Uno tallies the votes in real time. At the end of the session it compares the counts and announces a winner, declares a tie, or flags a session with no votes. A 16 × 2 I²C LCD, a buzzer and LEDs give visual and audible feedback.",
      "The report documents normal, extreme and abnormal test cases, including an invalid card that is rejected with a buzzer tone, an attempt to vote with no active session, and an idle session that returns to the home screen.",
    ],
    problem:
      "Manual voting depends heavily on human interaction, which leaves room for manipulation and for counts that disagree with the number of voters.",
    purpose:
      "Capture votes between three candidates in real time and display the result automatically, minimising human involvement in counting.",
    approach: [
      "RFID authentication gates the start of every voting session.",
      "A fixed-length session timer; votes are counted with simple counters and no result storage.",
      "End-of-session logic distinguishes a winner, a tie and a session with no votes.",
      "Design documented with pseudocode, a flowchart, a data-flow diagram and use-case diagrams.",
    ],
    technologies: ["RFID authentication", "Vote counting", "I²C LCD", "Session timer"],
    hardware: [
      "Arduino Uno",
      "MFRC522 (RC522) RFID reader and tags",
      "16 × 2 LCD with I²C backpack",
      "Push buttons: three candidates plus a confirm / navigation button",
      "Buzzer",
      "LEDs marking the start and end of a session",
      "Breadboard and jumper wires",
    ],
    microcontrollers: ["Arduino Uno"],
    communication: ["RFID", "I²C"],
    tables: [
      {
        title: "Documented test cases",
        columns: ["Case", "Scenario", "Observed response"],
        rows: [
          ["Normal", "Registered RFID card scanned", "A timed voting session starts"],
          ["Normal", "Voter selects a candidate", "Vote accepted"],
          ["Extreme", "Invalid card scanned (a bank card)", "“Invalid card” shown, buzzer tone, no session"],
          ["Extreme", "Session started but nobody votes", "Returns to the home screen"],
          ["Extreme", "Result requested before any vote", "System resets to the home screen"],
          ["Abnormal", "Vote attempted with no session started", "No response; stays on the home screen"],
        ],
        note: "From the group report. Some behaviours were noted as needing physical observation to verify.",
      },
    ],
    repositoryUrl: "https://github.com/AZOSTATIONZ/DIGITAL-VOTING-SYSTEM",
    repositoryNote: "Contains the full project report as a PDF.",
    links: [
      {
        label: "Project report (PDF)",
        url: "https://github.com/AZOSTATIONZ/DIGITAL-VOTING-SYSTEM/blob/HEAD/Voting%20System%20Project%20%5BGroup1%5D.pdf",
      },
    ],
    status: "prototype",
    statusNote: "The report documents prototype test cases. Firmware source is not in the repository.",
    featured: false,
    year: 2026,
    period: "2026",
    context: "BEng Electronic Engineering group project, NUST",
    role: "Group project — group of students with a supervisor",
    limitations: [
      "By design the system does not store results.",
      "The report does not document a mechanism for preventing duplicate votes, so none is claimed here.",
    ],
    evidence: [
      "35-page group project report (abstract, design, hardware table, pseudocode, test cases)",
      "Public repository description",
    ],
  },

  // ---------------------------------------------------------------------------
  {
    id: "motor-monitoring-digital-twin",
    slug: "motor-monitoring-digital-twin",
    shortTitle: "Motor digital twin",
    title: "Industrial Motor Monitoring and Digital Twin",
    tagline: "Monitoring an industrial motor in LabVIEW, built around digital-twin concepts.",
    category: "industrial-automation",
    secondaryCategories: ["monitoring-control", "software-simulation"],
    shortDescription:
      "A LabVIEW project on monitoring an industrial motor that applies digital-twin concepts. Full details are being compiled.",
    detailedDescription: [
      "This project uses LabVIEW to monitor an industrial motor and explores digital-twin concepts — keeping a software model that mirrors the state of the physical machine.",
      "Technical details, screenshots and results are not on this page yet. They will be added once the supporting material is gathered, rather than describing anything that cannot be shown.",
    ],
    technologies: ["LabVIEW", "Digital twin", "Industrial motor monitoring"],
    software: ["LabVIEW"],
    status: "documenting",
    statusNote: "Described by the author; supporting files and screenshots are still to be added.",
    featured: false,
    context: "Engineering project",
    evidence: ["Provided by the author. No project files were located during discovery."],
  },

  // ---------------------------------------------------------------------------
  {
    id: "engisync",
    slug: "engisync",
    shortTitle: "EngiSync",
    title: "EngiSync",
    tagline: "A collaboration and project-management app for students' engineering group projects.",
    category: "software-simulation",
    shortDescription:
      "A web platform where student engineering groups manage tasks, deadlines, meetings, files and project budgets in one workspace, with an AI assistant and a catalogue of reference projects.",
    detailedDescription: [
      "Engineering students work in groups of four to eight on capstone and semester projects, often juggling chat apps, shared drives and spreadsheets. EngiSync replaces that with a single workspace per project.",
      "It covers tasks with priorities, dependencies and time logging; a calendar with deadline reminders; meetings with attendance; a file library with expiring share links; budget tracking for member contributions and expenses; and a supervisor view so lecturers can leave feedback without joining the group.",
      "It is a full-stack Next.js application with credentials and OAuth sign-in, a PostgreSQL database, and an installable progressive web app with push notifications.",
    ],
    problem: "Student engineering groups coordinate across several unconnected tools and lose track of deadlines, files and money.",
    purpose: "One workspace per project for tasks, calendar, meetings, files, budget and supervisor feedback.",
    features: [
      "Task board with dependencies, recurring items and time logging",
      "Meetings with Google Meet, Zoom or Teams links and self check-in",
      "File sharing with expiring links, download caps and an audit trail",
      "Budget tracking for mobile-money, cash and bank-transfer contributions",
      "AI assistant, toggled by an administrator",
      "Project Hub catalogue of reference projects by engineering discipline",
      "20 visual styles, each contrast-checked to WCAG 2.2 AA (per the repository README)",
    ],
    technologies: [
      "Next.js 15",
      "React 19",
      "Tailwind CSS",
      "Prisma",
      "PostgreSQL",
      "Auth.js",
      "PWA",
      "Vitest",
      "Vercel",
    ],
    software: ["Next.js", "Prisma ORM", "PostgreSQL (Neon)", "Auth.js", "Vitest", "Vercel"],
    programmingLanguages: ["TypeScript"],
    thumbnail: "/projects/engisync/features.png",
    images: [
      {
        src: "/projects/engisync/landing.png",
        alt: "The EngiSync landing page: the headline “The engineering platform for projects, teams & deadlines”, a short description, Get started free and Log in buttons, and two statistic cards.",
        caption: "Landing page of the live site.",
        kind: "screenshot",
        width: 1425,
        height: 900,
        credit: "Screenshot of engisync.co.zw, 6 Dec 2026",
      },
      {
        src: "/projects/engisync/disciplines.png",
        alt: "EngiSync's “Every engineering discipline” section showing eight discipline cards — Electrical, Electronic, Mechanical, Civil, Industrial, Chemical, Computer and Mining — above the first row of feature cards.",
        caption: "Departments, then the feature cards.",
        kind: "screenshot",
        width: 1425,
        height: 900,
        credit: "Screenshot of engisync.co.zw, 6 Dec 2026",
      },
      {
        src: "/projects/engisync/features.png",
        alt: "EngiSync's “Everything your team needs” section with six feature cards: Group Workspaces, Task Management, Calendar & Meetings, Collaboration, AI Assistant and Secure by design.",
        caption: "The feature overview.",
        kind: "screenshot",
        width: 1425,
        height: 900,
        credit: "Screenshot of engisync.co.zw, 6 Dec 2026",
      },
    ],
    repositoryUrl: "https://github.com/AZOSTATIONZ/engisync",
    liveDemoUrl: "https://engisync.co.zw",
    status: "live",
    statusNote: "Deployed and responding (checked 6 Dec 2026).",
    featured: false,
    year: 2026,
    period: "Jul – Oct 2026",
    context: "Personal software project",
    role: "Individual project",
    evidence: [
      "Public repository README and file tree",
      "100 commits in the repository history",
      "Live site returned HTTP 200 on 6 Dec 2026; the screenshots on this page were taken from it that day (public landing page only — the signed-in app is not shown)",
    ],
  },

  // ---------------------------------------------------------------------------
  {
    id: "voiceflow-ai",
    slug: "voiceflow-ai",
    shortTitle: "VoiceFlow AI",
    title: "VoiceFlow AI",
    tagline: "Hold Ctrl + Win, speak, release — polished text lands in whatever app you are using.",
    category: "software-simulation",
    shortDescription:
      "A privacy-first Windows dictation tool: local Whisper speech-to-text followed by AI cleanup that adapts to the app you are in — email, code, chat or document.",
    detailedDescription: [
      "Speech is transcribed locally with faster-whisper and then cleaned up by a language model that knows which application is in focus. The default setup runs entirely offline with a local model through Ollama; cloud providers are optional.",
      "Context detection reads the active window's process and title, so the same sentence becomes an email, a code comment, a chat message or a document paragraph. If the AI is unreachable, basic punctuation and capitalisation cleanup still runs.",
    ],
    features: [
      "Hold-to-talk with a configurable hotkey",
      "Context-aware modes: email, programming, chat, document, general",
      "Pluggable AI backends: Ollama by default, with several optional cloud providers",
      "Searchable history with TXT, CSV and JSON export",
      "Per-user installer that needs no administrator rights",
    ],
    technologies: ["faster-whisper", "Ollama", "Speech to text", "Windows tray application"],
    software: ["faster-whisper", "Ollama"],
    programmingLanguages: ["Python"],
    repositoryUrl: "https://github.com/AZOSTATIONZ/voiceflow-ai",
    links: [{ label: "Latest release", url: "https://github.com/AZOSTATIONZ/voiceflow-ai/releases/latest" }],
    status: "completed",
    statusNote: "A release is published on GitHub.",
    featured: false,
    year: 2026,
    period: "Oct 2026",
    context: "Personal software project",
    evidence: ["Public repository README and file tree", "One published release"],
  },

  // ---------------------------------------------------------------------------
  // Kept in the data but hidden: the repository is private and the project is not
  // embedded/IoT work. Set `published: true` to show it.
  {
    id: "cakemart",
    slug: "cakemart",
    shortTitle: "CakeMart",
    title: "CakeMart",
    tagline: "A bakery and baking-supplies storefront with an interactive 3D cake hero.",
    category: "software-simulation",
    shortDescription:
      "A storefront built with Next.js, React Three Fiber and Prisma, with a staff-only admin area.",
    detailedDescription: [
      "A premium bakery storefront with an interactive 3D cake on the home page and a staff-only admin area for the catalogue.",
    ],
    technologies: ["Next.js 16", "React Three Fiber", "Three.js", "GSAP", "Prisma", "PostgreSQL", "Better Auth"],
    programmingLanguages: ["TypeScript"],
    liveDemoUrl: "https://cakemart.vercel.app",
    status: "live",
    featured: false,
    year: 2026,
    period: "Oct – Nov 2026",
    published: false,
    evidence: ["Private repository README (not linked)"],
  },
];

/** Only published entries are shown anywhere on the site. */
export const projects: Project[] = allProjects.filter((p) => p.published !== false);
