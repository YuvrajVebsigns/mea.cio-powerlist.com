'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Menu, X, ChevronDown, ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useNavbarPageLinks } from '@/hooks/useNavbarPageLinks';

const eventHighlightLinks = [
  { label: 'Iconic CIO 2024', href: '/event-highlights/iconic-cio-2024' },
];

export default function Navbar() {
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);

  const [winnersOpen, setWinnersOpen] = useState(false);
  const [speakersOpen, setSpeakersOpen] = useState(false);
  const [partnersOpen, setPartnersOpen] = useState(false);
  const [aboutUsOpen, setAboutUsOpen] = useState(false);
  const [eventHighlightsOpen, setEventHighlightsOpen] = useState(false);

  // const [ setActiveHash] = useState('');
  const {
    speakerPages,
    winnerPages,
    partnerPages,
    error: navigationPagesError,
  } = useNavbarPageLinks(speakersOpen || winnersOpen || partnersOpen);

  const winnersCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const speakersCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const partnersCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const aboutUsCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const eventHighlightsCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isWinnerPage = pathname.startsWith('/winners');
  const isSpeakerPage = pathname.startsWith('/speakers');
  const isPartnerPage = pathname.startsWith('/partners');
  const isEventHighlightsPage = pathname.startsWith('/event-highlights');
  const isEventsListingPage = pathname === '/events';

  const openWinners = () => {
    if (winnersCloseTimer.current) clearTimeout(winnersCloseTimer.current);
    winnersCloseTimer.current = null;
    setWinnersOpen(true);
  };

  const closeWinners = () => {
    if (winnersCloseTimer.current) clearTimeout(winnersCloseTimer.current);
    winnersCloseTimer.current = setTimeout(() => {
      setWinnersOpen(false);
      winnersCloseTimer.current = null;
    }, 140);
  };

  const openSpeakers = () => {
    if (speakersCloseTimer.current) clearTimeout(speakersCloseTimer.current);
    speakersCloseTimer.current = null;
    setSpeakersOpen(true);
  };

  const closeSpeakers = () => {
    if (speakersCloseTimer.current) clearTimeout(speakersCloseTimer.current);
    speakersCloseTimer.current = setTimeout(() => {
      setSpeakersOpen(false);
      speakersCloseTimer.current = null;
    }, 140);
  };

  const openPartners = () => {
    if (partnersCloseTimer.current) clearTimeout(partnersCloseTimer.current);
    partnersCloseTimer.current = null;
    setPartnersOpen(true);
  };

  const closePartners = () => {
    if (partnersCloseTimer.current) clearTimeout(partnersCloseTimer.current);
    partnersCloseTimer.current = setTimeout(() => {
      setPartnersOpen(false);
      partnersCloseTimer.current = null;
    }, 140);
  };

  const openAboutUs = () => {
    if (aboutUsCloseTimer.current) clearTimeout(aboutUsCloseTimer.current);
    aboutUsCloseTimer.current = null;
    setAboutUsOpen(true);
  };

  const closeAboutUs = () => {
    if (aboutUsCloseTimer.current) clearTimeout(aboutUsCloseTimer.current);
    aboutUsCloseTimer.current = setTimeout(() => {
      setAboutUsOpen(false);
      aboutUsCloseTimer.current = null;
    }, 140);
  };

  const openEventHighlights = () => {
    if (eventHighlightsCloseTimer.current) clearTimeout(eventHighlightsCloseTimer.current);
    eventHighlightsCloseTimer.current = null;
    setEventHighlightsOpen(true);
  };

  const closeEventHighlights = () => {
    if (eventHighlightsCloseTimer.current) clearTimeout(eventHighlightsCloseTimer.current);
    eventHighlightsCloseTimer.current = setTimeout(() => {
      setEventHighlightsOpen(false);
      eventHighlightsCloseTimer.current = null;
    }, 140);
  };

  const closeAllMenus = () => {
    setMobileOpen(false);
    setWinnersOpen(false);
    setSpeakersOpen(false);
    setPartnersOpen(false);
    setAboutUsOpen(false);
    setEventHighlightsOpen(false);
  };

  // useEffect(() => {
  //   const updateHash = () => {
  //     setActiveHash(window.location.hash);
  //   };

  //   updateHash();
  //   window.addEventListener('hashchange', updateHash);

  //   return () => window.removeEventListener('hashchange', updateHash);
  // }, []);

  useEffect(
    () => () => {
      if (winnersCloseTimer.current) clearTimeout(winnersCloseTimer.current);
      if (speakersCloseTimer.current) clearTimeout(speakersCloseTimer.current);
      if (partnersCloseTimer.current) clearTimeout(partnersCloseTimer.current);
      if (aboutUsCloseTimer.current) clearTimeout(aboutUsCloseTimer.current);
      if (eventHighlightsCloseTimer.current) clearTimeout(eventHighlightsCloseTimer.current);
    },
    [],
  );

  return (
    <header
      className={`navbar ${mobileOpen ? 'mobile-open' : ''} ${
        isEventsListingPage ? 'events-listing-navbar' : ''
      }`}
    >
      <div className="navbar-container">
        <Link href="/" className="navbar-logo" onClick={closeAllMenus}>
          <Image src="/assets/logo/logo2.png" alt="CORE Media" width={150} height={100} priority />
        </Link>

        <nav className={`navbar-menu ${mobileOpen ? 'open' : ''}`}>
          {/* <Link
            href="/"
            className={`nav-link ${pathname === '/' && activeHash === '' ? 'active' : ''}`}
            onClick={closeAllMenus}
          >
            Home
          </Link> */}

          <div
            className={`nav-dropdown ${aboutUsOpen ? 'open' : ''}`}
            onMouseEnter={openAboutUs}
            onMouseLeave={closeAboutUs}
          >
            <button
              type="button"
              className={`nav-link ${pathname?.startsWith('/what-is-the-iconic-cio') ? 'active' : ''}`}
              aria-expanded={aboutUsOpen}
              onClick={() => setAboutUsOpen((open) => !open)}
            >
              About Us <ChevronDown size={16} />
            </button>

            {aboutUsOpen && (
              <div
                className="mega-panel compact-dropdown-panel"
                onMouseEnter={openAboutUs}
                onMouseLeave={closeAboutUs}
              >
                <div className="mega-inner">
                  <div className="mega-column">
                    <ul>
                      <li>
                        <Link
                          href="/what-is-the-iconic-cio"
                          className={`mega-item ${
                            pathname === '/what-is-the-iconic-cio' ? 'active' : ''
                          }`}
                          onClick={closeAllMenus}
                        >
                          <span className="mega-icon" aria-hidden />
                          <span>What is the Iconic CIO?</span>
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div
            className={`nav-dropdown ${partnersOpen ? 'open' : ''}`}
            onMouseEnter={openPartners}
            onMouseLeave={closePartners}
          >
            <button
              type="button"
              className={`nav-link ${isPartnerPage ? 'active' : ''}`}
              aria-expanded={partnersOpen}
              onClick={() => setPartnersOpen((open) => !open)}
            >
              Partners <ChevronDown size={16} />
            </button>

            {partnersOpen && (
              <div
                className="mega-panel compact-dropdown-panel"
                onMouseEnter={openPartners}
                onMouseLeave={closePartners}
              >
                <div className="mega-inner">
                  <div className="mega-column">
                    <ul>
                      {navigationPagesError && (
                        <li>
                          <span className="mega-item" role="status">
                            {navigationPagesError}
                          </span>
                        </li>
                      )}
                      {!navigationPagesError && partnerPages.length === 0 && (
                        <li>
                          <span className="mega-item">No partner pages available.</span>
                        </li>
                      )}
                      {partnerPages.map((partner) => (
                        <li key={partner.href}>
                          <Link
                            href={partner.href}
                            className={`mega-item ${pathname === partner.href ? 'active' : ''}`}
                            onClick={closeAllMenus}
                          >
                            <span className="mega-icon" aria-hidden />
                            <span>{partner.label}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* <Link
            href="/blog"
            className={`nav-link ${pathname === '/blog' ? 'active' : ''}`}
            onClick={closeAllMenus}
          >
            Blog
          </Link> */}

          <div
            className={`nav-dropdown ${winnersOpen ? 'open' : ''}`}
            onMouseEnter={openWinners}
            onMouseLeave={closeWinners}
          >
            <button
              type="button"
              className={`nav-link ${isWinnerPage ? 'active' : ''}`}
              aria-expanded={
                winnersOpen && (winnerPages.length > 0 || Boolean(navigationPagesError))
              }
              onClick={() => setWinnersOpen((open) => !open)}
            >
              Winners <ChevronDown size={16} />
            </button>

            {winnersOpen && (winnerPages.length > 0 || navigationPagesError) && (
              <div
                className="mega-panel compact-dropdown-panel"
                onMouseEnter={openWinners}
                onMouseLeave={closeWinners}
              >
                <div className="mega-inner">
                  <div className="mega-column">
                    <ul>
                      {navigationPagesError && (
                        <li>
                          <span className="mega-item" role="status">
                            {navigationPagesError}
                          </span>
                        </li>
                      )}
                      {winnerPages.map((winner) => (
                        <li key={winner.href}>
                          <Link
                            href={winner.href}
                            className={`mega-item ${pathname === winner.href ? 'active' : ''}`}
                            onClick={closeAllMenus}
                          >
                            <span className="mega-icon" aria-hidden />
                            <span>{winner.label}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>

          <Link
            href="/register"
            className={`nav-link ${pathname === '/register' ? 'active' : ''}`}
            onClick={closeAllMenus}
          >
            Registration
          </Link>

          <Link
            href="/nominate"
            className={`nav-link ${pathname === '/nominate' ? 'active' : ''}`}
            onClick={closeAllMenus}
          >
            Nomination
          </Link>

          <div
            className={`nav-dropdown ${speakersOpen ? 'open' : ''}`}
            onMouseEnter={openSpeakers}
            onMouseLeave={closeSpeakers}
          >
            <button
              type="button"
              className={`nav-link ${isSpeakerPage ? 'active' : ''}`}
              aria-expanded={speakersOpen}
              onClick={() => setSpeakersOpen((open) => !open)}
            >
              Speakers <ChevronDown size={16} />
            </button>

            {speakersOpen && (
              <div
                className="mega-panel compact-dropdown-panel"
                onMouseEnter={openSpeakers}
                onMouseLeave={closeSpeakers}
              >
                <div className="mega-inner">
                  <div className="mega-column">
                    <ul>
                      {navigationPagesError && (
                        <li>
                          <span className="mega-item" role="status">
                            {navigationPagesError}
                          </span>
                        </li>
                      )}
                      {!navigationPagesError && speakerPages.length === 0 && (
                        <li>
                          <span className="mega-item">No speaker pages available.</span>
                        </li>
                      )}
                      {speakerPages.map((speaker) => (
                        <li key={speaker.href}>
                          <Link
                            href={speaker.href}
                            className={`mega-item ${pathname === speaker.href ? 'active' : ''}`}
                            onClick={closeAllMenus}
                          >
                            <span className="mega-icon" aria-hidden />
                            <span>{speaker.label}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div
            className={`nav-dropdown event-highlights-dropdown ${eventHighlightsOpen ? 'open' : ''}`}
            onMouseEnter={openEventHighlights}
            onMouseLeave={closeEventHighlights}
          >
            <button
              type="button"
              className={`nav-link ${isEventHighlightsPage ? 'active' : ''}`}
              aria-expanded={eventHighlightsOpen}
              onClick={() => setEventHighlightsOpen((open) => !open)}
            >
              Event Highlights <ChevronDown size={16} />
            </button>

            {eventHighlightsOpen && (
              <div
                className="mega-panel compact-dropdown-panel"
                onMouseEnter={openEventHighlights}
                onMouseLeave={closeEventHighlights}
              >
                <div className="mega-inner">
                  <div className="mega-column">
                    <ul>
                      {eventHighlightLinks.map((item) => (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            className={`mega-item ${pathname === item.href ? 'active' : ''}`}
                            onClick={closeAllMenus}
                          >
                            <span className="mega-icon" aria-hidden />
                            <span>{item.label}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* <Link
            href="/#contact-section"
            scroll={true}
            className={`nav-link ${pathname === '/' && activeHash === '#contact-section' ? 'active' : ''}`}
            onClick={closeAllMenus}
          >
            Contact
          </Link> */}
        </nav>

        <div className="navbar-actions">
          <Link href="/#contact-section" className="talk-btn" onClick={closeAllMenus}>
            <span>Let’s Talk</span>
            <div className="talk-btn-icon">
              <ArrowUpRight size={18} />
            </div>
          </Link>

          <button
            className={`menu-btn ${mobileOpen ? 'open' : ''}`}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => {
              setMobileOpen((s) => !s);
            }}
          >
            {mobileOpen ? <X size={22} strokeWidth={2} /> : <Menu size={22} strokeWidth={2} />}
          </button>
        </div>
      </div>
    </header>
  );
}
