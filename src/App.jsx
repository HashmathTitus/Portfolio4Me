import { useState, useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import { ThemeProvider } from './context/ThemeContext'
import './App.css'
import Navigation from './components/Navigation'
import Hero from './components/Hero'
import Experience from './components/Experience'
import Skills from './components/Skills'
import Services from './components/Services'
import Projects from './components/Projects'
import Contact from './components/Contact'
import CustomCursor from './components/CustomCursor'
import StarryBackground from './components/StarryBackground'
import WaterAnimation from './components/WaterAnimation'
import Seo from './components/Seo'

function App() {
  const [activeSection, setActiveSection] = useState('home')

  useEffect(() => {
    const handleScroll = () => {
      const sections = ['home', 'experience', 'skills', 'services', 'projects', 'contact']
      const scrollPosition = window.scrollY + 110
      let current = 'home'

      for (const section of sections) {
        const element = document.getElementById(section)
        if (element) {
          const offsetTop = element.offsetTop
          if (scrollPosition >= offsetTop) current = section
        }
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = 'contact'
      setActiveSection(current)
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll)
    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
    }
  }, [])

  return (
    <ThemeProvider>
      <Seo />
      <MotionConfig reducedMotion="user"><div className="App">
        <CustomCursor />
        <StarryBackground />
        <WaterAnimation />
        <Navigation activeSection={activeSection} />
        <main>
          <Hero />
          <Experience />
          <Skills />
          <Services />
          <Projects />
          <Contact />
        </main>
      </div></MotionConfig>
    </ThemeProvider>
  )
}

export default App
