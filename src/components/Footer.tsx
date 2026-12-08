'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Mail, Send, X } from 'lucide-react';
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaXTwitter } from 'react-icons/fa6';
import { useEffect, useState } from 'react';
import { submitSubscription } from '@/services/subscribers.service';
import { useWebsiteEvents } from '@/hooks/useWebsiteEvents';
import { isMeaCioPowerlistEvent } from '@/services/events.service';

export default function Footer() {
  const { data: events, isLoading: eventsLoading } = useWebsiteEvents();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const hasVisibleEvents =
    !eventsLoading && events?.some((event) => !isMeaCioPowerlistEvent(event));

  useEffect(() => {
    if (!success) return;

    const timeoutId = window.setTimeout(() => setSuccess(false), 5000);
    return () => window.clearTimeout(timeoutId);
  }, [success]);

  const handleSubscribe = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!email.trim()) {
      setError('Please enter a valid email address');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setIsLoading(true);

    try {
      await submitSubscription({ email });
      setSuccess(true);
      setEmail('');
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to subscribe. Please try again.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <footer className="footer-section">
      {/* MAIN FOOTER */}
      <div className="footer-main">
        <div className="footer-container">
          <div className="footer-grid">
            {/* COLUMN 1 */}
            {/* <div className="footer-widget footer-brand"> */}
            <Link href="/" className="footer-logo">
              <Image
                src="/assets/logo/logo2.png"
                alt="CORE Media"
                width={100}
                height={50}
                priority
              />
            </Link>

            {/* <p className="footer-description">
                Developing personalized customer journeys to increase customer satisfaction,
                engagement, and long-term loyalty for business growth.
              </p> */}
            {/* </div> */}

            {/* COLUMN 2 */}
            <div className="footer-widget">
              <h4 className="footer-title">Services</h4>

              <ul className="footer-links">
                <li>
                  <Link href="/register">Registration</Link>
                </li>

                <li>
                  <Link href="/nominate">Nomination</Link>
                </li>
              </ul>
            </div>

            {/* COLUMN 3 */}
            <div className="footer-widget">
              <h4 className="footer-title">Resources</h4>

              <ul className="footer-links">
                <li>
                  <Link href="/blog">Blogs</Link>
                </li>

                {hasVisibleEvents ? (
                  <li>
                    <Link href="/events">Event</Link>
                  </li>
                ) : null}
              </ul>
            </div>

            {/* COLUMN 4 */}
            <div className="footer-widget">
              <h4 className="footer-title">Subscribe</h4>

              <form className="footer-subscribe" onSubmit={handleSubscribe}>
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="footer-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                  required
                />

                <button
                  type="submit"
                  className="footer-submit"
                  aria-label="Subscribe"
                  disabled={isLoading}
                >
                  <Send size={18} />
                </button>
              </form>

              {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

              {success ? (
                <div className="footer-success-message" role="status" aria-live="polite">
                  <span>Subscribed successfully!</span>
                  <button
                    type="button"
                    className="footer-success-dismiss"
                    aria-label="Dismiss success message"
                    onClick={() => setSuccess(false)}
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>
              ) : null}

              {/* <br /> */}
              {/* <h2 className="footer-description1">Office Address</h2> */}
              {/* <p className="footer-description">
                Units Nos. 3037 – A1 Wing, 3rd Floor, Oberoi Garden Estate, Near Chandivali Studio,
                Andheri (East), Mumbai – 400072, INDIA
              </p> */}

              {/* <label className="footer-checkbox">
                <input type="checkbox" />

                <span>
                  I agree to the{' '}
                  <Link href="/" className="footer-terms">
                    Terms & Conditions
                  </Link>
                </span>
              </label> */}
            </div>
            <div className="footer-bottom-wrapper">
              <div className="footer-contact">
                <a
                  href="https://mail.google.com/mail/?view=cm&to=sales%40cxo-capital.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-contact-item"
                  aria-label="Email sales@cxo-capital.com using Gmail"
                >
                  <span className="footer-contact-icon">
                    <Mail size={16} aria-hidden="true" />
                  </span>
                  <span className="footer-contact-text">sales@cxo-capital.com</span>
                </a>
              </div>
              <div className="footer-socials">
                <a
                  href="https://www.facebook.com/coremediaindia/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                >
                  <FaFacebookF />
                </a>

                <a
                  href="https://www.instagram.com/core_media_/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                >
                  <FaInstagram />
                </a>

                <a
                  href="https://x.com/CIOChoice"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Twitter"
                >
                  <FaXTwitter />
                </a>

                <a
                  href="https://www.linkedin.com/company/core-mediagroup/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                >
                  <FaLinkedinIn />
                </a>
              </div>
              <div className="footer-copy">Copyright © 2026 CORE Media. All Rights Reserved.</div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
