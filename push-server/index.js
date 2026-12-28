/* Sends a push notification to a friend's phone when someone nudges them in Vibe Lounge.
   The game writes a document to "nudges"; this function looks up the friend's saved
   subscription in "push" and sends the notification, even if their game is closed. */
const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const { defineSecret } = require('firebase-functions/params');
const admin = require('firebase-admin');
const webpush = require('web-push');

admin.initializeApp();
const VAPID_PRIVATE = defineSecret('VAPID_PRIVATE');
const VAPID_PUBLIC = 'BMWgkbMVpfHms2V39H0H1zPBJwJ9vuOLXc6tK09f2ocNdaBbGdMJi5dxSbSdZn3hSW2_zFU5JP3BnrcDZaBCyu0';

exports.sendNudge = onDocumentCreated({ document: 'nudges/{id}', secrets: [VAPID_PRIVATE] }, async (event) => {
  const n = event.data && event.data.data();
  if (!n || !n.toUid) return;
  const ref = admin.firestore().collection('push').doc(String(n.toUid));
  const snap = await ref.get();
  if (!snap.exists || !snap.data().sub) return event.data.ref.delete();
  webpush.setVapidDetails('mailto:Jaymikeproductions@gmail.com', VAPID_PUBLIC, VAPID_PRIVATE.value());
  const from = String(n.from || 'A friend').slice(0, 14);
  try {
    await webpush.sendNotification(snap.data().sub, JSON.stringify({
      title: from + ' nudged you 👋',
      body: 'Come hang out in Vibe Lounge!',
      tag: 'nudge',
      url: 'https://yookmodder-source.github.io/Vibe-lounge/'
    }));
  } catch (e) {
    if (e.statusCode === 404 || e.statusCode === 410) await ref.delete();
  }
  await event.data.ref.delete();
});
