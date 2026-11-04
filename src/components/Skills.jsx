import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaCode, FaPalette, FaCog, FaComments, FaLightbulb, FaUsers, FaDatabase, FaServer, FaMobileAlt } from 'react-icons/fa'
import { SiReact, SiFigma, SiGit } from 'react-icons/si'
import skillsData from '../data/skills.json'
import './Skills.css'

const categoryIcons = {
  react: <SiReact />,
  server: <FaServer />,
  database: <FaDatabase />,
  mobile: <FaMobileAlt />,
  palette: <FaPalette />,
  tool: <FaCog />,
  user: <FaUsers />
}

const Skills = () => {
  const [activeTab, setActiveTab] = useState('Technical')

  const tabs = [
    { name: 'Technical', icon: <FaCode /> },
    { name: 'Soft Skills', icon: <FaUsers /> },
    { name: 'Tools', icon: <FaCog /> }
  ]

  const technicalSkills = skillsData.filter((item) => item.category !== 'Tools and Version Control' && item.category !== 'Soft Skills')
  const toolSkills = skillsData.filter((item) => item.category === 'Tools and Version Control' || item.category === 'UI/UX and Design')
  const softSkills = (skillsData.find((item) => item.category === 'Soft Skills')?.skills || []).map((skill) => ({
    title: skill,
    icon: skill.includes('Communication')
      ? <FaComments />
      : skill.includes('Problem') || skill.includes('Analytical')
        ? <FaLightbulb />
        : <FaUsers />,
    description: `${skill} applied in collaborative product and project delivery.`
  }))

  return (
    <section id="skills" className="skills">
      <div className="skills-container">
        <motion.h2 className="section-title" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
          Skills & Expertise
        </motion.h2>

        <motion.p className="skills-subtitle" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.2 }}>
          Technical competencies and practical skills developed through academic projects, freelance work, and internship experience.
        </motion.p>

        <motion.div className="skill-tabs" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.3 }}>
          {tabs.map((tab) => (
            <motion.button
              key={tab.name}
              className={`skill-tab ${activeTab === tab.name ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.name)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {tab.icon}
              <span>{tab.name}</span>
            </motion.button>
          ))}
        </motion.div>

        <AnimatePresence mode="wait">
          {activeTab === 'Technical' && (
            <motion.div key="technical" className="skills-content" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
              <div className="technical-grid-3 technical-categories-grid">
                {technicalSkills.map((category, index) => (
                  <motion.div key={category.id} className="skill-category-card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: index * 0.1 }} whileHover={{ y: -5 }}>
                    <div className="category-header">
                      <div className="category-icon-circle">{categoryIcons[category.icon] || <FaCode />}</div>
                      <h3 className="category-title-tech">{category.category}</h3>
                    </div>
                    <div className="skills-list-tech">
                      {category.skills.map((skill) => (
                        <div key={skill} className="skill-badge-with-icon">
                          <span className="skill-icon-small">{categoryIcons[category.icon] || <FaCode />}</span>
                          <span>{skill}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'Soft Skills' && (
            <motion.div key="soft-skills" className="skills-content" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
              <div className="soft-skills-grid">
                {softSkills.map((skill, index) => (
                  <motion.div key={skill.title} className="soft-skill-card-compact" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: index * 0.1 }} whileHover={{ y: -5, scale: 1.02 }}>
                    <div className="soft-skill-icon-compact">{skill.icon}</div>
                    <h3 className="soft-skill-title-compact">{skill.title}</h3>
                    <p className="soft-skill-description-compact">{skill.description}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'Tools' && (
            <motion.div key="tools" className="skills-content" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
              <div className="technical-grid-3">
                {toolSkills.map((category, index) => (
                  <motion.div key={category.id} className="skill-category-card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: index * 0.1 }} whileHover={{ y: -5 }}>
                    <div className="category-header">
                      <div className="category-icon-circle">{category.category === 'UI/UX and Design' ? <SiFigma /> : <SiGit />}</div>
                      <h3 className="category-title-tech">{category.category}</h3>
                    </div>
                    <div className="skills-list-tech">
                      {category.skills.map((tool) => (
                        <div key={tool} className="skill-badge-with-icon">
                          <span className="skill-icon-small">{category.category === 'UI/UX and Design' ? <SiFigma /> : <SiGit />}</span>
                          <span>{tool}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}

export default Skills
