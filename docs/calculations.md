# Agricultural Calculations & Formulas (Phase 0)

Every agronomic formula utilized within the system is documented below with its scientific citation, mathematical derivation, and a verified hand-calculated example.

---

## 1. Centralized Unit Conversions

### 1.1 Land Area Conversions
- **Base SI Canonical Unit:** **Hectare ($ha$)**
- **Definitions:**
  - $1\text{ Hectare} = 10,000\text{ m}^2$
  - $1\text{ Acre} = 4,046.8564224\text{ m}^2 = 0.40468564224\text{ ha}$
  - $1\text{ Guntha} = \frac{1}{40}\text{ Acre} = 101.17141\text{ m}^2 = 0.010117141\text{ ha}$
  - $1\text{ Bigha (Standard)} = 1,618.74\text{ m}^2 = 0.161874\text{ ha}$ ($1\text{ ha} \approx 6.177\text{ Bighas}$)

**Worked Example:**  
A farmer enters $2.5\text{ Acres}$:
$$\text{Area in Hectares} = 2.5 \times 0.40468564 = 1.011714\text{ ha}$$
$$\text{Display in Gunthas} = 2.5 \times 40 = 100\text{ Gunthas}$$

---

### 1.2 Mass & Yield Conversions
- **Base SI Canonical Unit:** **Kilogram ($kg$)**
- **Definitions:**
  - $1\text{ Quintal } (q) = 100\text{ kg}$
  - $1\text{ Metric Tonne } (t) = 1,000\text{ kg} = 10\text{ Quintals}$

**Worked Example:**  
Yield of $18.5\text{ Quintals/Acre}$:
$$\text{Yield in kg/Acre} = 18.5 \times 100 = 1,850\text{ kg/Acre}$$
$$\text{Yield in kg/ha} = \frac{1,850}{0.40468564} = 4,571.45\text{ kg/ha} = 45.71\text{ q/ha}$$

---

### 1.3 Irrigation Water Depth to Liters Conversion
- **Base SI Canonical Unit:** **Liters ($L$)**
- **Definitions:**
  - $1\text{ mm}$ of depth applied over $1\text{ m}^2 = 1\text{ Liter}$
  - $1\text{ mm}$ over $1\text{ Hectare } (10,000\text{ m}^2) = 10,000\text{ Liters } (10\text{ m}^3)$
  - $1\text{ mm}$ over $1\text{ Acre } (4,046.86\text{ m}^2) = 4,046.86\text{ Liters } (4.05\text{ m}^3)$

$$\text{Volume (Liters)} = \text{Depth (mm)} \times \text{Area (m}^2\text{)}$$

**Worked Example:**  
Applying $25\text{ mm}$ irrigation depth on a $1.5\text{ Acre}$ plot:
$$\text{Area in m}^2 = 1.5 \times 4,046.8564 = 6,070.28\text{ m}^2$$
$$\text{Volume in Liters} = 25\text{ mm} \times 6,070.28\text{ m}^2 = 151,757.1\text{ Liters } (\approx 151.76\text{ m}^3)$$

---

## 2. Soil Health Index (SHI, 0–100) Formulation

**Citation:** *ICAR-Indian Institute of Soil Science (IISS) Multi-Parameter Soil Quality Indexing Framework & National Soil Health Card Scheme Guidelines.*

The Soil Health Index is a weighted composite score evaluating parameters against optimal agronomic ranges:
$$\text{SHI} = \sum_{i=1}^{n} (W_i \times S_i)$$

Where:
- $W_i$ is the normalized weight of parameter $i$ ($\sum W_i = 1.0$).
- $S_i \in [0, 100]$ is the calibrated sub-score for parameter $i$.

### Weights Distribution
- Soil Reaction ($pH$): $W = 0.20$
- Organic Carbon ($OC$): $W = 0.25$
- Available Nitrogen ($N$): $W = 0.20$
- Available Phosphorus ($P$): $W = 0.15$
- Available Potassium ($K$): $W = 0.10$
- Electrical Conductivity ($EC$): $W = 0.10$

### Sub-Score Evaluation Functions ($S_i$)
1. **$pH$ Sub-score ($S_{pH}$)**:
   - Optimal range: $6.5 \le pH \le 7.5 \implies S = 100$
   - Slightly Acidic / Alkaline: $6.0 \le pH < 6.5$ or $7.5 < pH \le 8.2 \implies S = 80$
   - Moderately Acidic / Alkaline: $5.5 \le pH < 6.0$ or $8.2 < pH \le 8.8 \implies S = 50$
   - Severely Acidic / Alkaline: $pH < 5.5$ or $pH > 8.8 \implies S = 20$
