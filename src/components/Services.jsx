import { motion } from 'framer-motion'
import { SiReact, SiFigma } from 'react-icons/si'
import { FaMobileAlt, FaServer, FaDatabase, FaLayerGroup } from 'react-icons/fa'
import services from '../data/services.json'
import './Services.css'

const iconMap = {
  frontend: <SiReact />,
  fullstack: <FaLayerGroup />,
  backend: <FaServer />,
  design: <SiFigma />,
  database: <FaDatabase />,
  mobile: <FaMobileAlt />
}

const Services = () => {
  return (
    <section id="services" className="services">
      <div className="container">
        <motion.h2
          className="section-title"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          What I Build
        </motion.h2>

        <motion.p
          className="services-subtitle"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          Practical development services focused on modern frontend engineering, MERN applications, UI design, APIs, and mobile-friendly product experiences.
        </motion.p>

        <div className="services-grid">
          {services.map((service, index) => (
            <motion.div
              key={service.id}
              className="service-card-professional"
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -8, scale: 1.02 }}
            >
              <div className="service-icon-professional">{iconMap[service.icon] || <FaServer />}</div>
              <h3 className="service-title-professional">{service.title}</h3>
              <p className="service-description-professional">{service.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Services
