import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../AuthContext';
import { Page, GlassCard } from '../components';
import { homeFor } from '../constants';

const features = [
  { icon: '📸', title: 'Report in 60 seconds', text: 'Snap a photo, pick the ward and category, drop a landmark. Your complaint reaches the right department instantly — no more lost tweets.' },
  { icon: '🛰️', title: 'Track every step', text: 'A live status timeline from Open to Resolved, with notes from the actual official handling your issue. Full transparency, zero follow-up calls.' },
  { icon: '🤝', title: 'Power of the crowd', text: 'Upvote issues affecting your street. The most-supported problems rise to the top of the city feed and get prioritised by officials.' }
];

const steps = [
  { n: '01', t: 'Report', d: 'Citizens file issues with photo, ward and location.' },
  { n: '02', t: 'Route', d: 'Each category maps to its department — BBMP, BWSSB and more.' },
  { n: '03', t: 'Resolve', d: 'Officials acknowledge, act and log progress updates.' },
  { n: '04', t: 'Verify', d: 'Citizens see the resolution; admins track city-wide analytics.' }
];

export default function Landing() {
  const { user } = useAuth();
  return (
    <Page>
      <section className="hero">
        <motion.div className="hero-kicker" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 }}>
          ✨ Namma Bengaluru, Namma Fix
        </motion.div>
        <h1>
          Every Bengaluru problem<br />deserves a <span className="grad">fix.</span>
        </h1>
        <p>
          Potholes, garbage blackspots, leaking pipes, dark streets — reported on WhatsApp and forgotten.
          NammaFix connects citizens, department officials and city admins on one transparent platform.
        </p>
        <div className="hero-cta">
          <Link to={user ? homeFor(user.role) : '/register'} className="btn btn-primary">
            {user ? 'Go to Dashboard' : '🚀 Report an Issue'}
          </Link>
          <Link to="/feed" className="btn">Explore City Issues</Link>
        </div>

        <div className="float-cards">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 + i * 0.15, duration: 0.6 }}
            >
              <motion.div
                animate={{ y: [0, -9, 0] }}
                transition={{ repeat: Infinity, duration: 5 + i, ease: 'easeInOut', delay: i * 0.7 }}
              >
                <GlassCard className="float-card" float delay={0}>
                  <span className="fc-icon">{f.icon}</span>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </GlassCard>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </section>

      <h2 className="section-title">How it works <span className="sub">— four steps, one accountable loop</span></h2>
      <div className="steps">
        {steps.map((s, i) => (
          <GlassCard key={s.n} className="step" delay={i * 0.1} float>
            <div className="num">{s.n}</div>
            <h4>{s.t}</h4>
            <p>{s.d}</p>
          </GlassCard>
        ))}
      </div>

      <h2 className="section-title">Built for every role</h2>
      <div className="grid grid-3">
        <GlassCard className="float-card" float>
          <span className="fc-icon">🧑‍🤝‍🧑</span>
          <h3>Citizens</h3>
          <p>Report issues with photos and GPS, track your complaints, upvote neighbours' problems and see resolutions in a public timeline.</p>
        </GlassCard>
        <GlassCard className="float-card" float delay={0.1}>
          <span className="fc-icon">🏛️</span>
          <h3>Officials</h3>
          <p>A department-wise work queue. Acknowledge issues, post progress notes and mark resolutions — every action is logged and public.</p>
        </GlassCard>
        <GlassCard className="float-card" float delay={0.2}>
          <span className="fc-icon">📊</span>
          <h3>Admins</h3>
          <p>City-wide analytics by ward, category and status. Assign issues to officials, manage users and keep the resolution engine running.</p>
        </GlassCard>
      </div>
    </Page>
  );
}