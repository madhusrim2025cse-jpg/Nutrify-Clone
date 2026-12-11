import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Flame,
  HeartPulse,
  ShieldCheck,
  Utensils,
} from 'lucide-react';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import './Home.css';

const HERO_MAIN_IMAGE =
  'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1100&q=85';
const HERO_ACCENT_IMAGE =
  'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=500&q=80';

const PREVIEW_SCENARIOS = {
  balanced: {
    badge: 'Balanced Day',
    calories: '1,840 kcal',
    protein: '98 g',
    fiber: '31 g',
    bars: [
      { label: 'Protein Goal', ratio: '98g / 110g', pct: 89, color: 'var(--color-primary)' },
      { label: 'Carbohydrates', ratio: '210g / 250g', pct: 84, color: 'var(--color-accent)' },
      { label: 'Healthy Fats', ratio: '54g / 65g', pct: 83, color: 'var(--color-fats)' },
    ],
  },
  active: {
    badge: 'High-Protein Focus',
    calories: '2,210 kcal',
    protein: '142 g',
    fiber: '35 g',
    bars: [
      { label: 'Protein Goal', ratio: '142g / 145g', pct: 98, color: 'var(--color-primary)' },
      { label: 'Carbohydrates', ratio: '248g / 280g', pct: 88, color: 'var(--color-accent)' },
      { label: 'Healthy Fats', ratio: '64g / 72g', pct: 89, color: 'var(--color-fats)' },
    ],
  },
};

const CATEGORY_SHOWCASE = [
  {
    tag: 'Traditional & Whole',
    title: 'Indian Dishes',
    img: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=700&q=80',
  },
  {
    tag: 'Seasonal Harvest',
    title: 'Fresh Fruits',
    img: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=700&q=80',
  },
  {
    tag: 'Slow Energy',
    title: 'Whole Grains',
    img: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=700&q=80',
  },
  {
    tag: 'Plant & Dairy',
    title: 'Protein & Greens',
    img: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=700&q=80',
  },
];

