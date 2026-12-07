# Project inventory

Compiled on 2026-12-06 from evidence available on this machine and through the GitHub CLI
(authenticated as `AZOSTATIONZ`). Nothing here was taken from conversations, Claude Project
knowledge or uploaded documents — **none of those were accessible from this workspace**.

**Legend** — ✅ verified in a file, repository or by running something · ⚠️ stated by you but no
evidence found · ❓ missing; needs your confirmation.

## Sources searched

| Source | Result |
|---|---|
| GitHub `AZOSTATIONZ` (via `gh`) | 6 repos: 5 public, 1 private. READMEs, file trees, commit authors and docs read. |
| Local folders (Desktop, Documents, OneDrive) | Read-only survey. Found Arduino sketches, mikroC/Proteus projects, a project report, two local git repos. `.env` files were deliberately not opened. |
| LabVIEW `.vi` / `.lvproj` files | **None found anywhere** on this machine. |
| GitHub MCP | Failed to connect (HTTP 401). The authenticated `gh` CLI was used instead. |
| Claude Project knowledge / past chats / uploads | Not accessible from this session. |

## Projects included on the site

### 1. LoRaSense — offline sensor monitoring and relay-control platform  *(featured)*
- ✅ Public repo `AZOSTATIONZ/lorasense`, 58 commits, all by you; firmware v3.1.0 ("Phase 38 / 38").
- ✅ **Problem:** cloud IoT platforms need internet/subscriptions; sensor wiring is costly at range.
- ✅ **Hardware:** ESP32-WROOM-32 gateway, Arduino Mega 2560 node, 2× SX1278 (Ra-02) 433 MHz LoRa modules, DHT11/DHT22, analog input, 4-channel relay module.
- ✅ **Architecture:** Mega node ⇄ LoRa (433 MHz, SF9, 125 kHz) ⇄ ESP32 gateway serving a dashboard from LittleFS over its own Wi-Fi AP (192.168.4.1). Custom binary protocol v2 with CRC-16/CCITT-FALSE.
- ✅ **Features:** threshold automation with hysteresis, relay fail-safe (60 s), AVR watchdog (8 s), HTTP Digest auth with 2 roles, config sync over LoRa, onboarding wizard, history ring buffer, 6 environment profiles.
- ✅ **Hardware-verified** (docs/VERIFICATION.md, 2026-10-19): live LoRa link both directions, DHT11 readings, 4-ch relay control, dashboard from LittleFS. Bench-wired.
- ✅ **I re-ran the Python test scripts:** 1,953 assertions pass, 1 fails (a stale `firmware version 3.0.0` assertion). README claim of "1,300+" is conservative. These are host-side tests of protocol/auth/profile logic, not on-device tests.
- ✅ **Own limitations documented:** plaintext passwords on flash, no HTTPS, no brute-force lockout; gateway flash ~80 % used; only 3 of 13 catalogued sensor drivers are supported (DHT11, DHT22, analog).
- ⚠️ README says "production-grade"; you call it a **prototype**. The site uses *prototype* (matches the evidence: bench-wired, no field deployment recorded).
- ✅ **ESP32 radio pins resolved from source (6 Dec 2026).** `firmware/gateway-esp32/gateway-esp32.ino` defines SCK 18, MISO 19, MOSI 23, NSS 5, **RST 14, DIO0 26**; `docs/wiring/pin-map.md` and both ESP32 test sketches (`lora-check-esp32`, `pingpong-esp32`) agree. Only the README's table (RST 26, DIO0 33) disagrees, so it looks out of date — worth fixing in the repository. The Mega-side pins (D52/50/51/53, RST D9, DIO0 D2) match the reserved-pin list in `hardware.h`. The site now shows a radio-wiring table built from these values.
- ❓ No dashboard screenshots exist ("will be added after first deployment"). The site uses a generated architecture diagram instead.

