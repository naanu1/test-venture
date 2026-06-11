/**
 * components/shared/FormField.tsx
 * 
 * Reusable form input components used across all onboarding forms and admin panels.
 * Includes: FormField wrapper, TextInput, SelectInput, TextAreaInput, RadioCard, ScaleSelector, NavButtons
 */
import React from 'react';

export type FormFieldTheme = 'default' | 'onboarding';

const inputBase =
  'w-full px-3 py-2.5 rounded-lg border text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none transition-colors';

function inputClassName(error?: string, theme: FormFieldTheme = 'default') {
  if (theme === 'onboarding') {
    return `${inputBase} ${
      error
        ? 'border-red-400'
        : 'border-gray-200'
    } focus:border-[hsl(var(--primary))] focus:ring-1 focus:ring-[hsl(var(--primary))]/30`;
  }
  return `${inputBase} focus:ring-1 ${
    error ? 'border-red-400 focus:ring-red-300' : 'border-gray-200 focus:ring-gray-400 focus:border-gray-400'
  }`;
}

// --- Form Field Wrapper ---
export function FormField({ label, required, hint, error, children }: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-gray-900">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-gray-400">{hint}</p>}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

// --- Text Input ---
export function TextInput({ value, onChange, onBlur, placeholder, type = 'text', error, theme = 'default' }: {
  value: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  type?: string;
  error?: string;
  theme?: FormFieldTheme;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      onBlur={onBlur}
      placeholder={placeholder}
      className={inputClassName(error, theme)}
    />
  );
}

// --- Select Input ---
export function SelectInput({ value, onChange, options, placeholder, error, disabled, theme = 'default' }: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  theme?: FormFieldTheme;
}) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      disabled={disabled}
      className={`${inputClassName(error, theme)} bg-white ${
        !value ? 'text-gray-400' : 'text-gray-900'
      } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
    >
      <option value="" disabled>{placeholder || 'Select...'}</option>
      {options.map(opt => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  );
}

// --- Textarea Input ---
export function TextAreaInput({ value, onChange, placeholder, rows = 4, error, theme = 'default' }: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
  error?: string;
  theme?: FormFieldTheme;
}) {
  return (
    <textarea
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className={`${inputClassName(error, theme)} resize-none`}
    />
  );
}

// --- Radio Card ---
export function RadioCard({ selected, onClick, title, description, badge, theme = 'default' }: {
  selected: boolean;
  onClick: () => void;
  title: string;
  description?: string;
  badge?: string;
  theme?: 'default' | 'onboarding';
}) {
  const selectedCls = theme === 'onboarding'
    ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5 ring-1 ring-[hsl(var(--primary))]/25'
    : 'border-gray-900 bg-gray-50';
  const dotBorder = theme === 'onboarding' ? 'border-[hsl(var(--primary))]' : 'border-gray-900';
  const dotFill = theme === 'onboarding' ? 'bg-[hsl(var(--primary))]' : 'bg-gray-900';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left px-4 py-4 rounded-xl border transition-all ${
        selected ? selectedCls : 'border-gray-200 hover:border-gray-300 bg-white'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex gap-3 items-start">
          <div className={`mt-0.5 w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${selected ? dotBorder : 'border-gray-300'}`}>
            {selected && <div className={`w-2 h-2 rounded-full ${dotFill}`} />}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">{title}</p>
            {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
          </div>
        </div>
        {badge && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 font-medium flex-shrink-0">{badge}</span>
        )}
      </div>
    </button>
  );
}

// --- Scale Selector (1–5 rating) ---
export function ScaleSelector({ value, onChange, min = 1, max = 5, labelLeft, labelRight, theme = 'default' }: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  labelLeft?: string;
  labelRight?: string;
  theme?: 'default' | 'onboarding';
}) {
  const activeCls = theme === 'onboarding'
    ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] font-semibold'
    : 'border-gray-900 bg-gray-900 text-white';

  return (
    <div>
      <div className="flex gap-2">
        {Array.from({ length: max - min + 1 }, (_, i) => i + min).map(n => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={`flex-1 h-11 rounded-xl border text-sm font-medium transition-all ${
              value === n ? activeCls : 'border-gray-200 text-gray-600 bg-white hover:border-gray-300'
            }`}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="flex justify-between mt-1.5">
        <span className="text-xs text-gray-400">{labelLeft}</span>
        <span className="text-xs text-gray-400">{labelRight}</span>
      </div>
    </div>
  );
}

// --- Section Title ---
export function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold text-gray-900 tracking-tight">{title}</h2>
      {subtitle && <p className="text-sm text-gray-500 mt-2">{subtitle}</p>}
    </div>
  );
}

export function NavButtons({ onBack, onNext, onSubmit, submitting, nextLabel = 'Continue', theme = 'default' }: {
  onBack?: () => void;
  onNext?: () => void;
  onSubmit?: () => void;
  submitting?: boolean;
  nextLabel?: string;
  theme?: 'default' | 'onboarding';
}) {
  const btnCls = theme === 'onboarding'
    ? 'px-8 py-3 rounded-xl bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50'
    : 'px-6 py-2.5 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 transition-colors disabled:opacity-50';

  return (
    <div className="flex items-center justify-between pt-8 mt-8 border-t border-gray-100">
      {onBack ? (
        <button type="button" onClick={onBack} className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
          ← Back
        </button>
      ) : <div />}
      {onNext && (
        <button type="button" onClick={onNext} className={btnCls}>
          {nextLabel}
        </button>
      )}
      {onSubmit && (
        <button type="button" onClick={onSubmit} disabled={submitting} className={btnCls}>
          {submitting ? 'Submitting...' : 'Submit application'}
        </button>
      )}
    </div>
  );
}

// --- Progress Bar for multi-step forms ---
export function ProgressBar({ steps, current }: { steps: string[]; current: number }) {
  return (
    <div>
      <div className="flex items-center gap-0">
        {steps.map((step, i) => (
          <React.Fragment key={step}>
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                i < current ? 'bg-gray-900 text-white' : i === current ? 'bg-gray-900 text-white ring-4 ring-gray-200' : 'bg-gray-100 text-gray-400'
              }`}>
                {i < current ? '✓' : i + 1}
              </div>
              <span className={`text-[10px] mt-1.5 font-medium ${i === current ? 'text-gray-900' : 'text-gray-400'}`}>
                {step}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`flex-1 h-0.5 mx-2 mb-4 rounded-full transition-all ${i < current ? 'bg-gray-900' : 'bg-gray-200'}`} />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
