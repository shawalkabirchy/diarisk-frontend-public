'use client'
import { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import ProtectedRoute from '../../components/ProtectedRoute';
import styles from './assessment.module.css';

const OPTIONS = {
  ages: ["<40","40–49","50–59","60+"],
  genders: ["Male","Female"],
  yesno: ["Yes","No"],
  junk: ["Occasionally","Often","Very often"],
  stress: ["Not at all","Sometimes","Very often","Always"],
  bp: ["Low","Normal","High"],
  ur: ["Not much","Quite often"]
};

export default function AssessmentPage() {
  const [form, setForm] = useState({
    age: OPTIONS.ages[0],
    gender: "Male",
    family_diabetes: "No",
    high_bp: "No",
    bmi: 25,
    smoking: "No",
    alcohol: "No",
    sleep_hours: 7,
    sound_sleep_hours: 6,
    regular_medicine: "No",
    junk_food: "Occasionally",
    stress: "Sometimes",
    bp_level: "Normal",
    pregnancy_count: 0,
    pdiabetes: "No",
    urination_freq: "Not much"
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function update(field, value) {
    setForm(f => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    // validation
    if (form.bmi < 10 || form.bmi > 60) return setError('BMI must be between 10 and 60.');
    if (form.sound_sleep_hours > form.sleep_hours) return setError('Sound sleep cannot exceed total sleep.');

    setLoading(true);
    try {
      const { data } = await supabase.auth.getSession();
      const token = data?.session?.access_token;
      if (!token) {
        setError('Not authenticated');
        setLoading(false);
        return;
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });
      const body = await res.json();
      if (!res.ok) {
        setError(body?.detail || 'Prediction failed');
      } else {
        localStorage.setItem('lastResult', JSON.stringify(body));
        window.location.href = '/result';
      }
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <ProtectedRoute>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Health Assessment</h1>
          <p className={styles.subtitle}>Answer a few questions to assess your diabetes risk</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {/* Personal Information */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>
              <span className={styles.sectionIcon}>👤</span> Personal Information
            </h3>
            <div className={styles.grid}>
              <div className={styles.field}>
                <label className={styles.label}>Age Group</label>
                <select className={styles.select} value={form.age} onChange={e=>update('age', e.target.value)}>
                  {OPTIONS.ages.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Gender</label>
                <select className={styles.select} value={form.gender} onChange={e=>update('gender', e.target.value)}>
                  {OPTIONS.genders.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>BMI (Body Mass Index)</label>
                <input className={styles.input} type="number" value={form.bmi} step="0.1" onChange={e=>update('bmi', Number(e.target.value))}/>
              </div>

              {form.gender === 'Female' && (
                <div className={styles.field}>
                  <label className={styles.label}>Pregnancy Count</label>
                  <input className={styles.input} type="number" min="0" value={form.pregnancy_count} onChange={e=>update('pregnancy_count', Number(e.target.value))}/>
                </div>
              )}
            </div>
          </div>

          {/* Medical History */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>
              <span className={styles.sectionIcon}>🏥</span> Medical History
            </h3>
            <div className={styles.grid}>
              <div className={styles.field}>
                <label className={styles.label}>Family History of Diabetes</label>
                <select className={styles.select} value={form.family_diabetes} onChange={e=>update('family_diabetes', e.target.value)}>
                  {OPTIONS.yesno.map(x => <option key={x} value={x}>{x}</option>)}
                </select>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>High Blood Pressure</label>
                <select className={styles.select} value={form.high_bp} onChange={e=>update('high_bp', e.target.value)}>
                  {OPTIONS.yesno.map(x => <option key={x} value={x}>{x}</option>)}
                </select>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>BP Level</label>
                <select className={styles.select} value={form.bp_level} onChange={e=>update('bp_level', e.target.value)}>
                  {OPTIONS.bp.map(x => <option key={x} value={x}>{x}</option>)}
                </select>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Prior Diabetes (Pdiabetes)</label>
                <select className={styles.select} value={form.pdiabetes} onChange={e=>update('pdiabetes', e.target.value)}>
                  {OPTIONS.yesno.map(x => <option key={x} value={x}>{x}</option>)}
                </select>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Regular Medication</label>
                <select className={styles.select} value={form.regular_medicine} onChange={e=>update('regular_medicine', e.target.value)}>
                  {OPTIONS.yesno.map(x => <option key={x} value={x}>{x}</option>)}
                </select>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Urination Frequency</label>
                <select className={styles.select} value={form.urination_freq} onChange={e=>update('urination_freq', e.target.value)}>
                  {OPTIONS.ur.map(x => <option key={x} value={x}>{x}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Lifestyle */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>
              <span className={styles.sectionIcon}>🌿</span> Lifestyle
            </h3>
            <div className={styles.grid}>
              <div className={styles.field}>
                <label className={styles.label}>Smoking</label>
                <select className={styles.select} value={form.smoking} onChange={e=>update('smoking', e.target.value)}>
                  {OPTIONS.yesno.map(x => <option key={x} value={x}>{x}</option>)}
                </select>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Alcohol Consumption</label>
                <select className={styles.select} value={form.alcohol} onChange={e=>update('alcohol', e.target.value)}>
                  {OPTIONS.yesno.map(x => <option key={x} value={x}>{x}</option>)}
                </select>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Junk Food Consumption</label>
                <select className={styles.select} value={form.junk_food} onChange={e=>update('junk_food', e.target.value)}>
                  {OPTIONS.junk.map(x => <option key={x} value={x}>{x}</option>)}
                </select>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Stress Level</label>
                <select className={styles.select} value={form.stress} onChange={e=>update('stress', e.target.value)}>
                  {OPTIONS.stress.map(x => <option key={x} value={x}>{x}</option>)}
                </select>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Sleep Hours (per day)</label>
                <input className={styles.input} type="number" value={form.sleep_hours} step="0.5" onChange={e=>update('sleep_hours', Number(e.target.value))}/>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Sound Sleep Hours</label>
                <input className={styles.input} type="number" value={form.sound_sleep_hours} step="0.5" onChange={e=>update('sound_sleep_hours', Number(e.target.value))}/>
              </div>
            </div>
          </div>

          <div className={styles.actions}>
            <button disabled={loading} type="submit" className={styles.submitBtn}>
              {loading ? '⏳ Analyzing...' : '🔍 Get My Results'}
            </button>
          </div>
          
          {error && <div className={styles.error}>⚠️ {error}</div>}
        </form>
      </div>
    </ProtectedRoute>
  );
}