### 2. Railway Level-Crossing Gate Controller  *(featured, group project)*
- ✅ Public repo `railway-level-crossing-controller` — was README only; on 8 Dec 2026 eight Arduino sketches (the four listed below plus four newer ones found on drive E:, the newest dated 25 Jun 2026) were pushed to its `firmware/` folder, with a README describing every version.
- ✅ Source found locally: three Arduino Mega sketches (`railway_level_crossing`, `…with_warning_1`, `RAILGOD_AHEAD/WORKING_NO_STOP`, `directionclear`).
- ✅ Project report `Railway Level Crossing Project.docx`: *Microcontroller Automatic Railway Level Crossing Gate and Traffic Lights*, **Group 1, five authors**, supervised, BEng Electronic Engineering Design & Project.
- ✅ **Hardware:** Arduino Mega 2560, three track short-circuit sensors (A, B, middle), 4-ch + 2× single-channel relay modules, contactors, three-phase induction motor (forward/reverse), open/closed limit switches, 128×64 SSD1306 OLED, red LEDs + buzzer (warning variant), manual/auto selector switch, overload protection.
- ✅ **Software:** Arduino IDE, Wokwi simulation, Proteus schematic, Lucid flowcharts.
- ✅ **Logic:** detects train + direction, closes gate before arrival, holds closed while passing, 5 s delay after the train clears, then reopens; OLED shows state.
- ✅ Four original figures from the report (flowchart, use-case diagram, Wokwi simulation, schematic). Other images in the report are third-party stock images and are **not** used.
- ⚠️ The abstract states a prototype "was constructed and tested"; the report text I extracted is a draft that ends in the design chapter, so **test results were not independently seen**. The site wording follows what the evidence shows.
- ❓ **Your specific contribution to the group** is not stated anywhere. The site says "group project" and does not claim sole authorship.
- ❓ The report lists teammates' names and student numbers. **They are not published on the site.** Confirm the group is happy for the figures to be shown.

### 3. Railway Points & Axle-Counter Interlock — PIC16F877A  *(featured)*
- ✅ Source `Railway_Interlock.c` (356 lines), module **TEE3232 Embedded Computer Systems**, Oct 2026, mikroC PRO for PIC, 8 MHz HS crystal.
- ✅ Timer0 (RA4/T0CKI) counts axles entering, Timer1 (RC0/T1CKI) counts axles leaving — hardware counters, so no pulse is missed during LCD writes. IN == OUT → track clear (green; points follow route switch); IN ≠ OUT → occupied (red + amber, points motor forced off). RB0/INT = station-master reset. L293D points motor, 4-bit LCD.
- ✅ Documented design decision: RB0 pin conflict in the brief, resolved by moving the red LED to RB5.
- ✅ Related `AXLE_COUNTER` folder contains compiled output (`.hex`) and a Proteus project (`.pdsprj`).
- ❓ Whether this exact interlock was simulated/built and the result is not recorded. Marked as *coursework / simulated design*.

### 4. PIC16F877A Modular Code Toolkit and peripheral exercises
- ✅ `PIC16F877A_Modular_Code_Toolkit.md` (dated 23 Nov 2026, your name): pasteable mikroC modules — LCD, buttons, LEDs, H-bridge motor, PWM, hardware counter, servo, ADC, UART, ultrasonic — with rules for one ISR, one job per timer, one owner per pin.
- ✅ Working folders with `.c`, `.hex` and Proteus `.pdsprj` for: LCD, PWM, servo, Timer1 counter, seven-segment, speedometer, relay, motor control, wheelchair controller, axle counter.
- ⚠️ Folder is named `EXAM_EMBBEDDED`; it reads like exam preparation. Described on the site as *coursework and lab study material*. Tell me if you want different wording.

### 5. AZO AI — offline edge-intelligence and distributed IoT platform  *(featured, in development)*
- ✅ Local git repo (1 commit, you, 2026-11-28). **No GitHub remote — no public link.**
- ✅ Raspberry Pi 5 hub (voice, local AI, MQTT broker, automation engine, dashboard) + ESP32 / Arduino Mega nodes; LoRa for remote sites. The AI only *proposes* actions; a deterministic validator approves them.
- ✅ Honest status from its own lab book: M1 audio foundation **done**; M2 local LLM + validator + router **done, unit-tested, live voice test pending**; M3 IoT loop **waiting** on Mosquitto install. LoRa band deliberately undecided until POTRAZ confirms regulations.
- ❓ Whether you want an unpublished local project shown.

