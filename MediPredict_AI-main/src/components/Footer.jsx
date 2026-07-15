import React from 'react'
import { FaStethoscope, FaGithub } from 'react-icons/fa'

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-20">
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-12 grid md:grid-cols-4 gap-10">
        <div>
          <div className="flex items-center gap-2 text-white font-display font-bold text-lg mb-3">
            <span className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
              <FaStethoscope size={16} />
            </span>
            MediPredict AI
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            A Final Year MCA project demonstrating ensemble machine learning
            (Random Forest vs XGBoost) for multi-disease risk prediction.
          </p>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-3 text-sm tracking-wide">Diseases Covered</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li>Diabetes</li>
            <li>Heart Disease</li>
            <li>Chronic Kidney Disease</li>
            <li>Liver Disease</li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-3 text-sm tracking-wide">Technology</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li>React + Vite + Tailwind CSS</li>
            <li>FastAPI (Python)</li>
            <li>Scikit-learn &amp; XGBoost</li>
            <li>SHAP Explainability</li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-3 text-sm tracking-wide">Disclaimer</h4>
          <p className="text-sm text-slate-400 leading-relaxed">
            Predictions are for academic demonstration only and are not a
            substitute for professional medical advice, diagnosis, or treatment.
          </p>
        </div>
      </div>
      <div className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} MediPredict AI — Multi-Disease Diagnosis System (MCA Final Year Project)
      </div>
    </footer>
  )
}
