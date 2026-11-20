# Data Model & Entity-Relationship Specification (Phase 0)

**Document Version:** 1.0.0  
**Database:** MongoDB 7.x with Mongoose ODM  
**Design Standards:** 3NF Logical Model, Canonical Base Units, Compound Unique Indexing, Soft Deletion Archival Pattern.

---

## 1. Entity-Relationship Overview

```mermaid
erDiagram
    Users ||--o| FarmerProfiles : "profile for"
    Users ||--o| OfficerProfiles : "credentials of"
    Users ||--o{ Farms : "owns"
    Users ||--o{ Notifications : "receives"
    Users ||--o{ AuditLogs : "triggers"
    Users ||--o{ Announcements : "authors (admin)"
    
    Farms ||--|{ LandPlots : "contains"
    
    LandPlots ||--o{ SoilTests : "tested on"
    LandPlots ||--o{ CropCycles : "cultivated on"
    LandPlots ||--o{ Recommendations : "applies to"
    
    Crops ||--o{ CropCycles : "instantiates"
    
    CropCycles ||--o{ IrrigationRecords : "watered with"
    CropCycles ||--o{ FertilizerRecords : "nourished by"
    CropCycles ||--o{ CropHealthRecords : "monitored by"
    
    FertilizerCatalog ||--o{ FertilizerRecords : "references composition"
    
    Users ||--o{ Consultations : "farmer queries"
    Users ||--o{ Consultations : "officer advises"
    
    AgriculturalReferenceData ||--o{ SoilTests : "evaluates thresholds"
    AgriculturalReferenceData ||--o{ Recommendations : "provides rules"
```

---

## 2. Canonical Units & Edge Conversion Rules

All numeric attributes with physical dimensions are strictly normalized to SI / Canonical units in MongoDB storage:

| Dimension | Canonical Storage Unit | Supported Input / Display Units | Conversion Formula to Canonical |
|---|:---:|---|---|
| **Land Area** | **Hectares ($ha$)** | Acre ($ac$), Bigha ($bg$), Guntha ($gt$) | $1\ ac = 0.404686\ ha$<br>$1\ gt = 0.010117\ ha$<br>$1\ bg = 0.161874\ ha$ (std) |
| **Fertilizer / Yield Mass** | **Kilograms ($kg$)** | Quintal ($q$), Metric Tonne ($t$) | $1\ q = 100\ kg$<br>$1\ t = 1000\ kg$ |
| **Irrigation Water Depth** | **Millimeters ($mm$)** | Inches ($in$) | $1\ in = 25.4\ mm$ |
| **Irrigation Water Volume** | **Liters ($L$)** | Cubic Meters ($m^3$) | $1\ m^3 = 1000\ L$ |
| **Temperature** | **Celsius ($^\circ C$)** | Fahrenheit ($^\circ F$) | $^\circ C = (^\circ F - 32) \times \frac{5}{9}$ |
| **Electrical Conductivity**| **Decisiemens per meter ($dS/m$)** | Milli-mhos/cm | $1\ dS/m = 1\ mmho/cm$ |

---

## 3. Collections & Schema Definitions

### 1. `Users`
- `_id`: ObjectId
- `name`: String (Required, trimmed)
- `email`: String (Unique, sparse, lowercase)
- `phone`: String (Unique, sparse, validated Indian mobile format)
- `password`: String (Bcrypt hash, cost $\ge 12$)
- `role`: Enum `['FARMER', 'AGRICULTURAL_OFFICER', 'ADMIN']`
- `status`: Enum `['ACTIVE', 'PENDING_APPROVAL', 'SUSPENDED', 'DEACTIVATED']` (Default `ACTIVE` for farmers, `PENDING_APPROVAL` for officers)
- `refreshTokenHash`: String (Hashed rotating refresh token)
- `isArchived`: Boolean (Default `false`)
- `timestamps`: `createdAt`, `updatedAt`
- **Indexes**: `{ email: 1 }` (unique), `{ phone: 1 }` (unique), `{ role: 1, status: 1 }`

### 2. `FarmerProfiles`
- `_id`: ObjectId
- `user`: ObjectId $\rightarrow$ `Users` (Unique)
- `fatherOrHusbandName`: String
- `address`: `{ village, block, district, state, pincode }`
- `preferredLanguage`: Enum `['en', 'hi', 'kn', 'ta', 'te', 'mr']` (Default `en`)
- `preferredAreaUnit`: Enum `['ACRE', 'HECTARE', 'BIGHA', 'GUNTHA']` (Default `ACRE`)
- `experienceYears`: Number
- `isArchived`: Boolean (Default `false`)