### 6. Digital Voting System — Arduino Uno + RFID  *(group project)*
- ✅ Public repo `DIGITAL-VOTING-SYSTEM`: README + 35-page PDF report (Group 1, supervised).
- ✅ Arduino Uno, RC522 RFID reader, I²C 16×2 LCD, push buttons for 3 candidates, buzzer, LEDs. RFID card from an operations officer starts a timed session; votes tallied; winner/tie/no-votes announced.
- ✅ Test cases documented: valid card, invalid card (rejected, buzzer), no session (no response), delayed response, empty result.
- ⚠️ The repo description claims "prevents duplicate votes" and "records results reliably". The report says **no result storage** and does not document duplicate-vote prevention. The site does **not** repeat those two claims.
- ❓ Your role in the group is not stated.

### 7. Industrial Motor Monitoring and Digital Twin — LabVIEW
- ⚠️ **Listed by you. No LabVIEW project, report or screenshot exists on this machine.** The site shows only what you told me (LabVIEW, industrial motor monitoring, digital-twin concepts) with an explicit "details to be added" note. Nothing else is invented.
- ❓ Needs: what was monitored (which motor, which signals), how data was acquired, what the "twin" models, your role, status, a screenshot of the front panel.

### 8. EngiSync — collaboration platform for university engineering teams  *(software)*
- ✅ Public repo, 100 commits by you; live at `engisync.co.zw` and `engisync.vercel.app` (both returned HTTP 200 today).
- ✅ Next.js 15, React 19, TypeScript, Tailwind, Prisma 6, PostgreSQL (Neon), Auth.js, PWA, Vitest.
- Placed in the **Software** category. It was first only in the project library; at your request (6 Dec 2026) it now has its own
  **Software projects** section on the home page with GitHub and Live-site buttons. This is the "students' engineering
  collaboration app" you mentioned — the repository describes it as a platform for university engineering teams.
- ✅ Three screenshots of the live site's **public landing page** (no signed-in screens) were taken on 6 Dec 2026 and are
  used on its card and page. The repository itself contains no screenshots (its `public/img` files are stock photos, not used).
- ❓ If you want signed-in screenshots (task board, calendar, budget), send them or tell me a demo account that is safe to share.

### 9. VoiceFlow AI — local voice dictation for Windows  *(software)*
- ✅ Public repo, 1 commit, 1 release published. Python, faster-whisper, Ollama.
- ⚠️ A single commit suggests the code was imported rather than developed in this repo; confirm it is your own work.

## Held back — **not shown on the site** (set `published: false`, or absent)

| Item | Why held back |
|---|---|
| **CakeMart** (private repo, 47 commits; live at cakemart.vercel.app) | Private repository, and a bakery storefront rather than engineering. Say the word to publish it. |
| **One other local project** | Its git history does not show commits by you, so it is not clearly your own work. Not claimed. (Name removed from this public copy.) |
| Smaller local items | `traffic_lights.ino`, `ESP32_Transmitter`/`Mega_Receiver` (early radio link test), `TOTAL_GAS_STATION` (VB.NET), Java/C coursework, assorted Proteus files. Too thin to present as projects; can be added on request. |

## Not published, by design
Your phone number, student number, and teammates' names/student numbers.

## Open questions for you
1. ~~ESP32 RST/DIO0 GPIOs for LoRaSense (README vs pin-map).~~ Resolved from the firmware source; the README table should be corrected.
2. Your role in the railway and voting group projects.
3. Motor monitoring / digital twin details (or confirm it should stay as a stub).
4. Publish CakeMart? Show AZO AI (local-only)? Confirm VoiceFlow AI is yours?
5. Any awards, certifications or recognition? None were found, so the Achievements section currently lists only verifiable milestones.
6. Contact email: the site uses `tafadzwa.musendo@gmail.com` as you specified.
