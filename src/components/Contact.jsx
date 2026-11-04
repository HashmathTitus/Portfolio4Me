import { lazy, Suspense, useState } from 'react'
import { motion } from 'framer-motion'
import { FaPaperPlane } from 'react-icons/fa'
import SocialLinks from './SocialLinks'
import ResumeActions from './ResumeActions'
import site from '../data/site.json'
import { logger } from '../utils/browserLogger'
import './Contact.css'

const PortfolioRating = lazy(() => import('./PortfolioRating'))

const Contact = () => {
  const { person } = site
  const year = new Date().getFullYear()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  })

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    logger.info('Form submitted')
    logger.debug('Form payload', formData)
    alert('Thank you for your message! I will get back to you soon.')
    setFormData({ name: '', email: '', subject: '', message: '' })
  }

  return (
    <section id="contact" className="contact">
      <div className="contact-container">
        <motion.h2 className="section-title contact-title-styled" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
          Contact <span className="title-highlight">Me</span>
        </motion.h2>

        <motion.p className="contact-subtitle-main" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.2 }}>
          Feel free to reach out with any questions, project inquiries, or just to say hello. I&apos;m always open to discussing new opportunities and ideas.
        </motion.p>

        <motion.div className="contact-form-card" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.3 }}>
          <h3 className="form-card-title">Send a Message</h3>

          <form className="contact-form-modern" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group-contact">
                <input type="text" id="name" name="name" placeholder="Your Name *" value={formData.name} onChange={handleChange} required />
              </div>
              <div className="form-group-contact">
                <input type="email" id="email" name="email" placeholder="Your Email *" value={formData.email} onChange={handleChange} required />
              </div>
            </div>

            <div className="form-group-contact">
              <input type="text" id="subject" name="subject" placeholder="Subject *" value={formData.subject} onChange={handleChange} required />
            </div>

            <div className="form-group-contact">
              <textarea id="message" name="message" rows="4" placeholder="Your Message *" value={formData.message} onChange={handleChange} required></textarea>
            </div>

            <motion.button type="submit" className="btn-send-message-new" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              Send Message <FaPaperPlane />
            </motion.button>
          </form>
        </motion.div>
      </div>

      <ResumeActions />
      {import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY && import.meta.env.VITE_TURNSTILE_SITE_KEY && <Suspense fallback={null}><PortfolioRating /></Suspense>}
      <footer className="footer">
        <div className="footer-content">
          <p className="footer-copyright">Â© {year} {person.copyrightName}. All rights reserved.</p>
          <div className="footer-social">
            <SocialLinks className="footer-social-icon" />
          </div>
        </div>
      </footer>
    </section>
  )
}

export default Contact
