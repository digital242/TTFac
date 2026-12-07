/**
 * Thermodrain Task Tracker -> Google Sheet (login list)
 *
 * 1. Create a Google Sheet (share it ONLY with Miten, Atul and Dhruv).
 * 2. Extensions -> Apps Script. Delete what is there and paste this whole file.
 * 3. Change SECRET below to a long random text (the same text goes in GOOGLE_SHEET_SECRET on the server).
 * 4. Deploy -> New deployment -> type "Web app".
 *      Execute as: Me      Who has access: Anyone
 *    Copy the Web app URL into GOOGLE_SHEET_WEBHOOK on the server, then restart the tracker.
 * The tracker then rewrites the "Logins" tab whenever someone is added, changed, resets a password or logs in.
 */
const SECRET = 'CHANGE-ME-to-the-same-long-secret-as-the-server';

function doPost(e) {
  const data = JSON.parse(e.postData.contents || '{}');
  if (!SECRET || SECRET.indexOf('CHANGE-ME') === 0 || data.secret !== SECRET) {
    return ContentService.createTextOutput('denied');
  }
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getSheetByName('Logins') || book.insertSheet('Logins');
  const rows = data.rows || [];
  sheet.clearContents();
  if (rows.length) {
    sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
    sheet.getRange(1, 1, 1, rows[0].length).setFontWeight('bold').setBackground('#0a2463').setFontColor('#ffffff');
    sheet.setFrozenRows(1);
    sheet.autoResizeColumns(1, rows[0].length);
  }
  sheet.getRange(rows.length + 2, 1).setValue('Last updated: ' + new Date().toLocaleString());
  return ContentService.createTextOutput('ok');
}
