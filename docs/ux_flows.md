# UX Flows, Wireframes & Interaction Design (Phase 0)

**Target Users:** Indian Farmers (low-end smartphones, 360px viewport, intermittent 3G, vernacular literacy), Agricultural Officers, Administrators.  
**Core Usability Objective:** A first-time farmer can complete core tasks without training or external help.

---

## 1. Ergonomic & Accessibility Baseline

1. **Touch Targets**: All buttons, chips, tabs, and input controls maintain a minimum bounding box of **$44 \times 44\text{ px}$** (exceeding WCAG 2.1 AA requirements).
2. **Typography**: Base typography starts at **$16\text{ px}$** (`text-base`) for body prose to avoid squinting on low-density displays; form labels use bold $14\text{ px}$ with uppercase tracking.
3. **Contrast**: Text contrast ratios meet or exceed $4.5:1$ against backgrounds; color is **never** used as the sole conveyor of information (all badges pair color with text and icons).
4. **Adaptive Navigation**:
   - **Mobile Viewport ($< 768\text{ px}$)**: Sticky Bottom Navigation Bar (Home, Farms, Crops, Weather, More) + Sticky Top Bar (Farm/Plot Switcher, Notification Bell).
   - **Desktop Viewport ($\ge 768\text{ px}$)**: Collapsible Left Sidebar + Sticky Top Header with Breadcrumbs.

---

## 2. First-Login Guided Onboarding Wizard

When a farmer logs in for the first time (`hasCompletedOnboarding: false`), the application launches a frictionless 3-step setup wizard:

```
┌────────────────────────────────────────────────────────┐
│  🌱 Welcome to Smart Agriculture Setup                 │
│  [● Step 1: Farm] ─── [○ Step 2: Plot] ─── [○ Step 3]  │
├────────────────────────────────────────────────────────┤
│  Step 1 of 3: Where is your agricultural land?         │
│                                                        │
│  Farm Name: [ e.g. Ramesh North Field            ]     │
│  Total Area: [ 5.0     ] Unit: [ Acres (ac) ▼    ]     │
│                                                        │
│  📍 Location on Map:                                   │
│  ┌──────────────────────────────────────────────────┐  │
│  │  [ Leaflet Map showing India ]                   │  │
│  │  📍 Pin placed at current location               │  │
│  │  [ 🎯 Use My Current GPS Location ]              │  │
│  └──────────────────────────────────────────────────┘  │
│                                                        │
│  [ Save & Add Land Plot ]        [ Skip for Now ➔ ]    │
└────────────────────────────────────────────────────────┘
```

- **Step 1: Register Farm**: Name, Total Area + Unit selector, GPS Pin with "Use My Current GPS Location" button.
- **Step 2: Add First Plot**: Name, Plot Code (e.g. `P-01`), Area, Soil Texture dropdown.
- **Step 3: First Activity**: Farmer selects either:
  - Option A: *Enter Soil Test Record* (or laboratory card).
  - Option B: *Start a Crop Cycle* (Wheat, Paddy, Mustard, etc.).
- **Skip & Resume**: Clicking "Skip for now" immediately redirects to the dashboard with an actionable **"Setup Progress: 33%"** checklist widget displaying the remaining steps.

---

## 3. "Quick Add" Mobile Floating Action Button (FAB) Flow

To satisfy the acceptance requirement: **"Logging an irrigation or fertilizer event takes $\le 3$ taps from dashboard"**:

```
[ Dashboard ] ──── Tap 1 ────> [ Bottom Sheet ] ──── Tap 2 ────> [ Mini Log Form ] ──── Tap 3 ────> [ Success Toast ]
(Floating Action Button)         ┌──────────────────┐             ┌─────────────────────┐              "Irrigation recorded!"
                                 │ 💧 Water Applied │             │ Plot: Plot A-1      │              (<= 3 taps total)
                                 │ 🌿 Fertilizer    │             │ Liters: [ 4500 L  ] │
                                 │ ⚠️ Crop Problem  │             │ Method: [ Drip ▼  ] │
                                 └──────────────────┘             │ [ Quick Save Log  ] │
                                                                  └─────────────────────┘
```

1. **Tap 1 (FAB)**: User taps large floating `+` button in bottom right corner. A modal bottom-sheet slides up displaying 3 clear action tiles:
   - 💧 **Log Irrigation** (Water applied)
   - 🌿 **Log Fertilizer** (Nutrient applied)
   - ⚠️ **Report Crop Health Issue** (Pest/Yellowing)
2. **Tap 2 (Pre-filled Dialog)**: If a plot is already active in the global switcher, it is pre-selected. Input has quick chips (e.g. `1000 L`, `2500 L`, `5000 L` or `Drip`, `Sprinkler`, `Flood`).
3. **Tap 3 (Confirm)**: Tapping "Save Log" instantly records the event, triggers optimistic UI update, displays a green success toast with an "Undo" option, and closes.

---

## 4. Multi-Step Form Usability & Error Prevention

1. **Inline Plain-Language Validation**:
   - Field validations trigger on blur and as the user types.
   - Replaces technical jargon with clear farmer-friendly guidance:
     - ❌ *Invalid Float Range [0.0, 14.0]* $\rightarrow$ ✅ *"Soil pH is normally between 3.5 and 9.5. Please check your soil test card value."*
     - ❌ *Foreign key violation plotId* $\rightarrow$ ✅ *"Please select which land plot this crop was sown on."*
2. **"What is this?" Educational Tooltips**:
   - Beside technical parameters (pH, EC, Organic Carbon, Available Nitrogen), a `(?) What is this?` tap icon triggers a 1-sentence explanation:
     - *Electrical Conductivity (EC)*: *"Measures salt levels in your soil. Too much salt prevents roots from drinking water."*
     - *Organic Carbon (OC)*: *"Indicates soil natural fertility and moisture-holding capacity."*
3. **Draft Autosave & Resilience**:
   - As the farmer types, the form state serializes to browser local draft storage every 3 seconds.
   - If the battery dies or phone receives an incoming call, returning to the page shows: *"Restored unsaved draft from 2:15 PM"*.
4. **Double-Submit Prevention**:
   - Submit buttons automatically disable and display a spinner while the HTTP mutation is pending.

---

## 5. Offline Experience & Low-Bandwidth States

```mermaid
stateDiagram-v2
    [*] --> Online
    Online --> Offline : Connection Lost
    Offline --> OfflineQueue : User Logs Irrigation/Fertilizer
    OfflineQueue --> OfflineQueue : Serialized to Local Storage
    OfflineQueue --> Syncing : Network Restored
    Syncing --> Online : Queue Reconciled & Badges Cleared
```

1. **Persistent Offline Badge**: When offline, a non-intrusive yellow pill appears in the top navigation: `📶 Offline Mode • Changes saved locally`.
2. **Sync Badge**: When pending logs exist in storage, a badge indicates `Pending Sync: 2 logs`.
3. **Automatic Synchronization**: On window reconnection, the offline queue fires sequential POST requests to the backend, alerts the user upon successful sync, and updates dashboard charts.
4. **Empty States with Direct Actions**: No screen is left blank. Empty tables display an illustrated icon, a friendly explanation, and a single prominent call-to-action button (e.g., *"No soil tests recorded yet. Add your first laboratory soil test"*).
