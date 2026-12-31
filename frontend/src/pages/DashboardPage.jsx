import { CreateLinkForm } from '../components/CreateLinkForm.jsx';
import { Header } from '../components/Header.jsx';
import styles from './DashboardPage.module.css';

export function DashboardPage() {
  return (
    <>
      <title>Your links | URL Shortener</title>
      <div className={styles.sign}>
        <Header />
        <div className={`container ${styles.create}`}>
          <h1 className={styles.title}>Your links</h1>
          <CreateLinkForm />
        </div>
      </div>
      <main className="container" />
    </>
  );
}
