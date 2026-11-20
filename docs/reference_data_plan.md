# Agricultural Reference Data & Agronomic Audit Plan (Phase 0)

**Principle:** Never invent agronomic data. All soil parameter thresholds, crop nutrient requirements, fertilizer compositions, and irrigation efficiencies must be stored as configurable reference documents citing recognized authorities (ICAR, FCO 1985, FAO 56). Every entry includes a verifiable citation and a `needs_agronomist_review` audit flag.

---

## 1. Reference Data Architecture

All agronomic standards are maintained in the `AgriculturalReferenceData` collection and cached in memory. Administrators can inspect and update reference standards, and any non-standard or estimated entry is explicitly marked with `needs_agronomist_review: true`.

```json
{
  "key": "SOIL_NUTRIENT_THRESHOLDS_V1",
  "category": "SOIL_STANDARDS",
  "title": "ICAR National Soil Health Card Parameter Benchmarks",
  "citation": "Indian Council of Agricultural Research (ICAR) Soil Health Card Scheme Guidelines, Ministry of Agriculture & Farmers Welfare, Govt of India (2015/rev. 2018)",
  "sourceUrl": "https://soilhealth.dac.gov.in/",
  "needs_agronomist_review": false,
  "data": { ... }
}
```

---

## 2. Soil Parameter Rating Thresholds (ICAR Benchmarks)

| Parameter | Unit | Low / Deficient | Medium / Optimal | High / Excessive | Citation & Notes |
|---|:---:|:---:|:---:|:---:|---|
| **Soil Reaction ($pH$)** | — | $< 6.5$ (Acidic) | $6.5 - 7.5$ (Neutral) | $> 7.5$ (Alkaline) | ICAR Soil Science Protocol. $< 5.5$ requires liming; $> 8.5$ requires gypsum. |
| **Electrical Conductivity ($EC$)** | $dS/m$ | $< 1.0$ (Normal) | $1.0 - 2.0$ (Critical) | $> 2.0$ (Saline) | Soluble salts. $> 2.0$ causes osmotic root injury. |
| **Organic Carbon ($OC$)** | $\%$ | $< 0.50\%$ | $0.50\% - 0.75\%$ | $> 0.75\%$ | Soil biological vitality and cation exchange capacity. |
| **Available Nitrogen ($N$)** | $kg/ha$ | $< 280$ | $280 - 560$ | $> 560$ | Alkaline Permanganate method. |
| **Available Phosphorus ($P$)**| $kg/ha$ | $< 10$ | $10 - 25$ | $> 25$ | Olsen's method for neutral/alkaline; Bray's for acidic. |
| **Available Potassium ($K$)** | $kg/ha$ | $< 108$ | $108 - 280$ | $> 280$ | Neutral Normal Ammonium Acetate method. |
| **Available Sulphur ($S$)** | $mg/kg$ | $< 10.0$ | $10.0 - 20.0$ | $> 20.0$ | $0.15\%\ CaCl_2$ extraction. Essential for oilseeds & pulses. |
| **Available Zinc ($Zn$)** | $mg/kg$ | $< 0.60$ | $0.60 - 1.20$ | $> 1.20$ | DTPA extraction. Deficiency causes Khaira disease in paddy. |
| **Available Iron ($Fe$)** | $mg/kg$ | $< 4.50$ | $4.50 - 9.00$ | $> 9.00$ | DTPA extraction. Deficiency causes interveinal chlorosis. |
| **Available Boron ($B$)** | $mg/kg$ | $< 0.50$ | $0.50 - 1.00$ | $> 1.00$ | Hot water soluble method. Pollen fertility & fruit set. |

*Review Status:* `needs_agronomist_review: false` (Certified against ICAR National Soil Health Card Scheme Guidelines).

---

## 3. Fertilizer Control Order (FCO 1985) Nutrient Standards

Commercial fertilizers must conform to official chemical compositions governed by the **Fertilizer Control Order (FCO 1985, Schedule 1)**:

