# Firebase Hosting — Better Book Club

Firebase project: `better-book-club`

The BBC website is a static HTML/CSS/JavaScript site in the repository root. Firebase Hosting serves that root directly; Supabase remains the backend for authentication, database records, catalogue and admin workflows.

## First local deployment

1. Pull the `task-003/immersive-homepage-redesign` branch in VS Code.
2. Open a terminal in the repository root.
3. Install the Firebase CLI if it is not already installed:
   `npm install -g firebase-tools`
4. Sign in with the Google account that owns the Firebase project:
   `firebase login`
5. Confirm the selected project:
   `firebase projects:list`
   The configured default project should be `better-book-club`.
6. Preview locally before publishing:
   `firebase emulators:start --only hosting`
   If the Hosting emulator is not installed, run `firebase emulators:exec --only hosting "echo Hosting emulator ready"` once or use `firebase serve --only hosting` with a compatible CLI version.
7. Deploy only Hosting when the founder explicitly approves:
   `firebase deploy --only hosting`

Firebase Hosting will provide the project's default `web.app` and `firebaseapp.com` addresses after the first successful Hosting deployment.

## Important boundaries

- This configuration does not deploy anything by itself.
- It does not enable billing or upgrade the Firebase plan.
- It does not deploy Supabase functions or migrations.
- Supabase remains the source of truth for BBC data and admin access.
- Do not add service-role keys, service-account JSON files, private keys or other secrets to this repository.
- The `supabase/` and `research/` directories and Markdown project notes are excluded from the public Hosting upload.
- Do not deploy until the founder has reviewed the local preview and explicitly approved the first deployment.
