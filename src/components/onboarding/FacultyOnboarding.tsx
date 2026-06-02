'use client';
/**
 * components/onboarding/FacultyOnboarding.tsx
 * 
 * INDEPENDENT 2-step onboarding for Faculty / Mentor role.
 * Step 1: Personal info (name, email, country, city, linkedin)
 * Step 2: Teaching details (expertise, programs they can teach, background)
 * 
 * On submit: POST to /api/applications with role='faculty'
 * On success: Shows pending confirmation — admin will review and set permissions.
 */
import React, { useState, useEffect } from 'react';
import {
  FormField, TextInput, SelectInput, TextAreaInput,
  RadioCard, SectionTitle, NavButtons, ProgressBar
} from '@/components/shared/FormField';
import { CheckCircle2, Clock } from 'lucide-react';
import { toast } from 'react-hot-toast';

const STORAGE_KEY = 'vs_faculty_onboarding_v2';
const STEPS = ['Personal info', 'Teaching background'];

const COUNTRIES = [
  'United Kingdom', 'United States', 'United Arab Emirates', 'Saudi Arabia',
  'South Africa', 'Nigeria', 'Kenya', 'Ghana', 'India', 'Pakistan', 'Canada',
  'Australia', 'Germany', 'France', 'Netherlands', 'Singapore', 'Malaysia',
  'Brazil', 'Mexico', 'Other'
].map(c => ({ value: c, label: c }));

const EXPERTISE_AREAS = [
  'Entrepreneurship', 'Product Management', 'UX/UI Design', 'Software Engineering',
  'Marketing & Growth', 'Finance & Funding', 'AI & Machine Learning', 'Operations',
  'Business Strategy', 'Sales', 'Legal & Compliance', 'Other'
].map(e => ({ value: e, label: e }));

const INITIAL_DATA = {
  first_name: '', last_name: '', email: '', country: '', city: '', linkedin_url: '',
  expertise: '', years_experience: '', bio: '', teaching_style: '',
  availability: '', program_preference: '',
};

type FormData = typeof INITIAL_DATA;

function ConfirmationScreen({ name }: { name: string }) {
  return (
    <div className="max-w-2xl mx-auto px-6 py-16 text-center">
      <div className="w-20 h-20 rounded-full bg-purple-100 flex items-center justify-center mx-auto mb-6">
        <CheckCircle2 className="w-10 h-10 text-purple-600" />
      </div>
      <h2 className="text-2xl font-bold text-gray-900 mb-3">Application Submitted!</h2>
      <p className="text-gray-600 max-w-md mx-auto mb-6">
        Thank you, <strong>{name}</strong>! Your faculty application has been received.
        An administrator will review your profile and grant you access to the platform.
        You will also be assigned to specific programmes by the admin.
      </p>
      <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 px-4 py-2.5 rounded-xl text-sm font-medium">
        <Clock className="w-4 h-4" />
        Status: Pending Review
      </div>
    </div>
  );
}

