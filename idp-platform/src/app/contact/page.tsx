import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata = {
  title: "Contact Us — Driving International Association",
  description: "Get in touch with our support team for help with your International Driving Permit.",
};

export default function ContactPage() {
  return (
    <main className="flex-1 flex flex-col">
      <Header />

      <section className="hero-gradient pt-20 pb-32 px-4 text-center">
        <h1 className="font-sora text-4xl md:text-5xl font-black text-white mb-4">
          Get in <em className="text-gold not-italic">Touch</em>
        </h1>
        <p className="text-white/80 text-lg max-w-xl mx-auto">
          Our support team is available 24/7. Average response time: under 1 hour.
        </p>
      </section>

      <div className="max-w-5xl mx-auto px-4 -mt-16 pb-20 w-full">
        <div className="grid md:grid-cols-3 gap-4 mb-12">
          {[
            {
              icon: "💬",
              title: "WhatsApp",
              desc: "Fastest response. Available 24/7.",
              action: "Chat Now",
              href: "https://wa.me/66934531077",
              color: "bg-[#25D366] text-white",
            },
            {
              icon: "✉️",
              title: "Email",
              desc: "info@drivinginternationalassociation.com",
              action: "Send Email",
              href: "mailto:info@drivinginternationalassociation.com",
              color: "bg-blue text-white",
            },
            {
              icon: "🕐",
              title: "Support Hours",
              desc: "24/7, 365 days a year",
              action: null,
              href: null,
              color: "",
            },
          ].map(({ icon, title, desc, action, href, color }) => (
            <div key={title} className="bg-white border border-border-custom rounded-2xl p-6 text-center shadow-sm">
              <div className="text-4xl mb-3">{icon}</div>
              <h3 className="font-sora font-black text-navy text-lg mb-1">{title}</h3>
              <p className="text-muted text-sm mb-4">{desc}</p>
              {action && href && (
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-block px-6 py-2.5 rounded-xl font-black text-sm transition-all ${color} hover:opacity-90`}
                >
                  {action}
                </a>
              )}
            </div>
          ))}
        </div>

        {/* Contact Form */}
        <div className="bg-white border border-border-custom rounded-3xl p-8">
          <h2 className="font-sora font-black text-navy text-2xl mb-6">Send us a message</h2>
          <form className="space-y-5" action="https://formspree.io/f/placeholder" method="POST">
            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-bold text-text-custom mb-1">Full Name</label>
                <input
                  name="name"
                  type="text"
                  required
                  className="w-full border border-border-custom rounded-xl px-4 py-3 text-sm outline-none focus:border-blue"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-text-custom mb-1">Email Address</label>
                <input
                  name="email"
                  type="email"
                  required
                  className="w-full border border-border-custom rounded-xl px-4 py-3 text-sm outline-none focus:border-blue"
                  placeholder="john@example.com"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-text-custom mb-1">Subject</label>
              <select
                name="subject"
                className="w-full border border-border-custom rounded-xl px-4 py-3 text-sm outline-none focus:border-blue bg-white"
              >
                <option>Application Status Query</option>
                <option>Payment Issue</option>
                <option>Document Upload Help</option>
                <option>Refund Request</option>
                <option>Shipping Inquiry</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-text-custom mb-1">Message</label>
              <textarea
                name="message"
                required
                rows={5}
                className="w-full border border-border-custom rounded-xl px-4 py-3 text-sm outline-none focus:border-blue resize-none"
                placeholder="Describe your query in detail..."
              />
            </div>
            <button type="submit" className="btn-primary px-10 py-3 text-base">
              Send Message →
            </button>
          </form>
        </div>
      </div>

      <Footer />
    </main>
  );
}
