import { ArrowUpRight } from "@/components/ui/ReferenceIcons";
export default function Footer() {
  return (
    <footer className="agency-footer">
      <div className="footer-top">
        <a href="/" className="wordmark">
          alyra<span>WEDDINGS & CELEBRATIONS</span>
        </a>
        <p>
          Thoughtfully planned.
          <br />
          <em>Beautifully felt.</em>
        </p>
        <a href="/#inquiry" className="text-link">
          Your story starts here <ArrowUpRight size={15} />
        </a>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} ALYRA. ALL LOVE WELCOME.</span>
        <span>PLANNING · DESIGN · COORDINATION</span>
        <a href="#main-content">BACK TO THE TOP ↑</a>
      </div>
    </footer>
  );
}
