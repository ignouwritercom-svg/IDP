"use client";

import React, { useState, useRef, FormEvent } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useCMS } from "@/components/CMSProvider";

export function ContactClientPage() {
  const { getCmsText } = useCMS();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    inquiryType: "",
    countryOfLicense: "",
    message: "",
  });

  const [status, setStatus] = useState<"idle" | "sending" | "success">("idle");
  const successMsgRef = useRef<HTMLDivElement>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("sending");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        throw new Error("Failed to submit contact enquiry.");
      }

      setStatus("success");
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        inquiryType: "",
        countryOfLicense: "",
        message: "",
      });

      // Scroll to success message
      setTimeout(() => {
        if (successMsgRef.current) {
          successMsgRef.current.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
          });
        }
      }, 100);
    } catch (err) {
      console.error(err);
      alert("Something went wrong while sending your inquiry. Please try again or reach out on WhatsApp.");
      setStatus("idle");
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <main className="flex-1 flex flex-col">
      <Header />

      <div className="contact-page-wrapper">
        <style dangerouslySetInnerHTML={{
          __html: `
            .contact-page-wrapper {
              --bg:         #f2f4f8;
              --blue:       #0033CC;
              --blue-dark:  #001A66;
              --blue-mid:   #0040ff;
              --blue-pale:  #e8eeff;
              --blue-soft:  #c7d4ff;
              --green:      #22c55e;
              --green-dark: #16a34a;
              --white:      #ffffff;
              --border:     #e2e8f0;
              --text:       #0f172a;
              --text-mid:   #334155;
              --text-muted: #64748b;
              --shadow-sm:  0 1px 3px rgba(0,51,204,0.07),0 1px 2px rgba(0,0,0,0.04);
              --shadow-md:  0 4px 20px rgba(0,51,204,0.09),0 2px 8px rgba(0,0,0,0.05);
              --shadow-lg:  0 12px 40px rgba(0,51,204,0.13),0 4px 16px rgba(0,0,0,0.07);
              
              font-family: 'Inter', sans-serif;
              background: var(--bg);
              color: var(--text);
              min-height: 100vh;
            }

            .contact-page-wrapper *,
            .contact-page-wrapper *::before,
            .contact-page-wrapper *::after {
              box-sizing: border-box;
            }

            .contact-page-wrapper .hero {
              background: linear-gradient(135deg, var(--blue-dark) 0%, var(--blue) 60%, #1a4fff 100%);
              padding: 80px 52px 80px;
              text-align: center;
              position: relative;
              overflow: hidden;
            }

            .contact-page-wrapper .hero::before {
              content: '';
              position: absolute;
              inset: 0;
              background: radial-gradient(circle at 20% 50%, rgba(255,255,255,.04), transparent 50%), radial-gradient(circle at 80% 20%, rgba(255,255,255,.06), transparent 40%);
              pointer-events: none;
            }

            .contact-page-wrapper .hero::after {
              content: '';
              position: absolute;
              inset: 0;
              background-image: radial-gradient(rgba(255,255,255,.11) 1px, transparent 1px);
              background-size: 28px 28px;
              pointer-events: none;
            }

            .contact-page-wrapper .hero-inner {
              position: relative;
              z-index: 1;
            }

            .contact-page-wrapper .hero-eyebrow {
              display: inline-flex;
              align-items: center;
              gap: 8px;
              font-size: 11px;
              font-weight: 600;
              letter-spacing: .16em;
              text-transform: uppercase;
              color: rgba(255,255,255,.75);
              background: rgba(255,255,255,.1);
              border: 1px solid rgba(255,255,255,.18);
              padding: 6px 16px;
              border-radius: 40px;
              margin-bottom: 24px;
            }

            .contact-page-wrapper .hero-eyebrow span {
              width: 6px;
              height: 6px;
              border-radius: 50%;
              background: var(--green);
              box-shadow: 0 0 6px rgba(34,197,94,.6);
            }

            .contact-page-wrapper .hero h1 {
              font-family: 'Sora', sans-serif;
              font-size: clamp(36px, 5.5vw, 62px);
              font-weight: 800;
              line-height: 1.1;
              color: #fff;
              margin-bottom: 16px;
              letter-spacing: -.025em;
            }

            .contact-page-wrapper .hero h1 em {
              color: #7dd3fc;
              font-style: normal;
            }

            .contact-page-wrapper .hero p {
              color: rgba(255,255,255,.72);
              font-size: 16px;
              max-width: 500px;
              margin: 0 auto 36px;
              line-height: 1.7;
            }

            .contact-page-wrapper .hero-badges {
              display: flex;
              justify-content: center;
              gap: 24px;
              flex-wrap: wrap;
            }

            .contact-page-wrapper .badge {
              display: flex;
              align-items: center;
              gap: 7px;
              font-size: 13px;
              color: rgba(255,255,255,.8);
              font-weight: 500;
            }

            .contact-page-wrapper .badge-dot {
              width: 7px;
              height: 7px;
              border-radius: 50%;
              background: var(--green);
              flex-shrink: 0;
            }

            .contact-page-wrapper .main {
              max-width: 1160px;
              margin: 0 auto;
              padding: 64px 24px 80px;
            }

            .contact-page-wrapper .quick-cards {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 18px;
              margin-bottom: 56px;
            }

            .contact-page-wrapper .qcard {
              background: var(--white);
              border: 1px solid var(--border);
              border-radius: 16px;
              padding: 32px 28px;
              position: relative;
              overflow: hidden;
              transition: transform .22s, box-shadow .22s, border-color .22s;
            }

            .contact-page-wrapper .qcard::after {
              content: '';
              position: absolute;
              top: 0;
              left: 0;
              right: 0;
              height: 3px;
              background: linear-gradient(90deg, var(--blue), var(--blue-mid));
              transform: scaleX(0);
              transform-origin: left;
              transition: transform .3s ease;
            }

            .contact-page-wrapper .qcard:hover {
              transform: translateY(-4px);
              box-shadow: var(--shadow-lg);
              border-color: var(--blue-soft);
            }

            .contact-page-wrapper .qcard:hover::after {
              transform: scaleX(1);
            }

            .contact-page-wrapper .qcard-icon {
              width: 48px;
              height: 48px;
              border-radius: 12px;
              background: var(--blue-pale);
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 20px;
              margin-bottom: 18px;
            }

            .contact-page-wrapper .qcard h3 {
              font-size: 10.5px;
              text-transform: uppercase;
              letter-spacing: .13em;
              color: var(--blue);
              font-weight: 700;
              margin-bottom: 10px;
            }

            .contact-page-wrapper .qcard p {
              color: var(--text);
              font-size: 14.5px;
              font-weight: 500;
              line-height: 1.65;
            }

            .contact-page-wrapper .qcard small {
              color: var(--text-muted);
              font-size: 12.5px;
              display: block;
              margin-top: 6px;
            }

            .contact-page-wrapper .qcard a {
              color: var(--blue);
              text-decoration: none;
            }

            .contact-page-wrapper .qcard a:hover {
              text-decoration: underline;
            }

            .contact-page-wrapper .grid-main {
              display: grid;
              grid-template-columns: 1fr 400px;
              gap: 28px;
              align-items: start;
            }

            .contact-page-wrapper .form-card {
              background: var(--white);
              border: 1px solid var(--border);
              border-radius: 20px;
              padding: 44px;
              box-shadow: var(--shadow-md);
            }

            .contact-page-wrapper .form-card h2 {
              font-family: 'Sora', sans-serif;
              font-size: 26px;
              font-weight: 700;
              color: var(--blue-dark);
              margin-bottom: 6px;
            }

            .contact-page-wrapper .form-subtitle {
              color: var(--text-muted);
              font-size: 14px;
              line-height: 1.6;
              margin-bottom: 32px;
            }

            .contact-page-wrapper .form-row {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 16px;
            }

            .contact-page-wrapper .field {
              display: flex;
              flex-direction: column;
              gap: 6px;
              margin-bottom: 18px;
            }

            .contact-page-wrapper .field label {
              font-size: 11.5px;
              font-weight: 600;
              letter-spacing: .05em;
              text-transform: uppercase;
              color: var(--text-mid);
            }

            .contact-page-wrapper .field input,
            .contact-page-wrapper .field select,
            .contact-page-wrapper .field textarea {
              background: var(--bg);
              border: 1.5px solid var(--border);
              border-radius: 10px;
              color: var(--text);
              font-family: 'Inter', sans-serif;
              font-size: 14.5px;
              padding: 13px 15px;
              outline: none;
              transition: border-color .2s, box-shadow .2s, background .2s;
              width: 100%;
            }

            .contact-page-wrapper .field input::placeholder,
            .contact-page-wrapper .field textarea::placeholder {
              color: #b0bec5;
            }

            .contact-page-wrapper .field input:focus,
            .contact-page-wrapper .field select:focus,
            .contact-page-wrapper .field textarea:focus {
              border-color: var(--blue);
              background: var(--white);
              box-shadow: 0 0 0 3px rgba(0, 51, 204, .08);
            }

            .contact-page-wrapper .field select {
              appearance: none;
              cursor: pointer;
              background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%2364748b' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");
              background-repeat: no-repeat;
              background-position: right 14px center;
            }

            .contact-page-wrapper .field textarea {
              resize: vertical;
              min-height: 110px;
            }

            .contact-page-wrapper .submit-btn {
              width: 100%;
              background: linear-gradient(135deg, var(--blue), #0044ee);
              color: #fff;
              font-family: 'Inter', sans-serif;
              font-size: 15px;
              font-weight: 700;
              letter-spacing: .02em;
              border: none;
              border-radius: 12px;
              padding: 16px;
              cursor: pointer;
              transition: transform .18s, box-shadow .18s, background .18s;
              box-shadow: 0 4px 16px rgba(0, 51, 204, .35);
              margin-top: 6px;
            }

            .contact-page-wrapper .submit-btn:hover {
              transform: translateY(-2px);
              box-shadow: 0 8px 24px rgba(0, 51, 204, .4);
            }

            .contact-page-wrapper .submit-btn:active {
              transform: translateY(0);
            }

            .contact-page-wrapper .arrow {
              display: inline-block;
              margin-left: 8px;
              transition: transform .2s;
            }

            .contact-page-wrapper .submit-btn:hover .arrow {
              transform: translateX(5px);
            }

            .contact-page-wrapper .form-trust {
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 20px;
              margin-top: 16px;
              flex-wrap: wrap;
            }

            .contact-page-wrapper .trust-item {
              display: flex;
              align-items: center;
              gap: 5px;
              font-size: 12px;
              color: var(--text-muted);
            }

            .contact-page-wrapper .trust-item svg {
              color: var(--blue);
            }

            .contact-page-wrapper .success-msg {
              display: flex;
              margin-top: 14px;
              background: #f0fdf4;
              border: 1px solid #bbf7d0;
              border-radius: 10px;
              padding: 14px 18px;
              color: var(--green-dark);
              font-size: 14px;
              font-weight: 500;
              align-items: center;
              gap: 8px;
            }

            .contact-page-wrapper .info-side {
              display: flex;
              flex-direction: column;
              gap: 18px;
            }

            .contact-page-wrapper .info-box {
              background: var(--white);
              border: 1px solid var(--border);
              border-radius: 16px;
              padding: 28px;
              box-shadow: var(--shadow-sm);
            }

            .contact-page-wrapper .info-box h3 {
              font-size: 10.5px;
              text-transform: uppercase;
              letter-spacing: .13em;
              color: var(--blue);
              font-weight: 700;
              margin-bottom: 16px;
            }

            .contact-page-wrapper .hours-row {
              display: flex;
              justify-content: space-between;
              align-items: center;
              padding: 9px 0;
              border-bottom: 1px solid var(--border);
              font-size: 13.5px;
            }

            .contact-page-wrapper .hours-row:last-child {
              border-bottom: none;
            }

            .contact-page-wrapper .hours-row span:first-child {
              color: var(--text-muted);
            }

            .contact-page-wrapper .hours-row span:last-child {
              color: var(--text);
              font-weight: 500;
              display: flex;
              align-items: center;
              gap: 7px;
            }

            .contact-page-wrapper .badge-open {
              background: #dcfce7;
              color: var(--green-dark);
              font-size: 9.5px;
              font-weight: 700;
              padding: 2px 8px;
              border-radius: 20px;
              letter-spacing: .07em;
            }

            .contact-page-wrapper .wa-btn {
              width: 100%;
              background: linear-gradient(135deg, #1fcc5c, #22c55e);
              color: #fff;
              font-weight: 700;
              font-size: 13.5px;
              border: none;
              border-radius: 10px;
              padding: 14px;
              cursor: pointer;
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 9px;
              text-decoration: none;
              transition: transform .18s, box-shadow .18s;
              box-shadow: 0 4px 14px rgba(34,197,94,.32);
            }

            .contact-page-wrapper .wa-btn:hover {
              transform: translateY(-2px);
              box-shadow: 0 8px 20px rgba(34,197,94,.4);
            }

            .contact-page-wrapper .social-row {
              display: flex;
              gap: 10px;
              flex-wrap: wrap;
            }

            .contact-page-wrapper .social-btn {
              display: flex;
              align-items: center;
              gap: 7px;
              padding: 9px 14px;
              border-radius: 9px;
              border: 1px solid var(--border);
              background: var(--bg);
              color: var(--text-mid);
              font-size: 13px;
              font-weight: 500;
              text-decoration: none;
              transition: border-color .2s, color .2s, background .2s;
            }

            .contact-page-wrapper .social-btn:hover {
              border-color: var(--blue);
              color: var(--blue);
              background: var(--blue-pale);
            }

            .contact-page-wrapper .map-wrap {
              border-radius: 12px;
              overflow: hidden;
              border: 1px solid var(--border);
              height: 160px;
              background: var(--blue-pale);
              display: flex;
              align-items: center;
              justify-content: center;
              margin-top: 4px;
            }

            .contact-page-wrapper .map-placeholder {
              text-align: center;
            }

            .contact-page-wrapper .map-placeholder p {
              color: var(--text-muted);
              font-size: 12.5px;
              margin-top: 6px;
              line-height: 1.5;
            }

            .contact-page-wrapper .map-placeholder a {
              color: var(--blue);
              font-size: 12px;
              font-weight: 600;
              text-decoration: none;
              display: inline-block;
              margin-top: 6px;
            }

            .contact-page-wrapper .map-placeholder a:hover {
              text-decoration: underline;
            }

            .contact-page-wrapper .stats-bar {
              display: grid;
              grid-template-columns: repeat(4, 1fr);
              background: var(--white);
              border: 1px solid var(--border);
              border-radius: 18px;
              overflow: hidden;
              margin-top: 52px;
              box-shadow: var(--shadow-md);
            }

            .contact-page-wrapper .stat-cell {
              padding: 30px 20px;
              text-align: center;
              border-right: 1px solid var(--border);
            }

            .contact-page-wrapper .stat-cell:last-child {
              border-right: none;
            }

            .contact-page-wrapper .stat-cell strong {
              display: block;
              font-family: 'Sora', sans-serif;
              font-size: 34px;
              font-weight: 800;
              color: var(--blue);
              line-height: 1;
              margin-bottom: 6px;
            }

            .contact-page-wrapper .stat-cell span {
              font-size: 13px;
              color: var(--text-muted);
              font-weight: 500;
            }

            .contact-page-wrapper .trust-strip {
              background: var(--blue-dark);
              border-radius: 16px;
              padding: 28px 36px;
              display: flex;
              align-items: center;
              justify-content: space-between;
              gap: 20px;
              flex-wrap: wrap;
              margin-top: 24px;
            }

            .contact-page-wrapper .trust-strip p {
              color: rgba(255, 255, 255, .8);
              font-size: 13.5px;
              line-height: 1.55;
              max-width: 560px;
              text-align: left;
            }

            .contact-page-wrapper .trust-strip a {
              background: var(--green);
              color: #fff;
              padding: 12px 28px;
              border-radius: 10px;
              text-decoration: none;
              font-weight: 700;
              font-size: 14px;
              white-space: nowrap;
              flex-shrink: 0;
              transition: background .2s;
            }

            .contact-page-wrapper .trust-strip a:hover {
              background: var(--green-dark);
            }

            .contact-page-wrapper .floating-wa {
              position: fixed;
              bottom: 28px;
              right: 28px;
              z-index: 999;
              background: linear-gradient(135deg, #1fcc5c, #22c55e);
              color: #fff;
              border-radius: 50px;
              padding: 13px 22px;
              display: flex;
              align-items: center;
              gap: 9px;
              text-decoration: none;
              font-weight: 700;
              font-size: 13.5px;
              box-shadow: 0 6px 20px rgba(34,197,94,.45);
              transition: transform .2s, box-shadow .2s;
            }

            .contact-page-wrapper .floating-wa:hover {
              transform: scale(1.05);
              box-shadow: 0 10px 28px rgba(34,197,94,.5);
            }

            @keyframes fadeUp {
              from {
                opacity: 0;
                transform: translateY(22px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }

            .contact-page-wrapper .hero-inner > * {
              animation: fadeUp .65s ease both;
            }

            .contact-page-wrapper .hero-eyebrow {
              animation-delay: .05s;
            }

            .contact-page-wrapper .hero h1 {
              animation-delay: .15s;
            }

            .contact-page-wrapper .hero p {
              animation-delay: .22s;
            }

            .contact-page-wrapper .hero-badges {
              animation-delay: .30s;
            }

            @media(max-width:960px) {
              .contact-page-wrapper .hero {
                padding: 80px 20px 60px;
              }
              .contact-page-wrapper .main {
                padding: 44px 16px 60px;
              }
              .contact-page-wrapper .quick-cards {
                grid-template-columns: 1fr;
              }
              .contact-page-wrapper .grid-main {
                grid-template-columns: 1fr;
              }
              .contact-page-wrapper .form-row {
                grid-template-columns: 1fr;
              }
              .contact-page-wrapper .form-card {
                padding: 28px 20px;
              }
              .contact-page-wrapper .stats-bar {
                grid-template-columns: 1fr 1fr;
              }
              .contact-page-wrapper .stat-cell {
                border-bottom: 1px solid var(--border);
              }
              .contact-page-wrapper .stat-cell:nth-child(n+3) {
                border-bottom: none;
              }
              .contact-page-wrapper .trust-strip {
                flex-direction: column;
                text-align: center;
                padding: 24px 20px;
              }
            }
          `
        }} />

        {/* HERO */}
        <section className="hero">
          <div className="hero-inner">
            <div className="hero-eyebrow">
              <span /> {getCmsText("site_edit:contact:hero_eyebrow", "24/7 Global Support — We're Always Here")}
            </div>
            <h1>
              {getCmsText("site_edit:contact:hero_title", "Contact Driving International Association")}
            </h1>
            <p>
              {getCmsText("site_edit:contact:hero_subtitle", "Questions about your IDP, application status, or documentation? Our team responds within 2 hours, every day of the week.")}
            </p>
            <div className="hero-badges">
              <div className="badge">
                <span className="badge-dot" /> Reply in under 2 hours
              </div>
              <div className="badge">
                <span className="badge-dot" /> 150+ Countries Covered
              </div>
              <div className="badge">
                <span className="badge-dot" /> WhatsApp 24/7
              </div>
            </div>
          </div>
        </section>

        {/* MAIN CONTAINER */}
        <div className="main">
          {/* QUICK CARDS */}
          <div className="quick-cards">
            <div className="qcard">
              <div className="qcard-icon">📞</div>
              <h3>{getCmsText("site_edit:contact:call_title", "Call Us")}</h3>
              <p>
                <a href={"tel:" + getCmsText("site_edit:contact:call_phone", "+66 93 453 1077").replace(/\s+/g, "")}>
                  {getCmsText("site_edit:contact:call_phone", "+66 93 453 1077")}
                </a>
              </p>
              <small>{getCmsText("site_edit:contact:call_hours", "Mon–Sun · 9 AM – 9 PM ICT")}</small>
            </div>
            <div className="qcard">
              <div className="qcard-icon">✉️</div>
              <h3>{getCmsText("site_edit:contact:email_title", "Email Us")}</h3>
              <p>
                <a href={"mailto:" + getCmsText("site_edit:contact:email_address", "info@drivinginternationalassociation.com")}>
                  {getCmsText("site_edit:contact:email_address", "info@drivinginternationalassociation.com")}
                </a>
              </p>
              <small>{getCmsText("site_edit:contact:email_desc", "Response within 2 business hours")}</small>
            </div>
          </div>

          {/* GRID: FORM + SIDEBAR */}
          <div className="grid-main">
            {/* CONTACT FORM */}
            <div className="form-card">
              <h2>{getCmsText("site_edit:contact:form_title", "Send Us a Message")}</h2>
              <p className="form-subtitle">
                {getCmsText("site_edit:contact:form_subtitle", "Fill in the details below and our team will get back to you promptly. All enquiries are fully confidential.")}
              </p>

              <form onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="field">
                    <label>First Name</label>
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      placeholder="John"
                      required
                    />
                  </div>
                  <div className="field">
                    <label>Last Name</label>
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      placeholder="Doe"
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="field">
                    <label>Email Address</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="john@example.com"
                      required
                    />
                  </div>
                  <div className="field">
                    <label>Phone Number</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="+66 93 453 1077"
                      required
                    />
                  </div>
                </div>

                <div className="field">
                  <label>Inquiry Type</label>
                  <select
                    name="inquiryType"
                    value={formData.inquiryType}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="" disabled>
                      Select a topic…
                    </option>
                    <option value="IDP Application Status">IDP Application Status</option>
                    <option value="Document Upload Help">Document Upload Help</option>
                    <option value="Plans & Pricing">Plans & Pricing</option>
                    <option value="Refund / Cancellation">Refund / Cancellation</option>
                    <option value="IDP Validity Query">IDP Validity Query</option>
                    <option value="Partner / Affiliate Program">Partner / Affiliate Program</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="field">
                  <label>Country of License Issued</label>
                  <input
                    type="text"
                    name="countryOfLicense"
                    value={formData.countryOfLicense}
                    onChange={handleInputChange}
                    placeholder="e.g. United Kingdom"
                    required
                  />
                </div>

                <div className="field">
                  <label>Your Message</label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    placeholder="Describe your query in detail so we can assist you faster…"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="submit-btn"
                  style={
                    status === "success"
                      ? { background: "linear-gradient(135deg,#16a34a,#22c55e)", opacity: 1 }
                      : status === "sending"
                        ? { opacity: 0.75 }
                        : {}
                  }
                  disabled={status === "sending" || status === "success"}
                >
                  {status === "idle" && (
                    <>
                      Send Message <span className="arrow">→</span>
                    </>
                  )}
                  {status === "sending" && "Sending…"}
                  {status === "success" && "Message Sent ✓"}
                </button>
              </form>

              {status === "success" && (
                <div className="success-msg" id="successMsg" ref={successMsgRef}>
                  ✅ &nbsp; Your message has been sent! We'll get back to you within 2 hours.
                </div>
              )}

              <div className="form-trust">
                <div className="trust-item">
                  <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                    <path d="M12 22s-8-4.5-8-11.8A8 8 0 0112 2a8 8 0 018 8.2c0 7.3-8 11.8-8 11.8z" />
                  </svg>
                  256-bit SSL Secured
                </div>
                <div className="trust-item">
                  <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Privacy Protected
                </div>
                <div className="trust-item">
                  <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 6v6l4 2" />
                  </svg>
                  Reply in 2 Hours
                </div>
              </div>
            </div>

            {/* SIDEBAR */}
            <div className="info-side">
              {/* WhatsApp Support Box */}
              <div className="info-box">
                <h3>{getCmsText("site_edit:contact:whatsapp_title", "Instant WhatsApp Support")}</h3>
                <p style={{ color: "var(--text-muted)", fontSize: "13.5px", lineHeight: "1.6", marginBottom: "14px" }}>
                  {getCmsText("site_edit:contact:whatsapp_desc", "Get real-time help with your IDP application — fastest way to reach our support team.")}
                </p>
                <a href={getCmsText("site_edit:contact:whatsapp_url", "https://wa.me/66934531077")} className="wa-btn" target="_blank" rel="noopener noreferrer">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                    <path d="M12 0C5.373 0 0 5.373 0 12c0 2.125.557 4.122 1.532 5.857L.057 23.882a.5.5 0 00.613.612l6.083-1.47A11.94 11.94 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 01-4.99-1.366l-.357-.213-3.701.895.934-3.617-.233-.373A9.818 9.818 0 012.182 12C2.182 6.57 6.57 2.182 12 2.182S21.818 6.57 21.818 12 17.43 21.818 12 21.818z" />
                  </svg>
                  WhatsApp — {getCmsText("site_edit:contact:whatsapp_phone", "+66 934 531 077")}
                </a>
              </div>

              {/* Support Hours Box */}
              <div className="info-box">
                <h3>{getCmsText("site_edit:contact:hours_title", "Support Hours")}</h3>
                <div className="hours-row">
                  <span>Monday – Friday</span>
                  <span>
                    {getCmsText("site_edit:contact:hours_weekday", "9 AM – 9 PM")} <span className="badge-open">{getCmsText("site_edit:contact:hours_weekday_badge", "OPEN")}</span>
                  </span>
                </div>
                <div className="hours-row">
                  <span>Saturday</span>
                  <span>{getCmsText("site_edit:contact:hours_saturday", "10 AM – 6 PM")}</span>
                </div>
                <div className="hours-row">
                  <span>Sunday</span>
                  <span>{getCmsText("site_edit:contact:hours_sunday", "10 AM – 4 PM")}</span>
                </div>
                <div className="hours-row">
                  <span>WhatsApp</span>
                  <span>
                    {getCmsText("site_edit:contact:hours_whatsapp", "24 / 7")} <span className="badge-open">{getCmsText("site_edit:contact:hours_whatsapp_badge", "ALWAYS")}</span>
                  </span>
                </div>
                <p style={{ fontSize: "11.5px", color: "var(--text-muted)", marginTop: "12px" }}>
                  {getCmsText("site_edit:contact:hours_timezone", "All times in ICT")}
                </p>
              </div>

              {/* Address Box */}
              <div className="info-box">
                <h3>{getCmsText("site_edit:contact:address_title", "Official Address")}</h3>
                <p style={{ color: "var(--text-muted)", fontSize: "13.5px", lineHeight: "1.6", whiteSpace: "pre-line" }}>
                  {getCmsText("site_edit:contact:address_value", "Driving International Association\n120 Moo 3 Chaengwattana Road\nLak Si, Bangkok 10210, Thailand")}
                </p>
              </div>

              {/* Social Box */}
              <div className="info-box">
                <h3>Follow Us</h3>
                <div className="social-row">
                  <a
                    className="social-btn"
                    href={getCmsText("site_edit:contact:social_facebook", "https://www.facebook.com/share/18vGbxH7kj/?mibextid=wwXIfr")}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <svg width="15" height="15" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>{" "}
                    Facebook
                  </a>
                  <a
                    className="social-btn"
                    href={getCmsText("site_edit:contact:social_instagram", "https://www.instagram.com/theofficial_idp?stkn=aG5sdzQzZ3ZxaTc5")}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <svg width="15" height="15" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                    </svg>{" "}
                    Instagram
                  </a>
                  <a
                    className="social-btn"
                    href={getCmsText("site_edit:contact:social_threads", "https://www.threads.com/@theofficial_idp?igshid=NTc4MTIwNjQ2YQ==")}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <svg width="15" height="15" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12.186 24.004c-3.14 0-5.833-.94-7.85-2.748-2.127-1.905-3.238-4.606-3.238-7.868 0-3.323 1.157-6.072 3.346-7.954C6.544 3.633 9.4 2.7 12.637 2.7c3.21 0 6.002.957 8.093 2.766 1.954 1.69 3.018 4.095 3.018 6.947 0 2.91-1.077 5.394-3.116 7.185-1.986 1.745-4.707 2.63-7.868 2.63-.442 0-.895-.017-1.354-.05-1.253 2.115-3.376 3.407-5.918 3.407-1.747 0-3.26-.607-4.258-1.71-.977-1.082-1.41-2.585-1.218-4.23.328-2.827 2.457-5.05 5.253-5.503.738-.118 1.488-.135 2.222-.05.158-1.52.748-2.723 1.728-3.52 1.012-.824 2.368-1.21 3.924-1.115 1.54.095 2.802.726 3.649 1.826.792 1.03 1.11 2.378.92 3.896-.282 2.245-1.764 4.05-3.797 4.634-2.008.577-4.148.163-5.565-1.08-.288-.253-.537-.534-.746-.838-.934.348-1.727.973-2.23 1.76-.51.796-.69 1.758-.508 2.707.187.974.757 1.737 1.605 2.15.83.404 1.854.49 2.884.24 1.344-.326 2.464-1.206 3.155-2.478.432.062.868.093 1.306.093 2.57 0 4.743-.702 6.284-2.032 1.573-1.358 2.39-3.23 2.39-5.414 0-2.19-.806-4.04-2.332-5.35-1.637-1.405-3.83-2.15-6.342-2.15-2.548 0-4.78.756-6.455 2.185-1.715 1.464-2.617 3.568-2.617 6.084 0 2.502.87 4.563 2.518 5.96 1.53 1.298 3.585 1.956 6.11 1.956z" />
                    </svg>{" "}
                    Threads
                  </a>
                  <a
                    className="social-btn"
                    href={getCmsText("site_edit:contact:social_linkedin", "https://www.linkedin.com/in/driving-international-association-88b4583b9?utm_source=share_via&utm_content=profile&utm_medium=member_ios")}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <svg width="15" height="15" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.25V10.9H6.46M7.86 6.7a1.63 1.63 0 1 0 0 3.26 1.63 1.63 0 0 0 0-3.26Z" />
                    </svg>{" "}
                    LinkedIn
                  </a>
                  <a
                    className="social-btn"
                    href={getCmsText("site_edit:contact:social_twitter", "https://x.com/internatio82273?s=11&t=kMtmwEBJvVxacSVU1uRRHA")}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <svg width="15" height="15" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>{" "}
                    X
                  </a>
                  <a className="social-btn" href={"mailto:" + getCmsText("site_edit:contact:social_email", "info@drivinginternationalassociation.com")}>
                    <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                      <polyline points="22,6 12,13 2,6" />
                    </svg>{" "}
                    Email
                  </a>
                </div>
              </div>

            </div>
          </div>

          {/* STATS BAR */}
          <div className="stats-bar">
            <div className="stat-cell">
              <strong>{getCmsText("site_edit:contact:stat_1_val", "150+")}</strong>
              <span>{getCmsText("site_edit:contact:stat_1_lbl", "Countries Accepted")}</span>
            </div>
            <div className="stat-cell">
              <strong>{getCmsText("site_edit:contact:stat_2_val", "50K+")}</strong>
              <span>{getCmsText("site_edit:contact:stat_2_lbl", "IDPs Issued")}</span>
            </div>
            <div className="stat-cell">
              <strong>{getCmsText("site_edit:contact:stat_3_val", "<2 hrs")}</strong>
              <span>{getCmsText("site_edit:contact:stat_3_lbl", "Avg Response Time")}</span>
            </div>
            <div className="stat-cell">
              <strong>{getCmsText("site_edit:contact:stat_4_val", "24/7")}</strong>
              <span>{getCmsText("site_edit:contact:stat_4_lbl", "WhatsApp Support")}</span>
            </div>
          </div>

          {/* TRUST STRIP */}
          <div className="trust-strip">
            <p>
              <strong style={{ color: "#fff", fontSize: "15px" }}>{getCmsText("site_edit:contact:trust_title", "100% Money-Back Guarantee")}</strong>
              <br />
              {getCmsText("site_edit:contact:trust_desc", "If your IDP is not accepted anywhere in the world, we issue a full refund — no questions asked. Trusted by 50,000+ international drivers.")}
            </p>
            <a href={getCmsText("site_edit:contact:trust_cta_url", "https://drivinginternationalassociation.com/driver-license-app/")}>{getCmsText("site_edit:contact:trust_cta_text", "Apply for Your IDP →")}</a>
          </div>
        </div>

        {/* FLOATING WHATSAPP BUTTON */}
        <a href={getCmsText("site_edit:contact:whatsapp_url", "https://wa.me/66934531077")} target="_blank" rel="noopener noreferrer" className="floating-wa">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
            <path d="M12 0C5.373 0 0 5.373 0 12c0 2.125.557 4.122 1.532 5.857L.057 23.882a.5.5 0 00.613.612l6.083-1.47A11.94 11.94 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 01-4.99-1.366l-.357-.213-3.701.895.934-3.617-.233-.373A9.818 9.818 0 012.182 12C2.182 6.57 6.57 2.182 12 2.182S21.818 6.57 21.818 12 17.43 21.818 12 21.818z" />
          </svg>
          Chat with us
        </a>
      </div>

      <Footer />
    </main>
  );
}
