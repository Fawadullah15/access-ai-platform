import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import type { Profile } from '../api/client';
import { profileApi, ApiError } from '../api/client';
import { Alert } from '../components/Alert';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { User, School, Check, Save } from 'lucide-react';

const PROVINCES = [
  'Khyber Pakhtunkhwa',
  'Punjab',
  'Sindh',
  'Balochistan',
  'Islamabad Capital Territory',
  'Gilgit-Baltistan',
  'Azad Jammu and Kashmir',
  'Other',
];

const EDUCATION_LEVELS = [
  'Matric',
  'Intermediate',
  'Undergraduate',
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
  const [province, setProvince] = useState('');
  const [city, setCity] = useState('');
  const [institution, setInstitution] = useState('');
  const [educationLevel, setEducationLevel] = useState('');
  const [fieldOfStudy, setFieldOfStudy] = useState('');
  const [graduationYear, setGraduationYear] = useState<string>('');
  const [cgpa, setCgpa] = useState<string>('');
  const [skills, setSkills] = useState('');
  const [language, setLanguage] = useState<'en' | 'ur' | 'ps'>('en');
  const [income, setIncome] = useState<string>('');

  useEffect(() => {
    async function loadProfile() {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const p = await profileApi.getMyProfile();
        setProfile(p);
        setFullName(p.full_name || '');
        setAge(p.age ? String(p.age) : '');
        setProvince(p.province || '');
        setCity(p.city || '');
        setInstitution(p.institution || '');
        setEducationLevel(p.education_level || '');
        setFieldOfStudy(p.field_of_study || '');
        setGraduationYear(p.graduation_year ? String(p.graduation_year) : '');
        setCgpa(p.cgpa ? String(p.cgpa) : '');
        setSkills(p.skills && Array.isArray(p.skills) ? p.skills.join(', ') : '');
        setLanguage(p.preferred_language || 'en');
        setIncome(p.monthly_household_income ? String(p.monthly_household_income) : '');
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

    // Validate CGPA if provided
    if (cgpa) {
      const numCgpa = parseFloat(cgpa);
      if (isNaN(numCgpa) || numCgpa < 0.0 || numCgpa > 4.0) {
        setErrorMessage('CGPA must be a valid number between 0.00 and 4.00.');
        return;
      }
    }

    // Validate Age if provided
    if (age) {
      const numAge = parseInt(age, 10);
      if (isNaN(numAge) || numAge < 10 || numAge > 100) {
        setErrorMessage('Age must be between 10 and 100.');
        return;
      }
    }

    const payload: Partial<Profile> = {
      full_name: fullName.trim(),
      age: age ? parseInt(age, 10) : null,
      country: 'Pakistan',
      province: province || null,
      city: city.trim() || null,
      institution: institution.trim() || null,
      education_level: educationLevel || null,
      field_of_study: fieldOfStudy.trim() || null,
      graduation_year: graduationYear ? parseInt(graduationYear, 10) : null,
      cgpa: cgpa ? parseFloat(cgpa) : null,
      skills: skills ? skills.split(',').map((s) => s.trim()).filter(Boolean) : [],
      preferred_language: language,
      monthly_household_income: income ? parseInt(income, 10) : null,
    };

    setIsSaving(true);
    try {
      let updated: Profile;
      if (profile) {
        updated = await profileApi.updateMyProfile(payload);
      } else {
        updated = await profileApi.createMyProfile(payload);
      }
      setProfile(updated);
      setSuccessMessage('Profile saved successfully.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save profile.';
      setErrorMessage(msg);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner message="Loading user profile..." />;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Profile Header */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-xs mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-emerald-900 text-white rounded-full flex items-center justify-center font-bold text-lg">
            {fullName ? fullName.charAt(0).toUpperCase() : user?.email.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-950">
              {fullName || 'Student Profile'}
            </h1>
            <p className="text-sm text-gray-500">{user?.email}</p>
          </div>
        </div>
        <div className="text-xs text-gray-500 bg-stone-100 px-3 py-1.5 rounded-md border border-gray-200 self-start sm:self-auto">
          Account Role: <span className="font-semibold text-gray-800 capitalize">{user?.role}</span>
        </div>
      </div>

      {successMessage && <Alert type="success" message={successMessage} onClose={() => setSuccessMessage(null)} />}
      {errorMessage && <Alert type="error" message={errorMessage} onClose={() => setErrorMessage(null)} />}

      {/* Profile Edit Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Personal Details Section */}
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-xs">
          <div className="flex items-center space-x-2 border-b border-gray-200 pb-3 mb-5">
            <User className="w-5 h-5 text-emerald-800" />
            <h2 className="text-base font-bold text-gray-900">Demographic & Personal Details</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="fullName" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Full Legal Name *
              </label>
              <input
                id="fullName"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ahmad Khan"
                className="w-full px-3.5 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-800"
              />
            </div>

            <div>
              <label htmlFor="age" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Age
              </label>
              <input
                id="age"
                type="number"
                min="10"
                max="100"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="e.g. 21"
                className="w-full px-3.5 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-800"
              />
            </div>

            <div>
              <label htmlFor="province" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Province / Region
              </label>
              <select
                id="province"
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                className="w-full px-3.5 py-2 border border-gray-300 rounded-md text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-800"
              >
                <option value="">Select Province</option>
                {PROVINCES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="city" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                City / District
              </label>
              <input
                id="city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Peshawar, Lahore, Quetta"
                className="w-full px-3.5 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-800"
              />
            </div>
          </div>
        </div>

        {/* Academic Details Section */}
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-xs">
          <div className="flex items-center space-x-2 border-b border-gray-200 pb-3 mb-5">
            <School className="w-5 h-5 text-emerald-800" />
            <h2 className="text-base font-bold text-gray-900">Education & Academic Record</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="educationLevel" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Current Education Level
              </label>
              <select
                id="educationLevel"
                value={educationLevel}
                onChange={(e) => setEducationLevel(e.target.value)}
                className="w-full px-3.5 py-2 border border-gray-300 rounded-md text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-800"
              >
                <option value="">Select Education Level</option>
                {EDUCATION_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="institution" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Institution / University
              </label>
              <input
                id="institution"
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="e.g. FAST NUCES, UET Peshawar, NUST"
                className="w-full px-3.5 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-800"
              />
            </div>

            <div>
              <label htmlFor="fieldOfStudy" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Field of Study
              </label>
              <input
                id="fieldOfStudy"
                type="text"
                value={fieldOfStudy}
                onChange={(e) => setFieldOfStudy(e.target.value)}
                placeholder="e.g. Computer Science, Electrical Engineering"
                className="w-full px-3.5 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-800"
              />
            </div>

            <div>
              <label htmlFor="cgpa" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                CGPA <span className="text-gray-400 font-normal lowercase">(0.00 – 4.00)</span>
              </label>
              <input
                id="cgpa"
                type="number"
                step="0.01"
                min="0.00"
                max="4.00"
                value={cgpa}
                onChange={(e) => setCgpa(e.target.value)}
                placeholder="e.g. 3.45"
                className="w-full px-3.5 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-800"
              />
            </div>

            <div>
              <label htmlFor="graduationYear" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Expected Graduation Year
              </label>
              <input
                id="graduationYear"
                type="number"
                min="1970"
                max="2040"
                value={graduationYear}
                onChange={(e) => setGraduationYear(e.target.value)}
                placeholder="e.g. 2026"
                className="w-full px-3.5 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-800"
              />
            </div>

            <div>
              <label htmlFor="skills" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Skills <span className="text-gray-400 font-normal lowercase">(comma separated)</span>
              </label>
              <input
                id="skills"
                type="text"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="e.g. Python, SQL, Project Management"
                className="w-full px-3.5 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-800"
              />
            </div>
          </div>
        </div>

        {/* Preferences & Eligibility Section */}
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-xs">
          <div className="flex items-center space-x-2 border-b border-gray-200 pb-3 mb-5">
            <Check className="w-5 h-5 text-emerald-800" />
            <h2 className="text-base font-bold text-gray-900">Preferences & Financial Aid Data</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="language" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Interface & Assistant Language
              </label>
              <select
                id="language"
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'en' | 'ur' | 'ps')}
                className="w-full px-3.5 py-2 border border-gray-300 rounded-md text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-800"
              >
                <option value="en">English</option>
                <option value="ur">اردو - Urdu</option>
                <option value="ps">پښتو - Pashto</option>
              </select>
            </div>

            <div>
              <label htmlFor="income" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Monthly Household Income (PKR) <span className="text-gray-400 font-normal lowercase">(need-based aid only)</span>
              </label>
              <input
                id="income"
                type="number"
                min="0"
                value={income}
                onChange={(e) => setIncome(e.target.value)}
                placeholder="e.g. 50000"
                className="w-full px-3.5 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-800"
              />
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center space-x-2 py-2.5 px-6 bg-emerald-900 hover:bg-emerald-950 text-white font-medium rounded-md shadow-sm transition-colors text-sm disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Saving Profile Changes...' : 'Save Profile'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
