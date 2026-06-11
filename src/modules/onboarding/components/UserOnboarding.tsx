'use client';
/**
 * Student / Founder onboarding — 3 steps matching beta.ventureschool.io/apply
 * Step 1: Personal info + applicant type
 * Step 2: Work experience (+ programme selection)
 * Step 3: Your idea / startup
 */
import React, { useState, useEffect } from 'react';
import {
  FormField, TextInput, SelectInput, TextAreaInput,
  RadioCard, ScaleSelector, SectionTitle, NavButtons,
} from '@/lib/ui/FormField';
import { CheckCircle2, Clock } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { OnboardingShell, type OnboardingStep } from '@/modules/onboarding/components/OnboardingShell';
import { IntroVideoField } from '@/modules/onboarding/components/IntroVideoField';

const STORAGE_KEY = 'vs_student_onboarding_v3';
const ONBOARDING_THEME = 'onboarding' as const;

const STEPS: OnboardingStep[] = [
  { id: 'personal', label: 'Personal info', sub: 'About you' },
  { id: 'work', label: 'Work experience', sub: 'Background' },
  { id: 'idea', label: 'Your idea', sub: 'Startup details' },
];

const BACKGROUND_OPTIONS = [
  'Technical / Engineering', 'Product / Design', 'Business / Strategy / Consulting',
  'Sales / Marketing / Growth', 'Operations / Finance', 'Research / Academia', 'Other',
];

const AI_FIT_OPTIONS = [
  { value: 'core', label: 'AI is the core product' },
  { value: 'enhances', label: 'AI enhances an existing product or workflow' },
  { value: 'internal', label: 'AI used internally to operate leaner' },
  { value: 'exploring', label: 'Still exploring where AI fits' },
  { value: 'not_sure', label: 'Not sure / not applicable yet' },
];

const IDEA_STAGES = [
  { value: 'just_idea', title: 'Just an idea', description: 'No validation yet' },
  { value: 'validated', title: 'Validated', description: 'Talked to potential customers' },
  { value: 'mvp', title: 'MVP / Prototype', description: 'Something built and tested' },
  { value: 'revenue', title: 'Revenue / Traction', description: 'Real customers or revenue' },
];

const COUNTRIES = [
  'United Kingdom', 'United States', 'United Arab Emirates', 'Saudi Arabia',
  'South Africa', 'Nigeria', 'Kenya', 'Ghana', 'India', 'Pakistan', 'Bangladesh',
  'Canada', 'Australia', 'Germany', 'France', 'Netherlands', 'Sweden', 'Norway',
  'Denmark', 'Finland', 'Spain', 'Italy', 'Portugal', 'Poland', 'Turkey',
  'Egypt', 'Morocco', 'Ethiopia', 'Tanzania', 'Uganda', 'Rwanda', 'Zimbabwe',
  'Singapore', 'Malaysia', 'Indonesia', 'Philippines', 'Vietnam', 'Thailand',
  'Japan', 'South Korea', 'China', 'Brazil', 'Mexico', 'Colombia', 'Argentina',
  'Chile', 'Peru', 'Other',
].map(c => ({ value: c, label: c }));

