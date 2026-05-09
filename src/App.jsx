import { useState, useEffect } from 'react'
import { ThemeProvider } from './context/ThemeContext'
import './App.css'
import Navigation from './components/Navigation'
import Hero from './components/Hero'
import About from './components/About'
import Experience from './components/Experience'
import Skills from './components/Skills'
import Services from './components/Services'
import Projects from './components/Projects'
import Certificates from './components/Certificates'
import Contact from './components/Contact'
import CustomCursor from './components/CustomCursor'
import StarryBackground from './components/StarryBackground'
import WaterAnimation from './components/WaterAnimation'
import Seo from './components/Seo'

function App() {
  const [activeSection, setActiveSection] = useState('home')

  useEffect(() => {
    const handleScroll = () => {
      const sections = ['home', 'about', 'experience', 'skills', 'services', 'projects', 'certificates', 'contact']
      const scrollPosition = window.scrollY + 100

      for (const section of sections) {
        const element = document.getElementById(section)
        if (element) {
          const offsetTop = element.offsetTop
          const offsetHeight = element.offsetHeight
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveSection(section)
            break
          }
        }
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <ThemeProvider>
      <Seo />
      <div className="App">
        <CustomCursor />
        <StarryBackground />
        <WaterAnimation />
        <Navigation activeSection={activeSection} />
        <main>
          <Hero />
          <About />
          <Experience />
          <Skills />
          <Services />
          <Projects />
          <Certificates />
          <Contact />
        </main>
      </div>
    </ThemeProvider>
  )
}

export default App
