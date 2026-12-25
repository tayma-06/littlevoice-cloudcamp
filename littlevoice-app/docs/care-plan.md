# Practice plans and sharing

Use fictional information for this local demonstration. A browser profile with a caregiver PIN represents one adult account. To try both roles, open a second browser profile on the same computer at the same LittleVoice server address. Give that profile its own PIN.

## Set a goal

In the caregiver area, open **Care plan → Goal**. Enter a skill, starting point, target and review date. Choose one or more activities, a starting cue, the current level and an approved maximum. Saving replaces this child's active goal and starts a new review period. The caregiver can edit or clear it at any time.

Child mode receives only an activity, level and cue. With multiple activities selected, choose which one comes first when practice counts are equal. The planner favors activities used least today, then familiar ones from the preceding week. Days follow Bangladesh time. Skipping an activity does not count against the child.

Under **Review**, mark an attempt as ready for more only after observing it. The planner offers an explicit one-level increase after three distinct attempts at the current level have this mark. These attempts must belong to an approved exercise and fall within the current review period. The planner never raises the level by itself. The three-attempt rule is a demonstration setting with no clinical validation.

## Get plan suggestions

Choose **Suggest next steps** under **Goal**. Suggestions use adult reviews recorded at the current level since the last plan change.

| Evidence | Suggestion |
| --- | --- |
| Three attempts marked ready for more | Offer less help, or move up one level within the approved maximum |
| The last three reviewed attempts not marked ready | Offer more help, or go back one level |
| One activity chosen five times | Add a related activity |
| The review date has passed | Set a new date two weeks ahead |

Select **Approve** to apply one. The server checks the evidence again first. Every change starts a new review period.

**Overview** shows eight weeks of participation, answering methods, cues and reviews. An invited adult sees totals for shared attempts only.

## Share selected records

1. In **Settings**, enable **Care team invitations** and save permissions. To collect practice attempts, separately enable practice history.
2. In **Care plan → Sharing**, choose a role and nickname. Permission to hear recordings is optional and requires recording, storage and practice history to be enabled.
3. Create an invitation. Give the single-use code privately to the intended person. It expires in 24 hours. This local demo trusts whoever has the code and a separate PIN-protected account. It does not verify professional credentials.
4. The invited person enters the code under **Care plan → Sharing**, accepts it and chooses the shared child in **Care team roster**. Each child's card shows how many shared attempts await review and the goal review date.
5. Under **Review** or **Notes**, tick a recipient for each record to share. A practice attempt includes the caregiver's observation and the saved clip only if the invitation allows playback. Clear a tick to stop sharing that record. Use **Refresh** to see changes from the other account.
6. **Download report** creates a UTF-8 text file. Keep it private. The report separates app activity, caregiver observations and therapist feedback. Only the owning account can see speech dictionary review totals. Audio and speech examples are excluded.

The therapist and additional caregiver roles can see the nickname and current goal, assign or adjust the plan, view selected notes and attempts, and add feedback. Other invited adults cannot read one another's notes or reviews. The owning caregiver controls access and sees all feedback. Access to this workspace does not grant access to other profiles, the speech dictionary, PIN settings or the child's AAC board.

## Revoke and delete

Use **Sharing → Revoke** for one invitation, or disable care team invitations in **Settings** for all recipients. Existing shared records are removed from the recipient's next view. Previously opened information and downloaded files cannot be recalled. A new invitation starts with no selected records.

Use **Review → Delete clip** to remove an individual saved practice recording. Removing an attempt also removes its reviews and sharing selections. Turning off history deletes stored attempts. Notes can be deleted separately. Revocation leaves the current goal and feedback with the family. Deleting the child removes the goal, notes, attempts, reviews, access records and child-specific access log.

## Implementation

All routes below use JSON POST under `/api/care/` and require the current caregiver unlock. For an invited user, `access` is an account-bound grant ID from the roster. Each request rechecks that grant and the child's consent. An omitted grant refers only to the caller's own active child. Audio is requested separately and never included in a history snapshot.

| Operation | Routes |
| --- | --- |
| View the workspace and roster | `view` |
| Manage invitations | `invite`, `accept`, `revoke` |
| Select a record per recipient | `share` |
| Plan practice | `goal`, `advance`, `propose`, `apply`, `clear` |
| Review an attempt | `review`, `audio`, `remove-audio` |
| Manage observations | `note`, `remove-note` |

Invitation codes are stored as digests. The local installation key protects goal text, invitation labels, notes, feedback and recordings. The care access log retains up to 500 actions per child and excludes note content, audio and invitation secrets. Run `node --test server/care.test.mjs` for permission and planner checks. The browser test `e2e/care.spec.ts` exercises both roles and checks the downloaded report on a phone-sized viewport.
