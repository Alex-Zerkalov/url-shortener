import { useState } from 'react';
import { CreateLinkForm } from '../components/CreateLinkForm.jsx';
import { Header } from '../components/Header.jsx';
import { LinksList } from '../components/LinksList.jsx';
import styles from './DashboardPage.module.css';

export function DashboardPage() {
  const [newCode, setNewCode] = useState(null);

  return (
    <>
      <title>Your links | URL Shortener</title>
      <div className={styles.sign}>
        <Header />
      </div>
      <main>
        <div className={styles.sign}>
          <div className={`container ${styles.create}`}>
            <h1 className={styles.title}>Your links</h1>
            <CreateLinkForm onCreated={setNewCode} />
          </div>
        </div>
        <div className={`container ${styles.list}`}>
          <LinksList newCode={newCode} />
        </div>
      </main>
    </>
  );
}
