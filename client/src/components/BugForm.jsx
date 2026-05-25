import React from 'react';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { SEVERITIES, PROGRESS_STAGES } from '../lib/constants';
import { cn, sanitizeBugFormValues, toDateInputValue } from '../lib/formatters';
import { validateBugForm } from '../lib/validation';

export function BugForm({
  mode,
  initialValues,
  onSubmit,
  onCancel,
  isSaving,
  submitLabel,
  serverError,
}) {
  const [values, setValues] = React.useState(() => normalizeInitialValues(initialValues));
  const [errors, setErrors] = React.useState({});
  const [touched, setTouched] = React.useState({});

  React.useEffect(() => {
    setValues(normalizeInitialValues(initialValues));
    setErrors({});
    setTouched({});
  }, [initialValues]);

  function normalizeInitialValues(source) {
    return {
      title: source?.title || '',
      severity: source?.severity || 'Medium',
      progress: source?.progress || 'Not Started',
      reporterName: source?.reporterName || '',
      estimatedFixHours:
        source?.estimatedFixHours === 0 || source?.estimatedFixHours ? String(source.estimatedFixHours) : '',
      dateReported: source?.dateReported ? toDateInputValue(source.dateReported) : toDateInputValue(new Date()),
    };
  }

  function handleFieldChange(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
    if (touched[field]) {
      const next = validateBugForm({ ...values, [field]: value });
      setErrors(next.errors);
    }
  }

  function handleBlur(field) {
    setTouched((current) => ({ ...current, [field]: true }));
    const next = validateBugForm(values);
    setErrors(next.errors);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const validation = validateBugForm(values);
    setErrors(validation.errors);
    setTouched({
      title: true,
      severity: true,
      progress: true,
      reporterName: true,
      estimatedFixHours: true,
      dateReported: true,
    });
    if (!validation.valid) {
      return;
    }
    onSubmit(sanitizeBugFormValues(values));
  }

  function fieldError(field) {
    return (
      <span className={cn('field-error', errors[field] ? '' : 'field-error-empty')} aria-live="polite">
        {errors[field] || 'No error'}
      </span>
    );
  }

  return (
    <Card className="form-card">
      <form className="bug-form" onSubmit={handleSubmit}>
        {serverError ? <div className="form-banner error">{serverError.message}</div> : null}
        <div className="form-grid">
          <label className="field field-span-2">
            <span className="field-label">Title</span>
            <input
              className={cn('input', errors.title ? 'input-error' : '')}
              value={values.title}
              onChange={(event) => handleFieldChange('title', event.target.value)}
              onBlur={() => handleBlur('title')}
              placeholder="Login form crashes on slow connections"
              maxLength={160}
            />
            {fieldError('title')}
          </label>

          <label className="field">
            <span className="field-label">Severity</span>
            <select
              className={cn('select', errors.severity ? 'input-error' : '')}
              value={values.severity}
              onChange={(event) => handleFieldChange('severity', event.target.value)}
              onBlur={() => handleBlur('severity')}
            >
              {SEVERITIES.map((severity) => (
                <option key={severity} value={severity}>
                  {severity}
                </option>
              ))}
            </select>
            {fieldError('severity')}
          </label>

          <label className="field">
            <span className="field-label">Progress</span>
            <select
              className={cn('select', errors.progress ? 'input-error' : '')}
              value={values.progress}
              onChange={(event) => handleFieldChange('progress', event.target.value)}
              onBlur={() => handleBlur('progress')}
            >
              {PROGRESS_STAGES.map((progress) => (
                <option key={progress} value={progress}>
                  {progress}
                </option>
              ))}
            </select>
            {fieldError('progress')}
          </label>

          <label className="field field-span-2">
            <span className="field-label">Reporter name</span>
            <input
              className={cn('input', errors.reporterName ? 'input-error' : '')}
              value={values.reporterName}
              onChange={(event) => handleFieldChange('reporterName', event.target.value)}
              onBlur={() => handleBlur('reporterName')}
              placeholder="Jane Doe"
            />
            {fieldError('reporterName')}
          </label>

          <label className="field">
            <span className="field-label">Estimated fix hours</span>
            <input
              className={cn('input', errors.estimatedFixHours ? 'input-error' : '')}
              type="number"
              min="0"
              step="0.5"
              value={values.estimatedFixHours}
              onChange={(event) => handleFieldChange('estimatedFixHours', event.target.value)}
              onBlur={() => handleBlur('estimatedFixHours')}
              placeholder="6"
            />
            {fieldError('estimatedFixHours')}
          </label>

          <label className="field">
            <span className="field-label">Date reported</span>
            <input
              className={cn('input', errors.dateReported ? 'input-error' : '')}
              type="date"
              value={values.dateReported}
              onChange={(event) => handleFieldChange('dateReported', event.target.value)}
              onBlur={() => handleBlur('dateReported')}
            />
            {fieldError('dateReported')}
          </label>
        </div>

        <div className="form-actions">
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? 'Saving...' : submitLabel}
          </Button>
        </div>
      </form>
    </Card>
  );
}
