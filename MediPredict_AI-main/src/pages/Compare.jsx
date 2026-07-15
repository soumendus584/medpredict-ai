import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line,
} from 'recharts'
import { DISEASES } from '../constants/diseases.js'
import { getModelPerformance, getFeatureImportance } from '../services/api.js'
import LoadingSpinner from '../components/LoadingSpinner.jsx'

const METRIC_LABELS = [
  { key: 'accuracy', label: 'Accuracy' },
  { key: 'precision', label: 'Precision' },
  { key: 'recall', label: 'Recall' },
  { key: 'f1_score', label: 'F1 Score' },
  { key: 'roc_auc', label: 'ROC-AUC' },
]

export default function Compare() {
  const [selected, setSelected] = useState(DISEASES[0].key)
  const [metrics, setMetrics] = useState(null)
  const [importance, setImportance] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([getModelPerformance(selected), getFeatureImportance(selected)]).then(([m, fi]) => {
      setMetrics(m)
      setImportance(fi)
      setLoading(false)
    })
  }, [selected])

  const metricChartData = metrics
    ? METRIC_LABELS.map((m) => ({
        metric: m.label,
        'Random Forest': metrics.random_forest[m.key],
        XGBoost: metrics.xgboost[m.key],
      }))
    : []

  const rocChartData = metrics
    ? metrics.random_forest.roc_curve.fpr.map((fpr, i) => ({
        fpr: fpr.toFixed(2),
        RandomForest: metrics.random_forest.roc_curve.tpr[i],
      })).map((d, i) => ({
        ...d,
        XGBoost: metrics.xgboost.roc_curve.tpr[
          Math.min(i, metrics.xgboost.roc_curve.tpr.length - 1)
        ],
      }))
    : []

  const timingData = metrics
    ? [
        { model: 'Random Forest', 'Training Time (s)': metrics.random_forest.training_time_sec, 'Prediction Time (s)': metrics.random_forest.prediction_time_sec },
        { model: 'XGBoost', 'Training Time (s)': metrics.xgboost.training_time_sec, 'Prediction Time (s)': metrics.xgboost.prediction_time_sec },
      ]
    : []

  const featureImportanceData = importance
    ? importance.feature_names.map((name, i) => ({
        name,
        'Random Forest': importance.random_forest_importance[i] || 0,
        XGBoost: importance.xgboost_importance[i] || 0,
      })).sort((a, b) => b['Random Forest'] - a['Random Forest']).slice(0, 10)
    : []

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-10 py-12">
      <span className="section-eyebrow">Model Comparison</span>
      <h1 className="font-display text-3xl font-bold text-slate-900 mt-2">Random Forest vs XGBoost</h1>
      <p className="text-slate-500 mt-2 max-w-2xl">Side-by-side evaluation of both algorithms across every disease, based on a held-out 20% test split.</p>

      <div className="flex flex-wrap gap-3 mt-8">
        {DISEASES.map((d) => (
          <button
            key={d.key}
            onClick={() => setSelected(d.key)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold border-2 transition-colors ${
              selected === d.key ? 'border-primary-600 bg-primary-50 text-primary-700' : 'border-slate-200 text-slate-600 bg-white'
            }`}
          >
            {d.name}
          </button>
        ))}
      </div>

      {loading || !metrics ? (
        <LoadingSpinner label="Loading model metrics..." />
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 mt-8">
          {/* Winner banner */}
          <div className="card p-5 flex items-center justify-between flex-wrap gap-3 bg-primary-50 border-primary-100">
            <p className="text-sm text-slate-700">
              For <b>{metrics.display_name}</b>, the better performing model (by ROC-AUC) is:
            </p>
            <span className="px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-bold uppercase tracking-wide">
              {metrics.best_model === 'random_forest' ? 'Random Forest' : 'XGBoost'}
            </span>
          </div>

          {/* Metric comparison bar chart */}
          <div className="card p-6">
            <h3 className="font-display font-bold text-slate-900 mb-4">Accuracy / Precision / Recall / F1 / ROC-AUC</h3>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={metricChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="metric" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 1]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Random Forest" fill="#2563eb" radius={[6, 6, 0, 0]} />
                <Bar dataKey="XGBoost" fill="#0891b2" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* ROC Curve */}
            <div className="card p-6">
              <h3 className="font-display font-bold text-slate-900 mb-4">ROC Curve</h3>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={rocChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="fpr" label={{ value: 'False Positive Rate', position: 'insideBottom', offset: -5, fontSize: 11 }} tick={{ fontSize: 10 }} />
                  <YAxis domain={[0, 1]} label={{ value: 'True Positive Rate', angle: -90, position: 'insideLeft', fontSize: 11 }} tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="RandomForest" name="Random Forest" stroke="#2563eb" dot={false} strokeWidth={2} />
                  <Line type="monotone" dataKey="XGBoost" name="XGBoost" stroke="#0891b2" dot={false} strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Confusion Matrices */}
            <div className="card p-6">
              <h3 className="font-display font-bold text-slate-900 mb-4">Confusion Matrices</h3>
              <div className="grid grid-cols-2 gap-6">
                {[
                  { label: 'Random Forest', cm: metrics.random_forest.confusion_matrix, color: '#2563eb' },
                  { label: 'XGBoost', cm: metrics.xgboost.confusion_matrix, color: '#0891b2' },
                ].map((m) => (
                  <div key={m.label}>
                    <p className="text-xs font-semibold text-slate-600 mb-2 text-center">{m.label}</p>
                    <div className="grid grid-cols-2 gap-1">
                      {m.cm.flat().map((v, i) => (
                        <div
                          key={i}
                          className="aspect-square rounded-lg flex items-center justify-center text-white font-bold text-lg"
                          style={{ backgroundColor: m.color, opacity: 0.35 + (v / Math.max(...m.cm.flat())) * 0.65 }}
                        >
                          {v}
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-400 mt-1 px-1">
                      <span>Actual \\ Pred</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Training / Prediction time */}
          <div className="card p-6">
            <h3 className="font-display font-bold text-slate-900 mb-4">Training Time vs Prediction Time</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={timingData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="model" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Training Time (s)" fill="#2563eb" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Prediction Time (s)" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Feature importance */}
          <div className="card p-6">
            <h3 className="font-display font-bold text-slate-900 mb-4">Top Feature Importance</h3>
            <ResponsiveContainer width="100%" height={360}>
              <BarChart data={featureImportanceData} layout="vertical" margin={{ left: 30 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" width={160} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Random Forest" fill="#2563eb" radius={[0, 6, 6, 0]} />
                <Bar dataKey="XGBoost" fill="#0891b2" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}
    </div>
  )
}
