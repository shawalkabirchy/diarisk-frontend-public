'use client'
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { supabase } from '../lib/supabaseClient';
import styles from './Navbar.module.css';

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Check initial session
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    setLoggingOut(true);
    await supabase.auth.signOut();
    setMobileMenuOpen(false);
    router.push('/');
  };

  const isActive = (path) => pathname === path;

  const handleNavClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header className={styles.header}>
        <Link href={user ? "/dashboard" : "/"} className={styles.logo}>DiaRisk</Link>
        
        {user && (
          <nav className={styles.nav}>
            <Link href="/dashboard" className={`${styles.navLink} ${isActive('/dashboard') ? styles.navLinkActive : ''}`}>Dashboard</Link>
            <Link href="/assessment" className={`${styles.navLink} ${isActive('/assessment') ? styles.navLinkActive : ''}`}>Assessment</Link>
            <Link href="/history" className={`${styles.navLink} ${isActive('/history') ? styles.navLinkActive : ''}`}>History</Link>
            <Link href="/chat" className={`${styles.navLink} ${isActive('/chat') ? styles.navLinkActive : ''}`}>AI Assistant</Link>
          </nav>
        )}

        <div className={styles.actions}>
          {loading ? null : user ? (
            <button onClick={handleLogout} className={styles.logoutBtn} disabled={loggingOut}>
              {loggingOut ? <span className={styles.btnSpinner}></span> : 'Logout'}
            </button>
          ) : (
            <>
              <Link href="/login" className={styles.authLink}>Login</Link>
              <Link href="/signup" className={styles.signupLink}>Sign up</Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        {user && (
          <button 
            className={styles.menuBtn}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {mobileMenuOpen ? (
                <>
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </>
              ) : (
                <>
                  <line x1="3" y1="12" x2="21" y2="12"></line>
                  <line x1="3" y1="6" x2="21" y2="6"></line>
                  <line x1="3" y1="18" x2="21" y2="18"></line>
                </>
              )}
            </svg>
          </button>
        )}
      </header>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className={styles.mobileOverlay} onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* Mobile Sidebar */}
      {user && (
        <aside className={`${styles.mobileSidebar} ${mobileMenuOpen ? styles.mobileSidebarOpen : ''}`}>
          <nav className={styles.mobileNav}>
            <Link 
              href="/dashboard" 
              className={`${styles.mobileNavLink} ${isActive('/dashboard') ? styles.mobileNavLinkActive : ''}`}
              onClick={handleNavClick}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="7" height="7"></rect>
                <rect x="14" y="3" width="7" height="7"></rect>
                <rect x="14" y="14" width="7" height="7"></rect>
                <rect x="3" y="14" width="7" height="7"></rect>
              </svg>
              Dashboard
            </Link>
            <Link 
              href="/assessment" 
              className={`${styles.mobileNavLink} ${isActive('/assessment') ? styles.mobileNavLinkActive : ''}`}
              onClick={handleNavClick}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10 9 9 9 8 9"></polyline>
              </svg>
              Assessment
            </Link>
            <Link 
              href="/history" 
              className={`${styles.mobileNavLink} ${isActive('/history') ? styles.mobileNavLinkActive : ''}`}
              onClick={handleNavClick}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
              History
            </Link>
            <Link 
              href="/chat" 
              className={`${styles.mobileNavLink} ${isActive('/chat') ? styles.mobileNavLinkActive : ''}`}
              onClick={handleNavClick}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
              </svg>
              AI Assistant
            </Link>
          </nav>
          
          <div className={styles.mobileFooter}>
            <button onClick={handleLogout} className={styles.mobileLogoutBtn} disabled={loggingOut}>
              {loggingOut ? (
                <span className={styles.btnSpinner}></span>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                  <polyline points="16 17 21 12 16 7"></polyline>
                  <line x1="21" y1="12" x2="9" y2="12"></line>
                </svg>
              )}
              {loggingOut ? 'Logging out...' : 'Logout'}
            </button>
          </div>
        </aside>
      )}
    </>
  );
}
