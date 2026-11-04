import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FaBriefcase, FaCodeBranch, FaLayerGroup } from 'react-icons/fa'
import { SiMongodb } from 'react-icons/si'
import SocialLinks from './SocialLinks'
import ResumeActions from './ResumeActions'
import site from '../data/site.json'
import profileImage from '../assets/profile/image.jpg'
import './Hero.css'

const roles = site.hero.roles

const Hero = () => {
  const [currentRole, setCurrentRole] = useState(0)
  const { hero, person } = site

  const statIcons = {
    projects: <FaCodeBranch />,
    experience: <FaBriefcase />,
    certificates: <FaLayerGroup />,
    stack: <SiMongodb />
  }

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentRole((prev) => (prev + 1) % roles.length)
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  const quickStats = hero.stats || []

  return (
    <section id="home" className="hero">
      <div className="hero-container hero-columns">
        <motion.div
          className="hero-content"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="hero-title">
            <motion.span
              className="hero-title-main"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <span className="title-part-1">{hero.prefix || person.displayName}</span>
              <span className="title-part-2 typing-animation">{roles[currentRole]}</span>
            </motion.span>
            <motion.span
              className="hero-title-sub"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              {hero.tagline}
            </motion.span>
          </h1>
          <motion.p
            className="hero-description"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            {hero.description}
          </motion.p>
        </motion.div>
        <div className="hero-support">
          <motion.div
            className="hero-profile-wrap"
            initial={{ opacity: 0, scale: 0.88, y: -24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
          >
            <div className="hero-profile-orbit hero-profile-orbit-one" />
            <div className="hero-profile-orbit hero-profile-orbit-two" />
            <div className="hero-profile-frame">
              <img src={profileImage} alt={person.displayName} className="hero-profile-image" />
            </div>
          </motion.div>
          <motion.div
            className="hero-contacts"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
          >
            <SocialLinks className="contact-link-hero" />
          </motion.div>
          <ResumeActions />

          <motion.div
            className="quick-stats-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
          >
            <div className="quick-stats-horizontal">
              {quickStats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  className="quick-stat-pill"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.9 + index * 0.1 }}
                  whileHover={{ y: -3, scale: 1.02 }}
                >
                  <span className="stat-icon-pill">{statIcons[stat.icon] || <FaBriefcase />}</span>
                  <div className="stat-content-pill">
                    <span className="stat-value-pill">{stat.value}</span>
                    <span className="stat-label-pill">{stat.label}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default Hero
