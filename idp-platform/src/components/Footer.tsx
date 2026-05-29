import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-navy py-12 text-white">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-navy font-sora font-bold">
                DIA
              </div>
              <span className="font-sora text-lg font-black">
                Driving International Association
              </span>
            </div>
            <p className="text-white/60 text-sm max-w-sm">
              The fastest, most reliable way to get your International Driving Permit online. 
              Recognized worldwide with a 100% money-back guarantee.
            </p>
          </div>
          <div>
            <h4 className="font-sora font-bold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-white/60">
              <li><Link href="/" className="hover:text-white transition-colors">All Countries</Link></li>
              <li><Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link></li>
              <li><Link href="/blog" className="hover:text-white transition-colors">Blog</Link></li>
              <li><Link href="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
              <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-sora font-bold mb-4">Support</h4>
            <ul className="space-y-2 text-sm text-white/60">
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
              <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
              <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/refunds" className="hover:text-white transition-colors">Refund Policy</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-white/40">
          <p>© {new Date().getFullYear()} Driving International Association. All rights reserved.</p>
          <p>
            An IDP must always be carried alongside your original valid domestic driving license.
          </p>
        </div>
      </div>
    </footer>
  );
}
