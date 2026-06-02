'use client';
/**
 * components/onboarding/UserOnboarding.tsx
 * 
 * INDEPENDENT 3-step onboarding form for Student / Founder role.
 * Step 1: Personal info (name, email, country, city, linkedin)
 * Step 2: Program selection + applicant type (founder/corporate)
 * Step 3: Work experience + startup idea details
 * 
 * On submit: POST to /api/applications with role='user'
 * On success: Shows confirmation screen — admin will review.
 * 
 * Onboarding state is saved to localStorage so if user closes browser,
 * they come back to where they left off.
 */
import React, { useState, useEffect } from 'react';
import {
  FormField, TextInput, SelectInput, TextAreaInput,
  RadioCard, ScaleSelector, SectionTitle, NavButtons, ProgressBar
} from '@/components/shared/FormField';
import { CheckCircle2, Clock } from 'lucide-react';
import { toast } from 'react-hot-toast';

const STORAGE_KEY = 'vs_student_onboarding_v2';
const STEPS = ['Personal info', 'Programme', 'Your idea'];

const COUNTRIES = [
  'United Kingdom', 'United States', 'United Arab Emirates', 'Saudi Arabia',
  'South Africa', 'Nigeria', 'Kenya', 'Ghana', 'India', 'Pakistan', 'Bangladesh',
  'Canada', 'Australia', 'Germany', 'France', 'Netherlands', 'Sweden', 'Norway',
  'Denmark', 'Finland', 'Spain', 'Italy', 'Portugal', 'Poland', 'Turkey',
  'Egypt', 'Morocco', 'Ethiopia', 'Tanzania', 'Uganda', 'Rwanda', 'Zimbabwe',
  'Singapore', 'Malaysia', 'Indonesia', 'Philippines', 'Vietnam', 'Thailand',
  'Japan', 'South Korea', 'China', 'Brazil', 'Mexico', 'Colombia', 'Argentina',
  'Chile', 'Peru', 'Other'
].map(c => ({ value: c, label: c }));

const INITIAL_DATA = {
  first_name: '', last_name: '', email: '', country: '', city: '', linkedin_url: '',
  program_id: '', segment: 'founder', company_name: '',
  current_role: '', years_experience: '', industry: '', background_tags: [] as string[],
  startup_name: '', one_liner: '', problem_statement: '', target_customer: '',
  idea_stage: '', biggest_challenge: '', motivation_score: 3,
};

type FormData = typeof INITIAL_DATA;

// Confirmation screen after submit
function ConfirmationScreen({ name }: { name: string }) {
  return (
    <div className="max-w-2xl mx-auto px-6 py-16 text-center">
      <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
        <CheckCircle2 className="w-10 h-10 text-green-600" />
      </div>
      <h2 className="text-2xl font-bold text-gray-900 mb-3">Application Submitted!</h2>
      <p className="text-gray-600 max-w-md mx-auto mb-6">
        Thank you, <strong>{name}</strong>! Your application has been received and is currently being reviewed by our team.
        You will receive access to the platform once an administrator approves your account.
      </p>
      <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 px-4 py-2.5 rounded-xl text-sm font-medium">
        <Clock className="w-4 h-4" />
        Status: Pending Review
      </div>
    </div>
  );
}

