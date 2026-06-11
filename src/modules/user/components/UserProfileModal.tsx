'use client';

import React, { useState, useEffect, useTransition } from 'react';
import { X, User, Camera, Loader2 } from 'lucide-react';
import {
  FormField, TextInput, TextAreaInput, SelectInput, RadioCard, ScaleSelector,
} from '@/lib/ui/FormField';
import { saveUserProfileAction } from '@/modules/user/actions/progress';
import { toast } from 'react-hot-toast';

const TABS = ['Personal info', 'Work experience', 'Your idea'] as const;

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

function buildInitial(user: any, application: any) {
  const pd = user?.profile_data || {};
  const we = application?.work_experience || {};
  const id = application?.idea_data || {};
  return {
    full_name: pd.full_name || user?.full_name || `${application?.first_name || ''} ${application?.last_name || ''}`.trim(),
    phone: pd.phone || '',
    location: pd.location || [application?.city, application?.country].filter(Boolean).join(', '),
    linkedin: pd.linkedin || we.linkedin_url || '',
    bio: pd.bio || '',
    current_role: pd.current_role || we.current_role || '',
    years_experience: pd.years_experience || we.years_experience || '',
    industry: pd.industry || we.industry || '',
    background_tags: (pd.background_tags || we.background_tags || []) as string[],
    prior_startup_exp: pd.prior_startup_exp || we.prior_startup_exp || '',
    ai_familiarity: pd.ai_familiarity ?? we.ai_familiarity ?? 3,
    program_goals: pd.program_goals || we.program_goals || '',
    startup_name: pd.startup_name || id.startup_name || '',
    one_liner: pd.one_liner || id.one_liner || '',
    problem_statement: pd.problem_statement || id.problem_statement || '',
    target_customer: pd.target_customer || id.target_customer || '',
    idea_stage: pd.idea_stage || id.idea_stage || '',
    ai_fit: (pd.ai_fit || id.ai_fit || []) as string[],
    biggest_challenge: pd.biggest_challenge || id.biggest_challenge || '',
    motivation_score: pd.motivation_score ?? id.motivation_score ?? 3,
    additional_notes: pd.additional_notes || id.additional_notes || '',
    intro_video_url: pd.intro_video_url || id.intro_video_url || '',
  };
}

