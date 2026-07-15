import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaCheckCircle,
  FaTimesCircle,
  FaFilePdf,
  FaRedo,
} from "react-icons/fa";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { DISEASES } from "../constants/diseases.js";
import {
  getDiseaseFields,
  predictDisease,
  getShapExplanation,
} from "../services/api.js";
import { usePrediction } from "../context/PredictionContext.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";

export default function Predict() {
  const [selected, setSelected] = useState(DISEASES[0].key);
  const [patientName, setPatientName] = useState("");
  const [patientSex, setPatientSex] = useState("male");
  const [fields, setFields] = useState([]);
  const [values, setValues] = useState({});
  const [loadingFields, setLoadingFields] = useState(true);
  const [predicting, setPredicting] = useState(false);
  const [result, setResult] = useState(null);
  const [shap, setShap] = useState(null);
  const [error, setError] = useState(null);
  const { setLastResult } = usePrediction();
  const navigate = useNavigate();

  const getSexFieldValue = (fieldName) => {
    const sexValue = patientSex === "male" ? 1 : 0;
    if (fieldName === "sex" || fieldName === "Gender") return sexValue;
    return null;
  };

  const isDiabetesPregnanciesHidden =
    selected === "diabetes" && patientSex === "male";

  const getSexLabel = () => (patientSex === "male" ? "Male" : "Female");

  useEffect(() => {
    setLoadingFields(true);
    setResult(null);
    setShap(null);
    setError(null);
    getDiseaseFields(selected).then((data) => {
      setFields(data.fields);
      const defaults = {};
      data.fields.forEach((f) => {
        const sexValue = getSexFieldValue(f.name);

        if (
          selected === "diabetes" &&
          patientSex === "male" &&
          f.name === "Pregnancies"
        ) {
          defaults[f.name] = 0;
        } else {
          defaults[f.name] = sexValue ?? "";
        }
      });
      setValues(defaults);
      setLoadingFields(false);
    });
  }, [selected]);

  useEffect(() => {
    setValues((prev) => {
      const next = { ...prev };
      fields.forEach((f) => {
        const sexValue = getSexFieldValue(f.name);
        if (sexValue !== null) {
          next[f.name] = sexValue;
        }
      });
      if (isDiabetesPregnanciesHidden) {
        next.Pregnancies = 0;
      }
      return next;
    });
  }, [patientSex, fields, isDiabetesPregnanciesHidden]);

  const handleChange = (name, val) => {
    setValues((prev) => ({ ...prev, [name]: val === "" ? "" : Number(val) }));
  };

  const handlePredict = async (e) => {
    e.preventDefault();
    if (!patientName.trim()) {
      setError("Please enter the patient name before running a prediction.");
      return;
    }
    setPredicting(true);
    setError(null);
    try {
      const res = await predictDisease(selected, values);
      const enrichedResult = {
        ...res,
        patient_name: patientName.trim(),
        patient_sex: getSexLabel(),
      };
      setResult(enrichedResult);
      setLastResult(enrichedResult);
      getShapExplanation(selected, values)
        .then(setShap)
        .catch(() => setShap(null));
    } catch (err) {
      setError(
        err?.response?.data?.detail ||
          "Prediction failed. Please check the input values and try again.",
      );
    } finally {
      setPredicting(false);
    }
  };

  const diseaseMeta = DISEASES.find((d) => d.key === selected);

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-10 py-12">
      <div className="max-w-2xl">
        <span className="section-eyebrow">Disease Prediction</span>
        <h1 className="font-display text-3xl font-bold text-slate-900 mt-2">
          Get an AI-powered risk assessment
        </h1>
        <p className="text-slate-500 mt-2">
          Choose a disease, enter the clinical parameters, and compare both
          models instantly.
        </p>
      </div>

      <div className="card p-6 mt-8 border border-slate-200">
        <h3 className="font-display font-bold text-slate-900 mb-4">
          Patient Profile
        </h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Patient Name
            </label>
            <input
              type="text"
              required
              className="input-field"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder="Enter patient name"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Sex
            </label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { key: "male", label: "Male" },
                { key: "female", label: "Female" },
              ].map((option) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setPatientSex(option.key)}
                  className={`rounded-xl border-2 px-4 py-3 text-sm font-semibold transition-all ${
                    patientSex === option.key
                      ? "border-primary-600 bg-primary-50 text-primary-700"
                      : "border-slate-200 bg-white text-slate-700 hover:border-primary-200"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Disease Selector */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
        {DISEASES.map((d) => (
          <button
            key={d.key}
            onClick={() => setSelected(d.key)}
            className={`text-left p-4 rounded-xl border-2 transition-all ${
              selected === d.key
                ? "border-primary-600 bg-primary-50"
                : "border-slate-200 bg-white hover:border-primary-200"
            }`}
          >
            <span
              className="w-9 h-9 rounded-lg flex items-center justify-center text-white mb-2"
              style={{ backgroundColor: d.color }}
            >
              <d.icon size={16} />
            </span>
            <p className="font-semibold text-sm text-slate-800">{d.name}</p>
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-5 gap-8 mt-10">
        {/* Input Form */}
        <div className="lg:col-span-2 card p-6 h-fit">
          <h3 className="font-display font-bold text-slate-900 mb-4">
            {diseaseMeta.name} — Input Parameters
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Sex-specific fields are auto-filled from the patient profile above.
          </p>
          {loadingFields ? (
            <LoadingSpinner label="Loading form fields..." />
          ) : (
            <form onSubmit={handlePredict} className="space-y-4">
              {fields.map((f) =>
                f.name === "Pregnancies" &&
                isDiabetesPregnanciesHidden ? null : (
                  <div key={f.name}>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {f.label}
                    </label>
                    {f.name === "sex" || f.name === "Gender" ? (
                      <input
                        type="text"
                        className="input-field bg-slate-50 text-slate-600"
                        value={
                          patientSex === "male" ? "1 (Male)" : "0 (Female)"
                        }
                        readOnly
                      />
                    ) : (
                      <input
                        type="number"
                        step={f.step}
                        min={f.min}
                        max={f.max}
                        required
                        className="input-field"
                        value={values[f.name] ?? ""}
                        onChange={(e) => handleChange(f.name, e.target.value)}
                      />
                    )}
                  </div>
                ),
              )}
              <button
                type="submit"
                disabled={predicting}
                className="btn-primary w-full py-3 text-sm mt-2"
              >
                {predicting ? "Predicting..." : "Predict"}
              </button>
              {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
            </form>
          )}
        </div>

        {/* Results */}
        <div className="lg:col-span-3">
          <AnimatePresence mode="wait">
            {!result && !predicting && (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="card p-10 text-center text-slate-400 h-full flex flex-col items-center justify-center"
              >
                <p className="text-sm">
                  Fill in the parameters and click <b>Predict</b> to see the
                  ensemble verdict here.
                </p>
              </motion.div>
            )}
            {predicting && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="card p-10"
              >
                <LoadingSpinner label="Running Random Forest & XGBoost..." />
              </motion.div>
            )}
            {result && !predicting && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Main verdict card */}
                <div
                  className={`card p-6 border-l-4 ${result.prediction === 1 ? "border-l-red-500" : "border-l-green-500"}`}
                >
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-3">
                      {result.prediction === 1 ? (
                        <FaTimesCircle className="text-red-500" size={28} />
                      ) : (
                        <FaCheckCircle className="text-green-500" size={28} />
                      )}
                      <div>
                        <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">
                          Prediction
                        </p>
                        <p
                          className={`font-display text-2xl font-bold ${result.prediction === 1 ? "text-red-600" : "text-green-600"}`}
                        >
                          {result.prediction_label}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">
                        Confidence Score
                      </p>
                      <p className="font-display text-2xl font-bold text-slate-800">
                        {result.confidence_score}%
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${result.prediction === 1 ? "bg-red-500" : "bg-green-500"}`}
                      style={{ width: `${result.probability_percent}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    Probability of positive class: {result.probability_percent}%
                  </p>
                </div>

                {/* Model comparison */}
                <div className="card p-6">
                  <h4 className="font-display font-bold text-slate-900 mb-4">
                    Model-by-Model Result
                  </h4>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {[
                      { key: "random_forest", label: "Random Forest" },
                      { key: "xgboost", label: "XGBoost" },
                    ].map((m) => {
                      const data = result[m.key];
                      const isBest = result.best_model === m.key;
                      return (
                        <div
                          key={m.key}
                          className={`p-4 rounded-xl border-2 ${isBest ? "border-primary-500 bg-primary-50" : "border-slate-200"}`}
                        >
                          <div className="flex items-center justify-between">
                            <p className="font-semibold text-sm text-slate-800">
                              {m.label}
                            </p>
                            {isBest && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary-600 text-white">
                                BEST MODEL
                              </span>
                            )}
                          </div>
                          <p
                            className={`font-display text-xl font-bold mt-2 ${data.prediction === 1 ? "text-red-600" : "text-green-600"}`}
                          >
                            {data.prediction_label}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            Accuracy: {data.accuracy}% &middot; Prob:{" "}
                            {data.probability_percent}%
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* SHAP explanation */}
                <div className="card p-6">
                  <h4 className="font-display font-bold text-slate-900 mb-1">
                    Why this prediction? (SHAP Explainability)
                  </h4>
                  {!shap && (
                    <p className="text-sm text-slate-400 mt-3">
                      Computing explanation...
                    </p>
                  )}
                  {shap && (
                    <>
                      <p className="text-sm text-slate-600 mt-2 mb-4">
                        {shap.explanation_text}
                      </p>
                      <ResponsiveContainer width="100%" height={260}>
                        <BarChart
                          data={shap.top_features}
                          layout="vertical"
                          margin={{ left: 10, right: 20 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            horizontal={false}
                          />
                          <XAxis type="number" tick={{ fontSize: 11 }} />
                          <YAxis
                            dataKey="feature"
                            type="category"
                            width={140}
                            tick={{ fontSize: 11 }}
                          />
                          <Tooltip formatter={(v) => v.toFixed(3)} />
                          <Bar dataKey="shap_value" radius={[0, 6, 6, 0]}>
                            {shap.top_features.map((entry, idx) => (
                              <Cell
                                key={idx}
                                fill={
                                  entry.shap_value > 0 ? "#dc2626" : "#16a34a"
                                }
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </>
                  )}
                </div>

                {/* Recommendation */}
                <div className="card p-6 bg-primary-50 border-primary-100">
                  <h4 className="font-display font-bold text-slate-900 mb-2">
                    Health Recommendation
                  </h4>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {result.recommendation}
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => navigate("/report")}
                    className="btn-primary px-6 py-3 text-sm flex items-center gap-2"
                  >
                    <FaFilePdf /> Go to Download Report
                  </button>
                  <button
                    onClick={() => {
                      setResult(null);
                      setShap(null);
                    }}
                    className="px-6 py-3 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold flex items-center gap-2"
                  >
                    <FaRedo /> New Prediction
                  </button>
                </div>

                <p className="text-xs text-slate-400 border-t border-slate-200 pt-4">
                  {result.disclaimer}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
