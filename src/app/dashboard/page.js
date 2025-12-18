'use client'
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabaseClient';
import ProtectedRoute from '../../components/ProtectedRoute';
import styles from './dashboard.module.css';

export default function Dashboard() {
  const [last, setLast] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(async ({ data }) => {
      const token = data?.session?.access_token;
      if (!token) {
        if (mounted) setLoading(false);
        return;
      }
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/last`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const j = await res.json();
          if (mounted) setLast(j);
        }
      } catch (err) {
        console.error('Failed to fetch last result:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    });
    return () => mounted = false;
  }, []);

  return (
    <ProtectedRoute>
      <div className={styles.container}>
        <div className={styles.header}>
          <p className={styles.greeting}>Welcome back</p>
          <h1 className={styles.title}>Dashboard</h1>
        </div>

        {loading ? (
          <div className={styles.loading}>
            <div className={styles.spinner}></div>
          </div>
        ) : (
          <>
            <div className={styles.grid}>
              <div className={`${styles.card} ${styles.resultCard}`}>
                <div className={styles.cardHeader}>
                  <div className={`${styles.cardIcon} ${styles.cardIconPrimary}`}>📊</div>
                  <span className={styles.cardTitle}>Latest Result</span>
                </div>
                {last ? (
                  <div className={styles.resultContent}>
                    <div className={`${styles.resultBadge} ${last.diabetic === 'yes' ? styles.resultYes : styles.resultNo}`}>
                      {last.diabetic === 'yes' ? 'AT RISK' : 'LOW RISK'}
                    </div>
                    <div className={styles.resultInfo}>
                      <p className={styles.resultLabel}>Assessment Date</p>
                      <p className={styles.resultDate}>{new Date(last.created_at).toLocaleString()}</p>
                    </div>
                  </div>
                ) : (
                  <div className={styles.emptyState}>
                    <div className={styles.emptyIcon}>📋</div>
                    <p className={styles.emptyText}>No assessments yet. Take your first one!</p>
                  </div>
                )}
              </div>
            </div>

            <div className={styles.actions}>
              <Link href="/assessment" className={styles.primaryBtn}>
                🩺 Run New Assessment
              </Link>
              <Link href="/history" className={styles.secondaryBtn}>
                📜 View History
              </Link>
            </div>
          </>
        )}
      </div>
    </ProtectedRoute>
  );
}