export default function UserProfileModal({
  open,
  onClose,
  user,
  application,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  user: any;
  application: any;
  onSaved?: () => void;
}) {
  const [tab, setTab] = useState(0);
  const [form, setForm] = useState(() => buildInitial(user, application));
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (open) {
      setForm(buildInitial(user, application));
      setTab(0);
    }
  }, [open, user, application]);

  if (!open) return null;

  const update = (fields: Partial<ReturnType<typeof buildInitial>>) => setForm(p => ({ ...p, ...fields }));

  const toggleTag = (tag: string) => {
    const tags = form.background_tags.includes(tag)
      ? form.background_tags.filter(t => t !== tag)
      : [...form.background_tags, tag];
    update({ background_tags: tags });
  };

  const toggleAiFit = (val: string) => {
    const fit = form.ai_fit.includes(val)
      ? form.ai_fit.filter(v => v !== val)
      : [...form.ai_fit, val];
    update({ ai_fit: fit });
  };

  const handleSave = () => {
    startTransition(async () => {
      try {
        await saveUserProfileAction(form);
        toast.success('Profile saved');
        onSaved?.();
        onClose();
      } catch (err: any) {
        toast.error(err.message || 'Failed to save profile');
      }
    });
  };

  const initial = (user?.full_name || user?.email || '?')[0].toUpperCase();

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl max-h-[90vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-start justify-between p-6 border-b border-gray-100">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-14 h-14 rounded-full bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))] flex items-center justify-center text-xl font-bold">
                {initial}
              </div>
              <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[hsl(var(--primary))] text-white flex items-center justify-center">
                <Camera className="w-3.5 h-3.5" />
              </span>
            </div>
            <div>
              <p className="font-bold text-gray-900">{form.full_name || user?.full_name}</p>
              <p className="text-sm text-gray-500">{user?.email}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex border-b border-gray-100 px-6">
          {TABS.map((label, i) => (
            <button
              key={label}
              onClick={() => setTab(i)}
              className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
                tab === i
                  ? 'border-[hsl(var(--primary))] text-[hsl(var(--primary))]'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {tab === 0 && (
            <>
              <FormField label="Full Name">
                <TextInput value={form.full_name} onChange={v => update({ full_name: v })} placeholder="Your full name" />
              </FormField>
              <FormField label="Phone">
                <TextInput value={form.phone} onChange={v => update({ phone: v })} placeholder="+44 7000 000000" />
              </FormField>
              <FormField label="Location">
                <TextInput value={form.location} onChange={v => update({ location: v })} placeholder="London, UK" />
              </FormField>
              <FormField label="LinkedIn">
                <TextInput value={form.linkedin} onChange={v => update({ linkedin: v })} placeholder="linkedin.com/in/your-profile" />
              </FormField>
              <FormField label="Bio" hint="Tell us about yourself...">
                <TextAreaInput value={form.bio} onChange={v => update({ bio: v })} placeholder="Tell us about yourself..." rows={4} />
              </FormField>
            </>
          )}

          {tab === 1 && (
            <>
              <FormField label="Current role / job title">
                <TextInput value={form.current_role} onChange={v => update({ current_role: v })} placeholder="e.g. Product Manager, Founder" />
              </FormField>
              <FormField label="Years of experience">
                <SelectInput
                  value={form.years_experience}
                  onChange={v => update({ years_experience: v })}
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
                <SelectInput
                  value={form.industry}
                  onChange={v => update({ industry: v })}
                  placeholder="Select industry"
                  options={[
                    'ecommerce', 'fintech', 'healthtech', 'edtech', 'saas', 'ai', 'marketplace', 'other',
                  ].map(i => ({ value: i, label: i.charAt(0).toUpperCase() + i.slice(1) }))}
                />
              </FormField>
              <FormField label="Professional background" hint="Select all that apply.">
                <div className="space-y-2 mt-1">
                  {BACKGROUND_OPTIONS.map(opt => (
                    <label key={opt} className="flex items-center gap-3 cursor-pointer text-sm text-gray-700">
                      <input type="checkbox" checked={form.background_tags.includes(opt)} onChange={() => toggleTag(opt)} className="w-4 h-4 rounded accent-[hsl(var(--primary))]" />
                      {opt}
                    </label>
                  ))}
                </div>
              </FormField>
              <FormField label="Prior startup or innovation experience">
                <SelectInput
                  value={form.prior_startup_exp}
                  onChange={v => update({ prior_startup_exp: v })}
                  placeholder="Select option"
                  options={[
                    { value: 'none', label: 'None' },
                    { value: 'early', label: 'Early stage experience' },
                    { value: 'founded', label: 'Founded before' },
                    { value: 'exited', label: 'Previous exit' },
                  ]}
                />
              </FormField>
              <FormField label="AI tools familiarity" hint="1 = Beginner, 5 = Expert">
                <ScaleSelector value={form.ai_familiarity} onChange={v => update({ ai_familiarity: v })} labelLeft="Beginner" labelRight="Expert" />
              </FormField>
              <FormField label="What do you most want to get out of this program?" hint="Optional">
                <TextAreaInput value={form.program_goals} onChange={v => update({ program_goals: v })} placeholder="e.g. Validate my idea, find co-founders..." rows={3} />
              </FormField>
            </>
          )}

          {tab === 2 && (
            <>
              <FormField label="Startup / idea name" hint="Leave blank if you're pre-ideation.">
                <TextInput value={form.startup_name} onChange={v => update({ startup_name: v })} placeholder="e.g. Launchpad AI" />
              </FormField>
              <FormField label="One-sentence description" hint="Keep it simple — a 10-year-old should understand it.">
                <TextInput value={form.one_liner} onChange={v => update({ one_liner: v })} placeholder="e.g. AI-powered onboarding for SaaS" />
              </FormField>
              <FormField label="What problem does it solve?">
                <TextAreaInput value={form.problem_statement} onChange={v => update({ problem_statement: v })} placeholder="Describe the pain point..." rows={3} />
              </FormField>
              <FormField label="Primary target customer">
                <TextInput value={form.target_customer} onChange={v => update({ target_customer: v })} placeholder="e.g. HR managers at mid-size SaaS" />
              </FormField>
              <FormField label="Current stage">
                <div className="grid sm:grid-cols-2 gap-2 mt-1">
                  {IDEA_STAGES.map(s => (
                    <RadioCard key={s.value} selected={form.idea_stage === s.value} onClick={() => update({ idea_stage: s.value })} title={s.title} description={s.description} />
                  ))}
                </div>
              </FormField>
              <FormField label="Where does AI fit into your idea?">
                <div className="space-y-2 mt-1">
                  {AI_FIT_OPTIONS.map(opt => (
                    <label key={opt.value} className="flex items-center gap-3 cursor-pointer text-sm text-gray-700">
                      <input type="checkbox" checked={form.ai_fit.includes(opt.value)} onChange={() => toggleAiFit(opt.value)} className="w-4 h-4 rounded accent-[hsl(var(--primary))]" />
                      {opt.label}
                    </label>
                  ))}
                </div>
              </FormField>
              <FormField label="Biggest challenge right now">
                <SelectInput
                  value={form.biggest_challenge}
                  onChange={v => update({ biggest_challenge: v })}
                  placeholder="Select your biggest challenge"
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
              <FormField label="How motivated are you to pursue this?" hint="1 = Exploring, 5 = All in">
                <ScaleSelector value={form.motivation_score} onChange={v => update({ motivation_score: v })} labelLeft="Exploring" labelRight="All in" />
              </FormField>
              <FormField label="Anything else you'd like us to know?" hint="Optional">
                <TextAreaInput value={form.additional_notes} onChange={v => update({ additional_notes: v })} placeholder="Constraints, co-founders..." rows={3} />
              </FormField>
              <FormField label="Intro video URL" hint="Optional — YouTube or Loom link">
                <TextInput value={form.intro_video_url} onChange={v => update({ intro_video_url: v })} placeholder="https://youtube.com/watch?v=..." />
              </FormField>
            </>
          )}
        </div>

        <div className="p-6 border-t border-gray-100">
          <button
            onClick={handleSave}
            disabled={isPending}
            className="w-full flex items-center justify-center gap-2 py-3 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-xl font-semibold hover:opacity-90 disabled:opacity-50"
          >
            {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <User className="w-5 h-5" />}
            Save Profile
          </button>
        </div>
      </div>
    </div>
  );
}
