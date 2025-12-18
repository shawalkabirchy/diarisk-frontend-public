'use client'
import { useEffect, useState } from 'react';
import Link from 'next/link';
import styles from './result.module.css';

export default function ResultPage() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const r = localStorage.getItem('lastResult');
    if (r) setResult(JSON.parse(r));
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className={styles.loadingState}>
        <div className={styles.spinner}></div>
        <p className={styles.loadingText}>Loading your results...</p>
      </div>
    );
  }

  if (!result) return (
    <div className={styles.emptyState}>
      <div className={styles.emptyIcon}>📋</div>
      <h2 className={styles.emptyTitle}>No Result Found</h2>
      <p className={styles.emptyText}>Run an assessment first to see your results.</p>
      <Link href="/assessment" className={styles.primaryBtn}>
        🩺 Start Assessment
      </Link>
    </div>
  );

  const isDiabetic = result.diabetic === 'yes';
  
  return (
    <div className={styles.container}>
      <div className={`${styles.card} ${isDiabetic ? styles.cardYes : styles.cardNo}`}>
        <div className={`${styles.iconWrapper} ${isDiabetic ? styles.iconYes : styles.iconNo}`}>
          {isDiabetic ? '⚠️' : '✅'}
        </div>
        
        <h1 className={`${styles.title} ${isDiabetic ? styles.titleYes : styles.titleNo}`}>
          {isDiabetic ? 'Elevated Risk Detected' : 'Low Risk Detected'}
        </h1>
        
        <p className={styles.subtitle}>
          {isDiabetic 
            ? 'Based on your responses, you may have an elevated risk for diabetes.'
            : 'Based on your responses, your diabetes risk appears to be low.'}
        </p>

        <div className={styles.details}>
          <div className={styles.detailItem}>
            <p className={styles.detailLabel}>Result</p>
            <p className={styles.detailValue}>{isDiabetic ? 'At Risk' : 'Low Risk'}</p>
          </div>
          <div className={styles.detailItem}>
            <p className={styles.detailLabel}>Model Version</p>
            <p className={styles.detailValue}>{result.model_version}</p>
          </div>
          <div className={styles.detailItem}>
            <p className={styles.detailLabel}>Assessed On</p>
            <p className={styles.detailValue}>{new Date().toLocaleDateString()}</p>
          </div>
        </div>

        <div className={styles.disclaimer}>
          ⚕️ Disclaimer: This is a risk indication tool only — not medical advice. 
          Please consult a healthcare professional for proper diagnosis and treatment.
        </div>

        <div className={styles.actions}>
          <Link href="/chat" className={styles.primaryBtn}>
            💬 Chat with AI Assistant
          </Link>
          <Link href="/assessment" className={styles.secondaryBtn}>
            🔄 Take Another Assessment
          </Link>
          <Link href="/dashboard" className={styles.secondaryBtn}>
            📊 Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
