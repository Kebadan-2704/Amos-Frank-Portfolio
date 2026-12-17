import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { FaCompactDisc, FaMicrophoneAlt, FaGraduationCap, FaArrowRight } from 'react-icons/fa';
import './WorkWithMe.css';

const offerings = [
  {
    topic: 'production',
    icon: FaCompactDisc,
    title: 'Music Production',
    description: 'Studio arrangement, keyboard & bass tracking, and modern production for artist releases.',
  },
  {
    topic: 'live',
    icon: FaMicrophoneAlt,
    title: 'Live Performances',
    description: 'Stage keyboard and bass guitar for concerts, events, and live sessions.',
  },
  {
    topic: 'lessons',
    icon: FaGraduationCap,
    title: 'Music Lessons at Musik Hub',
    description: 'Guided training in keyboard, bass guitar, and music production.',
  },
];

const WorkWithMe = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  return (
    <section
      id="work-with-me"
      className="work-with-me"
      ref={ref}
      aria-labelledby="work-with-me-heading"
    >
      <div className="work-ambient-glow" aria-hidden="true" />
      <div className="container">
        <motion.div
          className="work-layout"
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.55, ease: [0.33, 1, 0.68, 1] }}
        >
          <div className="work-intro">
            <div className="work-heading-wrap">
              <span className="work-accent-bar" aria-hidden="true" />
              <h2 id="work-with-me-heading" className="work-title">
                WORK WITH <span className="text-accent">ME</span>
              </h2>
            </div>

            <p className="work-lead">
              From studio production and live stage performances to hands-on music mentorship — let&apos;s bring your next musical idea to life.
            </p>

            <div className="work-actions">
              <Link to="/contact" className="btn btn-primary work-cta-btn">
                <span>Get in Touch</span>
                <FaArrowRight className="work-cta-arrow" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <ul className="work-offerings">
            {offerings.map((item) => (
              <li key={item.topic} className="work-offering-item">
                <Link
                  to={`/contact?topic=${item.topic}`}
                  className="work-offering-row"
                >
                  <div className="work-offering-icon" aria-hidden="true">
                    <item.icon />
                  </div>
                  <div className="work-offering-body">
                    <h3 className="work-offering-title">{item.title}</h3>
                    <p className="work-offering-desc">{item.description}</p>
                  </div>
                  <span className="work-offering-arrow" aria-hidden="true">
                    <FaArrowRight />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
};

export default WorkWithMe;
