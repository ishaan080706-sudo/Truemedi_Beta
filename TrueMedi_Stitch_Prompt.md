# TrueMedi — Complete Frontend Prompt for Stitch

---

## PROJECT OVERVIEW

Build the complete frontend for **TrueMedi** — a real-time hospital bed availability and traffic-aware emergency routing web application. This is a **mission-critical healthcare platform** used during emergencies. The design must feel like a **military-grade command center** — not a consumer app, not a hospital brochure.

---

## DESIGN SYSTEM & VISUAL IDENTITY

### Color Palette
```
Background (deepest):   #050A14
Background (cards):     #0D1526
Background (elevated):  #112240
Border default:         #1E2D45
Border accent:          #1A3A6B

Primary accent:         #00CFFF  (electric cyan — availability, life)
Emergency accent:       #FF2C2C  (urgent red — danger, overload)
Warning:                #FFB800  (amber — low beds)
Success:                #00E676  (neon green — available)
Platinum:               #E8D5A3  (gold — top rank)

Text primary:           #EDF2FF
Text secondary:         #8899BB
Text muted:             #445577
```

### Typography
- **Display / Headers:** `Rajdhani` or `Barlow Condensed` — bold, compressed, military feel
- **Data / Numbers:** `JetBrains Mono` or `Space Mono` — monospaced for live numbers, ETAs, scores
- **Body:** `DM Sans` — clean, readable, not generic
- All headings: UPPERCASE with wide letter-spacing

### Visual Language
- Dark UI with subtle **grid/circuit board pattern** in backgrounds (SVG lines)
- **Glowing borders** on active/critical cards using `box-shadow: 0 0 16px`
- **Pulsing animations** on live data points and critical status
- **Scan-line texture** overlaid on header/hero areas (like a CRT monitor aesthetic)
- Numbers and ETAs should animate (count-up effect on page load)
- Rank badges should feel like military insignia, not sports trophies

---

## PAGES TO BUILD (8 PAGES TOTAL)

---

### PAGE 1: LANDING / HOME (`/`)

**Purpose:** First contact. User is in emergency or searching. Must be instant and clear.

**Layout:**
- Full-screen dark background with animated radial pulse from center (like a sonar/radar)
- Top navbar: `TrueMedi` logo (red cross icon + wordmark), navigation links
- Hero section:
  - Tag line: `"EVERY SECOND MATTERS"` — huge, compressed font, glowing red
  - Sub-headline: `"Real-time hospital beds. Traffic-aware routing. Ranked for emergencies."`
  - Giant CTA button: 🚨 **FIND AVAILABLE BEDS NOW** — red glow, pulsing border animation
  - Secondary CTA: `Hospital Admin Login →`
- Live stats strip below hero (animated counters):
  - `47 Hospitals Online`
  - `1,240 Beds Available Now`
  - `Avg Routing Time: 4.2 min`
  - `City Coverage: Chennai`
- Footer strip: `Built for emergencies. Not for profit.`

**Animation:** The background should have slowly moving concentric circle pulses (sonar effect) in dark blue/cyan.

---

### PAGE 2: HOSPITAL FINDER (`/hospitals`)

**Purpose:** Core user flow. Find, compare, navigate to the best hospital.

**Layout (Split 60/40):**

**LEFT PANEL (60%) — Hospital List:**
- Search bar at top: `"Search by name or area..."` with filter icon
- Filter chips row: `[ ICU ] [ Ventilator ] [ General ] [ Government ] [ Private ]`
- Sort toggle: `Ranked by ETA + Beds ▼`
- Live update ticker: `"Last updated: 14 seconds ago • Auto-refreshing every 15s"`
- Hospital cards list (scrollable):

