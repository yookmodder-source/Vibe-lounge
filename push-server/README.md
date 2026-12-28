# Vibe Lounge nudges (push server)

This small Firebase function delivers nudges to friends' phones when the game is closed.
The game itself already asks for notification permission and saves each player's
push subscription. Only this one-time setup is needed to turn on nudges to closed apps.

1. In the Firebase console for `vibe-lounge-7eacb`, switch the project to the Blaze
   (pay as you go) plan. Small use stays inside the free allowance.
2. Install the Firebase CLI and sign in: `npm i -g firebase-tools` then `firebase login`.
3. From this folder: `firebase use vibe-lounge-7eacb`, then
   `firebase functions:secrets:set VAPID_PRIVATE` and paste the private key you were given.
4. Deploy: `firebase deploy --only functions --source .`
5. Add these to your Firestore rules:

```
match /push/{uid} { allow read: if false; allow write: if request.auth != null && request.auth.uid == uid; }
match /nudges/{id} { allow create: if request.auth != null; allow read, update, delete: if false; }
```
