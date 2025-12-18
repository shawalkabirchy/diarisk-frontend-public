'use client'
import Link from 'next/link';
import AuthForm from '../../components/AuthForm';
import styles from '../auth.module.css';

export default function SignupPage() {
  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.icon}>🚀</div>
          <h1 className={styles.title}>Create Account</h1>
          <p className={styles.subtitle}>Start your health journey with DiaRisk</p>
        </div>
        <AuthForm mode="signup" />
        <div className={styles.footer}>
          <p className={styles.footerText}>
            Already have an account? <Link href="/login" className={styles.footerLink}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
