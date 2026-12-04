const { onDocumentCreated, onDocumentUpdated } = require('firebase-functions/v2/firestore');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
initializeApp();
const db = getFirestore();
const stats = db.doc('stats/overview');

exports.countNewQuestion = onDocumentCreated('questions/{id}', async (event) => {
  const q = event.data.data();
  const inc = FieldValue.increment;
  await stats.set({ total: inc(1), male: inc(q.gender === 'male' ? 1 : 0), female: inc(q.gender === 'female' ? 1 : 0) }, { merge: true });
});

exports.countAnsweredQuestions = onDocumentUpdated('questions/{id}', async (event) => {
  const before = event.data.before.data();
  const after = event.data.after.data();
  const wasAnswered = !!before.reply;
  const isAnswered = !!after.reply;
  if (wasAnswered === isAnswered) return;
  await stats.set({ answered: FieldValue.increment(isAnswered ? 1 : -1) }, { merge: true });
});
