import React from 'react'
import { motion } from 'framer-motion'
import { FaCheckCircle } from 'react-icons/fa'

const OBJECTIVES = [
  'Build an AI-powered application capable of predicting 4 diseases from clinical data.',
  'Train two independent classifiers (Random Forest and XGBoost) per disease.',
  'Compare both models on Accuracy, Precision, Recall, F1, ROC-AUC, and timing.',
  'Automatically serve predictions from whichever model performs better.',
  'Make model decisions explainable using SHAP.',
  'Provide a downloadable PDF report of every prediction.',
]

const ARCHITECTURE = [
  'React (Vite) Frontend',
  'REST API (JSON) over HTTPS',
  'FastAPI Python Backend',
  'Trained ML Models (.pkl) — Random Forest & XGBoost',
]

export default function About() {
  return (
    <div className="max-w-5xl mx-auto px-6 md:px-10 py-16">
      <span className="section-eyebrow">About This Project</span>
      <h1 className="font-display text-3xl font-bold text-slate-900 mt-2">
        Multi-Disease Diagnosis System using Ensemble Learning
      </h1>
      <p className="text-slate-500 mt-3">Final Year MCA Project — Random Forest vs XGBoost Comparison</p>

      <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card p-7 mt-10">
        <h2 className="font-display text-xl font-bold text-slate-900 mb-3">Abstract</h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Early and accurate disease risk assessment can meaningfully improve
          patient outcomes. This project presents a full-stack web application
          that predicts the likelihood of four common diseases — Diabetes,
          Heart Disease, Chronic Kidney Disease, and Liver Disease — using
          supervised machine learning. For each disease, two independent
          ensemble classifiers, Random Forest and XGBoost, are trained on
          publicly available clinical datasets. The system evaluates both
          models on multiple metrics and automatically routes predictions to
          the better-performing model, while SHAP-based explainability makes
          the reasoning behind each prediction transparent to the end user.
        </p>
      </motion.section>

      <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="card p-7 mt-6">
        <h2 className="font-display text-xl font-bold text-slate-900 mb-3">Problem Statement</h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Manual disease diagnosis based purely on clinical judgement can be
          time-consuming and is subject to human variability. A single machine
          learning model may also perform inconsistently across different
          diseases due to varying data characteristics (linearity, feature
          interactions, class imbalance, dataset size). This project addresses
          both problems by (a) automating risk prediction from clinical
          parameters, and (b) always comparing two fundamentally different
          ensemble algorithms so the more suitable one is used per disease.
        </p>
      </motion.section>

      <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card p-7 mt-6">
        <h2 className="font-display text-xl font-bold text-slate-900 mb-3">Objectives</h2>
        <ul className="space-y-2.5">
          {OBJECTIVES.map((o) => (
            <li key={o} className="flex items-start gap-2.5 text-sm text-slate-600">
              <FaCheckCircle className="text-primary-500 mt-0.5 flex-shrink-0" size={14} />
              {o}
            </li>
          ))}
        </ul>
      </motion.section>

      <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="card p-7 mt-6">
        <h2 className="font-display text-xl font-bold text-slate-900 mb-3">Methodology</h2>
        <ol className="space-y-2 text-sm text-slate-600 list-decimal list-inside leading-relaxed">
          <li>Collect four public clinical datasets (Diabetes, Heart, CKD, Liver).</li>
          <li>Clean each dataset: handle missing values, remove duplicates, encode categorical variables.</li>
          <li>Scale numeric features using StandardScaler and split into an 80/20 train-test set.</li>
          <li>Train a Random Forest and an XGBoost classifier independently for each disease.</li>
          <li>Evaluate both models with Accuracy, Precision, Recall, F1, ROC-AUC, and timing metrics.</li>
          <li>Persist both trained models plus the fitted scaler as <code>.pkl</code> files.</li>
          <li>Serve predictions via a FastAPI REST backend and automatically pick the better model.</li>
          <li>Explain predictions using SHAP TreeExplainer, translated into plain-English text.</li>
        </ol>
      </motion.section>

      <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card p-7 mt-6">
        <h2 className="font-display text-xl font-bold text-slate-900 mb-3">System Architecture</h2>
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {ARCHITECTURE.map((step, i) => (
            <React.Fragment key={step}>
              <div className="px-4 py-3 rounded-xl bg-primary-50 border border-primary-100 text-sm font-semibold text-primary-800 text-center flex-1">
                {step}
              </div>
              {i < ARCHITECTURE.length - 1 && <div className="text-primary-300 rotate-90 sm:rotate-0">→</div>}
            </React.Fragment>
          ))}
        </div>
      </motion.section>

      <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="card p-7 mt-6">
        <h2 className="font-display text-xl font-bold text-slate-900 mb-3">Future Scope</h2>
        <ul className="space-y-2 text-sm text-slate-600 leading-relaxed list-disc list-inside">
          <li>Extend to additional diseases (e.g. Parkinson's, Breast Cancer) using the same pipeline.</li>
          <li>Add deep learning models (ANN) as a third comparison point alongside RF and XGBoost.</li>
          <li>Integrate wearable/IoT device data for continuous, real-time risk monitoring.</li>
          <li>Deploy on cloud infrastructure with containerization (Docker/Kubernetes) for scalability.</li>
        </ul>
      </motion.section>

      <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card p-7 mt-6">
        <h2 className="font-display text-xl font-bold text-slate-900 mb-3">References</h2>
        <ul className="space-y-1.5 text-sm text-slate-600 leading-relaxed list-disc list-inside">
          <li>Pima Indians Diabetes Dataset — UCI Machine Learning Repository / Kaggle</li>
          <li>UCI Heart Disease Dataset (Cleveland) — UCI Machine Learning Repository</li>
          <li>Chronic Kidney Disease Dataset — UCI Machine Learning Repository</li>
          <li>Indian Liver Patient Dataset (ILPD) — UCI Machine Learning Repository</li>
          <li>Lundberg &amp; Lee, "A Unified Approach to Interpreting Model Predictions" (SHAP), NeurIPS 2017</li>
          <li>Chen &amp; Guestrin, "XGBoost: A Scalable Tree Boosting System", KDD 2016</li>
        </ul>
      </motion.section>

      <p className="text-xs text-slate-400 mt-8 text-center">
        This application is built strictly for academic demonstration. It contains no authentication,
        user accounts, or persistent database by design.
      </p>
    </div>
  )
}
