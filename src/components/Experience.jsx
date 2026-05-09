import { motion } from 'framer-motion'
import { FaBriefcase, FaMapMarkerAlt } from 'react-icons/fa'
import experiences from '../data/experiences.json'
import './Experience.css'

const Experience = () => {
  return (
    <section id="experience" className="experience">
      <div className="container">
        <motion.h2
          className="section-title"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          Professional Experience
        </motion.h2>

        <motion.p
          className="experience-subtitle"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          Internship and freelance work that shaped my practical approach to building usable web products.
        </motion.p>

        <div className="experience-list">
          {experiences.map((experience, index) => (
            <motion.article
              key={experience.id}
              className="experience-card"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <div className="experience-top">
                <div>
                  <p className="experience-role">
                    <FaBriefcase /> {experience.title}
                  </p>
                  <h3 className="experience-company">{experience.company}</h3>
                </div>
                <div className="experience-meta">
                  <span>{experience.duration}</span>
                  <span>
                    <FaMapMarkerAlt /> {experience.location}
                  </span>
                </div>
              </div>

              <p className="experience-description">{experience.description}</p>

              <ul className="experience-points">
                {experience.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>

              <div className="experience-tech">
                {experience.technologies.map((tech) => (
                  <span key={tech} className="experience-tech-pill">
                    {tech}
                  </span>
                ))}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Experience
