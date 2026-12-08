# Marquee

An event management and registration platform. Organizations sign up, create events, build a public page for each event without code, collect free registrations and manage participants from a dashboard.

- **Live demo:** https://event-platform-clle.onrender.com (example event: [/event/techfest-2027](https://event-platform-clle.onrender.com/event/techfest-2027)). It runs on a free plan, so the first visit can take about a minute.
- **Demo video:** _add your video link_

## Tech stack

| Part | Choice | Why |
| --- | --- | --- |
| Database | MongoDB with Mongoose | Every event has its own page sections and form fields. These are nested lists of different shapes that are always read together, which fits a document better than many joined tables. |
| API | Node.js, Express 5 | Same language as the client, so both run the same form validation code. Express 5 passes errors from async handlers to one error handler. |
| Client | React 19, Vite, React Router, TanStack Query | The builders are highly interactive. TanStack Query handles caching, loading and error states. |
| Styling | Tailwind CSS 4 | Container queries let the event page adapt to the preview pane as well as to a phone. |
| Validation | Zod (API), shared rules (registration form) | Unknown fields are dropped and every error names its field. |
| Sign-in | JWT in an httpOnly cookie, bcrypt | Page scripts cannot read the token. |
| Email | Nodemailer | Works with any SMTP provider. Without one, emails are saved as files. |
| Files | Local disk | No extra account needed to run the project. |

## Run it locally

You need Node.js 20.19 or newer and MongoDB running on your machine (or an Atlas connection string).

```bash
npm install
cp server/.env.example server/.env
```

Open `server/.env` and set `JWT_SECRET` to a long random value:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Then:

```bash
npm run seed   # admin, demo organization, three events, 48 participants
npm run dev    # API on :5000, site on http://localhost:5173
```

### Test accounts (created by the seed)

| Role | Address | Email | Password |
| --- | --- | --- | --- |
| Organization | `/login` | `demo@marquee.test` | `Demo@12345` |
| Platform admin | `/admin/login` | `admin@marquee.test` | `Admin@12345` |

The organization account also works on the live demo. The live admin password is different and is shared privately with reviewers.

The seed prints the address of a published example event. Running it again resets the demo organization and leaves others alone.

### Other commands

| Command | What it does |
| --- | --- |
| `npm test` | API tests against a separate `marquee_test` database, which is deleted afterwards |
| `npm run lint` | ESLint over client, server and shared code |
| `npm run build` then `npm start` | Production build, served with the API on one port |

### Email

With `SMTP_HOST` empty, each confirmation email is saved to `server/storage/outbox` as an HTML file you can open. To send real email, fill in the `SMTP_*` values, for example from a Mailtrap sandbox.

## Project structure

```
shared/             Rules used by both sides: field types, sections, form validation
server/src/
  routes/           URLs and which checks run before each handler
  middleware/       Sign-in, event ownership, validation, uploads, rate limits, errors
  validators/       Zod schemas for request bodies
  controllers/      Read the request, call a service, send the response
  services/         Business logic: events, seats, registrations, participants, email, files
  models/           Mongoose schemas and indexes
client/src/
  pages/            One file per screen; pages/editor holds the five setup steps
  components/       landing (public page), builder, event, participants, ui
  hooks/, lib/      Data fetching, drafts, formatting, theme
```

## Database design

```mermaid
erDiagram
    ORGANIZATION ||--o{ EVENT : owns
    ORGANIZATION ||--o{ REGISTRATION : "receives (copied id)"
    EVENT ||--o{ REGISTRATION : has
    EVENT ||--|{ TICKET : embeds
    EVENT ||--|{ FORM_FIELD : embeds
    EVENT ||--|| LANDING_PAGE : embeds
    LANDING_PAGE ||--o{ SECTION : embeds
    REGISTRATION ||--|{ ANSWER : embeds

    ORGANIZATION {
        ObjectId _id
        string name
        string email UK
        string phone
        string passwordHash
        string logo
        string description
        boolean isActive
    }
    EVENT {
        ObjectId _id
        ObjectId organization FK
        string slug UK
        string name
        date startsAt
        date endsAt
        string timezone
        string mode "offline or online"
        string status "draft, published or cancelled"
        boolean registrationClosed
        date registrationOpensAt
        date registrationClosesAt
        number maxRegistrations "null for no limit"
        number registeredCount
        number seatRevision
        date takenDownAt
    }
    TICKET {
        ObjectId _id
        string name
        number quantity
        number registeredCount
    }
    FORM_FIELD {
        string id
        string label
        string type
        boolean required
        array options
        object rules
    }
    LANDING_PAGE {
        string template
        object theme
        object hero
    }
    SECTION {
        string id
        string type
        string title
        object content "shape depends on type"
    }
    REGISTRATION {
        ObjectId _id
        string registrationId UK
        ObjectId event FK
        ObjectId organization FK
        object ticket "id and name"
        object participant "name, email, phone"
        string emailStatus
    }
    ANSWER {
        string fieldId
        string label
        string type
        mixed value
    }
    ADMIN {
        ObjectId _id
        string email UK
        string passwordHash
    }
```

**Why registrations are a separate collection.** An event can have thousands, and they are searched, filtered and paged. Tickets, form fields and sections are few and always loaded with their event, so they are embedded.

**Seats cannot be oversold.** `reserveSeat` in [server/src/services/seats.js](server/src/services/seats.js) checks every condition and adds one to both counters in a single update. MongoDB applies an update to one document atomically, so of two people racing for the last seat only one update matches. This is the main reason tickets are embedded, and it needs no replica set or transaction.

**Editing tickets during registration is safe.** Every seat change raises `seatRevision`. A ticket edit only saves if the revision is the one it read, and retries otherwise.

**Answers copy the question.** Each answer stores the field's label and type, so old registrations stay readable after the form changes. The CSV export keeps columns for removed fields.

**Indexes.** Unique: organization email, event slug, registration ID, and event + participant email (one registration per person). For lists: event + date, organization + date.

## Security

- **Ownership on the server.** Every `/api/events/:eventId` route passes through `loadOwnEvent`, which looks the event up by id and signed-in organization. Other organizations get a 404. Tests cover every such route.
- **Passwords** are hashed with bcrypt and excluded from queries by default.
- **Sessions** are httpOnly, `sameSite=lax` cookies, separate for organizations and admins. The account is loaded on each request, so deactivating an organization takes effect at once.
- **Input** is validated on the server for every write. Links must be http(s) and images must come from the app's own uploads.
- **Uploads** are identified by their content, not their name. Files from participants are stored outside the public folder, and only the organizer can download them.
- **CSV cells** that a spreadsheet would run as a formula are neutralized.
- Rate limits on login and registration, and security headers through Helmet.

## API overview

| Method and path | Purpose |
| --- | --- |
| `POST /api/auth/signup`, `/login`, `/logout` | Organization account |
| `GET`, `PUT /api/auth/me` | Organization profile |
| `GET /api/dashboard` | Totals, upcoming and past events, recent registrations |
| `GET`, `POST /api/events` | List and create events |
| `GET`, `DELETE /api/events/:eventId` | Read and delete one event |
| `PUT /api/events/:eventId/details`, `/landing-page`, `/form`, `/tickets` | Save one step of the editor |
| `POST /api/events/:eventId/status` | `publish`, `unpublish`, `close`, `reopen` or `cancel` |
| `GET /api/events/:eventId/daily-registrations` | Data for the chart |
| `GET /api/events/:eventId/registrations` | Search, filter and page participants |
| `GET /api/events/:eventId/registrations/export` | CSV with the same filters |
| `GET /api/events/:eventId/registrations/:id` | One participant; `/files/:fieldId` downloads a file |
| `POST /api/uploads` | Upload an image |
| `GET /api/public/events/:slug` | Public event page |
| `POST /api/public/events/:slug/registrations` | Register |
| `GET /api/public/events/:slug/registrations/:registrationId` | Confirmation page |
| `/api/admin/*` | Admin login, totals, organizations, events |

Errors look like `{ "message": "...", "fields": { "email": "..." } }`.

## Features

**Core modules 1 to 9 are complete.**

**Bonus features built**

- Admin panel with a separate login: all organizations and events, activate or deactivate, take down or restore
- Three page templates
- Drag-and-drop for sections and form fields, also by keyboard and with up/down buttons
- Photo gallery and promotional video (as page sections)
- File upload fields
- Length and number range rules
- Downloadable ticket with a QR code
- Registrations-over-time chart
- API tests

**Skipped**

- Email verification and password reset
- Emailing participants when an event changes or is cancelled
- Check-in by scanning the QR code. The code opens the registration's confirmation page.
- Cancelling a single registration
- A button for visitors to report an event. The admin finds events in the list.

**Known issues**

- Uploads are on the server's disk. Hosts with a temporary disk, such as Render's free plan, lose them on restart. Set `STORAGE_DIR` to a persistent disk, or replace `services/storage.js` with a Cloudinary or S3 version.
- Replaced images are not deleted from disk.
- A confirmation email that fails is marked as failed in the participant's details but is not retried.
- The admin lists load all rows at once, which is fine for hundreds but not for many thousands.

## Assumptions

- An organization has one login. There are no team members or roles.
- An event takes place on one day, because the brief lists one date with a start and an end time.
- Times are entered in the organizer's time zone and always shown in it.
- Full name and email are on every form. The confirmation email, search and duplicate check need them. Their labels can be changed.
- One email address can register once per event, for one ticket.
- The public link follows the event name until the first publish and then stays fixed, so shared links keep working.
- A ticket category that already has registrations cannot be removed or reduced below that number.
- The event limit is optional. Without it, the ticket quantities are the limit.
- Cancelled events stay visible with a notice, so people with the link find out. Cancelling is final.
- An online event's meeting link is shown only to people who registered.

## Deployment

One service runs everything, because the API also serves the built client. On Render or Railway:

- Build command: `npm install --include=dev && npm run build`
- Start command: `npm start`
- Environment: `NODE_ENV=production`, `MONGODB_URI` (Atlas), `JWT_SECRET`, `CLIENT_URL` (the public https address), and the `SMTP_*` values. Choose your own `ADMIN_PASSWORD` before seeding a public site.
