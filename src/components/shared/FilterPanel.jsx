import { RotateCcw } from 'lucide-react'
import Button from '../ui/Button'
import { Field, Input, Select } from '../ui/Form'

/**
 * Declarative filter fields.
 * fields: [{ key, label, type: 'select'|'text'|'date', options, placeholder }]
 */
export default function FilterPanel({ fields, values, onChange, onReset, compact = false }) {
  return (
    <div className="filter-panel">
      {fields.map((field) => {
        const id = `filter-${field.key}`
        const value = values[field.key] ?? ''
        if (field.type === 'select') {
          return (
            <Field key={field.key} label={field.label} htmlFor={id}>
              <Select id={id} value={value} onChange={(event) => onChange({ ...values, [field.key]: event.target.value })}>
                <option value="">{field.placeholder || 'All'}</option>
                {field.options.map((option) => {
                  const optionValue = typeof option === 'string' ? option : option.value
                  const optionLabel = typeof option === 'string' ? option : option.label
                  return (
                    <option key={optionValue} value={optionValue}>
                      {optionLabel}
                    </option>
                  )
                })}
              </Select>
            </Field>
          )
        }
        return (
          <Field key={field.key} label={field.label} htmlFor={id}>
            <Input
              id={id}
              type={field.type || 'text'}
              value={value}
              placeholder={field.placeholder}
              onChange={(event) => onChange({ ...values, [field.key]: event.target.value })}
            />
          </Field>
        )
      })}
      {onReset && (
        <Button size="sm" variant="ghost" icon={RotateCcw} onClick={onReset} style={compact ? { justifySelf: 'start' } : undefined}>
          Reset filters
        </Button>
      )}
    </div>
  )
}
