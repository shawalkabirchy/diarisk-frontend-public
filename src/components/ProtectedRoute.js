'use client'
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useRouter } from 'next/navigation';
import styles from './ProtectedRoute.module.css';

export default function ProtectedRoute({ children }) {
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const session = data.session;
      if (!session) {
        router.replace('/login');
      } else {
        setLoading(false);
      }
    }).catch(() => router.replace('/login'));
  }, [router]);

  if (loading) return (
    <div className={styles.loading}>
      <div className={styles.spinner}></div>
      <span className={styles.loadingText}>Loading...</span>
    </div>
  );
  return <>{children}</>;
}
