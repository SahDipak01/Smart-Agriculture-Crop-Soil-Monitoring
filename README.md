# 🌱 Smart Agriculture Crop & Soil Monitoring System

> **Live Application:** https://frontend-web-production-2a457359.up.railway.app  
> **Live Backend API Health:** https://backend-api-production-010043c7.up.railway.app/api/v1/health  
> **GitHub Repository:** https://github.com/SahDipak01/Smart-Agriculture-Crop-Soil-Monitoring

A scalable, reliable, and real-world agricultural technology platform built on the **MERN Stack** (MongoDB, Express.js, React.js, Node.js) with Tailwind CSS, Leaflet OpenStreetMap GIS, and Recharts.

Designed strictly in accordance with **ICAR (Indian Council of Agricultural Research)** Soil Health Card standards, **FAO (Food and Agriculture Organization)** irrigation protocols, and the **Fertilizer Control Order (FCO, 1985)**.

---

## 🌾 Core Agricultural Purpose & Real-World Utility

Unlike generic CRUD apps, this system addresses critical agronomic challenges faced by agricultural producers and extension workers:

1. **Unbalanced Fertilizer Application & Soil Degradation**: Over-application of Urea leads to nitrogen leaching and groundwater pollution. Our STCR (Soil Test Crop Response) calculation engine prescribes precise, targeted N-P-K doses based on soil test deficits and crop yield goals.
2. **Irrigation Inefficiencies**: Water wastage through flood irrigation is curtailed through volumetric calculations factoring in crop growth stage, crop coefficient ($K_c$), and application efficiency ($E_a$).
3. **Pest & Pathogen Surveillance**: Distinct separation between farmer-observed foliar symptoms and certified clinical diagnoses issued by verified Agricultural Officers.
4. **Transparent Agrometeorology**: Live weather metrics and 7-day agricultural forecasts powered by the open-access Open-Meteo API, with explicit fallbacks and no fabricated readings.
5. **Multi-Plot GIS Farm Management**: Farmers can manage multiple agricultural holdings and distinct soil sub-plots with interactive GPS pinning on OpenStreetMap.

---

## 🏗️ System Architecture