### 3. `OfficerProfiles` (Standardized Extension Officer Record)
- `_id`: ObjectId
- `user`: ObjectId $\rightarrow$ `Users` (Unique)
- `employeeId`: String (Unique, uppercase)
- `department`: String (e.g., Department of Agriculture & Farmers Welfare)
- `designation`: String (e.g., Agricultural Officer, Krishi Vigyan Kendra SMS)
- `assignedDistrict`: String (Indexed)
- `assignedState`: String (Indexed)
- `assignedBlocks`: Array of String
- `specialization`: String (e.g., Soil Chemistry, Agronomy, Pathology)
- `approvalStatus`: Enum `['PENDING', 'APPROVED', 'REJECTED']`
- `approvedBy`: ObjectId $\rightarrow$ `Users` (Admin)
- `approvalDate`: Date
- `rejectionReason`: String

### 4. `Farms`
- `_id`: ObjectId
- `farmer`: ObjectId $\rightarrow$ `Users` (Indexed)
- `farmName`: String (Required)
- `totalAreaHa`: Number (Canonical hectares, required)
- `location`: `{ state, district, block, village, pincode }`
- `coordinates`: `{ latitude: Number, longitude: Number }` (Validated to India geographic bounds: Lat $[6.5, 37.5]$, Lng $[68.0, 97.5]$)
- `primarySoilType`: Enum `['ALLUVIAL', 'BLACK_REGUR', 'RED', 'LATERITE', 'SANDY_LOAM', 'CLAY_LOAM', 'SALINE']`
- `primaryIrrigationSource`: Enum `['BOREWELL', 'CANAL', 'OPEN_WELL', 'RIVER_LIFT', 'RAIN_FED', 'DRIP']`
- `photographs`: Array of `{ url, caption, uploadedAt }`
- `isArchived`: Boolean (Default `false`)
- **Indexes**: `{ farmer: 1, isArchived: 1 }`, `{ "coordinates.latitude": 1, "coordinates.longitude": 1 }`

### 5. `LandPlots`
- `_id`: ObjectId
- `farm`: ObjectId $\rightarrow$ `Farms` (Indexed)
- `farmer`: ObjectId $\rightarrow$ `Users` (Indexed for direct ownership check)
- `plotName`: String (Required)
- `plotCode`: String (Unique per farm, e.g., `P-01`)
- `areaHa`: Number (Canonical hectares, area $\le$ farm total area)
- `soilTexture`: String
- `slope`: Enum `['FLAT', 'GENTLE', 'MODERATE', 'STEEP']`
- `currentStatus`: Enum `['CULTIVATED', 'FALLOW', 'PREPARATION', 'RESTING']`
- `isArchived`: Boolean (Default `false`)
- **Compound Unique Index**: `{ farm: 1, plotCode: 1, isArchived: 1 }`

### 6. `SoilTests`
- `_id`: ObjectId
- `plot`: ObjectId $\rightarrow$ `LandPlots` (Indexed)
- `farm`: ObjectId $\rightarrow$ `Farms` (Indexed)
- `farmer`: ObjectId $\rightarrow$ `Users` (Indexed)
- `sampleCollectionDate`: Date (Required)
- `testDate`: Date (Required)
- `source`: Enum `['laboratory', 'farmer_observation', 'manual_estimate', 'sensor']`
- `laboratoryDetails`: `{ labName, sampleId, certificationNumber }`
- `parameters`:
  - `pH`: `{ value: Number, rating: String, unit: 'pH' }`
  - `electricalConductivity`: `{ value: Number, rating: String, unit: 'dS/m' }`
  - `organicCarbon`: `{ value: Number, rating: String, unit: '%' }`
  - `nitrogen`: `{ value: Number, rating: String, unit: 'kg/ha' }`
  - `phosphorus`: `{ value: Number, rating: String, unit: 'kg/ha' }`
  - `potassium`: `{ value: Number, rating: String, unit: 'kg/ha' }`
  - `sulphur`: `{ value: Number, rating: String, unit: 'mg/kg' }`
  - `zinc`: `{ value: Number, rating: String, unit: 'mg/kg' }`
  - `iron`: `{ value: Number, rating: String, unit: 'mg/kg' }`
  - `boron`: `{ value: Number, rating: String, unit: 'mg/kg' }`
  - `moisture`: `{ value: Number, unit: '%' }`
  - `temperature`: `{ value: Number, unit: '°C' }`
- `soilHealthIndex`: Number (0–100, computed from available values)
- `missingParameters`: Array of String (Explicitly listed)
- `verificationStatus`: Enum `['UNVERIFIED', 'OFFICER_CERTIFIED', 'DISPUTED']`
- `verifiedBy`: ObjectId $\rightarrow$ `Users` (Officer)
- `isArchived`: Boolean (Default `false`)
- **Indexes**: `{ plot: 1, sampleCollectionDate: -1 }`, `{ farmer: 1, testDate: -1 }`

