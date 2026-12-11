import { Link } from 'react-router-dom';
import { Leaf } from 'lucide-react';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <Link to="/" className="footer-brand">
            <Leaf size={22} />
            <span>Nutrify</span>
          </Link>
          <p className="footer-tagline">
            Mindful nourishment powered by accurate macro tracking, curated food insights, and
            sustainable daily habits.
          </p>
        </div>

        <div className="footer-col">
          <h4>Platform</h4>
          <div className="footer-links">
            <Link to="/#features">Features</Link>
            <Link to="/#preview">Nutrition Preview</Link>
            <Link to="/#benefits">Why Nutrify</Link>
          </div>
        </div>

        <div className="footer-col">
          <h4>Get Started</h4>
          <div className="footer-links">
            <Link to="/register">Create Account</Link>
            <Link to="/login">Sign In</Link>
            <Link to="/foods">Food Explorer</Link>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Nutrify Nutrition Tracker. All rights reserved.</span>
        <span>Eat Better. Live Healthier. Track Every Bite.</span>
      </div>
    </footer>
  );
}

