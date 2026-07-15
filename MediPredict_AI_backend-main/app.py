"""
Multi-Disease Diagnosis System - FastAPI Backend
==================================================
Run with:  python app.py
Docs available at: http://localhost:8000/docs
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes import predict, analysis, report

app = FastAPI(
    title="Multi-Disease Diagnosis System API",
    description="Ensemble Learning (Random Forest + XGBoost) based multi-disease prediction API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(predict.router)
app.include_router(analysis.router)
app.include_router(report.router)


@app.get("/")
def root():
    return {
        "message": "Multi-Disease Diagnosis System API is running.",
        "diseases_supported": ["diabetes", "heart", "kidney", "liver"],
        "docs": "/docs",
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
