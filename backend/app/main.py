from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
import random
from typing import List, Optional
from pydantic import BaseModel

app = FastAPI(title="Seed Vault AI Service")

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ScanResult(BaseModel):
    disease_name: str
    confidence: float
    severity: str
    description: str
    organic_treatment: List[str]
    chemical_treatment: List[str]
    dosage_guide: str
    spray_interval: str
    safety_notes: str
    scan_type: str = "health"
    lot_score: Optional[int] = None
    harvest_ready_days: Optional[int] = None

# Mock Rule Engine Data
DISEASES = [
    {
        "name": "Bacterial Leaf Blight",
        "description": "A serious disease caused by Xanthomonas oryzae, affecting rice crops.",
        "organic": ["Use neem oil spray", "Crop rotation", "Balanced nitrogen application"],
        "chemical": ["Copper-based fungicides", "Streptocycline"],
        "dosage": "2 grams per liter of water",
        "interval": "Check every 7 days",
        "safety": "Wear gloves and protective mask during chemical application",
        "safety_interval_days": 14
    },
    {
        "name": "Rice Blast",
        "description": "Caused by the fungus Magnaporthe oryzae, it creates eye-shaped lesions on leaves.",
        "organic": ["Pseudomonas fluorescens seed treatment", "Avoid excessive nitrogen"],
        "chemical": ["Tricyclazole 75% WP", "Edifenphos"],
        "dosage": "1.5 grams per liter",
        "interval": "10-14 days depending on humidity",
        "safety": "Avoid spraying near water bodies",
        "safety_interval_days": 21
    },
    {
        "name": "Healthy Leaf",
        "description": "No visible diseases or nutrient deficiencies detected.",
        "organic": ["Maintain regular irrigation", "Continue organic manure application"],
        "chemical": ["Not required"],
        "dosage": "N/A",
        "interval": "Monitor weekly",
        "safety": "N/A",
        "safety_interval_days": 0
    }
]

@app.post("/scan", response_model=ScanResult)
async def scan_plant(
    image: UploadFile = File(...),
    role: str = Form("farmer")
):
    # Mock AI Diagnosis Logic
    disease = random.choice(DISEASES)
    confidence = round(random.uniform(0.85, 0.99), 2)
    severity = random.choice(["Low", "Medium", "High"]) if disease["name"] != "Healthy Leaf" else "None"
    
    # Dual-Side Logic
    scan_type = "quality" if role == "buyer" else "health"
    lot_score = None
    harvest_ready_days = disease.get("safety_interval_days", 0)

    if role == "buyer":
        # Calculate Lot Quality Score (Mock)
        # Based on disease prevalence and severity
        base_score = 100 if disease["name"] == "Healthy Leaf" else 60
        lot_score = base_score + random.randint(-10, 10)
        if severity == "High": lot_score -= 30
        lot_score = max(0, min(100, lot_score))

    return ScanResult(
        disease_name=disease["name"],
        confidence=confidence,
        severity=severity,
        description=disease["description"],
        organic_treatment=disease["organic"],
        chemical_treatment=disease["chemical"],
        dosage_guide=disease["dosage"],
        spray_interval=disease["interval"],
        safety_notes=disease["safety"],
        scan_type=scan_type,
        lot_score=lot_score,
        harvest_ready_days=harvest_ready_days
    )

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
