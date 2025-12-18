'use client'
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabaseClient';
import ProtectedRoute from '../../components/ProtectedRoute';
import styles from './history.module.css';

export default function HistoryPage() {
  const [list, setList] = useState([]);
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
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/history`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const j = await res.json();
          if (mounted) setList(j);
        }
      } catch (err) {
        console.error('Failed to fetch history:', err);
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
          <h1 className={styles.title}>Assessment History</h1>
          <p className={styles.subtitle}>Track your health journey over time</p>
        </div>

        {loading ? (
          <div className={styles.loading}>
            <div className={styles.spinner}></div>
          </div>
        ) : list.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>📋</div>
            <h2 className={styles.emptyTitle}>No Assessments Yet</h2>
            <p className={styles.emptyText}>Take your first assessment to start tracking your health.</p>
            <Link href="/assessment" className={styles.emptyBtn}>
              🩺 Start Assessment
            </Link>
          </div>
        ) : (
          <div className={styles.list}>
            {list.map((item, index) => (
              <div key={item.id} className={styles.item}>
                <div className={`${styles.badge} ${item.diabetic === 'yes' ? styles.badgeYes : styles.badgeNo}`}>
                  {item.diabetic === 'yes' ? 'AT RISK' : 'LOW RISK'}
                </div>
                <div className={styles.info}>
                  <p className={styles.result}>
                    Assessment #{list.length - index}
                  </p>
                  <p className={styles.date}>
                    {new Date(item.created_at).toLocaleString()}
                  </p>
                </div>
                <div className={styles.index}>{list.length - index}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
