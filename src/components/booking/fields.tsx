import type { ReactNode } from 'react'

interface Base {
  id: string
  label: string
  error?: string
  hint?: ReactNode
  required?: boolean
  className?: string
}

export function FieldShell({ id, label, error, hint, required, className = '', children }: Base & { children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="eyebrow block text-[11px] text-paper/70">
        {label}
        {required ? <span className="text-volt"> *</span> : <span className="ml-2 normal-case tracking-normal text-mute">(optional)</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-2 text-sm text-mute">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-[#ff8a7d]">
          {error}
        </p>
      )}
    </div>
  )
}

const describedBy = (id: string, error?: string, hint?: ReactNode) => (error ? `${id}-error` : hint ? `${id}-hint` : undefined)

export function TextField({
  value,
  onChange,
  type = 'text',
  autoComplete,
  inputMode,
  placeholder,
  min,
  ...base
}: Base & {
  value: string
  onChange: (v: string) => void
  type?: string
  autoComplete?: string
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode']
  placeholder?: string
  min?: string
}) {
  return (
    <FieldShell {...base}>
      <input
        id={base.id}
        name={base.id}
        type={type}
        value={value}
        min={min}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        inputMode={inputMode}
        placeholder={placeholder}
        aria-invalid={base.error ? true : undefined}
        aria-required={base.required || undefined}
        aria-describedby={describedBy(base.id, base.error, base.hint)}
        className="field"
      />
    </FieldShell>
  )
}

export function TextArea({ value, onChange, placeholder, rows = 4, ...base }: Base & { value: string; onChange: (v: string) => void; placeholder?: string; rows?: number }) {
  return (
    <FieldShell {...base}>
      <textarea
        id={base.id}
        name={base.id}
        value={value}
        rows={rows}
        maxLength={2000}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-invalid={base.error ? true : undefined}
        aria-required={base.required || undefined}
        aria-describedby={describedBy(base.id, base.error, base.hint)}
        className="field resize-y"
      />
    </FieldShell>
  )
}

export function SelectField({
  value,
  onChange,
  options,
  placeholder = 'Select…',
  ...base
}: Base & { value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; placeholder?: string }) {
  return (
    <FieldShell {...base}>
      <select
        id={base.id}
        name={base.id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={base.error ? true : undefined}
        aria-required={base.required || undefined}
        aria-describedby={describedBy(base.id, base.error, base.hint)}
        className="field"
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldShell>
  )
}

export function Checkbox({ id, checked, onChange, children, error }: { id: string; checked: boolean; onChange: (v: boolean) => void; children: ReactNode; error?: string }) {
  return (
    <div>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-0.5 size-5 shrink-0 cursor-pointer appearance-none border-2 border-paper/50 bg-transparent checked:border-volt checked:bg-volt checked:bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2024%2024%22%20fill=%22none%22%20stroke=%22%23101010%22%20stroke-width=%224%22%3E%3Cpath%20d=%22M5%2013l4%204L19%207%22/%3E%3C/svg%3E')] bg-center bg-no-repeat"
        />
        <span className="text-sm leading-relaxed text-paper/80">{children}</span>
      </label>
      {error && (
        <p id={`${id}-error`} role="alert" className="ml-8 mt-2 text-sm text-[#ff8a7d]">
          {error}
        </p>
      )}
    </div>
  )
}
