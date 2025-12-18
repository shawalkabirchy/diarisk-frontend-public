'use client'
import Link from 'next/link';
import AuthForm from '../../components/AuthForm';
import styles from '../auth.module.css';

export default function LoginPage() {
  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.icon}>👋</div>
          <h1 className={styles.title}>Welcome Back</h1>
          <p className={styles.subtitle}>Sign in to continue to DiaRisk</p>
        </div>
        <AuthForm mode="login" />
        <div className={styles.footer}>
          <p className={styles.footerText}>
            Don&apos;t have an account? <Link href="/signup" className={styles.footerLink}>Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
