import { Router } from 'express';
import * as events from '../controllers/eventController.js';
import * as participants from '../controllers/participantController.js';
import { loadOwnEvent, requireOrganization } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { eventDetailsSchema, statusSchema, ticketSettingsSchema } from '../validators/event.js';
import { formSchema } from '../validators/form.js';
import { landingPageSchema } from '../validators/landingPage.js';

export const eventRoutes = Router();

eventRoutes.use(requireOrganization);

eventRoutes.get('/', events.listEvents);
eventRoutes.post('/', validateBody(eventDetailsSchema), events.create);

// Everything below works on one event, so ownership is checked once, here.
eventRoutes.use('/:eventId', loadOwnEvent);

eventRoutes.get('/:eventId', events.getEvent);
eventRoutes.put('/:eventId/details', validateBody(eventDetailsSchema), events.updateDetails);
eventRoutes.put('/:eventId/landing-page', validateBody(landingPageSchema), events.updateLandingPage);
eventRoutes.put('/:eventId/form', validateBody(formSchema), events.updateForm);
eventRoutes.put('/:eventId/tickets', validateBody(ticketSettingsSchema), events.updateTicketSettings);
eventRoutes.post('/:eventId/status', validateBody(statusSchema), events.updateStatus);
eventRoutes.delete('/:eventId', events.remove);

eventRoutes.get('/:eventId/daily-registrations', participants.getDailyCounts);
eventRoutes.get('/:eventId/registrations', participants.list);
eventRoutes.get('/:eventId/registrations/export', participants.exportCsv);
eventRoutes.get('/:eventId/registrations/:id', participants.getOne);
eventRoutes.get('/:eventId/registrations/:id/files/:fieldId', participants.downloadFile);
