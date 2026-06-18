import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./success.css";

const fmt = (n) => "KES " + Number(n).toLocaleString("en-KE");

function USAIDSeal() {
  return (
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="48" fill="#002F6C" stroke="white" strokeWidth="2"/>
      <circle cx="50" cy="50" r="38" fill="none" stroke="white" strokeWidth="1.5" strokeDasharray="3 2"/>
      <text x="50" y="44" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold" fontFamily="Arial">USAID</text>
      <text x="50" y="57" textAnchor="middle" fill="white" fontSize="6" fontFamily="Arial">FROM THE AMERICAN</text>
      <text x="50" y="65" textAnchor="middle" fill="white" fontSize="6" fontFamily="Arial">PEOPLE</text>
      <text x="50" y="30" textAnchor="middle" fill="#BA0C2F" fontSize="16">★</text>
    </svg>
  );
}

function GovBanner() {
  return (
    <div className="gov-banner">
      <div className="us-flag">
        <div className="us-flag-stripes" />
        <div className="us-flag-canton">
          <div className="us-flag-stars">★★★<br/>★★★<br/>★★★</div>
        </div>
      </div>
      <div className="gov-banner-text">
        <span className="dept">U.S. Agency for International Development</span>
        <span className="sub">Kenya Mission · Promotion Programme 2025</span>
      </div>
    </div>
  );
}

function USAIDHeader() {
  return (
    <header className="success-header">
      <div className="header-logo">
        <div className="usaid-seal-sm">
          <USAIDSeal />
        </div>
        <div className="header-logo-text">
          <span className="brand">USAID</span>
          <span className="tagline">Kenya Promotion Programme</span>
        </div>
      </div>
      <span className="header-badge">Application Complete</span>
    </header>
  );
}

function Footer() {
  return (
    <footer className="success-footer">
      <div className="footer-accent" />
      <span className="footer-brand">USAID</span>
      <span className="footer-tagline-text">From the American People · Kenya Mission</span>
    </footer>
  );
}

export default function Success() {
  const navigate  = useNavigate();
  const location  = useLocation();

  const state     = location.state || {};
  const fund      = state.fund      || {};
  const phone     = state.phone     || "—";
  const firstName = state.firstName || "";
  const lastName  = state.lastName  || "";

  const saved       = JSON.parse(sessionStorage.getItem("usaid_applicant") || "{}");
  const name        = (firstName || saved.firstName || "") + " " + (lastName || saved.lastName || "");
  const displayName = name.trim() || "Applicant";

  return (
    <div className="success-page">
      <GovBanner />
      <USAIDHeader />

      <main className="success-main">
        <div className="success-icon-wrap">
          <div className="success-ring" />
          <div className="success-circle">🎉</div>
        </div>

        <h1 className="success-congrats">Congratulations, {displayName.split(" ")[0]}!</h1>
        <p className="success-subtitle">
          Your USAID Kenya Promotion Programme application has been received
          and your processing fee confirmed. Welcome to the programme!
        </p>

        <div className="success-card">
          <div className="success-card-header">
            <span style={{ fontSize: 20 }}>📋</span>
            <h3>Application Summary</h3>
          </div>
          <div className="accent-stripe-thin" />
          <div className="success-card-body">
            <div className="info-row">
              <span className="info-icon">👤</span>
              <div className="info-content">
                <span className="info-label">Full Name</span>
                <span className="info-value">{displayName}</span>
              </div>
            </div>
            <div className="info-row">
              <span className="info-icon">📱</span>
              <div className="info-content">
                <span className="info-label">M-Pesa Number (Funds will be credited here)</span>
                <span className="info-value blue">{phone}</span>
              </div>
            </div>
            {fund.amount && (
              <div className="info-row">
                <span className="info-icon">💵</span>
                <div className="info-content">
                  <span className="info-label">Fund Amount Approved</span>
                  <span className="info-value blue">{fmt(fund.amount)}</span>
                </div>
              </div>
            )}
            {fund.fee && (
              <div className="info-row">
                <span className="info-icon">🧾</span>
                <div className="info-content">
                  <span className="info-label">Processing Fee Paid</span>
                  <span className="info-value">{fmt(fund.fee)}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="disbursement-notice">
          <span className="notice-icon">⏰</span>
          <div className="notice-text">
            <span className="notice-title">Disbursement Timeline</span>
            <span className="notice-body">
              Your funds of <strong>{fund.amount ? fmt(fund.amount) : "the approved amount"}</strong> will
              be disbursed to <strong>{phone}</strong> within <strong>24 hours</strong>.
              You will receive an M-Pesa confirmation SMS once the transfer is complete.
            </span>
          </div>
        </div>

        <button className="btn-home" onClick={() => navigate("/")}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
            stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          Back to Home
        </button>

        <p className="success-tagline">Promoting Development · Empowering Kenyans</p>
      </main>

      <Footer />
    </div>
  );
}