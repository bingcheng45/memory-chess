# Pro waitlist: reading and deleting addresses

The Pro row on the progress page (`src/components/dashboard/DashboardProInterest.tsx`) asks players with 10 or more rounds whether they want one email when Memory Chess Pro opens. The address goes to `POST /api/pro-waitlist`, which appends it to its own tab, `Pro waitlist`, in the same Google spreadsheet as the contact form. No new service or account was added.

The promise shown under the field is: "We will email you once, when Pro opens. Nothing else. Delete on request." The privacy policy says the same in its "Information you give us" list. Keep both true.

## Where the addresses are

- The spreadsheet is the one `GOOGLE_SHEET_ID` names, the same one that holds contact messages. Tab `Pro waitlist`.
- The server creates the tab, with a header row, on the first signup. No manual sheet step.
- A signup is one row: A is the time in UTC (an ISO text, not a date cell), B is the address. Row 1 is the header (`Signed up (UTC)`, `Email`).
- Contact messages stay in `Sheet1`. Rows there with `pro_waitlist` in column D are leftovers from the 2026-12-19 test, from before the tab existed. Delete them by hand.

## Read the list

1. Open the sheet and select `Pro waitlist`.
2. The same address can appear more than once, because a player can sign up on two devices or after Safari clears storage. Before you email, copy column B into a new tab and use Data, Data cleanup, Remove duplicates.

The analytics event `pro_signup_submit` with `ok: true` counts saved signups, but a bot that fills the hidden field is also answered `ok: true` without a row. The sheet is the true count.

## Delete an address on request

1. In the `Pro waitlist` tab, use Edit, Find and replace (or Ctrl+F) for the address in column B.
2. Right-click each matching row and choose Delete row. Check for every copy; there may be more than one.
3. Check the contact messages too: if the same person wrote through the contact form, their name and address are in rows of `Sheet1`, which the request may also cover.
4. Reply to confirm. The sheet's version history still holds the deleted row, and only people the sheet is shared with can open it.

## When Pro opens

Send the one email, from a BCC or a mail-merge so no address is shown to another player. Then delete the rows of the `Pro waitlist` tab. The promise covers one email only, so the list has no use afterwards.

## Turn it off

Set `PRO_INTEREST_ENABLED` to `false` in `src/lib/proInterest.ts`. The row, the form and all four Pro events stop, and `/api/pro-waitlist` answers 404 without writing. The addresses already in the sheet stay until you delete them.

Do not rename the `Pro waitlist` tab. The server would create a new empty one on the next signup.

## Spam

- The form has a hidden field. A request that fills it is answered as saved and writes nothing.
- One IP address can sign up 3 times in 10 minutes per server instance. The count lives in memory and resets on a cold start, so it limits bursts, not totals.
- The body is capped at 1 KB and the address at 254 characters, checked with the same rule on the device and on the server (`src/lib/proWaitlist.ts`).
- Nothing confirms that the address belongs to the person who typed it. A stranger can sign up someone else's address, who then gets one email. If that becomes a problem, the next step is a confirmation email, which needs a sending service this site does not have today.
- The address is never logged. A failed write logs and stores only the Sheets error message.
