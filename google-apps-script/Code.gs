/**
 * DELFORD PUBLIC SCHOOL — MARATHON REGISTRATIONS BACKEND
 *
 * Security & privacy design:
 * - doPost ONLY (no doGet endpoint that returns registration data).
 * - Server-side validation, size/length limits, consent & minor-guardian checks.
 * - LockService prevents race conditions on ID generation and duplicate checks.
 * - Duplicate protection: same requestId OR same (name + DOB + mobile digits)
 *   returns the existing Registration ID without adding a row.
 * - Formula injection protection on every written text cell.
 * - Honeypot field ("website") blocks automated spam submissions.
 * - Never logs personal, contact, or medical information.
 *
 * SETUP:
 * 1. Create a Google Apps Script project and paste this file into Code.gs.
 * 2. Run setupMarathonSheet() ONCE from the editor to create & format the sheet
 *    (or set SPREADSHEET_ID in Project Settings > Script Properties to reuse an existing sheet).
 * 3. Deploy > New deployment > Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Copy the /exec URL into VITE_MARATHON_APPS_SCRIPT_URL.
 */

const SHEET_FILE_NAME = 'DELFORD PUBLIC SCHOOL - MARATHON REGISTRATIONS';
const SHEET_TAB_NAME = 'Marathon Registrations';
const TIMEZONE = 'Asia/Kolkata';
const MAX_PAYLOAD_BYTES = 16384; // 16 KB
const SPREADSHEET_ID_PROP = 'MARATHON_SPREADSHEET_ID';
const REQUEST_ID_PREFIX = 'REQ_';

// Official live registration categories (keep in sync with marathonConfig.ts).
const ALLOWED_CATEGORIES = ['CATEGORY 1', 'CATEGORY 2'];

// Registration ID prefix (default matches live sheet; change to 'DPS-MAR-' if desired).
const REGISTRATION_ID_PREFIX = 'DPS-M-';

const HEADERS = [
  'Registration ID',
  'Submission Timestamp',
  'Participant Name',
  'Date of Birth',
  'Age',
  'Gender',
  'School / Institution',
  'Class / Grade',
  'Parent / Guardian Name',
  'Parent / Guardian Mobile',
  'Email Address',
  'Address',
  'Participation Category',
  'Emergency Contact Name',
  'Emergency Contact Mobile',
  'Medical / Safety Information',
  'Consent Status',
  'Registration Status',
];

const COLUMN_WIDTHS = [
  170, // Registration ID
  185, // Submission Timestamp
  210, // Participant Name
  125, // Date of Birth
  70,  // Age
  145, // Gender
  220, // School / Institution
  120, // Class / Grade
  210, // Parent / Guardian Name
  175, // Parent / Guardian Mobile
  220, // Email Address
  260, // Address
  170, // Participation Category
  210, // Emergency Contact Name
  175, // Emergency Contact Mobile
  280, // Medical / Safety Information
  210, // Consent Status
  155, // Registration Status
];

const LIMITS = {
  requestId: 80,
  participantName: 120,
  gender: 50,
  school: 160,
  classGrade: 60,
  guardianName: 120,
  mobile: 20,
  email: 150,
  address: 300,
  category: 80,
  emergencyContactName: 120,
  emergencyContactMobile: 20,
  medicalInfo: 500,
};

/**
 * Run manually ONCE from the Apps Script editor to create and format the Sheet.
 */
function setupMarathonSheet() {
  const sheet = getOrCreateSheet_();
  Logger.log('Spreadsheet ready: ' + sheet.getParent().getUrl());
  return sheet.getParent().getUrl();
}

/**
 * Non-sensitive health check (returns no registration data).
 */
function doGet() {
  return jsonResponse_({ ok: true, message: 'Registration service is running' });
}

/**
 * Public POST endpoint for registration submissions.
 */
