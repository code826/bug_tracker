import { PROGRESS_STAGES, SEVERITIES } from './constants';

export function validateBugForm(values) {
  const errors = {};

  if (!values.title?.trim()) {
    errors.title = 'Title is required.';
  } else if (values.title.trim().length < 3) {
    errors.title = 'Title must be at least 3 characters.';
  } else if (values.title.trim().length > 160) {
    errors.title = 'Title must be 160 characters or less.';
  }

  if (!SEVERITIES.includes(values.severity)) {
    errors.severity = 'Choose a valid severity.';
  }

  if (!PROGRESS_STAGES.includes(values.progress)) {
    errors.progress = 'Choose a valid progress stage.';
  }

  if (!values.reporterName?.trim()) {
    errors.reporterName = 'Reporter name is required.';
  }

  if (values.estimatedFixHours === '' || values.estimatedFixHours === null || values.estimatedFixHours === undefined) {
    errors.estimatedFixHours = 'Estimate is required.';
  } else if (!Number.isFinite(Number(values.estimatedFixHours))) {
    errors.estimatedFixHours = 'Estimate must be a number.';
  } else if (Number(values.estimatedFixHours) < 0) {
    errors.estimatedFixHours = 'Estimate cannot be negative.';
  }

  if (!values.dateReported) {
    errors.dateReported = 'Report date is required.';
  } else if (Number.isNaN(new Date(values.dateReported).getTime())) {
    errors.dateReported = 'Choose a valid report date.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