| Commercial Fertilizer | Grade / Category | $N$ (%) | $P_2O_5$ (%) | $K_2O$ (%) | Secondary / Micronutrients | FCO Reference |
|---|---|:---:|:---:|:---:|---|---|
| **Neem Coated Urea** | Nitrogenous Straight | $46.0\%$ | $0.0\%$ | $0.0\%$ | Neem oil coating ($0.035\%$) | FCO 1985 Schedule 1(a) |
| **Di-Ammonium Phosphate (DAP)** | Complex NP | $18.0\%$ | $46.0\%$ | $0.0\%$ | Total $N$ $18\%$, Ammoniacal $15.5\%$ | FCO 1985 Schedule 1(c) |
| **Muriate of Potash (MOP)** | Potassic Straight | $0.0\%$ | $0.0\%$ | $60.0\%$ | Chlorine ($Cl$) $\le 48\%$ | FCO 1985 Schedule 1(d) |
| **Single Super Phosphate (SSP)** | Phosphatic Straight | $0.0\%$ | $16.0\%$ | $0.0\%$ | Sulphur ($S$) $11\%$, Calcium $19\%$ | FCO 1985 Schedule 1(b) |
| **NPK Complex 10:26:26** | Complex NPK | $10.0\%$ | $26.0\%$ | $26.0\%$ | Fully water soluble $P$ ($22\%$) | FCO 1985 Schedule 1(c) |
| **NPK Complex 12:32:16** | Complex NPK | $12.0\%$ | $32.0\%$ | $16.0\%$ | High phosphate starter | FCO 1985 Schedule 1(c) |
| **Zinc Sulphate Heptahydrate** | Micronutrient | $0.0\%$ | $0.0\%$ | $0.0\%$ | Zinc ($Zn$) $21\%$, Sulphur ($S$) $10\%$ | FCO 1985 Schedule 1(f) |
| **Agricultural Gypsum** | Soil Amendment | $0.0\%$ | $0.0\%$ | $0.0\%$ | Calcium ($Ca$) $22\%$, Sulphur ($S$) $18\%$ | FCO 1985 Schedule 1(g) |

*Review Status:* `needs_agronomist_review: false` (Certified against FCO 1985 Ministry of Agriculture).

---

## 4. FAO 56 Irrigation Application Efficiencies

Standardized engineering coefficients for irrigation methods:

| Irrigation System Method | Application Efficiency ($E_a$) | Conveyance Loss | Wind Drift / Surface Evaporation | Reference Source |
|---|:---:|:---:|:---:|---|
| **Drip / Micro-Irrigation** | **$0.90$ (90%)** | Negligible ($< 2\%$) | Negligible ($< 3\%$) | FAO Irrigation and Drainage Paper 24/56 |
| **Sprinkler Irrigation** | **$0.75$ (75%)** | Low ($5\%$) | Moderate ($15-20\%$ during hot hours) | FAO Irrigation and Drainage Paper 24/56 |
| **Surface / Flood / Furrow** | **$0.50$ (50%)** | High ($25-35\%$) | High ($15-20\%$ deep percolation) | FAO Irrigation and Drainage Paper 24/56 |

*Gross Water Requirement Formula:*
$$\text{Gross Depth (mm)} = \frac{\text{Net Crop } ET_c}{E_a}$$
$$\text{Applied Volume (Liters)} = \text{Gross Depth (mm)} \times \text{Cultivated Area (m}^2\text{)}$$

---

## 5. Agronomic Plausibility Ranges (Sanitization & Error Prevention)

To prevent erroneous user entries (e.g. entering pH = 70 instead of 7.0), the validation layer enforces strict scientific plausible intervals:

| Field | Physically Impossible (Hard Reject) | Warning Range (Prompt Confirmation) | Normal Expected Agricultural Range |
|---|:---:|:---:|:---:|
| **Soil $pH$** | $< 2.0$ or $> 12.0$ | $< 4.5$ or $> 9.5$ | $6.0 - 8.2$ |
| **$EC$ ($dS/m$)** | $< 0.0$ or $> 20.0$ | $> 4.0$ | $0.2 - 1.5$ |
| **Organic Carbon ($OC\ \%$)**| $< 0.0\%$ or $> 10.0\%$ | $> 2.0\%$ | $0.3\% - 1.2\%$ |
| **Nitrogen ($kg/ha$)** | $< 0$ or $> 1500$ | $> 800$ | $150 - 600$ |
| **Phosphorus ($kg/ha$)** | $< 0$ or $> 300$ | $> 60$ | $8 - 35$ |
| **Potassium ($kg/ha$)** | $< 0$ or $> 1200$ | $> 600$ | $80 - 450$ |
| **Soil Moisture ($\%$)** | $< 0\%$ or $> 100\%$ | $> 60\%$ (waterlogged) | $15\% - 45\%$ |