```
┌────────────────────────────────────────────────────────────────────────┐
│                          PRESENTATION TIER                             │
│       React 18 + Vite + Tailwind CSS + Lucide Icons + Recharts         │
│          Leaflet OpenStreetMap GIS + jsPDF Report Generation           │
└───────────────────────────────────▲────────────────────────────────────┘
                                    │ JSON / REST API (JWT Bearer)
┌───────────────────────────────────▼────────────────────────────────────┐
│                          APPLICATION TIER                              │
│       Node.js (v24) + Express.js Centralized Routing (/api/v1)         │
│   ┌────────────────────────────────────────────────────────────────┐   │
│   │ Middleware: JWT Auth • RBAC • Input Validation • Error Handler │   │
│   └────────────────────────────────────────────────────────────────┘   │
│   ┌────────────────────────────────────────────────────────────────┐   │
│   │ Agronomic Engines:                                             │   │
│   │ • STCR Targeted Yield Fertilizer Engine                        │   │
│   │ • Multi-Factor Soil Health Index (SHI, 0-100)                  │   │
│   │ • FAO Irrigation Volume & Water Requirement Engine             │   │
│   │ • Rule-Based Advisory Generator (Transparent ICAR Rules)       │   │
│   │ • Open-Meteo Agrometeorology Connector                         │   │
│   └────────────────────────────────────────────────────────────────┘   │
└───────────────────────────────────▲────────────────────────────────────┘
                                    │ Mongoose ODM (16 Collections)
┌───────────────────────────────────▼────────────────────────────────────┐
│                            DATA TIER                                   │
│    MongoDB Database / In-Memory Memory Server Resilient Fallback       │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 👥 User Roles & Access Control Matrix (RBAC)

| Capability / Module | 👨‍🌾 Farmer | 🧑‍💼 Agricultural Officer | 🛡️ Administrator |
|---|:---:|:---:|:---:|
| **Public Registration** | Direct | Requires Admin Approval | Blocked (Protected) |
| **Manage Multiple Farms & Plots** | Full (Own Farms) | Read Assigned | System-wide View |
| **Record Soil Tests** | Submit Tests | Review & Certify | View All |
| **Issue Clinical Diagnoses** | Report Symptoms | Prescribe Diagnosis | System-wide View |
| **Fertilizer & Irrigation Tracker** | Full Log | View Assigned | Platform Aggregates |
| **Rule-Based Advisories** | View Recommendations | Augment Advice | Manage Rule Engine |
| **Farmer Consultations** | Inquire & Message | Reply & Prescribe | Supervise |
| **Officer Approvals** | ❌ | ❌ | Approve / Reject |
| **User Status (Suspend/Activate)** | ❌ | ❌ | Full RBAC Control |
| **Immutable Audit Logs** | ❌ | ❌ | Full Access |

---

## 🧪 Scientific Formulas & Agronomic Formulations

### 1. Soil Health Index (SHI, 0–100)
A weighted composite index assessing soil fertility based on ICAR Soil Science benchmarks:
$$\text{SHI} = (W_{pH} \times S_{pH}) + (W_{OC} \times S_{OC}) + (W_N \times S_N) + (W_P \times S_P) + (W_K \times S_K) + (W_{EC} \times S_{EC})$$

- **Weights**: pH ($0.20$), Organic Carbon ($0.25$), Available N ($0.20$), Available P ($0.15$), Available K ($0.10$), Electrical Conductivity ($0.10$).
- **Rating Classification**:
  - $\ge 80$: **Optimal Fertility** (Balanced nutrient reserve)
  - $60 - 79$: **Moderate Fertility** (Targeted amendments recommended)
  - $< 60$: **Degraded / High Attention** (Corrective action required)

### 2. Soil Test Crop Response (STCR) Fertilizer Equations
Precision fertilizer application tailored to target yield goals:
$$\text{Fertilizer Dose } N \text{ (kg/ha)} = (\text{Target Yield} \times F_N) - (\text{Soil Test } N \times CS_N)$$
$$\text{Fertilizer Dose } P_2O_5 \text{ (kg/ha)} = (\text{Target Yield} \times F_P) - (\text{Soil Test } P \times CS_P)$$
$$\text{Fertilizer Dose } K_2O \text{ (kg/ha)} = (\text{Target Yield} \times F_K) - (\text{Soil Test } K \times CS_K)$$

Commercial fertilizer requirement conversion using FCO specifications:
- **Neem Coated Urea (46% N)**: $\text{Urea (kg)} = \text{Deficit } N \div 0.46$
- **Di-Ammonium Phosphate (DAP: 18% N, 46% $P_2O_5$)**: $\text{DAP (kg)} = \text{Deficit } P_2O_5 \div 0.46$
- **Muriate of Potash (MOP: 60% $K_2O$)**: $\text{MOP (kg)} = \text{Deficit } K_2O \div 0.60$

### 3. FAO Irrigation Depth to Volume Conversion
$$\text{Gross Irrigation Requirement (mm)} = \frac{\text{Net Crop } ET_c}{E_a}$$
$$\text{Volume (Liters)} = \text{Gross Depth (mm)} \times \text{Cultivated Area (m}^2\text{)}$$
*Where application efficiencies ($E_a$) are: Drip = $90\%$, Sprinkler = $75\%$, Surface Flood = $50\%$.*

### 4. Soil Amendments
- **Acidic Soils ($pH < 6.0$)**: Agricultural Lime ($CaCO_3$) required:
  $$\text{Lime Dose (kg/ha)} = (6.5 - pH) \times 1200$$
- **Sodic Soils ($pH > 8.5$)**: Agricultural Gypsum ($CaSO_4 \cdot 2H_2O$) required:
  $$\text{Gypsum Dose (kg/ha)} = (pH - 7.5) \times 1500$$

---

## 🔑 Pre-Seeded Demonstration Accounts

| Role | Email | Password | Details |
|---|---|---|---|
| **System Administrator** | `admin@smartagri.com` | `admin123` | Full administrative command center |
| **Agricultural Officer (Approved)** | `officer@smartagri.com` | `officer123` | Verified officer; reviews soil tests and clinical reports |
| **Agricultural Officer (Pending)** | `pending.officer@smartagri.com` | `officer123` | Awaiting admin verification in Admin Portal |
| **Farmer (Ramesh Patel)** | `farmer.ramesh@smartagri.com` | `farmer123` | 2 Farms, 3 Plots, Wheat & Cotton crop cycles |
| **Farmer (Sunita Sharma)** | `farmer.sunita@smartagri.com` | `farmer123` | 1 Farm, 2 Plots, Paddy & Mustard crops |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18.0.0 or higher (v24.x tested and supported)
- **npm**: v9.0.0 or higher
- **MongoDB**: (Optional) Standard MongoDB connection string, or rely on the automatic embedded `mongodb-memory-server` in development mode.

### Installation

1. **Clone or Navigate to the Project Root**:
   ```bash
   cd "D:\Smart Agriculture Crop System"
   ```

2. **Install Root, Backend, and Frontend Dependencies**:
   ```bash
   # In root directory
   npm install

   # In backend directory
   cd backend && npm install

   # In frontend directory
   cd ../frontend && npm install
   cd ..
   ```

3. **Configure Environment Variables**:
   Backend configuration (`backend/.env`):
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/smart_agriculture
   JWT_SECRET=super_secret_jwt_key_smart_agriculture_2026_icar_fao
   JWT_EXPIRE=7d
   CLIENT_URL=http://localhost:5173
   WEATHER_API_URL=https://api.open-meteo.com/v1/forecast
   ```

