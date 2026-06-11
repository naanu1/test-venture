'use client';
/**
 * Faculty onboarding — same shell UI as student; 2 steps unchanged in logic.
 */
import React, { useState, useEffect } from 'react';
import {
  FormField, TextInput, SelectInput, TextAreaInput,
  SectionTitle, NavButtons,
} from '@/lib/ui/FormField';
import { CheckCircle2, Clock } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { OnboardingShell, type OnboardingStep } from '@/modules/onboarding/components/OnboardingShell';

const STORAGE_KEY = 'vs_faculty_onboarding_v3';
const ONBOARDING_THEME = 'onboarding' as const;

const STEPS: OnboardingStep[] = [
  { id: 'personal', label: 'Personal info', sub: 'About you' },
  { id: 'teaching', label: 'Teaching background', sub: 'Expertise' },
];

const COUNTRIES = [
  'United Kingdom', 'United States', 'United Arab Emirates', 'Saudi Arabia',
  'South Africa', 'Nigeria', 'Kenya', 'Ghana', 'India', 'Pakistan', 'Canada',
  'Australia', 'Germany', 'France', 'Netherlands', 'Singapore', 'Malaysia',
  'Brazil', 'Mexico', 'Other',
].map(c => ({ value: c, label: c }));

const EXPERTISE_AREAS = [
  'Entrepreneurship', 'Product Management', 'UX/UI Design', 'Software Engineering',
  'Marketing & Growth', 'Finance & Funding', 'AI & Machine Learning', 'Operations',
  'Business Strategy', 'Sales', 'Legal & Compliance', 'Other',
].map(e => ({ value: e, label: e }));

const INITIAL_DATA = {
  first_name: '', last_name: '', email: '', country: '', city: '', linkedin_url: '',
  expertise: '', years_experience: '', bio: '', teaching_style: '',
  availability: '', program_preference: '',
};

type FormData = typeof INITIAL_DATA;

function ConfirmationScreen({ name }: { name: string }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm px-8 py-12 text-center">
      <div className="w-16 h-16 rounded-full bg-[hsl(var(--primary))]/15 flex items-center justify-center mx-auto mb-6">
        <CheckCircle2 className="w-8 h-8 text-[hsl(var(--primary))]" />
      </div>
      <h2 className="text-2xl font-bold text-gray-900 mb-3">Application submitted!</h2>
      <p className="text-gray-600 max-w-md mx-auto mb-6 text-sm leading-relaxed">
        Thank you, <strong>{name}</strong>! An administrator will review your faculty application and grant access.
      </p>
      <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 px-4 py-2.5 rounded-xl text-sm font-medium">
        <Clock className="w-4 h-4" />
        Status: Pending review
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
  const t = ONBOARDING_THEME;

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
            work_experience_data: {
              expertise: formData.expertise,
              years_experience: formData.years_experience,
              bio: formData.bio,
              teaching_style: formData.teaching_style,
              availability: formData.availability,
              program_preference: formData.program_preference,
              linkedin_url: formData.linkedin_url,
            },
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
      } catch (err: unknown) {
        toast.error(err instanceof Error ? err.message : 'Error submitting. Please try again.');
        break;
      }
    }
    setSubmitting(false);
  };

  if (submitted) {
    return (
      <OnboardingShell steps={STEPS} currentStep={1} confirmation={<ConfirmationScreen name={formData.first_name} />} />
    );
  }

  return (
    <OnboardingShell steps={STEPS} currentStep={step} stepLabel={STEPS[step]?.label.toUpperCase()}>
      {step === 0 && (
        <div className="space-y-5">
          <SectionTitle title="Personal information" subtitle="Tell us about yourself as a faculty member." />
          <div className="grid grid-cols-2 gap-4">
            <FormField label="First name" required error={errors.first_name}>
              <TextInput theme={t} value={formData.first_name} onChange={v => { update({ first_name: v }); clearError('first_name'); }}
                placeholder="Dr. Jane" error={errors.first_name} />
            </FormField>
            <FormField label="Last name" required error={errors.last_name}>
              <TextInput theme={t} value={formData.last_name} onChange={v => { update({ last_name: v }); clearError('last_name'); }}
                placeholder="Smith" error={errors.last_name} />
            </FormField>
          </div>
          <FormField label="Professional email" required error={errors.email}>
            <TextInput theme={t} type="email" value={formData.email} onChange={v => { update({ email: v }); clearError('email'); }}
              placeholder="dr.smith@university.edu" error={errors.email} />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Country" required error={errors.country}>
              <SelectInput theme={t} value={formData.country} onChange={v => { update({ country: v }); clearError('country'); }}
                options={COUNTRIES} placeholder="Select country" error={errors.country} />
            </FormField>
            <FormField label="City" required error={errors.city}>
              <TextInput theme={t} value={formData.city} onChange={v => { update({ city: v }); clearError('city'); }}
                placeholder="London" error={errors.city} />
            </FormField>
          </div>
          <FormField label="LinkedIn profile" hint="Helps us verify your professional background">
            <TextInput theme={t} value={formData.linkedin_url} onChange={v => update({ linkedin_url: v })}
              placeholder="linkedin.com/in/your-profile" />
          </FormField>
          <NavButtons theme={t} onNext={next} />
        </div>
      )}

      {step === 1 && (
        <div className="space-y-5">
          <SectionTitle title="Teaching background" subtitle="Help us understand your expertise and how you'd like to contribute." />
          <FormField label="Primary area of expertise" required error={errors.expertise}>
            <SelectInput theme={t} value={formData.expertise} onChange={v => { update({ expertise: v }); clearError('expertise'); }}
              options={EXPERTISE_AREAS} placeholder="Select expertise" error={errors.expertise} />
          </FormField>
          <FormField label="Years of professional experience">
            <SelectInput theme={t} value={formData.years_experience} onChange={v => update({ years_experience: v })}
              options={[
                { value: '0-2', label: '0–2 years' },
                { value: '3-5', label: '3–5 years' },
                { value: '6-10', label: '6–10 years' },
                { value: '10+', label: '10+ years' },
              ]} placeholder="Select range" />
          </FormField>
          <FormField label="Professional bio" required error={errors.bio}
            hint="Share your background, achievements, and what makes you a great mentor">
            <TextAreaInput theme={t} value={formData.bio} onChange={v => { update({ bio: v }); clearError('bio'); }}
              placeholder="I am an entrepreneur and former VP at..." rows={4} error={errors.bio} />
          </FormField>
          <FormField label="Teaching / mentoring style" hint="Optional">
            <TextAreaInput theme={t} value={formData.teaching_style} onChange={v => update({ teaching_style: v })}
              placeholder="e.g. Hands-on workshops, case studies, direct feedback..." rows={2} />
          </FormField>
          <FormField label="Weekly availability" hint="How many hours per week can you commit?">
            <SelectInput theme={t} value={formData.availability} onChange={v => update({ availability: v })}
              options={[
                { value: '1-2h', label: '1–2 hours/week' },
                { value: '3-5h', label: '3–5 hours/week' },
                { value: '5-10h', label: '5–10 hours/week' },
                { value: '10h+', label: '10+ hours/week' },
              ]} placeholder="Select availability" />
          </FormField>
          <NavButtons theme={t} onBack={back} onSubmit={handleSubmit} submitting={submitting} />
        </div>
      )}
    </OnboardingShell>
  );
}
