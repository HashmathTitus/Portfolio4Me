import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaMobileAlt, FaServer, FaShoppingBag, FaCode, FaExternalLinkAlt, FaGithub } from 'react-icons/fa'
import projectsRaw from '../data/projects.json'
import { resolveProjectImage } from '../utils/projectImages'
import './Projects.css'

const categories = [
  { name: 'All', icon: <FaCode /> },
  { name: 'Fullstack', icon: <FaServer /> },
  { name: 'Mobile', icon: <FaMobileAlt /> },
  { name: 'E-commerce', icon: <FaShoppingBag /> }
]

const Projects = () => {
  const [activeCategory, setActiveCategory] = useState('All')

  const projects = useMemo(
    () =>
      projectsRaw.map((project) => ({
        ...project,
        image: resolveProjectImage(project.image)
      })),
    []
  )

  const filteredProjects =
    activeCategory === 'All'
      ? projects
      : projects.filter((project) => Array.isArray(project.categories) && project.categories.includes(activeCategory))

  return (
    <section id="projects" className="projects">
      <div className="container">
        <motion.h2 className="section-title" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
          Featured Projects
        </motion.h2>

        <motion.div className="project-categories" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.2 }}>
          {categories.map((category) => (
            <motion.button
              key={category.name}
              className={`category-btn ${activeCategory === category.name ? 'active' : ''}`}
              onClick={() => setActiveCategory(category.name)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {category.icon}
              <span>{category.name}</span>
            </motion.button>
          ))}
        </motion.div>

        <AnimatePresence mode="wait">
          <motion.div key={activeCategory} className="projects-grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            {filteredProjects.map((project, index) => (
              <motion.div key={project.id} className="project-card" initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: index * 0.1 }} whileHover={{ y: -10 }}>
                <div className="project-image-wrapper">
                  {project.image ? (
                    <img src={project.image} alt={`${project.title} - ${project.subtitle}`} className="project-image" loading="lazy" />
                  ) : (
                    <div
                      className="project-image"
                      style={{
                        minHeight: 180,
                        background: 'var(--surface-muted, rgba(128, 128, 128, 0.15))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                      role="img"
                      aria-label={`${project.title} screenshot`}
                    />
                  )}
                </div>

                <div className="project-content">
                  <div className="project-header-row">
                    <h3 className="project-title-new">{project.title}</h3>
                    <div className="project-action-links">
                      <motion.a href={project.githubLink} target="_blank" rel="noopener noreferrer" className="action-link-icon" whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} title="View on GitHub">
                        <FaGithub />
                      </motion.a>
                      {project.liveLink ? (
                        <motion.a href={project.liveLink} target="_blank" rel="noopener noreferrer" className="action-link-icon" whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} title="Website">
                          <FaExternalLinkAlt />
                        </motion.a>
                      ) : null}
                    </div>
                  </div>

                  <div className="project-subtitle">{project.subtitle}</div>
                  <p className="project-description-new">{project.description}</p>

                  <div className="project-tech-pills">
                    {project.technologies.map((tech) => (
                      <span key={tech} className="tech-pill">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}

export default Projects
