import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  FaArrowRight, FaBrain, FaChartLine, FaShieldAlt, FaBolt,
  FaReact, FaPython, FaChartBar,
} from 'react-icons/fa'
import { SiFastapi, SiScikitlearn, SiTailwindcss } from 'react-icons/si'
import { GiArtificialIntelligence } from 'react-icons/gi'
import { DISEASES } from '../constants/diseases.js'

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: 'easeOut' },
  }),
}

const WORKFLOW = [
  { step: 'Input', detail: 'User enters clinical parameters for the chosen disease.' },
  { step: 'Preprocess', detail: 'Backend scales inputs using the same pipeline used at training time.' },
  { step: 'Dual Inference', detail: 'Both Random Forest and XGBoost models score the input independently.' },
  { step: 'Compare & Select', detail: 'The system automatically returns the better-performing model\u2019s verdict.' },
  { step: 'Explain', detail: 'SHAP values reveal which features drove the prediction.' },
]

const FEATURES = [
  { icon: FaBrain, title: 'Dual-Model Ensemble', desc: 'Every disease is scored by both Random Forest and XGBoost, then the stronger model is used automatically.' },
  { icon: FaChartLine, title: 'Live Model Comparison', desc: 'Interactive charts for accuracy, precision, recall, F1, ROC-AUC, and timing across both algorithms.' },
  { icon: FaShieldAlt, title: 'Explainable AI', desc: 'SHAP-powered explanations translate model internals into plain-English reasoning.' },
  { icon: FaBolt, title: 'Instant PDF Reports', desc: 'Download a clean, shareable prediction report with a single click.' },
]

const TECH = [
  { icon: FaReact, name: 'React + Vite' },
  { icon: SiTailwindcss, name: 'Tailwind CSS' },
  { icon: FaPython, name: 'Python' },
  { icon: SiFastapi, name: 'FastAPI' },
  { icon: SiScikitlearn, name: 'Scikit-learn' },
  { icon: GiArtificialIntelligence, name: 'XGBoost' },
  { icon: FaChartBar, name: 'SHAP' },
]

