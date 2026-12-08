import { z } from 'zod';

// The form is sent as multipart/form-data because it may carry files, so answers arrive as a JSON string.
const answers = z
  .string('Fill in the form')
  .transform((text, context) => {
    try {
      return JSON.parse(text);
    } catch {
      context.addIssue({ code: 'custom', message: 'The form could not be read' });
      return z.NEVER;
    }
  })
  .pipe(z.record(z.string(), z.union([z.string(), z.array(z.string())], 'This answer is not valid')));

export const submissionSchema = z.object({
  ticketId: z.string('Choose a ticket').min(1, 'Choose a ticket'),
  answers,
});