const INITIAL_DATA = {
  first_name: '', last_name: '', email: '', country: '', city: '', linkedin_url: '',
  program_id: '', segment: 'founder', company_name: '',
  current_role: '', years_experience: '', industry: '', background_tags: [] as string[],
  prior_startup_exp: '', ai_familiarity: 3, program_goals: '',
  startup_name: '', one_liner: '', problem_statement: '', target_customer: '',
  idea_stage: '', ai_fit: [] as string[], biggest_challenge: '', motivation_score: 3,
  additional_notes: '', intro_video_url: '',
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
        Thank you, <strong>{name}</strong>! Your application is being reviewed. You&apos;ll get platform access once an administrator approves your account.
      </p>
      <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 px-4 py-2.5 rounded-xl text-sm font-medium">
        <Clock className="w-4 h-4" />
        Status: Pending review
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

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setFormData({ ...INITIAL_DATA, ...JSON.parse(raw) });
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
  }, [formData]);

  useEffect(() => {
    (async () => {
      try {
        const { getPublishedProgramsAction } = await import('@/modules/programs/actions');
        const progs = await getPublishedProgramsAction();
        setProgrammes((progs || []).map((p: { id: string; name: string; type: string }) => ({
          value: p.id,
          label: `${p.name} (${p.type})`,
        })));
      } catch { /* ignore */ }
      finally { setLoadingProgs(false); }
    })();
  }, []);

  const update = (fields: Partial<FormData>) => setFormData(p => ({ ...p, ...fields }));
  const clearError = (key: string) => setErrors(e => { const n = { ...e }; delete n[key]; return n; });
  const t = ONBOARDING_THEME;

  const toggleTag = (tag: string) => {
    const tags = formData.background_tags.includes(tag)
      ? formData.background_tags.filter(x => x !== tag)
      : [...formData.background_tags, tag];
    update({ background_tags: tags });
  };

  const toggleAiFit = (val: string) => {
    const fit = formData.ai_fit.includes(val)
      ? formData.ai_fit.filter(v => v !== val)
      : [...formData.ai_fit, val];
    update({ ai_fit: fit });
  };

  const validateStep = (s: number): boolean => {
    const e: Record<string, string> = {};
    if (s === 0) {
      if (!formData.first_name.trim()) e.first_name = 'Required';
      if (!formData.last_name.trim()) e.last_name = 'Required';
      if (!formData.email.trim()) e.email = 'Required';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) e.email = 'Enter a valid email';
      if (!formData.country) e.country = 'Required';
      if (!formData.city.trim()) e.city = 'Required';
      if (!formData.segment) e.segment = 'Please select an applicant type';
      if (formData.segment === 'corporate' && !formData.company_name.trim()) e.company_name = 'Company name required';
    }
    if (s === 1) {
      if (!formData.program_id) e.program_id = 'Please select a programme';
    }
    if (s === 2) {
      if (!formData.one_liner.trim()) e.one_liner = 'Required';
      if (!formData.problem_statement.trim()) e.problem_statement = 'Required';
      if (!formData.target_customer.trim()) e.target_customer = 'Required';
      if (!formData.idea_stage) e.idea_stage = 'Please select your current stage';
      if (!formData.biggest_challenge) e.biggest_challenge = 'Required';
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
      } catch (err: unknown) {
        toast.error(err instanceof Error ? err.message : 'Error submitting. Please try again.');
        break;
      }
    }
    setSubmitting(false);
  };

  if (submitted) {
    return (
      <OnboardingShell steps={STEPS} currentStep={2} confirmation={<ConfirmationScreen name={formData.first_name} />} />
    );
  }

  return (
    <OnboardingShell steps={STEPS} currentStep={step} stepLabel={STEPS[step]?.label.toUpperCase()}>
      {step === 0 && (
        <div className="space-y-5">
          <SectionTitle title="Personal information" subtitle="Tell us a bit about yourself to get started." />
          <div className="grid grid-cols-2 gap-4">
            <FormField label="First name" required error={errors.first_name}>
              <TextInput theme={t} value={formData.first_name} onChange={v => { update({ first_name: v }); clearError('first_name'); }}
                placeholder="Jane" error={errors.first_name} />
            </FormField>
            <FormField label="Last name" required error={errors.last_name}>
              <TextInput theme={t} value={formData.last_name} onChange={v => { update({ last_name: v }); clearError('last_name'); }}
                placeholder="Smith" error={errors.last_name} />
            </FormField>
          </div>
          <FormField label="Email address" required error={errors.email}>
            <TextInput theme={t} type="email" value={formData.email} onChange={v => { update({ email: v }); clearError('email'); }}
              placeholder="jane@example.com" error={errors.email} />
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
          <FormField label="LinkedIn profile" hint="Optional — helps us learn more about your background.">
            <TextInput theme={t} value={formData.linkedin_url} onChange={v => update({ linkedin_url: v })}
              placeholder="linkedin.com/in/your-profile" />
          </FormField>
          <FormField label="Applicant type" required error={errors.segment}>
            <div className="space-y-2 mt-1">
              <RadioCard theme={t} selected={formData.segment === 'founder'} onClick={() => { update({ segment: 'founder', company_name: '' }); clearError('segment'); }}
                title="Founder / Independent" description="Building your own venture or working independently" />
              <RadioCard theme={t} selected={formData.segment === 'corporate'} onClick={() => { update({ segment: 'corporate' }); clearError('segment'); }}
                title="Corporate Innovator" description="Part of a company or business unit driving innovation" />
            </div>
            {errors.segment && <p className="text-xs text-red-500 mt-1">{errors.segment}</p>}
          </FormField>
          {formData.segment === 'corporate' && (
            <FormField label="Company / Organisation name" required error={errors.company_name}>
              <TextInput theme={t} value={formData.company_name} onChange={v => { update({ company_name: v }); clearError('company_name'); }}
                placeholder="e.g. Accenture, HSBC" error={errors.company_name} />
            </FormField>
          )}
          <NavButtons theme={t} onNext={next} />
        </div>
      )}

      {step === 1 && (
        <div className="space-y-5">
          <SectionTitle title="Work experience" subtitle="Help us understand your professional background." />

          <FormField label="Programme" required error={errors.program_id}>
            <SelectInput theme={t}
              value={formData.program_id}
              onChange={v => { update({ program_id: v }); clearError('program_id'); }}
              options={programmes}
              placeholder={loadingProgs ? 'Loading programmes...' : programmes.length === 0 ? 'No programmes available' : 'Select a programme'}
              disabled={loadingProgs}
              error={errors.program_id}
            />
          </FormField>

          <FormField label="Current role / job title">
            <TextInput theme={t} value={formData.current_role} onChange={v => update({ current_role: v })}
              placeholder="e.g. Product Manager, Founder, Innovation Lead" />
          </FormField>

          <FormField label="Years of experience">
            <SelectInput theme={t} value={formData.years_experience} onChange={v => update({ years_experience: v })}
              placeholder="Select range"
              options={[
                { value: '0-2', label: '0–2 years' },
                { value: '3-5', label: '3–5 years' },
                { value: '6-10', label: '6–10 years' },
                { value: '11-15', label: '11–15 years' },
                { value: '15+', label: '15+ years' },
              ]}
            />
          </FormField>

          <FormField label="Primary industry">
            <SelectInput theme={t} value={formData.industry} onChange={v => update({ industry: v })}
              placeholder="Select industry"
              options={['ecommerce', 'fintech', 'healthtech', 'edtech', 'saas', 'ai', 'marketplace', 'other']
                .map(i => ({ value: i, label: i.charAt(0).toUpperCase() + i.slice(1) }))}
            />
          </FormField>

          <FormField label="Professional background" hint="Select all that apply.">
            <div className="space-y-2.5 mt-1">
              {BACKGROUND_OPTIONS.map(opt => (
                <label key={opt} className="flex items-center gap-3 cursor-pointer text-sm text-gray-700">
                  <input type="checkbox" checked={formData.background_tags.includes(opt)} onChange={() => toggleTag(opt)}
                    className="w-4 h-4 rounded accent-[hsl(var(--primary))]" />
                  {opt}
                </label>
              ))}
            </div>
          </FormField>

          <FormField label="Prior startup or innovation experience">
            <SelectInput theme={t} value={formData.prior_startup_exp} onChange={v => update({ prior_startup_exp: v })}
              placeholder="Select option"
              options={[
                { value: 'none', label: 'None' },
                { value: 'early', label: 'Early stage experience' },
                { value: 'founded', label: 'Founded before' },
                { value: 'exited', label: 'Previous exit' },
              ]}
            />
          </FormField>

          <FormField label="AI tools familiarity" required>
            <ScaleSelector theme={t} value={formData.ai_familiarity} onChange={v => update({ ai_familiarity: v })}
              labelLeft="Beginner" labelRight="Expert" />
          </FormField>

          <FormField label="What do you most want to get out of this program?" hint="Optional">
            <TextAreaInput theme={t} value={formData.program_goals} onChange={v => update({ program_goals: v })}
              placeholder="e.g. Validate my idea, find co-founders, learn to build with AI, get investor-ready..." rows={3} />
          </FormField>

          <NavButtons theme={t} onBack={back} onNext={next} />
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5">
          <SectionTitle title="Your idea or startup" subtitle="Share what you're working on — or thinking about." />

          <FormField label="Startup / idea name" hint="Leave blank if you're pre-ideation.">
            <TextInput theme={t} value={formData.startup_name} onChange={v => update({ startup_name: v })}
              placeholder="e.g. Launchpad AI" />
          </FormField>

          <FormField label="One-sentence description" required error={errors.one_liner}
            hint="Keep it simple — a 10-year-old should understand it.">
            <TextInput theme={t} value={formData.one_liner} onChange={v => { update({ one_liner: v }); clearError('one_liner'); }}
              placeholder="e.g. AI-powered onboarding for SaaS companies" error={errors.one_liner} />
          </FormField>

          <FormField label="What problem does it solve?" required error={errors.problem_statement}>
            <TextAreaInput theme={t} value={formData.problem_statement} onChange={v => { update({ problem_statement: v }); clearError('problem_statement'); }}
              placeholder="Describe the pain point or gap in the market you've observed..." rows={3}
              error={errors.problem_statement} />
          </FormField>

          <FormField label="Primary target customer" required error={errors.target_customer}>
            <TextInput theme={t} value={formData.target_customer} onChange={v => { update({ target_customer: v }); clearError('target_customer'); }}
              placeholder="e.g. HR managers at mid-size SaaS companies, solo freelancers..." error={errors.target_customer} />
          </FormField>

          <FormField label="Current stage" required error={errors.idea_stage}>
            <div className="grid sm:grid-cols-2 gap-2 mt-1">
              {IDEA_STAGES.map(s => (
                <RadioCard key={s.value} theme={t} selected={formData.idea_stage === s.value}
                  onClick={() => { update({ idea_stage: s.value }); clearError('idea_stage'); }}
                  title={s.title} description={s.description} />
              ))}
            </div>
            {errors.idea_stage && <p className="text-xs text-red-500 mt-1">{errors.idea_stage}</p>}
          </FormField>

          <FormField label="Where does AI fit into your idea?">
            <div className="space-y-2.5 mt-1">
              {AI_FIT_OPTIONS.map(opt => (
                <label key={opt.value} className="flex items-center gap-3 cursor-pointer text-sm text-gray-700">
                  <input type="checkbox" checked={formData.ai_fit.includes(opt.value)} onChange={() => toggleAiFit(opt.value)}
                    className="w-4 h-4 rounded accent-[hsl(var(--primary))]" />
                  {opt.label}
                </label>
              ))}
            </div>
          </FormField>

          <FormField label="Biggest challenge right now" required error={errors.biggest_challenge}>
            <SelectInput theme={t} value={formData.biggest_challenge} onChange={v => { update({ biggest_challenge: v }); clearError('biggest_challenge'); }}
              placeholder="Select your biggest challenge"
              error={errors.biggest_challenge}
              options={[
                { value: 'validation', label: 'Finding product-market fit' },
                { value: 'building', label: 'Building the product' },
                { value: 'funding', label: 'Raising funding' },
                { value: 'team', label: 'Finding co-founders / team' },
                { value: 'growth', label: 'Getting customers' },
                { value: 'other', label: 'Other' },
              ]}
            />
          </FormField>

          <FormField label="How motivated are you to pursue this?" required>
            <ScaleSelector theme={t} value={formData.motivation_score} onChange={v => update({ motivation_score: v })}
              labelLeft="Exploring" labelRight="All in" />
          </FormField>

          <FormField label="Anything else you'd like us to know?" hint="Optional">
            <TextAreaInput theme={t} value={formData.additional_notes} onChange={v => update({ additional_notes: v })}
              placeholder="Constraints, co-founders, existing resources, expectations..." rows={3} />
          </FormField>

          <FormField label="Intro video" hint="Optional">
            <IntroVideoField value={formData.intro_video_url} onChange={v => update({ intro_video_url: v })} />
          </FormField>

          <NavButtons theme={t} onBack={back} onSubmit={handleSubmit} submitting={submitting} />
        </div>
      )}
    </OnboardingShell>
  );
}