export default function Home() {
  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary-50 via-white to-white">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-primary-100 blur-3xl opacity-70" />
        <div className="absolute top-40 -left-32 w-80 h-80 rounded-full bg-cyan-100 blur-3xl opacity-60" />

        <div className="relative max-w-7xl mx-auto px-6 md:px-10 pt-16 pb-20 md:pt-24 md:pb-28 grid lg:grid-cols-2 gap-14 items-center">
          <motion.div initial="hidden" animate="show" variants={fadeUp}>
            <span className="section-eyebrow">Ensemble Learning · Random Forest vs XGBoost</span>
            <h1 className="font-display text-4xl md:text-5xl font-extrabold text-slate-900 mt-4 leading-tight">
              Multi-Disease Diagnosis,<br />
              <span className="text-primary-600">Powered by Two Models Instead of One</span>
            </h1>
            <p className="mt-5 text-slate-600 text-lg leading-relaxed max-w-xl">
              MediPredict AI trains a Random Forest and an XGBoost classifier for
              Diabetes, Heart Disease, Chronic Kidney Disease, and Liver Disease —
              then automatically serves you the prediction from whichever model
              performs best, with full transparency into why.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/predict" className="btn-primary px-6 py-3.5 flex items-center gap-2 text-sm">
                Start a Prediction <FaArrowRight size={14} />
              </Link>
              <Link to="/compare" className="px-6 py-3.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold hover:border-primary-400 hover:text-primary-700 transition-colors">
                View Model Comparison
              </Link>
            </div>
            <div className="mt-10 flex gap-8">
              <div>
                <p className="font-display text-2xl font-bold text-slate-900">4</p>
                <p className="text-xs text-slate-500 mt-1">Diseases Covered</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-slate-900">8</p>
                <p className="text-xs text-slate-500 mt-1">Trained Models</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-slate-900">2</p>
                <p className="text-xs text-slate-500 mt-1">Algorithms Compared</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="relative"
          >
            <div className="card p-6 md:p-8">
              <p className="section-eyebrow mb-4">Live Ensemble Verdict</p>
              {DISEASES.map((d, i) => (
                <motion.div
                  key={d.key}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.12, duration: 0.4 }}
                  className="flex items-center justify-between py-3 border-b last:border-none border-slate-100"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-lg flex items-center justify-center text-white" style={{ backgroundColor: d.color }}>
                      <d.icon size={16} />
                    </span>
                    <span className="text-sm font-semibold text-slate-800">{d.name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-medium">
                    <span className="px-2 py-1 rounded-md bg-slate-100 text-slate-600">RF</span>
                    <span className="px-2 py-1 rounded-md bg-slate-100 text-slate-600">XGB</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* PROJECT OVERVIEW */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-16">
        <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp} className="max-w-3xl">
          <span className="section-eyebrow">Project Overview</span>
          <h2 className="font-display text-3xl font-bold text-slate-900 mt-3">
            One clean pipeline, four independent diagnoses
          </h2>
          <p className="mt-4 text-slate-600 leading-relaxed">
            This system takes raw clinical datasets, cleans them, and trains two
            independent classifiers — Random Forest and XGBoost — for each
            disease. Every prediction ships with a side-by-side comparison of
            both models, a confidence score, a SHAP-based explanation, and a
            downloadable PDF report.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-10">
          {DISEASES.map((d, i) => (
            <motion.div
              key={d.key}
              custom={i}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              variants={fadeUp}
              className="card p-6 hover:shadow-cardHover transition-shadow"
            >
              <span className="w-11 h-11 rounded-xl flex items-center justify-center text-white mb-4" style={{ backgroundColor: d.color }}>
                <d.icon size={20} />
              </span>
              <h3 className="font-display font-bold text-slate-900">{d.name}</h3>
              <p className="text-xs text-primary-600 font-semibold mt-1">{d.tagline}</p>
              <p className="text-sm text-slate-500 mt-3 leading-relaxed">{d.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* WORKFLOW */}
      <section className="bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-6 md:px-10 py-16">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
            <span className="section-eyebrow">Workflow</span>
            <h2 className="font-display text-3xl font-bold text-slate-900 mt-3">From input to explained diagnosis</h2>
          </motion.div>

          <div className="mt-10 grid md:grid-cols-5 gap-6">
            {WORKFLOW.map((w, i) => (
              <motion.div
                key={w.step}
                custom={i}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                variants={fadeUp}
                className="relative"
              >
                <div className="text-3xl font-display font-extrabold text-primary-100">{String(i + 1).padStart(2, '0')}</div>
                <h4 className="font-display font-bold text-slate-900 mt-1">{w.step}</h4>
                <p className="text-sm text-slate-500 mt-2 leading-relaxed">{w.detail}</p>
                {i < WORKFLOW.length - 1 && (
                  <div className="hidden md:block absolute top-3 -right-3 w-6 h-px bg-slate-200" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* TECH STACK */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-16">
        <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
          <span className="section-eyebrow">Technology Stack</span>
          <h2 className="font-display text-3xl font-bold text-slate-900 mt-3">Built with a modern, production-grade stack</h2>
        </motion.div>

        <div className="mt-10 flex flex-wrap gap-4">
          {TECH.map((t, i) => (
            <motion.div
              key={t.name}
              custom={i}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              variants={fadeUp}
              className="flex items-center gap-2.5 px-5 py-3 rounded-xl bg-white border border-slate-200 shadow-sm"
            >
              <t.icon size={18} className="text-primary-600" />
              <span className="text-sm font-semibold text-slate-700">{t.name}</span>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="bg-slate-900 py-16">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
            <span className="section-eyebrow text-primary-400">Features &amp; Advantages</span>
            <h2 className="font-display text-3xl font-bold text-white mt-3">Why an ensemble comparison matters</h2>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-10">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                custom={i}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                variants={fadeUp}
                className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700"
              >
                <span className="w-10 h-10 rounded-lg bg-primary-600 flex items-center justify-center text-white mb-4">
                  <f.icon size={17} />
                </span>
                <h3 className="font-display font-bold text-white">{f.title}</h3>
                <p className="text-sm text-slate-400 mt-2 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-20 text-center">
        <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-slate-900">Ready to see the ensemble in action?</h2>
          <p className="text-slate-500 mt-3">No sign-up needed — jump straight into a prediction.</p>
          <Link to="/predict" className="btn-primary inline-flex items-center gap-2 px-7 py-3.5 mt-7 text-sm">
            Try a Prediction <FaArrowRight size={14} />
          </Link>
        </motion.div>
      </section>
    </div>
  )
}
