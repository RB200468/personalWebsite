import { contactLinks } from "../config/contactLinks";
import styles from "./Footer.module.css";
import ThemeSelector from "./ThemeSelector";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <ul aria-label="Contact" className={styles.contactList}>
        {contactLinks.map(({ label, href }) => (
          <li key={label}>
            <a href={href}>{label}</a>
          </li>
        ))}
      </ul>
      <ThemeSelector />
    </footer>
  );
}
