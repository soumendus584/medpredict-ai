"""
Simple rule-based health recommendation text generator.
Not medical advice - for demonstration/academic purposes only.
"""

RECOMMENDATIONS = {
    "diabetes": {
        1: "Your indicators suggest an elevated risk of diabetes. Consider consulting an "
           "endocrinologist, monitor your blood glucose regularly, adopt a low-sugar and "
           "high-fiber diet, and increase physical activity.",
        0: "Your indicators do not show a strong likelihood of diabetes. Maintain a balanced "
           "diet, exercise regularly, and continue periodic health checkups.",
    },
    "heart": {
        1: "Your indicators suggest an elevated risk of heart disease. Please consult a "
           "cardiologist promptly, monitor blood pressure and cholesterol, avoid smoking, "
           "and follow a heart-healthy, low-sodium diet.",
        0: "Your indicators do not show a strong likelihood of heart disease. Continue "
           "regular cardiovascular exercise and periodic screening.",
    },
    "kidney": {
        1: "Your indicators suggest an elevated risk of chronic kidney disease. Please "
           "consult a nephrologist, stay well hydrated, control blood pressure and blood "
           "sugar, and limit excessive protein and sodium intake.",
        0: "Your indicators do not show a strong likelihood of chronic kidney disease. "
           "Continue to stay hydrated and monitor kidney function periodically.",
    },
    "liver": {
        1: "Your indicators suggest an elevated risk of liver disease. Please consult a "
           "hepatologist, avoid alcohol consumption, maintain a healthy weight, and get "
           "liver function tests done regularly.",
        0: "Your indicators do not show a strong likelihood of liver disease. Maintain a "
           "healthy lifestyle and limit alcohol consumption.",
    },
}


def get_recommendation(disease_key: str, prediction: int) -> str:
    return RECOMMENDATIONS.get(disease_key, {}).get(
        prediction, "Please consult a healthcare professional for further evaluation."
    )