### 7. `Crops` (ICAR Reference Catalog)
- `_id`: ObjectId
- `cropCode`: String (Unique, e.g., `WHEAT_01`)
- `commonName`: String (Required)
- `botanicalName`: String
- `season`: Enum `['KHARIF', 'RABI', 'ZAID', 'PERENNIAL']`
- `recommendedSoilTypes`: Array of String
- `optimalPH`: `{ min: Number, max: Number }`
- `growthStages`: Array of `{ stageName: String, durationDays: Number, kcFactor: Number, criticalWaterStage: Boolean }`
- `standardNPKRequirementKgPerHa`: `{ N: Number, P: Number, K: Number }`
- `stcrCoefficients`: `{ FN: Number, FP: Number, FK: Number, CSN: Number, CSP: Number, CSK: Number }`
- `citation`: String
- `needs_agronomist_review`: Boolean (Default `false`)

### 8. `CropCycles`
- `_id`: ObjectId
- `plot`: ObjectId $\rightarrow$ `LandPlots` (Indexed)
- `farm`: ObjectId $\rightarrow$ `Farms`
- `farmer`: ObjectId $\rightarrow$ `Users` (Indexed)
- `crop`: ObjectId $\rightarrow$ `Crops`
- `cropName`: String
- `variety`: String
- `cultivatedAreaHa`: Number (Area $\le$ plot area)
- `sowingDate`: Date (Required)
- `expectedHarvestDate`: Date
- `currentStage`: Enum `['SOWING', 'GERMINATION', 'VEGETATIVE', 'FLOWERING', 'GRAIN_FORMATION', 'MATURITY', 'HARVESTED']`
- `isIntercropping`: Boolean (Default `false`)
- `targetYieldKgPerHa`: Number (Target yield in kg/ha)
- `actualYieldKgPerHa`: Number
- `status`: Enum `['PLANNED', 'ACTIVE', 'COMPLETED', 'TERMINATED']`
- `isArchived`: Boolean (Default `false`)
- **Compound Rule**: Overlapping active cycles on the same plot are blocked unless `isIntercropping: true`.

### 9. `IrrigationRecords`
- `_id`: ObjectId
- `cropCycle`: ObjectId $\rightarrow$ `CropCycles` (Indexed)
- `plot`: ObjectId $\rightarrow$ `LandPlots` (Indexed)
- `farmer`: ObjectId $\rightarrow$ `Users` (Indexed)
- `applicationDate`: Date (Required)
- `waterVolumeLiters`: Number
- `depthEquivalentMM`: Number
- `method`: Enum `['DRIP', 'SPRINKLER', 'FLOOD', 'FURROW', 'RAIN_GUN']`
- `source`: Enum `['TUBEWELL', 'CANAL', 'POND', 'RAINWATER_HARVEST']`
- `durationHours`: Number
- `soilMoistureObservation`: Number (Optional, 0–100%)
- `applicationEfficiency`: Number (0.50–0.90)
- `isArchived`: Boolean (Default `false`)

### 10. `FertilizerCatalog`
- `_id`: ObjectId
- `name`: String (e.g., Neem Coated Urea, DAP, MOP, SSP, NPK 10:26:26)
- `category`: Enum `['INORGANIC_CHEMICAL', 'ORGANIC_MANURE', 'BIO_FERTILIZER', 'MICRONUTRIENT']`
- `npkPercent`: `{ N: Number, P2O5: Number, K2O: Number, S: Number, Zn: Number }`
- `fcoSpecificationCitation`: String
- `needs_agronomist_review`: Boolean (Default `false`)
- `isActive`: Boolean (Default `true`)

### 11. `FertilizerRecords`
- `_id`: ObjectId
- `cropCycle`: ObjectId $\rightarrow$ `CropCycles` (Indexed)
- `plot`: ObjectId $\rightarrow$ `LandPlots` (Indexed)
- `farmer`: ObjectId $\rightarrow$ `Users` (Indexed)
- `fertilizerItem`: ObjectId $\rightarrow$ `FertilizerCatalog`
- `applicationDate`: Date (Required)
- `quantityKg`: Number (Canonical kg)
- `applicationMethod`: Enum `['BASAL_BROADCAST', 'TOP_DRESSING', 'FERTIGATION', 'FOLIAR_SPRAY']`
- `elementalNutrientsSuppliedKg`: `{ N: Number, P2O5: Number, K2O: Number, S: Number, Zn: Number }`
- `isArchived`: Boolean (Default `false`)