export default function FacultyOnboarding() {
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState<FormData>(INITIAL_DATA);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setFormData({ ...INITIAL_DATA, ...JSON.parse(raw) });
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
  }, [formData]);

  const update = (fields: Partial<FormData>) => setFormData(p => ({ ...p, ...fields }));
  const clearError = (key: string) => setErrors(e => { const n = { ...e }; delete n[key]; return n; });

  const validateStep = (s: number): boolean => {
    const e: Record<string, string> = {};
    if (s === 0) {
      if (!formData.first_name.trim()) e.first_name = 'Required';
      if (!formData.last_name.trim()) e.last_name = 'Required';
      if (!formData.email.trim()) e.email = 'Required';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) e.email = 'Enter a valid email';
      if (!formData.country) e.country = 'Required';
      if (!formData.city.trim()) e.city = 'Required';
    }
    if (s === 1) {
      if (!formData.expertise) e.expertise = 'Please select your primary expertise';
      if (!formData.bio.trim()) e.bio = 'Please share a brief bio';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => { if (validateStep(step)) setStep(s => s + 1); };
  const back = () => setStep(s => s - 1);

  const handleSubmit = async () => {
    if (!validateStep(1)) return;
    setSubmitting(true);
    let retries = 5;
    while (retries > 0) {
      try {
        const res = await fetch('/api/applications', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...formData,
            role: 'faculty',
            // Store faculty-specific data in work_experience JSONB
            work_experience_data: {
              expertise: formData.expertise,
              years_experience: formData.years_experience,
              bio: formData.bio,
              teaching_style: formData.teaching_style,
              availability: formData.availability,
              program_preference: formData.program_preference,
            }
          }),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => null);
          if (err?.error === 'User sync pending') { retries--; await new Promise(r => setTimeout(r, 3000)); continue; }
          throw new Error(err?.error || 'Submission failed');
        }
        localStorage.removeItem(STORAGE_KEY);
        setSubmitted(true);
        break;
      } catch (err: any) {
        toast.error(err.message || 'Error submitting. Please try again.');
        break;
      }
    }
    setSubmitting(false);
  };

  if (submitted) return <ConfirmationScreen name={formData.first_name} />;

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <ProgressBar steps={STEPS} current={step} />

      <div className="mt-10">
        {/* STEP 0: Personal Info */}
        {step === 0 && (
          <div className="space-y-5">
            <SectionTitle title="Personal information" subtitle="Tell us about yourself as a faculty member." />
            <div className="grid grid-cols-2 gap-4">
              <FormField label="First name" required error={errors.first_name}>
                <TextInput value={formData.first_name} onChange={v => { update({ first_name: v }); clearError('first_name'); }}
                  placeholder="Dr. Jane" error={errors.first_name} />
              </FormField>
              <FormField label="Last name" required error={errors.last_name}>
                <TextInput value={formData.last_name} onChange={v => { update({ last_name: v }); clearError('last_name'); }}
                  placeholder="Smith" error={errors.last_name} />
              </FormField>
            </div>
            <FormField label="Professional email" required error={errors.email}>
              <TextInput type="email" value={formData.email} onChange={v => { update({ email: v }); clearError('email'); }}
                placeholder="dr.smith@university.edu" error={errors.email} />
            </FormField>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Country" required error={errors.country}>
                <SelectInput value={formData.country} onChange={v => { update({ country: v }); clearError('country'); }}
                  options={COUNTRIES} placeholder="Select country" error={errors.country} />
              </FormField>
              <FormField label="City" required error={errors.city}>
                <TextInput value={formData.city} onChange={v => { update({ city: v }); clearError('city'); }}
                  placeholder="London" error={errors.city} />
              </FormField>
            </div>
            <FormField label="LinkedIn profile" hint="Helps us verify your professional background">
              <TextInput value={formData.linkedin_url} onChange={v => update({ linkedin_url: v })}
                placeholder="linkedin.com/in/your-profile" />
            </FormField>
            <div className="flex justify-end mt-8">
              <button onClick={next} className="px-6 py-2.5 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-black transition-colors">
                Next →
              </button>
            </div>
          </div>
        )}

        {/* STEP 1: Teaching Background */}
        {step === 1 && (
          <div className="space-y-5">
            <SectionTitle title="Teaching background" subtitle="Help us understand your expertise and how you'd like to contribute." />

            <FormField label="Primary area of expertise" required error={errors.expertise}>
              <SelectInput value={formData.expertise} onChange={v => { update({ expertise: v }); clearError('expertise'); }}
                options={EXPERTISE_AREAS} placeholder="Select expertise" error={errors.expertise} />
            </FormField>

            <FormField label="Years of professional experience">
              <SelectInput value={formData.years_experience} onChange={v => update({ years_experience: v })}
                options={[
                  { value: '0-2', label: '0–2 years' },
                  { value: '3-5', label: '3–5 years' },
                  { value: '6-10', label: '6–10 years' },
                  { value: '10+', label: '10+ years' },
                ]} placeholder="Select range" />
            </FormField>

            <FormField label="Professional bio" required error={errors.bio}
              hint="Share your background, achievements, and what makes you a great mentor">
              <TextAreaInput value={formData.bio} onChange={v => { update({ bio: v }); clearError('bio'); }}
                placeholder="I am an entrepreneur and former VP at... I have mentored 50+ startups..." rows={4}
                error={errors.bio} />
            </FormField>

            <FormField label="Teaching / mentoring style" hint="Optional">
              <TextAreaInput value={formData.teaching_style} onChange={v => update({ teaching_style: v })}
                placeholder="e.g. I prefer hands-on workshops, case studies, and direct feedback sessions..." rows={2} />
            </FormField>

            <FormField label="Weekly availability" hint="How many hours per week can you commit?">
              <SelectInput value={formData.availability} onChange={v => update({ availability: v })}
                options={[
                  { value: '1-2h', label: '1–2 hours/week' },
                  { value: '3-5h', label: '3–5 hours/week' },
                  { value: '5-10h', label: '5–10 hours/week' },
                  { value: '10h+', label: '10+ hours/week' },
                ]} placeholder="Select availability" />
            </FormField>

            <NavButtons onBack={back} onSubmit={handleSubmit} submitting={submitting} />
          </div>
        )}
      </div>
    </div>
  );
}