function doPost(e) {
  let lock = null;
  try {
    if (!e || !e.postData || typeof e.postData.contents !== 'string') {
      return jsonResponse_({ ok: false, error: 'Missing request body.' });
    }

    const rawBody = e.postData.contents;
    if (rawBody.length > MAX_PAYLOAD_BYTES) {
      return jsonResponse_({ ok: false, error: 'Submission payload exceeds size limit.' });
    }

    let payload;
    try {
      payload = JSON.parse(rawBody);
    } catch (parseErr) {
      return jsonResponse_({ ok: false, error: 'Invalid JSON request payload.' });
    }

    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return jsonResponse_({ ok: false, error: 'Invalid submission format.' });
    }

    // Honeypot anti-spam check
    if (typeof payload.website === 'string' && payload.website.trim() !== '') {
      return jsonResponse_({ ok: false, error: 'Submission rejected.' });
    }

    const validation = validatePayload_(payload);
    if (!validation.valid) {
      return jsonResponse_({
        ok: false,
        error: validation.error,
        fieldErrors: validation.fieldErrors,
      });
    }

    const record = validation.record;

    lock = LockService.getScriptLock();
    if (!lock.tryLock(15000)) {
      return jsonResponse_({
        ok: false,
        error: 'The registration sheet is busy. Please try again in a moment.',
      });
    }

    const sheet = getOrCreateSheet_();
    const props = PropertiesService.getScriptProperties();

    // Duplicate check 1: same requestId
    if (record.requestId) {
      const existingByReq = props.getProperty(REQUEST_ID_PREFIX + record.requestId);
      if (existingByReq) {
        return jsonResponse_({
          ok: true,
          duplicate: true,
          id: existingByReq,
          registrationId: existingByReq,
          age: record.age,
        });
      }
    }

    // Duplicate check 2: same normalized (name + DOB + contact mobile digits)
    const duplicateId = findDuplicateRegistrationId_(
      sheet,
      record.participantName,
      record.dateOfBirth,
      record.mobileDigits
    );
    if (duplicateId) {
      if (record.requestId) {
        props.setProperty(REQUEST_ID_PREFIX + record.requestId, duplicateId);
      }
      return jsonResponse_({
        ok: true,
        duplicate: true,
        id: duplicateId,
        registrationId: duplicateId,
        age: record.age,
      });
    }

    const now = new Date();
    const timestamp = Utilities.formatDate(now, TIMEZONE, "yyyy-MM-dd HH:mm:ss 'IST'");
    const registrationId = generateUniqueRegistrationId_(sheet, now);

    const consentStatus =
      record.age < 18
        ? 'Participant + Guardian Confirmed'
        : 'Participant Confirmed';

    const registrationStatus = 'Submitted';

    const row = [
      registrationId,
      timestamp,
      safeCellText_(record.participantName),
      asPlainText_(record.dateOfBirth),
      record.age,
      safeCellText_(record.gender),
      safeCellText_(record.school),
      safeCellText_(record.classGrade),
      safeCellText_(record.guardianName),
      asPlainText_(record.mobile),
      safeCellText_(record.email),
      safeCellText_(record.address),
      safeCellText_(record.category),
      safeCellText_(record.emergencyContactName),
      asPlainText_(record.emergencyContactMobile),
      safeCellText_(record.medicalInfo),
      consentStatus,
      registrationStatus,
    ];

    const nextRow = sheet.getLastRow() + 1;
    sheet.getRange(nextRow, 1, 1, HEADERS.length).setValues([row]);
    // Enforce text formatting on DOB and mobile columns so leading zeros stay intact.
    sheet.getRange(nextRow, 4).setNumberFormat('@');
    sheet.getRange(nextRow, 10).setNumberFormat('@');
    sheet.getRange(nextRow, 15).setNumberFormat('@');

    if (record.requestId) {
      props.setProperty(REQUEST_ID_PREFIX + record.requestId, registrationId);
    }

    return jsonResponse_({
      ok: true,
      duplicate: false,
      id: registrationId,
      registrationId: registrationId,
      age: record.age,
    });
  } catch (err) {
    // Log error type only — never personal or medical data.
    console.error('doPost failed');
    return jsonResponse_({
      ok: false,
      error: 'An internal error prevented saving your registration. Please try again.',
    });
  } finally {
    if (lock && lock.hasLock()) {
      lock.releaseLock();
    }
  }
}

