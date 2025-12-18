'use client'
import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useRouter } from 'next/navigation';
import styles from './AuthForm.module.css';

export default function AuthForm({ mode = 'login' }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handle = async (e) => {
    e.preventDefault();
    setMsg('');
    setIsError(false);
    setIsLoading(true);
    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) {
          setMsg(error.message);
          setIsError(true);
          setIsLoading(false);
        } else {
          setMsg('Confirmation email sent — check your inbox.');
          setIsLoading(false);
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          setMsg(error.message);
          setIsError(true);
          setIsLoading(false);
        } else {
          setMsg('Logging in...');
          router.push('/dashboard');
        }
      }
    } catch (err) {
      setMsg(String(err));
      setIsError(true);
      setIsLoading(false);
    }
  };
  
  return (
    <form onSubmit={handle} className={styles.form}>
      <div className={styles.inputGroup}>
        <label className={styles.label}>Email</label>
        <input 
          className={styles.input}
          type="email"
          placeholder="Enter your email" 
          value={email} 
          onChange={e => setEmail(e.target.value)} 
        />
      </div>
      <div className={styles.inputGroup}>
        <label className={styles.label}>Password</label>
        <input 
          className={styles.input}
          placeholder="Enter your password" 
          type="password" 
          value={password} 
          onChange={e => setPassword(e.target.value)} 
        />
      </div>
      <button type="submit" className={styles.submitBtn} disabled={isLoading}>
        {isLoading ? (
          <span className={styles.btnContent}>
            <span className={styles.spinner}></span>
            {mode === 'signup' ? 'Creating Account...' : 'Signing In...'}
          </span>
        ) : (
          mode === 'signup' ? 'Create Account' : 'Sign In'
        )}
      </button>
      {msg && (
        <div className={`${styles.message} ${isError ? styles.error : styles.success}`}>
          {msg}
        </div>
      )}
    </form>
  );
}
