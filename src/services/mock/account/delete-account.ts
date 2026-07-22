import { db } from '../db';
import { resumeDb } from '../resume-db';
import { analysisDb } from '../analysis-db';
import { atsDb } from '../ats-db';
import { bookmarksDb } from '../bookmarks-db';
import { interviewDb } from '../interview-db';
import { feedbackDb } from '../feedback-db';
import { learningDb } from '../learning-db';
import { notificationsDb } from '../notifications-db';
import { notificationStateDb } from '../notification-state-db';
import { settingsDb } from '../settings-db';

/**
 * Permanently deletes a user's account and every record they own, across
 * every store the app writes to. Extracted from the handler so it can be unit
 * tested directly against fake-indexeddb without going through MSW — this is
 * the one operation in the app where a mistake would be unrecoverable, so it's
 * worth the extra confidence.
 */
export async function deleteUserAccount(userId: string): Promise<void> {
  const resumes = await resumeDb.listByUser(userId);
  for (const resume of resumes) {
    await resumeDb.remove(resume);
    await Promise.all(
      resume.versions.flatMap((v) => [analysisDb.remove(v.id), atsDb.remove(v.id)]),
    );
  }

  const bookmarks = await bookmarksDb.listByUser(userId);
  await Promise.all(bookmarks.map((b) => bookmarksDb.remove(b.id)));

  const interviews = await interviewDb.listByUser(userId);
  await Promise.all(
    interviews.flatMap((session) => [
      interviewDb.remove(session.id),
      feedbackDb.remove(session.id),
    ]),
  );

  await Promise.all([
    learningDb.remove(userId),
    notificationsDb.removeAllForUser(userId),
    notificationStateDb.remove(userId),
    settingsDb.remove(userId),
  ]);

  db.remove(userId);
}
