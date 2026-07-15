import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import { PredictionProvider } from './context/PredictionContext.jsx'

import Home from './pages/Home.jsx'
import Predict from './pages/Predict.jsx'
import Compare from './pages/Compare.jsx'
import DatasetAnalysis from './pages/DatasetAnalysis.jsx'
import Report from './pages/Report.jsx'
import About from './pages/About.jsx'

export default function App() {
  return (
    <PredictionProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/predict" element={<Predict />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/analysis" element={<DatasetAnalysis />} />
          <Route path="/report" element={<Report />} />
          <Route path="/about" element={<About />} />
        </Route>
      </Routes>
    </PredictionProvider>
  )
}