export default function UserOnboarding() {
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState<FormData>(INITIAL_DATA);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [programmes, setProgrammes] = useState<{ value: string; label: string }[]>([]);
  const [loadingProgs, setLoadingProgs] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Load saved state
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setFormData({ ...INITIAL_DATA, ...JSON.parse(raw) });
    } catch { /* ignore */ }
  }, []);

  // Save on change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
  }, [formData]);

  // Fetch published programs
  useEffect(() => {
    (async () => {
      try {
        const { getPublishedProgramsAction } = await import('@/app/actions/programs');
        const progs = await getPublishedProgramsAction();
        setProgrammes((progs || []).map((p: any) => ({ value: p.id, label: `${p.name} (${p.type})` })));
      } catch { /* ignore */ }
      finally { setLoadingProgs(false); }
    })();
  }, []);

  const update = (fields: Partial<FormData>) => setFormData(p => ({ ...p, ...fields }));
  const clearError = (key: string) => setErrors(e => { const n = { ...e }; delete n[key]; return n; });

  // Validation per step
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
      if (!formData.program_id) e.program_id = 'Please select a programme';
      if (!formData.segment) e.segment = 'Please select an applicant type';
      if (formData.segment === 'corporate' && !formData.company_name.trim()) e.company_name = 'Company name required';
    }
    if (s === 2) {
      if (!formData.startup_name.trim()) e.startup_name = 'Required';
      if (!formData.problem_statement.trim()) e.problem_statement = 'Required';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => { if (validateStep(step)) setStep(s => s + 1); };
  const back = () => setStep(s => s - 1);

  const handleSubmit = async () => {
    if (!validateStep(2)) return;
    setSubmitting(true);
    let retries = 5;
    while (retries > 0) {
      try {
        const res = await fetch('/api/applications', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...formData, role: 'user' }),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => null);
          if (err?.error === 'User sync pending') {
            retries--;
            await new Promise(r => setTimeout(r, 3000));
            continue;
          }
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
            <SectionTitle title="Personal information" subtitle="Tell us a bit about yourself to get started." />
            <div className="grid grid-cols-2 gap-4">
              <FormField label="First name" required error={errors.first_name}>
                <TextInput value={formData.first_name} onChange={v => { update({ first_name: v }); clearError('first_name'); }}
                  placeholder="Jane" error={errors.first_name} />
              </FormField>
              <FormField label="Last name" required error={errors.last_name}>
                <TextInput value={formData.last_name} onChange={v => { update({ last_name: v }); clearError('last_name'); }}
                  placeholder="Smith" error={errors.last_name} />
              </FormField>
            </div>
            <FormField label="Email address" required error={errors.email}>
              <TextInput type="email" value={formData.email} onChange={v => { update({ email: v }); clearError('email'); }}
                placeholder="jane@example.com" error={errors.email} />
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
            <FormField label="LinkedIn profile" hint="Optional — helps us learn more about your background.">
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

        {/* STEP 1: Programme Selection */}
        {step === 1 && (
          <div className="space-y-5">
            <SectionTitle title="Select your programme" subtitle="Choose the programme you are applying to join." />

            <FormField label="Programme" required error={errors.program_id}>
              <SelectInput
                value={formData.program_id}
                onChange={v => { update({ program_id: v }); clearError('program_id'); }}
                options={programmes}
                placeholder={loadingProgs ? 'Loading programmes...' : programmes.length === 0 ? 'No programmes available' : 'Select a programme'}
                disabled={loadingProgs}
                error={errors.program_id}
              />
            </FormField>

            <FormField label="Applicant type" required error={errors.segment}>
              <div className="space-y-2 mt-1">
                <RadioCard selected={formData.segment === 'founder'} onClick={() => { update({ segment: 'founder', company_name: '' }); clearError('segment'); }}
                  title="Founder / Independent" description="Building your own venture or working independently" />
                <RadioCard selected={formData.segment === 'corporate'} onClick={() => { update({ segment: 'corporate' }); clearError('segment'); }}
                  title="Corporate Innovator" description="Part of a company or business unit driving innovation" />
              </div>
              {errors.segment && <p className="text-xs text-red-500 mt-1">{errors.segment}</p>}
            </FormField>

            {formData.segment === 'corporate' && (
              <FormField label="Company / Organisation name" required error={errors.company_name}>
                <TextInput value={formData.company_name} onChange={v => { update({ company_name: v }); clearError('company_name'); }}
                  placeholder="e.g. Accenture, HSBC, Unilever" error={errors.company_name} />
              </FormField>
            )}

            <FormField label="Current role / job title" hint="Optional">
              <TextInput value={formData.current_role} onChange={v => update({ current_role: v })}
                placeholder="e.g. Product Manager" />
            </FormField>

            <FormField label="Industry / sector" hint="Optional">
              <TextInput value={formData.industry} onChange={v => update({ industry: v })}
                placeholder="e.g. FinTech, HealthTech, EdTech" />
            </FormField>

            <NavButtons onBack={back} onNext={next} />
          </div>
        )}

        {/* STEP 2: Startup Idea */}
        {step === 2 && (
          <div className="space-y-5">
            <SectionTitle title="Tell us about your idea" subtitle="Share the startup or venture you are building." />

            <FormField label="Startup / venture name" required error={errors.startup_name}>
              <TextInput value={formData.startup_name} onChange={v => { update({ startup_name: v }); clearError('startup_name'); }}
                placeholder="e.g. EduFlow AI" error={errors.startup_name} />
            </FormField>

            <FormField label="One-line pitch" hint="Describe your startup in one sentence">
              <TextInput value={formData.one_liner} onChange={v => update({ one_liner: v })}
                placeholder="e.g. AI-powered tutoring for rural students" />
            </FormField>

            <FormField label="Problem you are solving" required error={errors.problem_statement}>
              <TextAreaInput value={formData.problem_statement} onChange={v => { update({ problem_statement: v }); clearError('problem_statement'); }}
                placeholder="What specific problem are you trying to solve? Who faces this problem?" rows={3}
                error={errors.problem_statement} />
            </FormField>

            <FormField label="Target customer" hint="Who is your ideal first customer?">
              <TextInput value={formData.target_customer} onChange={v => update({ target_customer: v })}
                placeholder="e.g. Small business owners in Nigeria aged 25-40" />
            </FormField>

            <FormField label="Idea stage">
              <SelectInput
                value={formData.idea_stage}
                onChange={v => update({ idea_stage: v })}
                options={[
                  { value: 'concept', label: 'Just an idea / concept' },
                  { value: 'mvp', label: 'Building MVP' },
                  { value: 'launched', label: 'Launched (early customers)' },
                  { value: 'growing', label: 'Growing (revenue generating)' },
                ]}
                placeholder="Select stage"
              />
            </FormField>

            <FormField label="Biggest challenge right now">
              <TextAreaInput value={formData.biggest_challenge} onChange={v => update({ biggest_challenge: v })}
                placeholder="What is the #1 thing blocking your progress?" rows={2} />
            </FormField>

            <FormField label="Motivation to join this programme" hint="1 = Just exploring, 5 = Fully committed">
              <ScaleSelector value={formData.motivation_score} onChange={v => update({ motivation_score: v })}
                labelLeft="Exploring" labelRight="Fully committed" />
            </FormField>

            <NavButtons onBack={back} onSubmit={handleSubmit} submitting={submitting} />
          </div>
        )}
      </div>
    </div>
  );
}