4. **Seed Database with ICAR Standards & Sample Data**:
   ```bash
   node backend/seeds/seedData.js
   ```

5. **Start Development Servers**:
   ```bash
   # Terminal 1: Backend API (Port 5000)
   cd backend
   npm run dev

   # Terminal 2: Frontend Client (Port 5173)
   cd frontend
   npm run dev
   ```

   Open your browser at **`http://localhost:5173`**.

---

## 📡 API Endpoints Reference (`/api/v1`)

### Authentication & Profiles
- `POST /auth/register/farmer` - Onboard new farmer account
- `POST /auth/register/officer` - Extension officer application
- `POST /auth/login` - Unified authentication with role-based redirection
- `GET /auth/me` - Validate session and retrieve user context
- `PUT /auth/profile` - Update personal profile details

### Farms & Land Plots
- `GET /farms` - List farms owned by authenticated farmer
- `POST /farms` - Register a new farm with GPS coordinates
- `GET /farms/:id` - Retrieve farm and associated land plots
- `PUT /farms/:id` - Update farm metadata
- `DELETE /farms/:id` - Remove farm and associated plots
- `POST /farms/:farmId/plots` - Add land plot with soil characteristics
- `PUT /plots/:id` - Edit plot boundary and properties

### Soil Health Monitoring
- `POST /soil-tests` - Register laboratory soil test results
- `GET /soil-tests` - Query soil test records with filtering
- `GET /soil-tests/:id` - Detailed Soil Health Card with parameter breakdown
- `GET /soil-tests/compare` - Historical delta comparisons across test dates

### Crops & Lifecycle Management
- `GET /crops` - ICAR crop catalogue with optimal conditions
- `GET /crops/cycles` - Active crop cycles for farmer plots
- `POST /crops/cycles` - Initialize new crop cycle with target yield
- `PUT /crops/cycles/:id/stage` - Update crop phenological growth stage
- `PUT /crops/cycles/:id/harvest` - Finalize harvest yield and performance

### Irrigation Tracking
- `POST /irrigation` - Log irrigation event (volume, duration, method)
- `GET /irrigation` - Fetch irrigation activity logs
- `GET /irrigation/analytics` - Water consumption trends vs ETc requirements

### Fertilizer & Nutrient Application
- `POST /fertilizers` - Record commercial fertilizer application
- `GET /fertilizers` - Fetch fertilizer logs
- `GET /fertilizers/analytics` - Active elemental N, P, K balance tracker

### Crop Health Surveillance
- `POST /crop-health` - Report visible foliar symptoms with photographs
- `GET /crop-health` - Fetch crop health inspection records
- `PUT /crop-health/:id/diagnose` - Agricultural Officer clinical diagnosis

### Rule-Based Agricultural Recommendations
- `GET /recommendations` - Rule-driven agronomic advisories with citations
- `POST /recommendations/generate` - Trigger real-time advisory evaluation
- `PUT /recommendations/:id/status` - Mark advisory as applied or dismissed

### Agrometeorology
- `GET /weather/current` - Live meteorological data via Open-Meteo
- `GET /weather/forecast` - 7-day agricultural forecast & spray safety indicators

### Reports & Data Dossiers
- `GET /reports/summary` - Consolidated farm dossier summary
- `GET /reports/export/csv` - CSV download of soil, crop, and input records

