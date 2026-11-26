import { ArrowUpRight, Instagram, Linkedin } from "lucide-react";
import { Link005 } from "@/components/SkiperLinks";
import { consultingCopy } from "@/content/consultingCopy";

const Footer = () => (
  <footer className="site-footer">
    <div className="footer-main">
      <div className="footer-brand">
        <a className="wordmark footer-wordmark" href="#top"><span className="wordmark-star" aria-hidden="true">✳</span><span>WebCom Media</span></a>
        <nav className="footer-socials" aria-label="Social media">
          <a href={consultingCopy.instagramUrl} target="_blank" rel="noopener noreferrer"><Instagram size={15} aria-hidden="true" /><span>Instagram</span></a>
          <a href={consultingCopy.linkedInUrl} target="_blank" rel="noopener noreferrer"><Linkedin size={15} aria-hidden="true" /><span>LinkedIn</span></a>
        </nav>
      </div>
      <p>Building digital presence.<br />Making room for what’s next.</p>
      <Link005 className="footer-back-top" href="#top" showArrow>Back to the top</Link005>
    </div>
    <div className="footer-bottom">
      <span>© {new Date().getFullYear()} WebCom Media</span>
      <span className="footer-credit">Motion: React Bits <i>·</i> Canvas crowd: Skiper UI</span>
      <a href={`mailto:${consultingCopy.contactEmail}`}>{consultingCopy.contactEmail} <ArrowUpRight size={13} /></a>
    </div>
  </footer>
);

export default Footer;