function validatePayload_(payload) {
  const fieldErrors = {};

  const requestId = cleanString_(payload.requestId, LIMITS.requestId);
  const participantName = cleanString_(
    payload.name !== undefined ? payload.name : payload.participantName,
    LIMITS.participantName + 1
  );
  const dateOfBirth = cleanString_(
    payload.dob !== undefined ? payload.dob : payload.dateOfBirth,
    20
  );
  const gender = cleanString_(payload.gender, LIMITS.gender + 1);
  const school = cleanString_(payload.school, LIMITS.school + 1);
  const classGrade = cleanString_(
    payload.grade !== undefined
      ? payload.grade
      : payload.class !== undefined
        ? payload.class
        : payload.classGrade,
    LIMITS.classGrade + 1
  );
  const guardianName = cleanString_(payload.guardianName, LIMITS.guardianName + 1);
  const mobile = cleanString_(
    payload.guardianMobile !== undefined ? payload.guardianMobile : payload.mobile,
    LIMITS.mobile + 1
  );
  const email = cleanString_(payload.email, LIMITS.email + 1);
  const address = cleanString_(payload.address, LIMITS.address + 1);
  const category = cleanString_(payload.category, LIMITS.category + 1);
  const emergencyContactName = cleanString_(
    payload.emergencyName !== undefined
      ? payload.emergencyName
      : payload.emergencyContactName,
    LIMITS.emergencyContactName + 1
  );
  const emergencyContactMobile = cleanString_(
    payload.emergencyMobile !== undefined
      ? payload.emergencyMobile
      : payload.emergencyContactMobile,
    LIMITS.emergencyContactMobile + 1
  );
  const medicalInfo = cleanString_(
    payload.medical !== undefined ? payload.medical : payload.medicalInfo,
    LIMITS.medicalInfo + 1
  );
  const consentAccepted =
    payload.consent === true || payload.consentAccepted === true;
  const guardianConsentAccepted =
    payload.guardianConsent === true || payload.guardianConsentAccepted === true;

  if (!participantName || participantName.length < 2 || participantName.length > LIMITS.participantName) {
    fieldErrors.participantName = 'Enter a valid full name (2–120 characters).';
  }

  const age = calculateAgeIst_(dateOfBirth);
  if (age === null) {
    fieldErrors.dateOfBirth = 'Enter a valid date of birth (YYYY-MM-DD, not in the future).';
  }

  if (!category || ALLOWED_CATEGORIES.indexOf(category) === -1) {
    fieldErrors.category = 'Selected category is not open for registration.';
  }

  const mobileDigits = normalizeDigits_(mobile);
  if (!isValidPhone_(mobile, mobileDigits)) {
    fieldErrors.mobile = 'Enter a valid 10 to 15 digit contact mobile number.';
  }

  const emergencyDigits = normalizeDigits_(emergencyContactMobile);
  if (!isValidPhone_(emergencyContactMobile, emergencyDigits)) {
    fieldErrors.emergencyContactMobile = 'Enter a valid 10 to 15 digit emergency mobile number.';
  }

  if (!emergencyContactName || emergencyContactName.length < 2 || emergencyContactName.length > LIMITS.emergencyContactName) {
    fieldErrors.emergencyContactName = 'Enter a valid emergency contact name.';
  }

  if (email && (email.length > LIMITS.email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))) {
    fieldErrors.email = 'Enter a valid email address.';
  }

  if (gender.length > LIMITS.gender) fieldErrors.gender = 'Gender value is too long.';
  if (school.length > LIMITS.school) fieldErrors.school = 'School / Institution is too long.';
  if (classGrade.length > LIMITS.classGrade) fieldErrors.classGrade = 'Class / Grade is too long.';
  if (address.length > LIMITS.address) fieldErrors.address = 'Address is too long.';
  if (medicalInfo.length > LIMITS.medicalInfo) fieldErrors.medicalInfo = 'Medical / safety info is too long.';

  if (!consentAccepted) {
    fieldErrors.consentAccepted = 'Participation consent is required.';
  }

  if (age !== null && age < 18) {
    if (!guardianName || guardianName.length < 2 || guardianName.length > LIMITS.guardianName) {
      fieldErrors.guardianName = 'Parent / guardian name is required for participants under 18.';
    }
    if (!guardianConsentAccepted) {
      fieldErrors.guardianConsentAccepted = 'Guardian consent is required for participants under 18.';
    }
  } else if (guardianName.length > LIMITS.guardianName) {
    fieldErrors.guardianName = 'Guardian name is too long.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      valid: false,
      error: 'Please correct the highlighted fields and try again.',
      fieldErrors: fieldErrors,
    };
  }

  return {
    valid: true,
    record: {
      requestId: requestId,
      participantName: participantName,
      dateOfBirth: dateOfBirth,
      age: age,
      gender: gender,
      school: school,
      classGrade: classGrade,
      guardianName: guardianName,
      mobile: mobile,
      mobileDigits: mobileDigits,
      email: email,
      address: address,
      category: category,
      emergencyContactName: emergencyContactName,
      emergencyContactMobile: emergencyContactMobile,
      medicalInfo: medicalInfo,
    },
  };
}