2. **Organic Carbon Sub-score ($S_{OC}$)**:
   - High ($> 0.75\%$) $\implies S = 100$
   - Medium ($0.50\% \le OC \le 0.75\%$) $\implies S = 75$
   - Low ($< 0.50\%$) $\implies S = 35$
3. **Available Nitrogen Sub-score ($S_N$)**:
   - Optimal ($> 280\text{ kg/ha}$) $\implies S = 100$ (capped at $560$)
   - Low ($< 280\text{ kg/ha}$) $\implies S = \max(20, \frac{N}{280} \times 80)$
4. **Available Phosphorus Sub-score ($S_P$)**:
   - Optimal ($10 \le P \le 25\text{ kg/ha}$) $\implies S = 100$
   - Low ($< 10\text{ kg/ha}$) $\implies S = \max(20, \frac{P}{10} \times 70)$
   - High ($> 25\text{ kg/ha}$) $\implies S = 90$
5. **Available Potassium Sub-score ($S_K$)**:
   - Optimal ($108 \le K \le 280\text{ kg/ha}$) $\implies S = 100$
   - Low ($< 108\text{ kg/ha}$) $\implies S = \max(20, \frac{K}{108} \times 70)$
   - High ($> 280\text{ kg/ha}$) $\implies S = 90$
6. **Electrical Conductivity Sub-score ($S_{EC}$)**:
   - Normal ($< 1.0\text{ dS/m}$) $\implies S = 100$
   - Critical ($1.0 \le EC \le 2.0\text{ dS/m}$) $\implies S = 50$
   - Saline ($> 2.0\text{ dS/m}$) $\implies S = 15$

**Worked Hand-Calculation:**  
Soil sample inputs:
- $pH = 6.8$ ($S = 100$)
- $OC = 0.58\%$ ($S = 75$)
- $N = 210\text{ kg/ha}$ ($S = \frac{210}{280} \times 80 = 60$)
- $P = 14.5\text{ kg/ha}$ ($S = 100$)
- $K = 180\text{ kg/ha}$ ($S = 100$)
- $EC = 0.42\text{ dS/m}$ ($S = 100$)

$$\text{SHI} = (0.20 \times 100) + (0.25 \times 75) + (0.20 \times 60) + (0.15 \times 100) + (0.10 \times 100) + (0.10 \times 100)$$
$$\text{SHI} = 20.0 + 18.75 + 12.0 + 15.0 + 10.0 + 10.0 = 85.75 \implies \mathbf{86/100} \text{ (Optimal)}$$

---

## 3. Soil Test Crop Response (STCR) Targeted Yield Fertilizer Equations

**Citation:** *All India Coordinated Research Project on Soil Test Crop Response (AICRP-STCR), ICAR.*

Targeted yield equations relate the nutrient requirement of the crop to the soil nutrient contribution and fertilizer nutrient efficiency:
$$\text{Fertilizer } N\text{ (kg/ha)} = (T \times F_N) - (ST_N \times CS_N)$$
$$\text{Fertilizer } P_2O_5\text{ (kg/ha)} = (T \times F_P) - (ST_P \times CS_P)$$
$$\text{Fertilizer } K_2O\text{ (kg/ha)} = (T \times F_K) - (ST_K \times CS_K)$$

Where:
- $T$: Target grain yield in Quintals/ha ($q/ha$).
- $F_N, F_P, F_K$: Fertilizer nutrient factors (kg nutrient needed per quintal grain).
- $ST_N, ST_P, ST_K$: Soil test values ($kg/ha$).
- $CS_N, CS_P, CS_K$: Soil nutrient contribution efficiency fraction.

### Wheat Coefficients (Alluvial Inceptisols):
- $F_N = 4.40$, $CS_N = 0.40$
- $F_P = 3.20$, $CS_P = 0.65$
- $F_K = 2.80$, $CS_K = 0.25$

**Worked Hand-Calculation:**  
- Target Yield $T = 45\text{ q/ha}$
- Soil Test: $N = 180\text{ kg/ha}$, $P = 12\text{ kg/ha}$, $K = 150\text{ kg/ha}$

1. Net Nutrient Deficits:
   $$\text{Req } N = (45 \times 4.40) - (180 \times 0.40) = 198.0 - 72.0 = 126.0\text{ kg } N/\text{ha}$$
   $$\text{Req } P_2O_5 = (45 \times 3.20) - (12 \times 0.65) = 144.0 - 7.8 = 136.2\text{ kg } P_2O_5/\text{ha}$$
   $$\text{Req } K_2O = (45 \times 2.80) - (150 \times 0.25) = 126.0 - 37.5 = 88.5\text{ kg } K_2O/\text{ha}$$

