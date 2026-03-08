import { motion } from 'framer-motion'

export default function DistressCard({ d }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.18 }}
      className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-glass backdrop-blur-glass"
    >
      <div className="flex items-center justify-between">
        <div className="text-sm text-white/60">Distress</div>
        <div className="text-xs text-white/60">{Math.round(d.confidence * 100)}%</div>
      </div>
      <div className="mt-1 text-lg font-semibold">{d.distress_type}</div>
      <div className="mt-3 text-xs text-white/60">
        bbox: [{d.bbox.x1.toFixed(1)}, {d.bbox.y1.toFixed(1)}] → [{d.bbox.x2.toFixed(1)}, {d.bbox.y2.toFixed(1)}]
      </div>
    </motion.div>
  )
}