function getOrCreateSheet_() {
  const props = PropertiesService.getScriptProperties();
  let spreadsheetId = props.getProperty(SPREADSHEET_ID_PROP);
  let ss = null;

  if (spreadsheetId) {
    try {
      ss = SpreadsheetApp.openById(spreadsheetId);
    } catch (e) {
      ss = null;
    }
  }

  if (!ss) {
    ss = SpreadsheetApp.create(SHEET_FILE_NAME);
    props.setProperty(SPREADSHEET_ID_PROP, ss.getId());
  }

  let sheet = ss.getSheetByName(SHEET_TAB_NAME);
  if (!sheet) {
    const sheets = ss.getSheets();
    sheet = sheets.length > 0 ? sheets[0] : ss.insertSheet(SHEET_TAB_NAME);
    sheet.setName(SHEET_TAB_NAME);
  }

  // Style header row if sheet is brand new
  if (sheet.getLastRow() === 0) {
    const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange.setValues([HEADERS]);
    headerRange.setFontWeight('bold');
    headerRange.setFontColor('#FFFFFF');
    headerRange.setBackground('#0B3C78');
    headerRange.setVerticalAlignment('middle');
    headerRange.setWrap(true);
    sheet.setRowHeight(1, 40);
    sheet.setFrozenRows(1);

    for (let i = 0; i < COLUMN_WIDTHS.length; i++) {
      sheet.setColumnWidth(i + 1, COLUMN_WIDTHS[i]);
    }

    sheet.getRange(1, 1, 1, HEADERS.length).createFilter();
    sheet.getRange('D:D').setNumberFormat('@');
    sheet.getRange('J:J').setNumberFormat('@');
    sheet.getRange('O:O').setNumberFormat('@');
  }

  return sheet;
}

function findDuplicateRegistrationId_(sheet, name, dob, mobileDigits) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return null;

  const targetName = normalizeName_(name);
  const rows = sheet.getRange(2, 1, lastRow - 1, 10).getDisplayValues();
  for (let i = 0; i < rows.length; i++) {
    const rowId = String(rows[i][0] || '').trim();
    const rowName = normalizeName_(rows[i][2] || '');
    const rowDob = String(rows[i][3] || '').replace(/^'/, '').trim();
    const rowMobileDigits = normalizeDigits_(rows[i][9] || '');

    if (rowName === targetName && rowDob === dob && rowMobileDigits === mobileDigits && rowId) {
      return rowId;
    }
  }
  return null;
}

function generateUniqueRegistrationId_(sheet, now) {
  const year = Utilities.formatDate(now, TIMEZONE, 'yyyy');
  const lastRow = sheet.getLastRow();
  const existing = {};
  if (lastRow >= 2) {
    const ids = sheet.getRange(2, 1, lastRow - 1, 1).getDisplayValues();
    for (let i = 0; i < ids.length; i++) {
      existing[String(ids[i][0]).trim()] = true;
    }
  }

  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 20; attempt++) {
    let suffix = '';
    for (let j = 0; j < 6; j++) {
      suffix += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const candidate = REGISTRATION_ID_PREFIX + year + '-' + suffix;
    if (!existing[candidate]) {
      return candidate;
    }
  }
  return REGISTRATION_ID_PREFIX + year + '-' + String(Date.now()).slice(-6);
}

function calculateAgeIst_(dob) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) return null;
  const parts = dob.split('-');
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);

  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return null;
  }

  const todayStr = Utilities.formatDate(new Date(), TIMEZONE, 'yyyy-MM-dd');
  const tParts = todayStr.split('-');
  const tYear = Number(tParts[0]);
  const tMonth = Number(tParts[1]);
  const tDay = Number(tParts[2]);

  if (year > tYear || (year === tYear && (month > tMonth || (month === tMonth && day > tDay)))) {
    return null;
  }

  let age = tYear - year;
  if (tMonth < month || (tMonth === month && tDay < day)) {
    age -= 1;
  }
  if (age < 0 || age > 120) return null;
  return age;
}

function cleanString_(value, maxCheck) {
  if (value === null || value === undefined) return '';
  const str = String(value).replace(/\r\n/g, '\n').trim();
  if (maxCheck && str.length > maxCheck) {
    return str.slice(0, maxCheck);
  }
  return str;
}

function normalizeName_(value) {
  return String(value || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function normalizeDigits_(value) {
  return String(value || '').replace(/[^\d]/g, '');
}

function isValidPhone_(raw, digits) {
  if (!raw || !/^[+\d\s\-()]+$/.test(raw)) return false;
  return digits.length >= 10 && digits.length <= 15;
}

/** Prevents spreadsheet formula injection (=, +, -, @, tab, CR). */
function safeCellText_(value) {
  const str = String(value || '');
  if (!str) return '';
  if (/^[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

/** Forces Google Sheets to preserve value strictly as literal text. */
function asPlainText_(value) {
  const str = String(value || '');
  if (!str) return '';
  return "'" + str.replace(/^'+/, '');
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
