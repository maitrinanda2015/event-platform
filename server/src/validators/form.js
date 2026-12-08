import { z } from 'zod';
import {
  CHOICE_TYPES, EMAIL_FIELD_ID, FIELD_TYPES, LENGTH_RULE_TYPES, MAX_FILE_FIELDS, NAME_FIELD_ID,
} from '../../../shared/constants.js';
import { clientId, optionalText, requiredText } from './common.js';

const lengthRule = z.number().int().min(0).max(5000).nullable().default(null);
const numberRule = z.number().nullable().default(null);

const fieldSchema = z
  .object({
    id: clientId,
    label: requiredText('Label', 120),
    type: z.enum(Object.keys(FIELD_TYPES), 'Choose a field type'),
    required: z.boolean().default(false),
    placeholder: optionalText(120),
    options: z.array(requiredText('Option', 120)).max(50, 'Use at most 50 options').default([]),
    rules: z
      .object({ minLength: lengthRule, maxLength: lengthRule, min: numberRule, max: numberRule })
      .default({ minLength: null, maxLength: null, min: null, max: null }),
  })
  .superRefine((field, context) => {
    const fail = (path, message) => context.addIssue({ code: 'custom', path, message });
    const { minLength, maxLength, min, max } = field.rules;

    if (CHOICE_TYPES.includes(field.type)) {
      if (field.options.length === 0) fail(['options'], 'Add at least one option');
      if (new Set(field.options).size !== field.options.length) fail(['options'], 'Options must be different');
    }
    if (minLength !== null && maxLength !== null && minLength > maxLength) {
      fail(['rules', 'maxLength'], 'Maximum must not be below the minimum');
    }
    if (min !== null && max !== null && min > max) {
      fail(['rules', 'max'], 'Maximum must not be below the minimum');
    }
  })
  // Changing a field's type can leave settings from the old type behind. Drop them.
  .transform((field) => {
    const hasLength = LENGTH_RULE_TYPES.includes(field.type);
    const isNumber = field.type === 'number';
    return {
      ...field,
      options: CHOICE_TYPES.includes(field.type) ? field.options : [],
      rules: {
        minLength: hasLength ? field.rules.minLength : null,
        maxLength: hasLength ? field.rules.maxLength : null,
        min: isNumber ? field.rules.min : null,
        max: isNumber ? field.rules.max : null,
      },
    };
  });

const hasRequiredField = (fields, id, type) =>
  fields.some((field) => field.id === id && field.type === type && field.required);

export const formSchema = z.object({
  fields: z
    .array(fieldSchema)
    .max(50, 'Use at most 50 fields')
    .refine((fields) => new Set(fields.map((field) => field.id)).size === fields.length, 'Field identifiers must be unique')
    .refine(
      (fields) => fields.filter((field) => field.type === 'file').length <= MAX_FILE_FIELDS,
      `Use at most ${MAX_FILE_FIELDS} file upload fields`,
    )
    .refine(
      (fields) => hasRequiredField(fields, NAME_FIELD_ID, 'text') && hasRequiredField(fields, EMAIL_FIELD_ID, 'email'),
      'The name and email fields are always required',
    ),
});
