/* eslint-disable react/prop-types */
import { motion } from 'framer-motion'
import { FaGithub, FaLinkedin, FaInstagram, FaGoogle, FaEnvelope, FaTelegram } from 'react-icons/fa'
import site from '../data/site.json'

const links = [
  ['Instagram', 'instagram', FaInstagram],
  ['Google Developer Profile', 'googleDeveloper', FaGoogle],
  ['GitHub', 'github', FaGithub],
  ['LinkedIn', 'linkedin', FaLinkedin],
  ['Email', 'email', FaEnvelope],
  ['Telegram', 'telegram', FaTelegram]
]
export default function SocialLinks({ className }) {
  return links.filter(([, key]) => site.contact[key]).map(([label, key, Icon]) => (
    <motion.a key={key} href={key === 'email' ? `mailto:${site.contact[key]}` : site.contact[key]}
      target={key === 'email' ? undefined : '_blank'} rel={key === 'email' ? undefined : 'noopener noreferrer'}
      className={className} aria-label={label} title={label} whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}>
      <Icon />
    </motion.a>
  ))
}