### 12. `CropHealthRecords`
- `_id`: ObjectId
- `cropCycle`: ObjectId $\rightarrow$ `CropCycles` (Indexed)
- `plot`: ObjectId $\rightarrow$ `LandPlots` (Indexed)
- `farmer`: ObjectId $\rightarrow$ `Users` (Indexed)
- `observationDate`: Date (Required)
- `growthObservation`: String
- `symptomsReported`: Array of Enum `['CHLOROSIS_YELLOWING', 'WILTING', 'LEAF_SPOTS', 'STUNTED_GROWTH', 'STEM_ROT', 'LEAF_CURLING', 'POWDERY_GROWTH', 'PEST_DAMAGE', 'OTHER']`
- `affectedAreaPercentage`: Number (0–100)
- `photographs`: Array of `{ url, caption, uploadedAt }`
- `status`: Enum `['FARMER_REPORTED', 'OFFICER_VERIFIED', 'RESOLVED']`
- `officerClinicalDiagnosis`: `{ diagnosedBy: ObjectId, diagnosisTitle: String, pathogenType: String, prescribedAction: String, certifiedAt: Date }`
- `isArchived`: Boolean (Default `false`)

### 13. `Recommendations`
- `_id`: ObjectId
- `plot`: ObjectId $\rightarrow$ `LandPlots` (Indexed)
- `cropCycle`: ObjectId $\rightarrow$ `CropCycles` (Indexed)
- `farmer`: ObjectId $\rightarrow$ `Users` (Indexed)
- `ruleCode`: String
- `ruleVersion`: String
- `category`: Enum `['NUTRIENT_MANAGEMENT', 'IRRIGATION_PLANNING', 'SOIL_AMENDMENT', 'CROP_SUITABILITY', 'PEST_ALERT']`
- `title`: String
- `reason`: String
- `suggestedAction`: String
- `supportingData`: Mixed
- `dataCompletenessScore`: Number (0–100%)
- `missingInputs`: Array of String
- `scientificReference`: String
- `status`: Enum `['PENDING_ACTION', 'APPLIED', 'DISMISSED']`
- `officerAnnotation`: String
- `isArchived`: Boolean (Default `false`)

### 14. `Notifications`
- `_id`: ObjectId
- `recipient`: ObjectId $\rightarrow$ `Users` (Indexed)
- `title`: String
- `message`: String
- `type`: Enum `['OFFICER_APPROVAL', 'SOIL_TEST_VERIFIED', 'OFFICER_COMMENT', 'IRRIGATION_REMINDER', 'HARVEST_ALERT', 'WEATHER_ALERT', 'NEW_RECOMMENDATION']`
- `priority`: Enum `['INFO', 'HIGH', 'CRITICAL']`
- `actionUrl`: String (Deep link to exact entity)
- `isRead`: Boolean (Default `false`, Indexed)
- `createdAt`: Date (Indexed)

### 15. `Consultations`
- `_id`: ObjectId
- `farmer`: ObjectId $\rightarrow$ `Users` (Indexed)
- `officer`: ObjectId $\rightarrow$ `Users` (Indexed)
- `plot`: ObjectId $\rightarrow$ `LandPlots`
- `cropCycle`: ObjectId $\rightarrow$ `CropCycles`
- `subject`: String
- `farmerQuery`: String
- `messages`: Array of `{ sender: ObjectId, message: String, sentAt: Date }`
- `officerObservation`: String
- `officerPrescription`: String
- `status`: Enum `['PENDING_REVIEW', 'IN_PROGRESS', 'RESOLVED', 'CLOSED']`
- `isArchived`: Boolean (Default `false`)

### 16. `AgriculturalReferenceData`
- `_id`: ObjectId
- `key`: String (Unique)
- `title`: String
- `category`: Enum `['SOIL_STANDARDS', 'FERTILIZER_SPECS', 'CROP_WATER_NEEDS', 'IRRIGATION_EFFICIENCY']`
- `data`: Mixed
- `citation`: String
- `sourceUrl`: String
- `needs_agronomist_review`: Boolean (Default `false`)

### 17. `Announcements`
- `_id`: ObjectId
- `author`: ObjectId $\rightarrow$ `Users` (Admin)
- `title`: String
- `content`: String
- `targetRole`: Enum `['ALL', 'FARMER', 'AGRICULTURAL_OFFICER']`
- `targetDistrict`: String (Optional)
- `priority`: Enum `['NORMAL', 'HIGH', 'URGENT']`
- `isActive`: Boolean (Default `true`)

### 18. `AuditLogs`
- `_id`: ObjectId
- `actor`: ObjectId $\rightarrow$ `Users` (Indexed)
- `action`: String (Required, e.g., `USER_LOGIN`, `PASSWORD_RESET`, `OFFICER_APPROVED`, `SOIL_TEST_CREATED`, `RECORD_ARCHIVED`)
- `targetEntity`: String
- `targetId`: ObjectId
- `ipAddress`: String
- `userAgent`: String
- `details`: Mixed
- `createdAt`: Date (Indexed)
