"""
PDF report generation for a single disease prediction result.
Uses ReportLab to build a clean, professional single-page report.
"""
import io
from datetime import datetime

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle, HRFlowable
)

PRIMARY_BLUE = colors.HexColor("#1D4ED8")
LIGHT_BLUE = colors.HexColor("#EFF6FF")
GRAY = colors.HexColor("#64748B")
DANGER = colors.HexColor("#DC2626")
SUCCESS = colors.HexColor("#16A34A")


def build_prediction_pdf(payload: dict) -> bytes:
    """
    payload keys:
      disease_name, inputs (dict), prediction (0/1), probability (float 0-100),
      rf_result, rf_accuracy, xgb_result, xgb_accuracy, best_model,
      confidence, recommendation
    """
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer, pagesize=A4,
        topMargin=20 * mm, bottomMargin=20 * mm, leftMargin=20 * mm, rightMargin=20 * mm
    )
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle("TitleStyle", parent=styles["Title"], textColor=PRIMARY_BLUE, fontSize=20)
    heading_style = ParagraphStyle("HeadingStyle", parent=styles["Heading2"], textColor=PRIMARY_BLUE, fontSize=13, spaceBefore=12)
    normal = styles["Normal"]
    disclaimer_style = ParagraphStyle("Disclaimer", parent=styles["Normal"], fontSize=8.5, textColor=GRAY)

    story = []
    story.append(Paragraph("Multi-Disease Diagnosis System", title_style))
    story.append(Paragraph("AI-Powered Prediction Report", ParagraphStyle("Sub", parent=normal, textColor=GRAY, fontSize=11)))
    story.append(Spacer(1, 8))
    story.append(HRFlowable(width="100%", color=PRIMARY_BLUE, thickness=1.2))
    story.append(Spacer(1, 12))

    meta_table = Table([
        ["Patient Name", payload.get("patient_name", "-")],
        ["Sex", payload.get("patient_sex", "-")],
        ["Disease Assessed", payload.get("disease_name", "-")],
        ["Prediction Date", datetime.now().strftime("%d %B %Y, %I:%M %p")],
    ], colWidths=[150, 320])
    meta_table.setStyle(TableStyle([
        ("FONTSIZE", (0, 0), (-1, -1), 10),
        ("TEXTCOLOR", (0, 0), (0, -1), GRAY),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    story.append(meta_table)
    story.append(Spacer(1, 10))

    # Result banner
    positive = payload.get("prediction") == 1
    result_color = DANGER if positive else SUCCESS
    result_text = "POSITIVE" if positive else "NEGATIVE"
    result_table = Table(
        [[f"Result: {result_text}", f"Confidence: {payload.get('confidence', 0)}%"]],
        colWidths=[235, 235]
    )
    result_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), LIGHT_BLUE),
        ("TEXTCOLOR", (0, 0), (0, 0), result_color),
        ("FONTSIZE", (0, 0), (-1, -1), 13),
        ("FONTNAME", (0, 0), (-1, -1), "Helvetica-Bold"),
        ("ALIGN", (0, 0), (-1, -1), "CENTER"),
        ("TOPPADDING", (0, 0), (-1, -1), 10),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
    ]))
    story.append(result_table)
    story.append(Spacer(1, 14))

    # Input parameters
    story.append(Paragraph("Input Parameters", heading_style))
    input_rows = [["Parameter", "Value"]]
    for k, v in payload.get("inputs", {}).items():
        input_rows.append([str(k), str(v)])
    input_table = Table(input_rows, colWidths=[280, 190])
    input_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), PRIMARY_BLUE),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#E2E8F0")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F8FAFC")]),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))
    story.append(input_table)
    story.append(Spacer(1, 14))

    # Model comparison
    story.append(Paragraph("Model Comparison", heading_style))
    model_rows = [
        ["Model", "Prediction", "Test Accuracy", "Selected"],
        ["Random Forest", payload.get("rf_result", "-"), f"{payload.get('rf_accuracy', 0)}%",
         "Yes" if payload.get("best_model") == "random_forest" else ""],
        ["XGBoost", payload.get("xgb_result", "-"), f"{payload.get('xgb_accuracy', 0)}%",
         "Yes" if payload.get("best_model") == "xgboost" else ""],
    ]
    model_table = Table(model_rows, colWidths=[130, 130, 120, 90])
    model_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), PRIMARY_BLUE),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTSIZE", (0, 0), (-1, -1), 9.5),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#E2E8F0")),
        ("ALIGN", (1, 0), (-1, -1), "CENTER"),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F8FAFC")]),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    story.append(model_table)
    story.append(Spacer(1, 14))

    story.append(Paragraph("Health Recommendation", heading_style))
    story.append(Paragraph(payload.get("recommendation", "Please consult a healthcare professional."), normal))
    story.append(Spacer(1, 16))

    story.append(HRFlowable(width="100%", color=colors.HexColor("#E2E8F0"), thickness=0.8))
    story.append(Spacer(1, 6))
    story.append(Paragraph(
        "<b>Medical Disclaimer:</b> This report is generated by an AI-based machine learning system for "
        "educational and academic demonstration purposes only. It is NOT a certified medical diagnosis. "
        "Please consult a licensed physician or qualified healthcare provider for accurate diagnosis, "
        "professional advice, and treatment.",
        disclaimer_style
    ))

    doc.build(story)
    buffer.seek(0)
    return buffer.read()
