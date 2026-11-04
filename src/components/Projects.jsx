import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaCode, FaExternalLinkAlt, FaGithub } from 'react-icons/fa'
import projectsRaw from '../data/projects.json'
import { resolveProjectImage } from '../utils/projectImages'
import './Projects.css'

const categories = ['All', ...new Set(projectsRaw.flatMap(project => project.categories))]
export default function Projects() {
  const [activeCategory, setActiveCategory] = useState('All')
  const [showAll, setShowAll] = useState(false)
  const projects = useMemo(() => projectsRaw.map(project => ({ ...project, genericImage: project.image === 'projects/github.jpg', image: resolveProjectImage(project.image) })), [])
  const filtered = activeCategory === 'All' ? (showAll ? projects : projects.slice(0, 4)) : projects.filter(project => project.categories.includes(activeCategory))
  return <section id="projects" className="projects">
    <div className="container">
      <motion.h2 className="section-title" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>Featured Projects</motion.h2>
      <div className="project-categories" role="group" aria-label="Filter projects">
        {categories.map(category => <motion.button key={category} className={`category-btn ${activeCategory === category ? 'active' : ''}`}
          aria-pressed={activeCategory === category} onClick={() => setActiveCategory(category)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}><FaCode /><span>{category}</span></motion.button>)}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={activeCategory} className="projects-grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          {filtered.map((project, index) => <motion.article key={project.id} className="project-card" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.35, delay: Math.min(index, 3) * 0.04 }} whileHover={{ y: -6 }}>
            <div className={`project-image-wrapper${project.genericImage || !project.image ? ' project-image-symbol' : ''}`} aria-hidden={project.image ? undefined : true}>{project.image && <img src={project.image} alt={project.genericImage ? '' : `${project.title} preview`} className="project-image" loading="lazy" />}</div>
            <div className="project-content">
              <h3 className="project-title-new">{project.title}</h3>
              <div className="project-subtitle">{project.subtitle}</div>
              <p className="project-description-new">{project.description.length > 145 ? `${project.description.slice(0, 142).replace(/\s+\S*$/, '')}…` : project.description}</p>
              <div className="project-tech-pills">{project.technologies.slice(0, 4).map(tech => <span key={tech} className="tech-pill">{tech}</span>)}{project.technologies.length > 4 && <span className="tech-pill">+{project.technologies.length - 4}</span>}</div>
              {(project.description.length > 145 || project.technologies.length > 4) && <details><summary>View details</summary><p>{project.description}</p><div className="project-tech-pills">{project.technologies.map(tech => <span className="tech-pill" key={tech}>{tech}</span>)}</div></details>}
              <div className="project-action-links">
                <a href={project.githubLink} target="_blank" rel="noopener noreferrer" className="action-link-icon" aria-label={`View ${project.title} on GitHub`} title="View on GitHub"><FaGithub /></a>
                {project.liveLink && <a href={project.liveLink} target="_blank" rel="noopener noreferrer" className="action-link-icon" aria-label={`Visit ${project.title}`}><FaExternalLinkAlt /></a>}
              </div>
            </div>
          </motion.article>)}
        </motion.div>
      </AnimatePresence>
      {activeCategory === 'All' && <div className="view-more-container"><motion.button className="btn-view-more-projects" onClick={() => setShowAll(!showAll)} aria-expanded={showAll} whileTap={{ scale: 0.98 }}>{showAll ? 'Show primary projects' : 'Show all projects'}</motion.button></div>}
    </div>
  </section>
}