export default function Home() {
  const { isAuthenticated, isAdmin } = useAuth();
  const { hash } = useLocation();
  const [previewKey, setPreviewKey] = useState('balanced');

  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [hash]);

  const activePreview = PREVIEW_SCENARIOS[previewKey];

  return (
    <div className="home-page">
      <Navbar />

      <main>
        <section className="home-hero page-transition">
          <div>
            <span className="home-hero-kicker">Mindful Daily Nutrition</span>
            <h1 className="home-hero-title">
              Eat Better. Live Healthier. <em>Track Every Bite.</em>
            </h1>
            <p className="home-hero-desc">
              Nutrify blends editorial clarity with real nutritional science. Explore Indian
              dishes, seasonal fruits, and whole grains, scale portions to the exact gram, and
              watch your daily macros fall effortlessly into balance.
            </p>

            <div className="home-hero-cta">
              {isAuthenticated ? (
                <Link to={isAdmin ? '/admin' : '/dashboard'} className="btn btn-primary">
                  Open {isAdmin ? 'Admin Console' : 'My Dashboard'}
                  <ArrowRight size={17} />
                </Link>
              ) : (
                <>
                  <Link to="/register" className="btn btn-primary">
                    Get Started
                    <ArrowRight size={17} />
                  </Link>
                  <Link to="/login" className="btn btn-secondary">
                    Login
                  </Link>
                </>
              )}
            </div>

            <div className="home-hero-metrics">
              <div className="home-metric">
                <strong>18+ Nutrients</strong>
                <span>Calories, macros & minerals</span>
              </div>
              <div className="home-metric">
                <strong>Gram Scaling</strong>
                <span>Live proportional nutrition</span>
              </div>
              <div className="home-metric">
                <strong>Date Logs</strong>
                <span>Daily & 7-day trend view</span>
              </div>
            </div>
          </div>

          <div className="home-hero-visual">
            <div className="home-hero-main-frame">
              <img
                src={HERO_MAIN_IMAGE}
                alt="Fresh colorful nourishing salad bowl with greens, avocado, and grains"
              />
            </div>

            <div className="home-hero-accent-frame" aria-hidden="true">
              <img
                src={HERO_ACCENT_IMAGE}
                alt="Fresh seasonal ingredients"
              />
            </div>

            <div className="home-floating-card">
              <div className="home-floating-icon">
                <Flame size={21} />
              </div>
              <div>
                <strong>Intentional Macro Balance</strong>
                <span>Track protein, carbs & fats in seconds</span>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="home-section">
          <div className="home-editorial-header">
            <div>
              <div className="page-eyebrow">Core Capabilities</div>
              <h2>Designed like a nutrition journal, powered by precision data</h2>
            </div>
            <p>
              Every dish in Nutrify carries complete macronutrient and micronutrient profiles so
              nothing in your daily nourishment is left to guesswork.
            </p>
          </div>

          <div className="home-pillars-grid">
            <article className="home-pillar">
              <span className="home-pillar-num">01 / EXPLORE</span>
              <h3>Rich Food Catalog</h3>
              <p>
                Search instantly by dish name and filter by food category or Vegetarian and
                Non-Vegetarian diet preferences.
              </p>
            </article>

            <article className="home-pillar">
              <span className="home-pillar-num">02 / PORTION</span>
              <h3>Proportional Gram Scaling</h3>
              <p>
                Enter the exact quantity you ate and preview calories, fiber, iron, calcium, and
                macros scaled accurately in real time.
              </p>
            </article>

            <article className="home-pillar">
              <span className="home-pillar-num">03 / REFLECT</span>
              <h3>Visual Daily Telemetry</h3>
              <p>
                Review interactive calorie rings, macronutrient balance charts, and 7-day intake
                trends organized by date.
              </p>
            </article>
          </div>
        </section>

        <section id="preview" className="home-preview-band">
          <div className="home-preview-inner">
            <div className="home-preview-copy">
              <div className="page-eyebrow">Nutrition Tracking Preview</div>
              <h2>Clarity at a glance, every time you log a meal</h2>
              <p>
                Switch between sample daily goals to preview how Nutrify distills tracked meals
                into calm, actionable energy and macro insights.
              </p>

              <div className="home-preview-tabs" role="tablist" aria-label="Preview modes">
                <button
                  type="button"
                  role="tab"
                  aria-selected={previewKey === 'balanced'}
                  className={`home-preview-tab ${previewKey === 'balanced' ? 'active' : ''}`}
                  onClick={() => setPreviewKey('balanced')}
                >
                  Balanced Day
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={previewKey === 'active'}
                  className={`home-preview-tab ${previewKey === 'active' ? 'active' : ''}`}
                  onClick={() => setPreviewKey('active')}
                >
                  Active Training Day
                </button>
              </div>

              <ul className="home-preview-list">
                <li>
                  <CheckCircle2 size={18} color="#F4A261" />
                  <span>Interactive daily calorie goal progress indicator</span>
                </li>
                <li>
                  <CheckCircle2 size={18} color="#F4A261" />
                  <span>Protein, carbs, and healthy fats ratio breakdown</span>
                </li>
                <li>
                  <CheckCircle2 size={18} color="#F4A261" />
                  <span>Instant Quick Add meal logging from your dashboard</span>
                </li>
              </ul>
            </div>

            <div className="home-preview-board" aria-label="Sample nutrition tracker interface preview">
              <div className="home-preview-board-top">
                <h4>Daily Intake Snapshot</h4>
                <span className="badge badge-veg">{activePreview.badge}</span>
              </div>

              <div className="home-preview-stats">
                <div className="home-preview-stat">
                  <span>Calories</span>
                  <strong>{activePreview.calories}</strong>
                </div>
                <div className="home-preview-stat">
                  <span>Protein</span>
                  <strong>{activePreview.protein}</strong>
                </div>
                <div className="home-preview-stat">
                  <span>Fiber</span>
                  <strong>{activePreview.fiber}</strong>
                </div>
              </div>

              <div className="home-preview-bars">
                {activePreview.bars.map((bar) => (
                  <div key={bar.label} className="home-preview-bar-row">
                    <div className="home-preview-bar-meta">
                      <span>{bar.label}</span>
                      <span>{bar.ratio}</span>
                    </div>
                    <div className="home-preview-bar-track">
                      <div
                        className="home-preview-bar-fill"
                        style={{ width: `${bar.pct}%`, backgroundColor: bar.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="benefits" className="home-section">
          <div className="home-editorial-header">
            <div>
              <div className="page-eyebrow">Why Nutrify</div>
              <h2>Built for real plates and lasting wellness</h2>
            </div>
            <p>
              From everyday Indian home cooking to fresh produce and grains, explore foods that
              match how you actually eat.
            </p>
          </div>

          <div className="home-gallery-grid">
            {CATEGORY_SHOWCASE.map((item) => (
              <article key={item.title} className="home-gallery-card">
                <img src={item.img} alt={item.title} loading="lazy" />
                <div className="home-gallery-overlay">
                  <span>{item.tag}</span>
                  <h3>{item.title}</h3>
                </div>
              </article>
            ))}
          </div>

          <div className="home-benefits-grid">
            <div className="home-benefit-item">
              <div className="home-benefit-icon">
                <HeartPulse size={20} />
              </div>
              <div>
                <h3>Micronutrient Transparency</h3>
                <p>
                  Go beyond calories by checking dietary fiber, sugar, sodium, potassium, vitamin
                  C, calcium, and iron for every tracked dish.
                </p>
              </div>
            </div>

            <div className="home-benefit-item">
              <div className="home-benefit-icon">
                <Activity size={20} />
              </div>
              <div>
                <h3>Date-by-Date Accountability</h3>
                <p>
                  Review today&apos;s intake or look back across your 7-day trend and full meal
                  history to spot patterns that support your goals.
                </p>
              </div>
            </div>

            <div className="home-benefit-item">
              <div className="home-benefit-icon">
                <Utensils size={20} />
              </div>
              <div>
                <h3>Clear Dietary Tags</h3>
                <p>
                  Instantly separate Vegetarian and Non-Vegetarian foods and explore curated
                  nutrition profiles across categories.
                </p>
              </div>
            </div>

            <div className="home-benefit-item">
              <div className="home-benefit-icon">
                <ShieldCheck size={20} />
              </div>
              <div>
                <h3>Dedicated Admin Curation</h3>
                <p>
                  Role-protected catalog tools allow admins to publish complete, validated
                  nutrition entries directly into the database.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="home-section" style={{ paddingTop: 0 }}>
          <div className="home-cta-banner">
            <div>
              <h2>Ready to start tracking smarter?</h2>
              <p>Create your Nutrify account in under a minute and log your first meal today.</p>
            </div>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-primary">
                Create Free Account
              </Link>
              <Link to="/login" className="btn btn-secondary">
                Sign In
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