2. Commercial Fertilizer Conversion (FCO 1985):
   - **Di-Ammonium Phosphate (DAP: 18% N, 46% $P_2O_5$)** applied to meet Phosphorus:
     $$\text{DAP Required} = \frac{136.2}{0.46} = 296.09\text{ kg DAP/ha}$$
     *Nitrogen supplied by DAP:* $296.09 \times 0.18 = 53.30\text{ kg } N$
   - Remaining Nitrogen Deficit:
     $$\text{Remaining } N = 126.0 - 53.30 = 72.70\text{ kg } N/\text{ha}$$
   - **Neem Coated Urea (46% N)** to fulfill balance:
     $$\text{Urea Required} = \frac{72.70}{0.46} = 158.04\text{ kg Urea/ha}$$
   - **Muriate of Potash (MOP: 60% $K_2O$)**:
     $$\text{MOP Required} = \frac{88.5}{0.60} = 147.50\text{ kg MOP/ha}$$

---

## 4. FAO 56 Evapotranspiration & Irrigation Dosing

**Citation:** *FAO Irrigation and Drainage Paper No. 56: Crop Evapotranspiration (Guidelines for computing crop water requirements).*

$$\text{Net Crop Water Requirement } ET_c = ET_0 \times K_c$$
$$\text{Gross Irrigation Depth (mm)} = \frac{ET_c - P_{\text{eff}}}{E_a}$$
$$\text{Volume (Liters)} = \text{Gross Depth (mm)} \times \text{Plot Area (m}^2\text{)}$$

Where:
- $ET_0$: Reference evapotranspiration from Open-Meteo ($mm/day$).
- $K_c$: Crop coefficient for current phenological stage.
- $P_{\text{eff}}$: Effective rainfall ($mm$).
- $E_a$: Application efficiency ($0.90$ Drip, $0.75$ Sprinkler, $0.50$ Flood).

**Worked Hand-Calculation:**  
- Crop: Wheat at Flowering stage ($K_c = 1.15$)
- Reference $ET_0 = 4.2\text{ mm/day}$
- Effective Rain $P_{\text{eff}} = 0\text{ mm}$
- Plot Area: $1.0\text{ Acre} = 4,046.86\text{ m}^2$
- Irrigation Method: Drip ($E_a = 0.90$)

$$\text{Net } ET_c = 4.2 \times 1.15 = 4.83\text{ mm/day}$$
$$\text{Gross Depth for 3-day interval} = \frac{4.83 \times 3}{0.90} = \frac{14.49}{0.90} = 16.10\text{ mm}$$
$$\text{Gross Volume} = 16.10\text{ mm} \times 4,046.86\text{ m}^2 = 65,154.4\text{ Liters } (\approx 65.15\text{ m}^3)$$

---

## 5. Soil Amendment Dosing (Lime and Gypsum)

### 5.1 Acidic Soil Amendment (Lime Requirement)
**Citation:** *ICAR Handbook of Agriculture & TNAU Agritech Portal.*  
For soils with $pH < 6.0$, Agricultural Lime ($CaCO_3$, 100% neutralizing value equivalent) is required to raise $pH$ to $6.5$:
$$\text{Lime Dose (kg/ha)} = (6.5 - pH) \times 1,200 \times \text{Texture Factor}$$
*Where Texture Factor: Sandy = $0.8$, Loam = $1.0$, Clay = $1.3$.*

**Worked Example:**  
Soil $pH = 5.2$, Sandy Loam ($Factor = 0.9$):
$$\text{Lime Dose} = (6.5 - 5.2) \times 1,200 \times 0.9 = 1.3 \times 1,080 = 1,404\text{ kg Lime/ha}$$

### 5.2 Sodic / Alkali Soil Amendment (Gypsum Requirement)
**Citation:** *ICAR-Central Soil Salinity Research Institute (CSSRI) Guidelines.*  
For soils with $pH > 8.5$ or Exchangeable Sodium Percentage ($ESP > 15$):
$$\text{Gypsum Dose (kg/ha)} = (pH - 7.5) \times 1,500$$

**Worked Example:**  
Soil $pH = 8.8$:
$$\text{Gypsum Dose} = (8.8 - 7.5) \times 1,500 = 1.3 \times 1,500 = 1,950\text{ kg Gypsum/ha}$$
