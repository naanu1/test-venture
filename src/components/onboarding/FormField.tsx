import React from 'react';

export function FormField({ label, required, hint, error, children }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-gray-900">
        {label}{required && <span className="text-gray-400 ml-0.5">*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-gray-400">{hint}</p>}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

export function TextInput({ value, onChange, onBlur, placeholder, type = 'text', error }) {
  return (
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      onBlur={onBlur}
      placeholder={placeholder}
      className={`w-full px-3 py-2.5 rounded-lg border text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-1 transition-colors ${error ? 'border-red-400 focus:ring-red-300' : 'border-gray-200 focus:ring-gray-400 focus:border-gray-400'}`}
    />
  );
}

export function SelectInput({ value, onChange, options, placeholder, error, disabled }) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      disabled={disabled}
      className={`w-full px-3 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-1 transition-colors bg-white ${!value ? 'text-gray-400' : 'text-gray-900'} ${error ? 'border-red-400 focus:ring-red-300' : 'border-gray-200 focus:ring-gray-400 focus:border-gray-400'} ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
    >
      <option value="" disabled>{placeholder || 'Select...'}</option>
      {options.map(opt => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  );
}

export function TextAreaInput({ value, onChange, placeholder, rows = 4, error }) {
  return (
    <textarea
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className={`w-full px-3 py-2.5 rounded-lg border text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-1 transition-colors resize-none ${error ? 'border-red-400 focus:ring-red-300' : 'border-gray-200 focus:ring-gray-400 focus:border-gray-400'}`}
    />
  );
}

export function RadioCard({ selected, onClick, title, description, badge }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left px-4 py-4 rounded-lg border transition-all ${selected ? 'border-gray-900 bg-gray-50' : 'border-gray-200 hover:border-gray-400'}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex gap-3 items-start">
          <div className={`mt-0.5 w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${selected ? 'border-gray-900' : 'border-gray-300'}`}>
            {selected && <div className="w-2 h-2 rounded-full bg-gray-900" />}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">{title}</p>
            <p className="text-xs text-gray-500 mt-0.5">{description}</p>
          </div>
        </div>
        {badge && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 font-medium flex-shrink-0">{badge}</span>
        )}
      </div>
    </button>
  );
}

export function ScaleSelector({ value, onChange, min = 1, max = 5, labelLeft, labelRight }) {
  return (
    <div>
      <div className="flex gap-2">
        {Array.from({ length: max - min + 1 }, (_, i) => i + min).map(n => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={`flex-1 h-10 rounded-lg border text-sm font-medium transition-all ${value === n ? 'border-gray-900 bg-gray-900 text-white' : 'border-gray-200 text-gray-500 hover:border-gray-400'}`}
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

export function CheckboxGroup({ options, selected, onChange }) {
  const toggle = (val) => {
    onChange(selected.includes(val) ? selected.filter(v => v !== val) : [...selected, val]);
  };
  return (
    <div className="space-y-2">
      {options.map(opt => (
        <label key={opt.value} className="flex items-center gap-3 cursor-pointer group">
          <div
            onClick={() => toggle(opt.value)}
            className={`w-4 h-4 rounded border-2 flex-shrink-0 flex items-center justify-center transition-colors ${selected.includes(opt.value) ? 'bg-gray-900 border-gray-900' : 'border-gray-300 group-hover:border-gray-500'}`}
          >
            {selected.includes(opt.value) && (
              <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            )}
          </div>
          <span className="text-sm text-gray-700">{opt.label}</span>
        </label>
      ))}
    </div>
  );
}

export function SectionTitle({ title, subtitle }) {
  return (
    <div className="mb-8">
      <h2 className="text-xl font-medium text-gray-900">{title}</h2>
      {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
    </div>
  );
}

export function NavButtons({ onBack, onNext, onSubmit, submitting, nextLabel = 'Continue' }) {
  return (
    <div className="flex items-center justify-between pt-8 mt-8 border-t border-gray-100">
      {onBack ? (
        <button type="button" onClick={onBack} className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
          ← Back
        </button>
      ) : <div />}
      {onNext && (
        <button
          type="button"
          onClick={onNext}
          className="px-6 py-2.5 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 transition-colors"
        >
          {nextLabel}
        </button>
      )}
      {onSubmit && (
        <button
          type="button"
          onClick={onSubmit}
          disabled={submitting}
          className="px-6 py-2.5 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 transition-colors disabled:opacity-50"
        >
          {submitting ? 'Submitting...' : 'Submit application'}
        </button>
      )}
    </div>
  );
}