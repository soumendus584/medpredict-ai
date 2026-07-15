from fastapi import APIRouter
from fastapi.responses import Response
from pydantic import BaseModel
from typing import Dict, Optional

from utils.pdf_report import build_prediction_pdf

router = APIRouter()


class ReportRequest(BaseModel):
    patient_name: str
    patient_sex: str
    disease_name: str
    inputs: Dict[str, float]
    prediction: int
    confidence: float
    rf_result: str
    rf_accuracy: float
    xgb_result: str
    xgb_accuracy: float
    best_model: str
    recommendation: str


@router.post("/api/generate-report")
def generate_report(request: ReportRequest):
    pdf_bytes = build_prediction_pdf(request.dict())
    filename = f"{request.disease_name.replace(' ', '_')}_Report.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )
