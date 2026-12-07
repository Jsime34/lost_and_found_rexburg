# Rexburg Lost & Found

A website that helps students find things they lost on the BYU-Idaho campus in Rexburg, Idaho.
Lost & found employees log each item that is turned in. Students search with filters, see where
the item is and how long it will be kept, and request it, for themselves or for a friend.

**Live site:** https://rexburg-lost-and-found.web.app

> Class project (software development, Fall 2026). It uses the real campus lost & found
> (BYU-Idaho Lost and Found, Rigby Hall 144) as its example, but it is **not** an official
> BYU-Idaho service.

## The problem

- People often can't find their things after losing them, because they don't know where to look.
- A lost & found can't easily prove who took an item home, so items can be stolen by someone
  who only read the description.

## Features

The 7 features we promised in our project submission, all built and live:

| # | Feature | Where to find it |
|---|---|---|
| 1 | **Search and filter** by text, brand, category, color and location, newest or oldest first | Found Items |
| 2 | Employees **add and remove items** (and mark them as donated) | Employees → Record Found Item, All Items |
| 3 | **Time counter:** how long an item has been there and how many days are left before it's donated | every item card |
| 4 | **Map** of the lost & found, with its hours and the items kept there | Map |
| 5 | **Request an item for a friend** (the friend picks it up) | "This Might Be Mine" on an item |
| 6 | **Record of who picked up** each item, which can't be edited later | Employees → Claims to Review, Pickup Log |
| 7 | **Photos** of items | Employees → Record Found Item; shown on the cards |

Extras: lost reports with possible matches for employees, private details only employees can
see, a "My Requests" page for students, and searches you can share as a link.

## How to use it

**Students**
1. Open **Found Items** and filter by what you lost (for example *Water Bottle*, *Green*).
2. Found it? Click **This Might Be Mine**, sign in with your Google account, and describe the
   item so the desk can tell it's yours. Tick **This is for a friend** if someone else will
   pick it up.
3. Check **My Requests** to see if your request was approved, then pick the item up at the desk.
4. Can't find it? Use **Report Lost Item**, so employees can watch for it.

**Lost & found employees**
1. Open **Employees** and log in with an employee account.
2. **Record Found Item:** type, color, brand, a photo, and *private details* (something only the
   owner would know, like a sticker or what's inside). Private details are never shown to the public.
3. **Claims to Review:** compare each claim with the private details, then **Approve** or **Reject**.
4. When someone comes to the desk, **Record Pickup**: their name and the last 4 characters of
   their ID. The item leaves the search and is added to the **Pickup Log**.
5. **All Items:** remove an item, or mark it as donated when its hold period is over.

## Built with

Basic web technology, so it fits a 101-level class:

- **HTML, CSS and plain JavaScript:** no frameworks or build tools
- **Firebase** (free Spark plan):
  - **Firestore** database, protected by security rules (`firestore.rules`)
  - **Authentication:** Google sign-in for students; employee accounts for the desk
  - **Hosting** for the live site
- **Leaflet + OpenStreetMap** for the map
- **nginx in Docker,** as another way to serve the site
- **Git + GitHub**, VS Code with Live Server

## Privacy and security

- **What's stored:**
  - claims: the student's Google name and email, and a friend's name and contact if given
  - lost reports: the email the student types
  - pickups: the name and **only the last 4 characters** of an ID, never the full number
- **Who can see it:** only lost & found employees. Students can only see their own requests.
- **Who can change it:** only employees can add, change or remove items and record pickups.
  The pickup log can't be edited or deleted from the website.
- All of this is enforced by the Firestore **security rules**, which Firebase checks on every
  read and write. The website's code can't skip them.
- The Firebase settings in `public/js/firebase.js` (including the "API key") are meant to be
  public; they only identify the project. The security rules protect the data.

## Project files

```
public/              the website (what Firebase Hosting serves)
  index.html         the whole site: one page with sections the menu shows and hides
  styles.css         the look
  script.js          the main code
  js/                one file per part: firebase, time counter, map, locations,
                     employee item tools (photos, remove), claims and pickups
firestore.rules      database security rules
docs/DATA.md         every collection and field, and who can read or write it
docs/locations.md    the real lost & found desk (address, hours, hold period)
MASTER_PLAN.md       our team plan: roles, tasks, timeline
Dockerfile, nginx.conf, docker-compose.yml   the nginx container
```

## How to run it

1. Open this folder in VS Code.
2. Install and use the **Live Server** extension to run the website.
3. Live Server connects to the real Firebase database, so use obviously fake test data and remove it when you are finished.
4. Deploy only from the up-to-date `main` branch with:

   ```text
   firebase deploy
   ```

## Run it in an nginx container (Docker)

The site can also run in an **nginx** container. Firebase Hosting is still our live site; the
container is another way to serve the same `public/` folder (locally or on any server).

You need Docker (Docker Desktop on Windows/Mac, or Docker inside WSL). From this folder:

```text
docker compose up --build
```

Then open **http://localhost:8080**. Stop it with `Ctrl + C`, or `docker compose down` if you
started it in the background (`docker compose up --build -d`).

- The container still uses the **real** Firebase database and login, same as Live Server.
- Use `localhost` in the address (Firebase allows sign-in from `localhost`).
- After changing files in `public/`, run `docker compose up --build` again to rebuild.
- Files: `Dockerfile` (builds the image), `nginx.conf` (nginx settings: caching, security
  headers, hides `.git`), `docker-compose.yml` (port 8080), `.dockerignore`.

## Team

| Person | Built |
|---|---|
| **Evan** (Jared Evan Jenson) | Search, filters and sorting, item cards with the time counter, lost reports and possible matches, Firebase Hosting setup |
| **Trevor** Beckstrand | First page layout and styles, the Record Found Item form (brand, color), sample items, first security rules, hero photo |
| **Braden** Griffiths | Design, the real lost & found location, the map, mobile fixes |
| **Jaime** Gutierrez Zevallos | Coordination and the plan, Firebase setup, security rules, Google sign-in and employee login, claims (incl. for a friend), approve/reject, pickups and the pickup log, time counter helpers, photos and removing items, the nginx container |
