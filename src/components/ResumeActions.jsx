import { motion } from 'framer-motion'
import site from '../data/site.json'

export default function ResumeActions() {
  if (!site.resume?.filename) return null
  const url = `${import.meta.env.BASE_URL}${site.resume.filename}`
  return <div className="resume-actions">
    <motion.a className="btn-send-message-new" href={url} download={site.resume.filename} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>Download Résumé</motion.a>
    <a href={url} target="_blank" rel="noopener noreferrer">View Résumé</a>
  </div>
}