### Extension Officer Portal
- `GET /officer/assigned-farms` - Territorial farm holdings under supervision
- `GET /officer/pending-reviews` - Unverified soil tests & unreviewed health reports
- `PUT /officer/verify-soil/:soilTestId` - Certify laboratory soil test
- `GET /officer/consultations` - Inquiries from supervised farmers
- `POST /officer/consultations/:id/reply` - Send prescription and advice
- `GET /officer/heatmap` - Regional geospatial problem heatmap with clustered severity alerts
- `POST /officer/heatmap/incident` - Broadcast community pest or drought alert
- `GET /officer/service-requests` - Institutional doorstep extension tickets registry
- `POST /officer/service-requests` - Submit soil test or damage survey request
- `PUT /officer/service-requests/:id` - Officer resolution notes & diagnosis update

### Government Schemes & Subsidies Explorer
- `GET /schemes` - Central & State agricultural assistance programs with search & category filter
- `POST /schemes/calculate-subsidy` - Landholding-calibrated subsidy calculation (PMKSY, PM-KISAN, SHC)

### Advanced Agricultural Intelligence & Economics
- `POST /simulations/run` - Real-time What-If cultivation scenario simulation
- `POST /simulations` - Save scenario to Farm Digital Twin
- `GET /simulations/plot/:plotId` - List saved plot simulations
- `GET /simulations/meta` - Crop profiles and irrigation application efficiencies
- `GET /market/prices` - Real-time APMC Mandi benchmark prices (Agmarknet feed)
- `GET /market/meta` - Distinct commodities, states, and APMC markets
- `GET /market/economics/summary/:farmId` - Farm Cost of Cultivation & break-even realization
- `GET /market/expenses/farm/:farmId` - Farm input expense ledger
- `POST /market/expenses` - Log fertilizer, seed, or labor expenditure
- `GET /crops/suitability` - ICAR multi-factor crop decision matrix
- `POST /harvest/batches` - Register harvest batch & generate Produce Passport
- `GET /harvest/passport/:slug` - **Public** verifiable QR produce passport credential

---

## 🏆 National Hackathon Intelligence Innovations

### 1. 🔮 Farm Digital Twin & What-If Simulation Engine
- Interactive scenario modeling before planting: e.g. "Wheat to Mustard under Drip Irrigation".
- Computes volumetric water savings (liters), electricity/diesel pumping savings (₹), and net profit gain.
- Scientific citations: ICAR IARI package of practices, FAO 56, and Central Ground Water Board benchmarks.

### 2. 🏛️ Government Schemes & Subsidy Explorer (PMKSY, PM-KISAN, PMFBY)
- Verified directory of 8 major Central & State schemes with full eligibility criteria, required documents, and official portals.
- Dynamic Farm Subsidy Calculator calibrated to farmer's registered acreage (e.g. 55% PMKSY drip capital subsidy).
- One-click closed-loop Extension Officer assistance requests directly creating trackable service tickets.

### 3. 📊 Farm-to-Market Economics & Mandi Intelligence
- Live Agmarknet APMC Mandi price ticker across Punjab, Karnataka, UP, and Maharashtra.
- Full Cost of Cultivation accounting (Seeds, Fertilizer, Irrigation, Labor, Tractor Hire).
- Dynamic Break-Even selling rate and interactive freight net in-hand realization calculator.

### 4. 🛡️ Verifiable Digital Produce Passport (QR Traceability)
- Post-harvest batch recording generating a unique, public, mobile-verifiable QR code (`/passport/:slug`).
- Certifies farm origin coordinates, harvest date, laboratory soil health score, and FSSAI chemical residue safety compliance.

### 5. 🎙️ Multilingual Vernacular Voice Farm Copilot
- Client-side zero-dependency Web Speech integration supporting **Kannada (`kn-IN`), Hindi (`hi-IN`), Tamil (`ta-IN`), Telugu (`te-IN`), and English (`en-IN`)**.
- Natural language voice answers for soil fertility, irrigation timing, mandi rates, and crop comparisons with spoken vernacular feedback.

### 6. 🛰️ Regional Geospatial Problem Heatmap & Service Requests
- Clustered Leaflet map displaying active pest outbreaks, water stress zones, and soil degradation pockets.
- Doorstep extension request workflow enabling farmers to book soil sample pickups or disaster damage surveys.

