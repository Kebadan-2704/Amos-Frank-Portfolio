import { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { FaUser, FaEnvelope, FaPhone, FaCommentDots, FaPaperPlane, FaInstagram, FaMusic, FaCheckCircle, FaExclamationTriangle, FaWhatsapp } from 'react-icons/fa';
import { artistInfo as staticArtistInfo } from '../data/tracks';
import { usePortfolioData } from '../context/DataContext';
import useIsHoverDevice from '../hooks/useIsHoverDevice';
import analytics from '../utils/analytics';
import './Contact.css';

// Web3Forms — Free, no signup. Get your key at https://web3forms.com (just enter your email)
const WEB3FORMS_KEY = (import.meta.env.VITE_WEB3FORMS_KEY || '').trim();
const HAS_WEB3FORMS = Boolean(WEB3FORMS_KEY && WEB3FORMS_KEY !== 'your_access_key_here');

const TOPIC_PRESETS = {
  production: "Hi Amos, I'd like to discuss a music production or arrangement project.",
  live: "Hi Amos, I'd like to inquire about booking a live performance or session.",
  lessons: "Hi Amos, I'm interested in learning keyboard, bass guitar, or music production at Musik Hub.",
};

const Contact = () => {
  const { artistInfo: firestoreArtist } = usePortfolioData();
  const artistInfo = firestoreArtist || staticArtistInfo;
  const location = useLocation();
  const initialTopic = new URLSearchParams(location.search).get('topic');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: TOPIC_PRESETS[initialTopic] || '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // null | 'success' | 'mailto' | 'error' | 'validation'
  const [validationMessage, setValidationMessage] = useState('');
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });
  const isHover = useIsHoverDevice();

  useEffect(() => {
    const topic = new URLSearchParams(location.search).get('topic');
    const preset = TOPIC_PRESETS[topic];
    if (!preset) return;
    setFormData((prev) => {
      if (!prev.message || Object.values(TOPIC_PRESETS).includes(prev.message)) {
        return { ...prev, message: preset };
      }
      return prev;
    });
  }, [location.search]);

  // Memoize waveform random values to prevent jitter on re-render (Bug 5 fix)
  const waveValues = useMemo(() =>
    [...Array(20)].map((_, i) => ({
      heightMax: 8 + Math.random() * 18,
      duration: 0.8 + Math.random() * 0.4,
      delay: i * 0.05,
    }))
  , []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);
    setValidationMessage('');

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedMessage = formData.message.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!trimmedName) {
      setIsSubmitting(false);
      setValidationMessage('Please enter your name.');
      setSubmitStatus('validation');
      analytics.submitContactForm('validation_error');
      setTimeout(() => setSubmitStatus(null), 5000);
      return;
    }

    if (!emailRegex.test(trimmedEmail)) {
      setIsSubmitting(false);
      setValidationMessage('Please enter a valid email address.');
      setSubmitStatus('validation');
      analytics.submitContactForm('validation_error');
      setTimeout(() => setSubmitStatus(null), 5000);
      return;
    }

    if (!trimmedMessage) {
      setIsSubmitting(false);
      setValidationMessage('Please enter your message.');
      setSubmitStatus('validation');
      analytics.submitContactForm('validation_error');
      setTimeout(() => setSubmitStatus(null), 5000);
      return;
    }

    try {
      if (HAS_WEB3FORMS) {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            access_key: WEB3FORMS_KEY,
            name: trimmedName,
            email: trimmedEmail,
            phone: formData.phone.trim(),
            message: trimmedMessage,
            subject: `Portfolio Contact from ${trimmedName}`,
            from_name: `${artistInfo.name} Portfolio`,
          }),
        });

        const result = await response.json();
        if (result.success) {
          setSubmitStatus('success');
          analytics.submitContactForm('success');
          setFormData({ name: '', email: '', phone: '', message: '' });
        } else {
          setSubmitStatus('error');
          analytics.submitContactForm('api_error');
        }
      } else {
        const subject = encodeURIComponent(`Portfolio Contact from ${trimmedName}`);
        const body = encodeURIComponent(
          `Name: ${trimmedName}\nEmail: ${trimmedEmail}\nPhone: ${formData.phone.trim()}\n\nMessage:\n${trimmedMessage}`
        );
        window.open(`mailto:${artistInfo.contact.email}?subject=${subject}&body=${body}`, '_self');
        setSubmitStatus('mailto');
        analytics.submitContactForm('mailto_fallback');
      }

      setTimeout(() => setSubmitStatus(null), 6000);
    } catch (error) {
      console.error('Contact form error:', error);
      setSubmitStatus('error');
      analytics.submitContactForm('network_error');
      setTimeout(() => setSubmitStatus(null), 5000);
    } finally {
      setIsSubmitting(false);
    }
  }, [formData, artistInfo]);

  const container = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.15 } },
  };
  const item = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.33, 1, 0.68, 1] } },
  };

  const infoItems = [
    { icon: FaEnvelope, label: 'Email', value: artistInfo.contact.email, type: 'email' },
    { icon: FaPhone, label: 'Phone', value: artistInfo.contact.phone, type: 'phone' },
  ];

  const getLinkHref = (info) => {
    if (info.type === 'email') return `mailto:${info.value}`;
    if (info.type === 'phone') return `tel:${info.value.replace(/[^0-9+]/g, '')}`;
    return '#';
  };

  const whatsappNumber = artistInfo.contact.phone.replace(/[^0-9]/g, '');

  return (
    <section id="contact" className="contact section">
      {/* Background decoration */}
      <div className="contact-bg-glow" />
      <div className="contact-grid-lines" aria-hidden="true" />

      <div className="container" ref={ref}>
        <motion.div className="section-header" variants={container} initial="hidden" animate={isInView ? 'visible' : 'hidden'}>
          <motion.p className="section-subtitle" variants={item}>Get In Touch</motion.p>
          <motion.h2 className="section-title" variants={item}>Contact <span className="accent">Me</span></motion.h2>
          <motion.p className="section-description" variants={item}>
            Have a collaboration idea, booking inquiry, or want to learn music? Drop a message!
          </motion.p>
        </motion.div>

        <motion.div className="contact-grid" variants={container} initial="hidden" animate={isInView ? 'visible' : 'hidden'}>
          {/* Left - Info */}
          <motion.div className="contact-info" variants={item}>
            <h3 className="contact-info-title">Let's Create <span className="text-accent">Together</span></h3>
            <p className="contact-info-desc">
              Whether it's a collaboration, live performance, music production, or learning an instrument — I'm all ears. Let's make something extraordinary.
            </p>

            <div className="contact-info-items">
              {infoItems.map((info, index) => (
                <motion.a
                  href={getLinkHref(info)}
                  key={index}
                  className="contact-info-item"
                  variants={item}
                  whileHover={isHover ? { x: 6, borderColor: 'rgba(229,9,20,0.15)' } : undefined}
                >
                  <div className="contact-info-icon"><info.icon /></div>
                  <div>
                    <span className="contact-info-label">{info.label}</span>
                    <span className="contact-info-value">{info.value}</span>
                  </div>
                </motion.a>
              ))}
            </div>

            <div className="contact-socials">
              <motion.a href={artistInfo.social.instagram} className="contact-social-link instagram" target="_blank" rel="me noopener noreferrer" aria-label="Instagram" whileHover={isHover ? { y: -5, scale: 1.1 } : undefined} whileTap={{ scale: 0.9 }}><FaInstagram /></motion.a>
              <motion.a href={artistInfo.social.musikHub} className="contact-social-link musik-hub" target="_blank" rel="me noopener noreferrer" aria-label="Musik Hub Classes" whileHover={isHover ? { y: -5, scale: 1.1 } : undefined} whileTap={{ scale: 0.9 }}><FaMusic /></motion.a>
              <motion.a href={`https://wa.me/${whatsappNumber}`} className="contact-social-link whatsapp" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" whileHover={isHover ? { y: -5, scale: 1.1 } : undefined} whileTap={{ scale: 0.9 }}><FaWhatsapp /></motion.a>
            </div>

            {/* Musik Hub CTA */}
            <motion.a
              href={artistInfo.social.musikHub}
              target="_blank"
              rel="me noopener noreferrer"
              className="contact-musik-hub-cta"
              whileHover={isHover ? { scale: 1.02 } : undefined}
              whileTap={{ scale: 0.98 }}
            >
              <FaMusic className="musik-hub-icon" />
              <div>
                <span className="musik-hub-title">Learn Music at Musik Hub</span>
                <span className="musik-hub-desc">Keyboard, Bass Guitar & Music Production classes</span>
              </div>
            </motion.a>

            {/* Music waveform decoration */}
            <div className="contact-waveform" aria-hidden="true">
              {waveValues.map((wv, i) => (
                <motion.div
                  key={i}
                  className="contact-wave-bar"
                  animate={{ height: [3, wv.heightMax, 3] }}
                  transition={{ duration: wv.duration, repeat: Infinity, delay: wv.delay }}
                />
              ))}
            </div>
          </motion.div>

          {/* Right - Form */}
          <motion.form className="contact-form glass-card" variants={item} onSubmit={handleSubmit} noValidate>
            {/* Decorative corner accents */}
            <div className="form-corner form-corner-tl" aria-hidden="true" />
            <div className="form-corner form-corner-br" aria-hidden="true" />

            {/* ARIA Live Region for Screen Readers */}
            <div aria-live="polite" className="sr-only">
              {submitStatus === 'success' && 'Your message was successfully sent!'}
              {submitStatus === 'mailto' && 'Your email app was opened with your message. Please click send there to complete your inquiry.'}
              {submitStatus === 'validation' && validationMessage}
              {submitStatus === 'error' && 'There was a network error sending your message. Please try again.'}
            </div>

            {[
              { icon: FaUser, name: 'name', type: 'text', placeholder: 'Your Name', autoComplete: 'name', required: true },
              { icon: FaEnvelope, name: 'email', type: 'email', placeholder: 'Your Email', autoComplete: 'email', required: true },
              { icon: FaPhone, name: 'phone', type: 'tel', placeholder: 'Phone Number', autoComplete: 'tel' },
            ].map(field => (
              <div key={field.name} className="contact-form-group">
                <label htmlFor={`contact-${field.name}`} className="sr-only">{field.placeholder}</label>
                <field.icon className="contact-form-icon" />
                <input
                  type={field.type} name={field.name} placeholder={field.placeholder}
                  value={formData[field.name]} onChange={handleChange}
                  autoComplete={field.autoComplete}
                  required={field.required} id={`contact-${field.name}`}
                  aria-label={field.placeholder}
                  aria-invalid={submitStatus === 'validation' && field.required && !formData[field.name].trim() ? 'true' : 'false'}
                />
                <div className="input-focus-bar" />
              </div>
            ))}

            <div className="contact-form-group">
              <label htmlFor="contact-message" className="sr-only">Your Message</label>
              <FaCommentDots className="contact-form-icon textarea-icon" />
              <textarea
                name="message" placeholder="Your Message"
                value={formData.message} onChange={handleChange}
                required rows={5} id="contact-message"
                aria-label="Your Message"
                aria-invalid={submitStatus === 'validation' && !formData.message.trim() ? 'true' : 'false'}
              />
              <div className="input-focus-bar" />
            </div>

            <motion.button
              type="submit" className="btn btn-primary contact-submit-btn"
              disabled={isSubmitting}
              whileHover={isHover ? { scale: 1.01, boxShadow: '0 12px 35px rgba(229,9,20,0.4)' } : undefined}
              whileTap={{ scale: 0.98 }}
              aria-disabled={isSubmitting}
            >
              {isSubmitting ? (
                <span className="contact-spinner" aria-label="Sending message..." />
              ) : submitStatus === 'success' ? (
                <><FaCheckCircle aria-hidden="true" /> Message Sent!</>
              ) : submitStatus === 'mailto' ? (
                <><FaEnvelope aria-hidden="true" /> Email App Opened — Send to Finish</>
              ) : submitStatus === 'validation' ? (
                <><FaExclamationTriangle aria-hidden="true" /> {validationMessage || 'Check Required Fields'}</>
              ) : submitStatus === 'error' ? (
                <><FaExclamationTriangle aria-hidden="true" /> Network Error — Retry</>
              ) : (
                <><FaPaperPlane aria-hidden="true" /> Send Message</>
              )}
            </motion.button>
          </motion.form>
        </motion.div>
      </div>

      {/* Floating WhatsApp Button */}
      <motion.a
        href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hi ${artistInfo.name.split(' ')[0]}! I visited your portfolio and would like to connect.`)}`}
        target="_blank"
        rel="noreferrer"
        className="whatsapp-float"
        aria-label="Chat on WhatsApp"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 1, duration: 0.4, type: 'spring' }}
        whileHover={isHover ? { scale: 1.1 } : undefined}
        whileTap={{ scale: 0.9 }}
      >
        <FaWhatsapp />
      </motion.a>
    </section>
  );
};

export default Contact;
