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

# Mock Rule Engine Data
DISEASES = [
    {
        "name": "Bacterial Leaf Blight",
        "description": "A serious disease caused by Xanthomonas oryzae, affecting rice crops.",
        "organic": ["Use neem oil spray", "Crop rotation", "Balanced nitrogen application"],
        "chemical": ["Copper-based fungicides", "Streptocycline"],
        "dosage": "2 grams per liter of water",
        "interval": "Check every 7 days",
        "safety": "Wear gloves and protective mask during chemical application"
    },
    {
        "name": "Rice Blast",
        "description": "Caused by the fungus Magnaporthe oryzae, it creates eye-shaped lesions on leaves.",
        "organic": ["Pseudomonas fluorescens seed treatment", "Avoid excessive nitrogen"],
        "chemical": ["Tricyclazole 75% WP", "Edifenphos"],
        "dosage": "1.5 grams per liter",
        "interval": "10-14 days depending on humidity",
        "safety": "Avoid spraying near water bodies"
    },
    {
        "name": "Healthy Leaf",
        "description": "No visible diseases or nutrient deficiencies detected.",
        "organic": ["Maintain regular irrigation", "Continue organic manure application"],
        "chemical": ["Not required"],
        "dosage": "N/A",
        "interval": "Monitor weekly",
        "safety": "N/A"
    }
]

@app.post("/scan", response_model=ScanResult)
async def scan_plant(image: UploadFile = File(...)):
    # Mock AI Diagnosis Logic
    # In a real app, we would process the image here
    disease = random.choice(DISEASES)
    confidence = round(random.uniform(0.85, 0.99), 2)
    severity = random.choice(["Low", "Medium", "High"]) if disease["name"] != "Healthy Leaf" else "None"
    
    return ScanResult(
        disease_name=disease["name"],
        confidence=confidence,
        severity=severity,
        description=disease["description"],
        organic_treatment=disease["organic"],
        chemical_treatment=disease["chemical"],
        dosage_guide=disease["dosage"],
        spray_interval=disease["interval"],
        safety_notes=disease["safety"]
    )

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
