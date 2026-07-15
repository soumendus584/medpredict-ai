import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { FaFilePdf, FaArrowRight } from 'react-icons/fa'
import { usePrediction } from '../context/PredictionContext.jsx'
import { generateReport } from '../services/api.js'

export default function Report() {
  const { lastResult } = usePrediction()
  const [downloading, setDownloading] = useState(false)

  const getBestModel = () => {
    const rfAccuracy = lastResult.random_forest.accuracy
    const xgbAccuracy = lastResult.xgboost.accuracy

    if (rfAccuracy > xgbAccuracy) {
      return { key: 'random_forest', label: 'Random Forest', accuracy: rfAccuracy }
    }

    if (xgbAccuracy > rfAccuracy) {
      return { key: 'xgboost', label: 'XGBoost', accuracy: xgbAccuracy }
    }

    return {
      key: lastResult.best_model,
      label: lastResult.best_model === 'random_forest' ? 'Random Forest' : 'XGBoost',
      accuracy: rfAccuracy,
    }
  }

  const bestModel = lastResult ? getBestModel() : null

  const handleDownload = async () => {
    setDownloading(true)
    try {
      const payload = {
        patient_name: lastResult.patient_name,
        patient_sex: lastResult.patient_sex,
        disease_name: lastResult.display_name,
        inputs: lastResult.inputs,
        prediction: lastResult.prediction,
        confidence: lastResult.confidence_score,
        rf_result: lastResult.random_forest.prediction_label,
        rf_accuracy: lastResult.random_forest.accuracy,
        xgb_result: lastResult.xgboost.prediction_label,
        xgb_accuracy: lastResult.xgboost.accuracy,
        best_model: bestModel.key,
        recommendation: lastResult.recommendation,
      }
      const blob = await generateReport(payload)
      const url = window.URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }))
      const link = document.createElement('a')
      link.href = url
      link.download = `${lastResult.display_name.replace(/\s+/g, '_')}_Report.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()
    } finally {
      setDownloading(false)
    }
  }

  if (!lastResult) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 text-center">
        <FaFilePdf className="mx-auto text-primary-200" size={56} />
        <h1 className="font-display text-2xl font-bold text-slate-900 mt-6">No prediction yet</h1>
        <p className="text-slate-500 mt-2">Run a disease prediction first, then come back here to download your PDF report.</p>
        <Link to="/predict" className="btn-primary inline-flex items-center gap-2 px-6 py-3 mt-6 text-sm">
          Go to Disease Prediction <FaArrowRight size={13} />
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-6 md:px-10 py-16">
      <span className="section-eyebrow">Download Report</span>
      <h1 className="font-display text-3xl font-bold text-slate-900 mt-2">Your Prediction Report</h1>
      <p className="text-slate-500 mt-2">A complete summary of your most recent prediction, ready to download as a PDF.</p>

      <div className="card p-6 mt-8">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase">Patient</p>
            <p className="font-display text-xl font-bold text-slate-900">{lastResult.patient_name || 'Unknown'}</p>
            <p className="text-sm text-slate-500 mt-1">Sex: {lastResult.patient_sex || 'Unknown'}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-500 font-semibold uppercase">Disease</p>
            <p className="font-display text-xl font-bold text-slate-900">{lastResult.display_name}</p>
          </div>
        </div>

        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase">Result</p>
            <p className={`font-display text-xl font-bold ${lastResult.prediction === 1 ? 'text-red-600' : 'text-green-600'}`}>
              {lastResult.prediction_label}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-500 font-semibold uppercase">Best Model From Trained Dataset</p>
            <p className="font-display text-xl font-bold text-slate-900">{bestModel.label} ({bestModel.accuracy}%)</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-slate-500">Confidence Score</p>
            <p className="font-semibold text-slate-800">{lastResult.confidence_score}%</p>
          </div>
          <div>
            <p className="text-slate-500">Random Forest Result</p>
            <p className="font-semibold text-slate-800">{lastResult.random_forest.prediction_label} ({lastResult.random_forest.accuracy}%)</p>
          </div>
          <div>
            <p className="text-slate-500">XGBoost Result</p>
            <p className="font-semibold text-slate-800">{lastResult.xgboost.prediction_label} ({lastResult.xgboost.accuracy}%)</p>
          </div>
        </div>

        <button onClick={handleDownload} disabled={downloading} className="btn-primary w-full py-3.5 text-sm mt-6 flex items-center justify-center gap-2">
          <FaFilePdf /> {downloading ? 'Generating PDF...' : 'Download PDF Report'}
        </button>
      </div>

      <p className="text-xs text-slate-400 mt-6 text-center">{lastResult.disclaimer}</p>
    </div>
  )
}
