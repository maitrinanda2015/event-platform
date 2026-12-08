import { CHOICE_TYPES, MAX_FILE_FIELDS } from '@shared/constants';
import { newId } from '@/lib/format';

const NO_RULES = { minLength: null, maxLength: null, min: null, max: null };

export const createField = (preset) => ({
  id: newId(),
  label: '',
  type: 'text',
  required: false,
  placeholder: '',
  options: [],
  ...preset,
  rules: { ...NO_RULES, ...preset?.rules },
});

// One click adds these, so common questions need no setup.
export const FIELD_PRESETS = [
  { label: 'Phone', type: 'phone' },
  { label: 'College / university', type: 'text' },
  { label: 'Course / branch', type: 'text' },
  { label: 'Year of study', type: 'dropdown', options: ['1st year', '2nd year', '3rd year', '4th year', 'Postgraduate'] },
  { label: 'Company', type: 'text' },
  { label: 'Designation', type: 'text' },
  { label: 'Age', type: 'number', rules: { min: 1, max: 120 } },
  { label: 'Gender', type: 'radio', options: ['Female', 'Male', 'Non-binary', 'Prefer not to say'] },
  { label: 'Address', type: 'textarea' },
];

export function validateForm({ fields }) {
  const errors = {};
  fields.forEach((field, index) => {
    const path = `fields.${index}`;
    if (!field.label.trim()) errors[`${path}.label`] = 'Label is required';
    if (CHOICE_TYPES.includes(field.type)) {
      const options = field.options.map((option) => option.trim());
      if (options.length === 0) errors[`${path}.options`] = 'Add at least one option';
      else if (options.includes('')) errors[`${path}.options`] = 'Fill in or remove empty options';
      else if (new Set(options).size !== options.length) errors[`${path}.options`] = 'Options must be different';
    }
    const { minLength, maxLength, min, max } = field.rules;
    if (minLength !== null && maxLength !== null && minLength > maxLength) errors[`${path}.rules.maxLength`] = 'Must not be below the minimum';
    if (min !== null && max !== null && min > max) errors[`${path}.rules.max`] = 'Must not be below the minimum';
  });
  if (fields.filter(({ type }) => type === 'file').length > MAX_FILE_FIELDS) {
    errors.fields = `Use at most ${MAX_FILE_FIELDS} file upload fields`;
  }
  return errors;
}
