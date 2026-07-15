import React from 'react'
import { motion } from 'framer-motion'

export default function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-slate-500">
      <motion.div
        className="w-10 h-10 rounded-full border-4 border-primary-100 border-t-primary-600"
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
      />
      <p className="text-sm font-medium">{label}</p>
    </div>
  )
}
