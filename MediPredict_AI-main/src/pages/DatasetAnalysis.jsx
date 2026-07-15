import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { DISEASES } from '../constants/diseases.js'
import { getDatasetAnalysis } from '../services/api.js'
import LoadingSpinner from '../components/LoadingSpinner.jsx'

const PIE_COLORS = ['#16a34a', '#dc2626']

function correlationColor(value) {
  // -1 (blue) -> 0 (white) -> 1 (red)
  const v = Math.max(-1, Math.min(1, value))
  if (v >= 0) {
    const intensity = Math.round(v * 200)
    return `rgb(255, ${255 - intensity}, ${255 - intensity})`
  }
  const intensity = Math.round(-v * 200)
  return `rgb(${255 - intensity}, ${255 - intensity}, 255)`
}

export default function DatasetAnalysis() {
  const [selected, setSelected] = useState(DISEASES[0].key)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    getDatasetAnalysis(selected).then((d) => {
      setData(d)
      setLoading(false)
    })
  }, [selected])

  const targetPieData = data
    ? Object.entries(data.target_distribution).map(([k, v]) => ({
        name: k === '1' ? 'Positive' : 'Negative',
        value: v,
      }))
    : []

  const corrFeatures = data ? Object.keys(data.correlation) : []

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-10 py-12">
      <span className="section-eyebrow">Dataset Analysis</span>
      <h1 className="font-display text-3xl font-bold text-slate-900 mt-2">Exploratory Data Analysis</h1>
      <p className="text-slate-500 mt-2 max-w-2xl">Inspect the raw data, missing values, distributions, and correlations behind each disease model.</p>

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

      {loading || !data ? (
        <LoadingSpinner label="Analyzing dataset..." />
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 mt-8">
          <div className="grid sm:grid-cols-3 gap-5">
            <div className="card p-5">
              <p className="text-xs text-slate-500 font-semibold uppercase">Total Rows</p>
              <p className="font-display text-3xl font-bold text-slate-900 mt-1">{data.shape.rows}</p>
            </div>
            <div className="card p-5">
              <p className="text-xs text-slate-500 font-semibold uppercase">Total Columns</p>
              <p className="font-display text-3xl font-bold text-slate-900 mt-1">{data.shape.columns}</p>
            </div>
            <div className="card p-5">
              <p className="text-xs text-slate-500 font-semibold uppercase">Features Used</p>
              <p className="font-display text-3xl font-bold text-slate-900 mt-1">{data.feature_names.length}</p>
            </div>
          </div>

          {/* Dataset preview */}
          <div className="card p-6 overflow-x-auto">
            <h3 className="font-display font-bold text-slate-900 mb-4">Dataset Preview</h3>
            <table className="min-w-full text-xs">
              <thead>
                <tr className="bg-slate-50">
                  {Object.keys(data.preview[0] || {}).map((col) => (
                    <th key={col} className="px-3 py-2 text-left font-semibold text-slate-600 whitespace-nowrap">{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.preview.map((row, i) => (
                  <tr key={i} className="border-t border-slate-100">
                    {Object.values(row).map((v, j) => (
                      <td key={j} className="px-3 py-2 text-slate-600 whitespace-nowrap">{v === null ? '—' : String(v)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Missing values */}
            <div className="card p-6">
              <h3 className="font-display font-bold text-slate-900 mb-4">Missing Values per Column</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={Object.entries(data.missing_values).map(([k, v]) => ({ name: k, missing: v }))}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 9 }} interval={0} angle={-45} textAnchor="end" height={70} />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="missing" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Target distribution */}
            <div className="card p-6">
              <h3 className="font-display font-bold text-slate-900 mb-4">Target Class Distribution</h3>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={targetPieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                    {targetPieData.map((entry, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Histograms */}
          <div className="card p-6">
            <h3 className="font-display font-bold text-slate-900 mb-4">Feature Distribution (Histograms)</h3>
            <div className="grid md:grid-cols-2 gap-6">
              {Object.entries(data.histograms).map(([feature, hist]) => {
                const chartData = hist.counts.map((c, i) => ({
                  bin: `${hist.bin_edges[i]}`,
                  count: c,
                }))
                return (
                  <div key={feature}>
                    <p className="text-xs font-semibold text-slate-600 mb-2">{feature}</p>
                    <ResponsiveContainer width="100%" height={160}>
                      <BarChart data={chartData}>
                        <XAxis dataKey="bin" tick={{ fontSize: 8 }} interval={1} />
                        <YAxis tick={{ fontSize: 9 }} allowDecimals={false} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#2563eb" radius={[3, 3, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Boxplots (rendered as summary stat cards since box charts need a custom shape) */}
          <div className="card p-6">
            <h3 className="font-display font-bold text-slate-900 mb-4">Boxplot Summary (Min / Q1 / Median / Q3 / Max)</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full text-xs">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="px-3 py-2 text-left font-semibold text-slate-600">Feature</th>
                    <th className="px-3 py-2 text-left font-semibold text-slate-600">Min</th>
                    <th className="px-3 py-2 text-left font-semibold text-slate-600">Q1</th>
                    <th className="px-3 py-2 text-left font-semibold text-slate-600">Median</th>
                    <th className="px-3 py-2 text-left font-semibold text-slate-600">Q3</th>
                    <th className="px-3 py-2 text-left font-semibold text-slate-600">Max</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(data.boxplots).map(([feature, b]) => (
                    <tr key={feature} className="border-t border-slate-100">
                      <td className="px-3 py-2 font-medium text-slate-700">{feature}</td>
                      <td className="px-3 py-2 text-slate-500">{b.min}</td>
                      <td className="px-3 py-2 text-slate-500">{b.q1}</td>
                      <td className="px-3 py-2 text-slate-500">{b.median}</td>
                      <td className="px-3 py-2 text-slate-500">{b.q3}</td>
                      <td className="px-3 py-2 text-slate-500">{b.max}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Correlation heatmap */}
          <div className="card p-6 overflow-x-auto">
            <h3 className="font-display font-bold text-slate-900 mb-4">Correlation Heatmap</h3>
            <div className="inline-block min-w-full">
              <div className="grid" style={{ gridTemplateColumns: `120px repeat(${corrFeatures.length}, 40px)` }}>
                <div />
                {corrFeatures.map((f) => (
                  <div key={f} className="text-[9px] text-slate-500 text-center -rotate-45 origin-bottom-left h-14 flex items-end justify-center whitespace-nowrap">
                    {f}
                  </div>
                ))}
                {corrFeatures.map((rowFeat) => (
                  <React.Fragment key={rowFeat}>
                    <div className="text-[10px] text-slate-600 font-medium flex items-center pr-2 truncate">{rowFeat}</div>
                    {corrFeatures.map((colFeat) => {
                      const val = data.correlation[colFeat]?.[rowFeat] ?? 0
                      return (
                        <div
                          key={colFeat}
                          title={`${rowFeat} vs ${colFeat}: ${val}`}
                          className="w-10 h-10 flex items-center justify-center text-[8px] border border-white"
                          style={{ backgroundColor: correlationColor(val) }}
                        >
                          {val.toFixed(1)}
                        </div>
                      )
                    })}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}
