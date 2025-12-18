'use client'
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../lib/supabaseClient';
import styles from './page.module.css';

export default function Home() {
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        router.replace('/dashboard');
      } else {
        setLoading(false);
      }
    });
  }, [router]);

  if (loading) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner}></div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.hero}>
        <span className={styles.badge}>🩺 AI-Powered Health Tool</span>
        <h1 className={styles.title}>
          Know Your <span className={styles.highlight}>Diabetes Risk</span> in Minutes
        </h1>
        <p className={styles.description}>
          DiaRisk uses advanced machine learning to analyze your health indicators 
          and provide personalized diabetes risk assessments. Fast, private, and reliable.
        </p>
        <div className={styles.actions}>
          <Link href="/signup" className={styles.primaryBtn}>
            Get Started Free →
          </Link>
          <Link href="/login" className={styles.secondaryBtn}>
            Sign In
          </Link>
        </div>
      </div>
      
      <div className={styles.features}>
        <div className={styles.featureCard}>
          <div className={styles.featureIcon}>⚡</div>
          <h3 className={styles.featureTitle}>Quick Assessment</h3>
          <p className={styles.featureDesc}>
            Complete your health assessment in under 2 minutes with our simple questionnaire.
          </p>
        </div>
        <div className={styles.featureCard}>
          <div className={styles.featureIcon}>🔒</div>
          <h3 className={styles.featureTitle}>Private & Secure</h3>
          <p className={styles.featureDesc}>
            Your health data is encrypted and never shared with third parties.
          </p>
        </div>
        <div className={styles.featureCard}>
          <div className={styles.featureIcon}>📊</div>
          <h3 className={styles.featureTitle}>Track Progress</h3>
          <p className={styles.featureDesc}>
            Monitor your risk over time and see how lifestyle changes affect your health.
          </p>
        </div>
      </div>
    </div>
  );
}
