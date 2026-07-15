import { GiKidneys, GiLiver, GiHeartOrgan } from 'react-icons/gi'
import { MdBloodtype } from 'react-icons/md'

export const DISEASES = [
  {
    key: 'diabetes',
    name: 'Diabetes',
    icon: MdBloodtype,
    color: '#2563eb',
    tagline: 'Glucose & metabolic risk assessment',
    description:
      'Predicts diabetes risk from 8 clinical markers including glucose level, BMI, and insulin, trained on the Pima Indians Diabetes Dataset.',
  },
  {
    key: 'heart',
    name: 'Heart Disease',
    icon: GiHeartOrgan,
    color: '#dc2626',
    tagline: 'Cardiovascular risk assessment',
    description:
      'Predicts heart disease risk from 13 cardiac indicators such as chest pain type, cholesterol, and ECG results, trained on the UCI Heart Disease Dataset.',
  },
  {
    key: 'kidney',
    name: 'Chronic Kidney Disease',
    icon: GiKidneys,
    color: '#0891b2',
    tagline: 'Renal function assessment',
    description:
      'Predicts chronic kidney disease from 24 blood and urine markers such as serum creatinine and hemoglobin, trained on the UCI CKD Dataset.',
  },
  {
    key: 'liver',
    name: 'Liver Disease',
    icon: GiLiver,
    color: '#d97706',
    tagline: 'Hepatic function assessment',
    description:
      'Predicts liver disease from 10 liver function markers such as bilirubin and liver enzymes, trained on the Indian Liver Patient Dataset (ILPD).',
  },
]

export const getDiseaseMeta = (key) => DISEASES.find((d) => d.key === key)
