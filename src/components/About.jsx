import { motion } from 'framer-motion'
import site from '../data/site.json'
import './About.css'

const About = () => {
  const aboutData = site.about

  return (
    <section id="about" className="about">
      <div className="container">
        <motion.h2
          className="section-title"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          {aboutData.title} <span className="title-highlight">{site.person.displayName.split(' ')[0]}</span>
        </motion.h2>

        <div className="about-wrapper">
          <div className="about-content">
            <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.1 }}>
              {aboutData.description}
            </motion.p>
            <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.2 }}>
              {aboutData.extra}
            </motion.p>
            <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.3 }}>
              Passionate about learning new technologies and solving complex problems through clean, user-focused software solutions.
            </motion.p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default About
