const FORMS = {
  'Appointment request': ['Name','Phone','Service','Date','Time','Requests'],
  'Class registration': ['Name','Phone','Email','Age','Course','Level','Batch','Start date','Message']
};

function doPost(e) {
  const p = (e && e.parameter) || {};
  const columns = FORMS[p.type];
  if (!columns || p.website) return reply({ok: false, error: 'Invalid request'});
  if (!p.Name || String(p.Phone || '').replace(/\D/g, '').length < 10)
    return reply({ok: false, error: 'Name and phone are required'});

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const book = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = book.getSheetByName(p.type);
    if (!sheet) {
      sheet = book.insertSheet(p.type);
      sheet.appendRow(['Received'].concat(columns));
    }
    sheet.appendRow([new Date()].concat(columns.map(c => clean(p[c]))));
  } finally {
    lock.releaseLock();
  }
  return reply({ok: true});
}

// Stops typed text from running as a spreadsheet formula
function clean(value) {
  const text = String(value || '').slice(0, 500);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function reply(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