**HOSPITAL CARD DESIGN:**
```
┌─────────────────────────────────────────────────────┐
│  #1 🥇          Apollo Hospitals           ● LIVE   │
│  ─────────────────────────────────────────────────  │
│  📍 Greams Road, Chennai                           │
│                                                     │
│  ⏱ 6 min ETA     📏 2.3 km away                   │
│                                                     │
│  ┌────────┐  ┌──────────┐  ┌──────────┐           │
│  │  ICU   │  │ GENERAL  │  │  VENT    │           │
│  │  12    │  │   80     │  │   8      │           │
│  │ 🟢 OK  │  │ 🟢 OK    │  │ 🟢 OK   │           │
│  └────────┘  └──────────┘  └──────────┘           │
│                                                     │
│  Reliability: ████████░░  82%  🏅 GOLD            │
│                                    [ GET DIRECTIONS ]│
└─────────────────────────────────────────────────────┘
```

Card states:
- `🟢 Green glow` = beds available (icu > 5)
- `🟡 Amber glow` = low beds (1–5)
- `🔴 Red glow + "FULL" badge` = 0 beds
- Top-ranked card (#1) has a gold/platinum border glow

**RIGHT PANEL (40%) — Live Map:**
- Dark-themed map (OpenStreetMap / Google Maps dark style)
- Hospital markers: colored circles with rank number inside (#1, #2, #3)
- Pulsing animation on rank #1 marker
- User location: blue pulsing dot
- Clicking a marker highlights the card in left panel
- Route preview line drawn to selected hospital

---

### PAGE 3: HOSPITAL DETAIL (`/hospitals/[id]`)

**Purpose:** Deep dive on one hospital before navigating.

**Layout:**
- Hospital name + badge + live status top banner
- Tabs: `[ Overview ] [ Bed Availability ] [ Directions ] [ History ]`

**Overview Tab:**
- Contact info, address, phone (tap-to-call)
- Specializations: `Trauma | Cardiac | Pediatric | Maternity`
- Operating hours, emergency dept status

**Bed Availability Tab:**
- Large bed count display (monospace font, animated):
  ```
  ICU         GENERAL      VENTILATOR
  ┌───────┐   ┌─────────┐  ┌──────────┐
  │  12   │   │   80    │  │    8     │
  └───────┘   └─────────┘  └──────────┘
  ```
- Occupancy bar chart (visual %)
- Last updated timestamp

**Directions Tab:**
- Embedded map with route
- Step-by-step ETA breakdown
- Alternate route option

**History Tab:**
- Line chart of bed availability over last 24 hours
- Shows peak and low hours

---

### PAGE 4: ADMIN LOGIN (`/admin`)

**Purpose:** Secure entry for hospital admins.

**Layout:**
- Full-screen split: left = dark branding panel, right = login form
- Left panel: animated data stream background, TrueMedi logo, tagline "Hospital Command Access"
- Right panel: clean login form
  - Email input
  - Password input
  - `LOGIN TO DASHBOARD` button (red, full-width)
  - Subtle: `Unauthorized access is monitored and logged.`
- Failed login: red shake animation + error message

---

### PAGE 5: ADMIN DASHBOARD (`/admin/dashboard`)

**Purpose:** Hospital admin manages bed counts and monitors their performance.

**Layout (3-column dashboard):**

**TOP BAR:**
- Welcome: `Apollo Hospitals — Greams Road`
- Quick stats: `Last Update: 2 mins ago | Reliability Score: 82 | Streak: 14 days 🔥`
- Logout button

**LEFT SIDEBAR:**
- Navigation: Dashboard | Update Beds | Analytics | Achievements | Leaderboard
- Performance mini-card:
  ```
  Your Rank in Chennai: #4
  Weekly Consistency: 92%
  Alert Response: 100%
  ```

**MAIN CONTENT AREA:**

**Bed Update Panel:**
- Three number input spinners (styled like control panels):
  ```
  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
  │     ICU      │  │   GENERAL    │  │  VENTILATOR  │
  │  [ -  12 + ] │  │  [ -  80 + ] │  │  [ -   8 + ] │
  └──────────────┘  └──────────────┘  └──────────────┘
  ```
- `UPDATE BED COUNT` button — large, red, full-width
- Success state: green flash animation, "Updated successfully — reflected live"
- Last 5 updates log beneath

**Gamification Panel (right column):**
```
┌────────────────────────────────────┐
│   RELIABILITY SCORE                │
│   ████████░░  82 / 100             │
│   🏅 GOLD TIER                     │
├────────────────────────────────────┤
│   UPDATE STREAK                    │
│   🔥 14 Days Active                │
│   30-day goal: ██████████░░░ 82%   │
├────────────────────────────────────┤
│   ACHIEVEMENTS                     │
│   ✅ 7-Day Streak                  │
│   ✅ Zero Reporting Errors         │
│   🔒 1000 Emergency Acceptances    │
└────────────────────────────────────┘
```

---

### PAGE 6: ANALYTICS (`/admin/analytics`)

**Purpose:** Historical performance and occupancy data for the hospital admin.

**Layout:**
- Page header: `Apollo Hospitals — Analytics Dashboard`
- Date range selector: `7 Days | 30 Days | 90 Days`

**Charts (use clean dark-themed charts):**

1. **Bed Occupancy Over Time** — Area chart (3 lines: ICU, General, Ventilator)
   - X-axis: time, Y-axis: count
   - Colors: cyan, green, amber

2. **Daily Update Consistency** — Bar chart
   - Each bar = one day, color = on-time (green) or missed (red)

3. **Reliability Score Trend** — Line chart
   - Shows improvement over time

4. **Peak Hours Heatmap** — 7×24 grid
   - Shows which hours/days beds are most depleted

**Stat Cards Row (top):**
```
┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ AVG ICU FILL │ │ UPDATES MADE │ │ STREAK BEST  │ │ CITY RANK    │
│    76%       │ │   28/30 days │ │   21 days    │ │    #4        │
└──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘
```

---

### PAGE 7: ACHIEVEMENTS & LEADERBOARD (`/leaderboard`)

**Purpose:** Public gamification hub — hospital and community rankings.

**Layout (tabs):**

**Tab 1: Hospital Leaderboard**
```
🏆 CHENNAI HOSPITAL LEADERBOARD — WEEK 28, 2025

RANK  HOSPITAL                  SCORE   BADGE    STREAK
───────────────────────────────────────────────────────
 #1   Rajiv Gandhi Govt. Hosp.   96     PLATINUM  42d 🔥
 #2   Apollo Greams Road         91     PLATINUM  30d 🔥
 #3   MIOT International         87     GOLD      18d
 #4   Fortis Malar               82     GOLD      14d
 #5   Sri Ramachandra            74     SILVER     9d
```
- Animated rank-up/rank-down indicators (↑↓)
- Click to view hospital profile
- "Your hospital" highlighted in a glowing row

**Tab 2: Community Contributors**
```
🌟 TOP COMMUNITY CONTRIBUTORS

RANK  USER              POINTS   REPORTS   BADGE
─────────────────────────────────────────────────
 #1   Arjun R.           2,410     48      GUARDIAN
 #2   Priya M.           1,890     37      GUARDIAN
 #3   Karthik S.         1,240     24      CONTRIBUTOR
```

**Tab 3: City Impact Board**
- Big public metric cards:
  ```
  "🏥 123 Critical Patients Successfully Routed This Week"
  "⚡ Average Routing Time Reduced by 32%"
  "📉 City ICU Overload Reduced by 18%"
  "🌐 47 Hospitals Actively Reporting"
  ```

**Badge Showcase Section:**
- Visual grid of all available badges with lock/unlock state
- Hospitals: `Bronze → Silver → Gold → Platinum`
- Users: `Emergency Aware → Contributor → Community Guardian`

---

### PAGE 8: SYSTEM IMPACT / PUBLIC STATS (`/impact`)

**Purpose:** Showcase TrueMedi's real-world value. Used for demos, press, government pitches.

**Layout:**
- Full-screen hero: large animated counter: `"4,821 Emergency Decisions Supported"`
- Three-column impact metrics (animated count-up):
  - Hospitals Online: 47
  - Beds Tracked: 3,200+
  - Cities: 1
  - Avg Routing Time: 4.2 min

- City heatmap showing emergency density
- Testimonial strip (placeholder)
- "Partner With Us" CTA for hospitals

---

## SHARED COMPONENTS

### Navbar
- Logo: red cross icon + `TrueMedi` in Rajdhani bold
- Links: `Find Hospitals | Leaderboard | Impact | Admin →`
- Live indicator dot (pulsing green): `● System Live`
- Mobile: hamburger menu

### Footer
- Minimal, dark
- `TrueMedi © 2025 | Built for emergencies | Not for commercial use`
- Links: About | Contact | Admin Portal

### BedStatusBadge Component
```
┌────────┐       ┌────────┐       ┌────────┐
│  ICU   │       │  ICU   │       │  ICU   │
│  12    │       │   2    │       │   0    │
│ ●GREEN │       │ ●AMBER │       │ ● RED  │
└────────┘       └────────┘       └────────┘
(>5 beds)       (1-5 beds)      (0 beds / FULL)
```

### RankBadge Component
- #1: Gold shimmer border + trophy emoji
- #2: Silver border
- #3: Bronze border
- #4+: Subtle gray border
- All: monospace rank number, military font

### ReliabilityScore Component
- Circular progress ring (SVG)
- Color: `<50 red`, `50-70 amber`, `70-90 gold`, `90+ cyan`
- Badge label below the ring

### LivePulse Indicator
- Small colored dot with CSS animation `pulse`
- Green = live and updating
- Yellow = stale data (>5 min old)
- Red = offline / no response

---

## ANIMATIONS & INTERACTIONS

1. **Sonar Pulse** — Homepage background: concentric circle ripple from center
2. **Count-Up Numbers** — All stats animate from 0 to value on page load
3. **Card Hover** — Hospital cards: subtle lift + border glow brightens
4. **Rank #1 Pulse** — Top-ranked hospital card has a slow gold pulse border
5. **Bed Update Success** — Green flash + checkmark overlay on success
6. **Data Refresh Tick** — Small spinner/pulse on "Last updated" when refreshing
7. **Streak Fire** — 🔥 icon has a subtle orange flicker animation
8. **Overload Alert** — Cards with 0 beds across all types: full red glow + "FULL" stamp
9. **Login Shake** — Wrong credentials: form shakes horizontally
10. **Achievement Unlock** — Notification banner slides in from top-right with badge

---

## RESPONSIVE BEHAVIOR

- Desktop (1280px+): Full split layouts, sidebar visible
- Tablet (768px): Stack columns, map becomes collapsible
- Mobile (375px): Single column, map hidden by default, CTA button sticky at bottom
- Emergency CTA `FIND BEDS` always visible on mobile as floating button

---

## TECH STACK

- **Framework:** Next.js 14 (App Router)
- **Styling:** Tailwind CSS
- **Charts:** Recharts (dark theme)
- **Maps:** Leaflet.js + OpenStreetMap OR Google Maps dark style
- **Animations:** Framer Motion OR CSS keyframes
- **Icons:** Lucide React
- **Fonts:** Google Fonts — Rajdhani, JetBrains Mono, DM Sans

---

## TONE REMINDERS FOR STITCH

- This is NOT a playful health app. It is a command-center tool.
- Every second matters — no decorative clutter that slows cognition
- Gamification must feel like military/professional recognition — NOT like a game
- Dark theme is mandatory — people use this in hospitals, ambulances, night shifts
- Numbers must be LARGE and instantly readable — this is emergency information
- Red = danger/full, Green = safe/available, Cyan = interactive/primary action