### 7. 📱 Offline-Ready Progressive Web App (PWA)
- Standard Web App Manifest (`manifest.json`) and service worker (`sw.js`) caching the application shell and static assets for seamless operation in low-bandwidth rural settings.

---

### Central Administration
- `GET /admin/dashboard-stats` - Real database aggregates & telemetry
- `GET /admin/users` - User directory with role & status filters
- `PUT /admin/users/:id/status` - Suspend, activate, or deactivate accounts
- `GET /admin/officers/pending` - Review pending extension officer registrations
- `PUT /admin/officers/:id/approve` - Approve & activate officer credentials
- `PUT /admin/officers/:id/reject` - Reject officer application with audit rationale
- `GET /admin/standards` - ICAR & FCO regulatory benchmark parameters
- `GET /admin/audit-logs` - Immutable system audit logs

---

## 🚀 Production Deployment & Cloud Hosting Guide

### Recommended Platforms

| Layer | Recommended Platforms | Tier | Notes |
|---|---|:---:|---|
| **Frontend** | **Vercel** / **Netlify** | Free | Single-command deployment from GitHub with instant CDN global edge caching. |
| **Backend API** | **Render** / **Railway** | Free / Starter | Native Node.js 20+ runtime with automatic HTTPS, health checks, and zero-downtime deploys. |
| **Database** | **MongoDB Atlas** | Free (M0 Shared) | Managed cloud cluster with automated daily backups, IP allowlisting, and SSL encryption. |

---

### Step 1: Database Setup (MongoDB Atlas)
1. Create a free account at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Provision a free **M0 cluster** (select your nearest region, e.g. `ap-south-1` Mumbai).
3. Under **Database Access**, create a database user and copy the secure password.
4. Under **Network Access**, add `0.0.0.0/0` (allow access from anywhere) or restrict to your backend hosting provider's egress IPs.
5. Under **Clusters > Connect > Drivers**, copy the connection string:
   ```env
   mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/smart_agriculture?retryWrites=true&w=majority
   ```

---

### Step 2: Backend API Deployment (e.g. Render / Railway)
1. Link your GitHub repository to your Render / Railway dashboard.
2. Select **Web Service** with:
   - **Root Directory**: `backend` (or build from root using `npm start`)
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
3. Configure Environment Variables in the provider dashboard:
   ```env
   NODE_ENV=production
   PORT=5000
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/smart_agriculture?retryWrites=true&w=majority
   JWT_SECRET=generate_a_64_character_random_hex_string_here
   JWT_EXPIRES_IN=7d
   CLIENT_URL=https://your-frontend-app.vercel.app
   OPEN_METEO_BASE_URL=https://api.open-meteo.com/v1/forecast
   ```
4. Deploy and note your live backend URL (e.g., `https://smart-agri-api.onrender.com`).

---

### Step 3: Frontend Deployment (e.g. Vercel / Netlify)
1. Connect your GitHub repository to Vercel or Netlify.
2. Configure build settings:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Configure Environment Variable:
   ```env
   VITE_API_URL=https://smart-agri-api.onrender.com/api/v1
   ```
4. Deploy and open your live frontend domain (e.g. `https://smart-agri.vercel.app`).
5. Update `CLIENT_URL` in your backend environment variables to match your exact live frontend domain for CORS authorization.

---

### Step 4: GitHub Repository Publication Checklist

1. **Verify `.gitignore` is in place** (ensures `node_modules/`, `.env`, and local builds are never committed).
2. **Push to your GitHub repository**:
   ```bash
   # Add remote origin if not already linked
   git remote add origin https://github.com/your-username/smart-agriculture-system.git

   # Push to main branch
   git branch -M main
   git push -u origin main
   ```

---

## 🔒 Security & Quality Assurance

- **JWT Auth with Role Verification**: Access tokens with expiration and bcrypt (10 rounds) password hashing.
- **Strict Role-Based Authorization (RBAC)**: Enforced via Express middleware (`protect`, `authorize`).
- **Input Sanitization**: Request bodies sanitized and validated through `express-validator`.
- **Security Headers & Rate Limiting**: Helmet security headers and DDoS protection via `express-rate-limit`.
- **No Fabricated Data**: If weather or soil parameters are absent, the system displays honest missing data indicators.

---

## 📄 License
ISC License. Developed for smart agricultural monitoring and extension services.
