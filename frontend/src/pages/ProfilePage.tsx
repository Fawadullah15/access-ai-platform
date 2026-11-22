import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import type { Profile } from '../api/client';
import { profileApi, ApiError } from '../api/client';
import { AppShell } from '../components/layout/AppShell';
import { Alert } from '../components/Alert';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Icon } from '../components/common/Icon';

const PROVINCES = [
  'Punjab',
  'Sindh',
  'Khyber Pakhtunkhwa',
  'Balochistan',
  'Islamabad Capital Territory',
  'Gilgit-Baltistan',
  'Azad Jammu and Kashmir',
  'Other',
];

const EDUCATION_LEVELS = [
  'Undergraduate',
  'Intermediate',
  'Matric',
  'Graduate',
  'Postgraduate',
  'Vocational',
  'None',
];

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Form fields
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState<string>('');
  const [province, setProvince] = useState('Punjab');
  const [city, setCity] = useState('');
  const [institution, setInstitution] = useState('');
  const [educationLevel, setEducationLevel] = useState('Undergraduate');
  const [fieldOfStudy, setFieldOfStudy] = useState('');
  const [graduationYear, setGraduationYear] = useState<string>('');
  const [cgpa, setCgpa] = useState<string>('');
  const [skills, setSkills] = useState('');
  const [language, setLanguage] = useState<'en' | 'ur' | 'ps'>('en');
  const [incomeBracket, setIncomeBracket] = useState<string>('');

  useEffect(() => {
    async function loadProfile() {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const p = await profileApi.getMyProfile();
        setProfile(p);
        setFullName(p.full_name || '');
        setAge(p.age ? String(p.age) : '');
        setProvince(p.province || 'Punjab');
        setCity(p.city || '');
        setInstitution(p.institution || '');
        setEducationLevel(p.education_level || 'Undergraduate');
        setFieldOfStudy(p.field_of_study || '');
        setGraduationYear(p.graduation_year ? String(p.graduation_year) : '');
        setCgpa(p.cgpa ? String(p.cgpa) : '');
        setSkills(p.skills && Array.isArray(p.skills) ? p.skills.join(', ') : '');
        setLanguage(p.preferred_language || 'en');
        setIncomeBracket(p.income_bracket || '');
      } catch (err: unknown) {
        if (err instanceof ApiError && err.status === 404) {
          // No profile yet, allow user to fill in fresh form
          setProfile(null);
        } else {
          const msg = err instanceof Error ? err.message : 'Failed to load profile.';
          setErrorMessage(msg);
        }
      } finally {
        setIsLoading(false);
      }
    }

    loadProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);

    // Validate Age if provided
    if (age) {
      const numAge = parseInt(age, 10);
      if (isNaN(numAge) || numAge < 10 || numAge > 100) {
        setErrorMessage('Age must be between 10 and 100.');
        return;
      }
    }

    // Validate CGPA if provided
    if (cgpa) {
      const numCgpa = parseFloat(cgpa);
      if (isNaN(numCgpa) || numCgpa < 0.0 || numCgpa > 4.0) {
        setErrorMessage('CGPA must be a valid number between 0.00 and 4.00.');
        return;
      }
    }

    setIsSaving(true);
    try {
      const skillsArray = skills
        ? skills
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

      const payload: Partial<Profile> = {
        full_name: fullName.trim() || 'AccessAI User',
        age: age ? parseInt(age, 10) : null,
        country: 'Pakistan',
        province: province || null,
        city: city.trim() || null,
        institution: institution.trim() || null,
        education_level: educationLevel || null,
        field_of_study: fieldOfStudy.trim() || null,
        graduation_year: graduationYear ? parseInt(graduationYear, 10) : null,
        cgpa: cgpa ? parseFloat(cgpa) : null,
        skills: skillsArray,
        preferred_language: language,
        income_bracket: (incomeBracket as any) || null,
      };

      let updated: Profile;
      if (profile && profile.id) {
        updated = await profileApi.updateMyProfile(payload);
      } else {
        updated = await profileApi.createMyProfile(payload);
      }

      setProfile(updated);
      setSuccessMessage('Profile saved successfully.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save profile. Please try again.';
      setErrorMessage(msg);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <AppShell>
        <LoadingSpinner message="Loading your profile..." />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="page-head">
        <div>
          <span>PROFILE SETUP · STEP 2 OF 3</span>
          <h1>Tell us where you are today.</h1>
          <p>This helps us surface opportunities you may actually qualify for.</p>
        </div>
      </div>

      <div className="steps">
        <i className="done" />
        <i className="active" />
        <i />
      </div>

      {successMessage && (
        <Alert
          type="success"
          message={successMessage}
          onClose={() => setSuccessMessage(null)}
        />
      )}

      {errorMessage && (
        <Alert
          type="error"
          message={errorMessage}
          onClose={() => setErrorMessage(null)}
        />
      )}

      <form className="profile-form card" onSubmit={handleSave}>
        <div className="section-title">
          <div>
            <h2>Personal & Education</h2>
            <p>You can update these details at any time.</p>
          </div>
        </div>

        <div className="form-grid">
          <label className="field" htmlFor="full-name">
            <span>Full Name</span>
            <div className="input-wrap">
              <input
                id="full-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Tariq Aziz"
              />
            </div>
          </label>

          <label className="field" htmlFor="age">
            <span>Age</span>
            <div className="input-wrap">
              <input
                id="age"
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="e.g. 21"
                min="10"
                max="100"
              />
            </div>
          </label>

          <label className="field" htmlFor="education-level">
            <span>Education Level</span>
            <select
              id="education-level"
              value={educationLevel}
              onChange={(e) => setEducationLevel(e.target.value)}
            >
              {EDUCATION_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </label>

          <label className="field" htmlFor="institution">
            <span>Institution</span>
            <div className="input-wrap">
              <input
                id="institution"
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="e.g. University of the Punjab"
              />
            </div>
          </label>

          <label className="field" htmlFor="field-of-study">
            <span>Field of Study</span>
            <div className="input-wrap">
              <input
                id="field-of-study"
                type="text"
                value={fieldOfStudy}
                onChange={(e) => setFieldOfStudy(e.target.value)}
                placeholder="e.g. Computer Science"
              />
            </div>
          </label>

          <label className="field" htmlFor="graduation-year">
            <span>Graduation Year</span>
            <div className="input-wrap">
              <input
                id="graduation-year"
                type="number"
                value={graduationYear}
                onChange={(e) => setGraduationYear(e.target.value)}
                placeholder="2026"
              />
            </div>
          </label>

          <label className="field" htmlFor="cgpa">
            <span>CGPA (0.00 – 4.00)</span>
            <div className="input-wrap">
              <input
                id="cgpa"
                type="text"
                value={cgpa}
                onChange={(e) => setCgpa(e.target.value)}
                placeholder="3.42 / 4.00"
              />
            </div>
          </label>

          <label className="field" htmlFor="preferred-language">
            <span>Preferred Language</span>
            <select
              id="preferred-language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as 'en' | 'ur' | 'ps')}
            >
              <option value="en">English</option>
              <option value="ur">اردو — Urdu</option>
              <option value="ps">پښتو — Pashto</option>
            </select>
          </label>
        </div>

        <div className="section-title" style={{ marginTop: '30px' }}>
          <div>
            <h2>Location & Interests</h2>
            <p>Matching opportunities closest to your goals.</p>
          </div>
        </div>

        <div className="form-grid">
          <label className="field" htmlFor="province">
            <span>Province</span>
            <select
              id="province"
              value={province}
              onChange={(e) => setProvince(e.target.value)}
            >
              {PROVINCES.map((prov) => (
                <option key={prov} value={prov}>
                  {prov}
                </option>
              ))}
            </select>
          </label>

          <label className="field" htmlFor="city">
            <span>City</span>
            <div className="input-wrap">
              <input
                id="city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Lahore"
              />
            </div>
          </label>

          <label className="field full" htmlFor="skills">
            <span>Skills and Interests (comma-separated)</span>
            <div className="input-wrap">
              <input
                id="skills"
                type="text"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="e.g. Python, SQL, Web development, Data analysis"
              />
            </div>
          </label>

          <label className="field" htmlFor="incomeBracket">
            <span>Household Income Range (Optional)</span>
            <select
              id="incomeBracket"
              value={incomeBracket}
              onChange={(e) => setIncomeBracket(e.target.value)}
            >
              <option value="">Select income range</option>
              <option value="below_40k">Below PKR 40,000 / month</option>
              <option value="40k_to_80k">PKR 40,000 - 80,000 / month</option>
              <option value="above_80k">Above PKR 80,000 / month</option>
              <option value="prefer_not_to_say">Prefer not to say</option>
            </select>
          </label>
        </div>

        <div className="form-actions">
          <button
            type="submit"
            disabled={isSaving}
            className="primary"
            aria-label="Save profile and continue"
          >
            {isSaving ? 'Saving...' : 'Save Profile & Continue'} <Icon name="arrow" />
          </button>
        </div>
      </form>
    </AppShell>
  );
};
