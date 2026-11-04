import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiX } from 'react-icons/fi'
import certificates from '../data/certificates.json'
import { resolveAssetImage } from '../utils/projectImages'
import './Certificates.css'

const Certificates = () => {
  const [selectedCert, setSelectedCert] = useState(null)
  const [certs, setCerts] = useState([])
  const dialog = useRef(null)

  useEffect(() => {
    if (!selectedCert) return
    const trigger = document.activeElement
    const onKey = event => {
      if (event.key === 'Escape') setSelectedCert(null)
      if (event.key === 'Tab') {
        const controls = dialog.current?.querySelectorAll('button, a[href], [tabindex="0"]')
        if (!controls?.length) return
        const first = controls[0]
        const last = controls[controls.length - 1]
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
      }
    }
    dialog.current?.querySelector('button')?.focus()
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); trigger?.focus() }
  }, [selectedCert])

  useEffect(() => {
    setCerts(
      certificates.map((certificate) => ({
        ...certificate,
        imageUrl: resolveAssetImage(certificate.image)
      }))
    )
  }, [])

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: 'easeOut'
      }
    }
  }

  return (
    <section id="certificates" className="certificates">
      <div className="container">
        <motion.div className="section-header" initial={{ opacity: 0, y: -20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} viewport={{ once: true }}>
          <h2 className="section-title">
            Certificates <span className="title-highlight">&amp; Achievements</span>
          </h2>
          <p className="section-subtitle">Professional certifications and training accomplishments</p>
        </motion.div>

        <motion.div className="certificates-grid" variants={containerVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}>
          {certs.map((cert) => (
            <motion.div key={cert.id} className="certificate-card" variants={itemVariants} role="button" tabIndex={0} aria-label={`View ${cert.title}`} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSelectedCert(cert) } }} onClick={() => setSelectedCert(cert)} whileHover={{ y: -5 }}>
              <div className="cert-preview">
                {cert.imageUrl ? <img src={cert.imageUrl} alt={cert.title} className="cert-preview-image" loading="lazy" /> : <div className="cert-icon">CERT</div>}
              </div>
              <h3 className="cert-title">{cert.title}</h3>
              <p className="cert-issuer">{cert.issuer}</p>
              <p className="cert-date">{cert.date}</p>
              <div className="cert-hover-text">Click to view</div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      <AnimatePresence>
        {selectedCert && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedCert(null)}>
            <motion.div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="certificate-dialog-title" className="modal-content" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" aria-label="Close certificate" onClick={() => setSelectedCert(null)}>
                <FiX />
              </button>
              <div className="cert-details">
                {selectedCert.imageUrl ? <img src={selectedCert.imageUrl} alt={selectedCert.title} className="cert-modal-image" /> : <div className="cert-icon-large">CERT</div>}
                <h2 id="certificate-dialog-title">{selectedCert.title}</h2>
                <p className="issuer-modal">{selectedCert.issuer}</p>
                <p className="date-modal">{selectedCert.date}</p>
                <p className="description-modal">{selectedCert.description}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

export default Certificates
