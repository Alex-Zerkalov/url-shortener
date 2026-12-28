import { motion } from 'motion/react';
import { Link, useParams } from 'react-router';
import { FlapText } from '../components/FlapText.jsx';
import { Icon } from '../components/Icon.jsx';
import { LoginForm } from '../components/LoginForm.jsx';
import { Logo } from '../components/Logo.jsx';
import { RegisterForm } from '../components/RegisterForm.jsx';
import styles from './AuthPage.module.css';
import { NotFoundPage } from './NotFoundPage.jsx';

const TABS = {
  login: {
    title: 'Sign in',
    board: 'SIGN IN',
    slogan: 'Welcome back on board',
    text: 'Your short links, their clicks and QR codes are where you left them.',
    Form: LoginForm,
  },
  register: {
    title: 'Sign up',
    board: 'SIGN UP',
    slogan: 'Your first short link starts here',
    text: 'All you need is a username and a password. No email, no confirmation letters.',
    Form: RegisterForm,
  },
};

const EXAMPLES = [
  ['hK4mR9t', 'docs.example.com/teams/design/2026/spring-conference'],
  ['w7PqN3x', 'shop.example.com/catalog/shoes/running?size=42'],
  ['D5yVc8J', 'maps.example.com/route/railway-station/city-library'],
];

export function AuthPage() {
  const { type } = useParams();
  if (!Object.hasOwn(TABS, type)) return <NotFoundPage />;

  const { title, board, slogan, text, Form } = TABS[type];

  return (
    <div className={styles.page}>
      <title>{`${title} | URL Shortener`}</title>
      <header className={styles.sign}>
        <Logo />
        <Icon className={styles.arrow} name="arrow-up-right" />
        <div className={styles.intro}>
          <p className={styles.slogan}>{slogan}</p>
          <p className={styles.text}>{text}</p>
        </div>
        <div className={styles.board} aria-hidden="true">
          <FlapText text={board} size="lg" />
          <ul className={styles.examples}>
            {EXAMPLES.map(([code, url]) => (
              <li key={code}>
                <b>{code}</b>
                <Icon name="arrow-up-right" size={18} />
                <span>{url}</span>
              </li>
            ))}
          </ul>
        </div>
      </header>
      <main className={styles.main}>
        <h1 className="visually-hidden">{title}</h1>
        <nav className={styles.tabs} aria-label="Account">
          {Object.entries(TABS).map(([key, tab]) => (
            <Link
              key={key}
              className={styles.tab}
              to={`/auth/${key}`}
              aria-current={key === type ? 'page' : undefined}
            >
              {tab.title}
              {key === type && <motion.span className={styles.marker} layoutId="auth-tab" />}
            </Link>
          ))}
        </nav>
        <Form key={type} />
      </main>
    </div>
  );
}
