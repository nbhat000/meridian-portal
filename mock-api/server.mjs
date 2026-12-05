import express from 'express';
import { createHash } from 'node:crypto';

const app = express();
const PORT = Number(process.env.MOCK_API_PORT || process.env.PORT || 4300);

app.use(express.json());

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Idempotency-Key, X-Request-Id');
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
});

export function normalizeAddress(raw = {}) {
  const clean = (value) => String(value ?? '').trim().replace(/\s+/g, ' ');
  return {
    line1: clean(raw.line1),
    city: clean(raw.city),
    state: clean(raw.state).toUpperCase(),
    postalCode: clean(raw.postalCode),
  };
}

export function computeVerificationToken(rawAddress = {}) {
  const normalized = normalizeAddress(rawAddress);
  const canonicalPayload = [
    normalized.line1.toUpperCase(),
    normalized.city.toUpperCase(),
    normalized.state,
    normalized.postalCode,
  ].join('|');
  const digest = createHash('sha256').update(canonicalPayload).digest('hex').slice(0, 12);
  return `ver_${digest}`;
}

const INITIAL_VERIFIED_ADDRESS = {
  line1: '410 Harborview Plaza',
  city: 'Seattle',
  state: 'WA',
  postalCode: '98101',
};

function createInitialProfile() {
  return {
    accountId: 'MFS-8841-209',
    accountHolder: 'Alex Rivera',
    email: 'alex.rivera@example.com',
    phone: '555-0192',
    tier: 'Institutional Custody & Private Wealth',
    advisoryContact: 'Jordan Taylor',
    advisoryEmail: 'jordan.taylor@example.com',
    advisoryPhone: '555-0148',
    taxDeliveryPreference: 'Certified Mail + Electronic Vault',
    address: { ...INITIAL_VERIFIED_ADDRESS },
    verificationToken: computeVerificationToken(INITIAL_VERIFIED_ADDRESS),
    lastVerifiedAt: '2026-10-14T16:40:00.000Z',
  };
}

let accountProfile = createInitialProfile();
let addressSubmissionLog = [];
let zip99999FailureState = { count: 0, lastAttemptMs: 0 };
let liveEventSequence = 100;

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function generateTaxDocuments(count = 5000) {
  const rand = seededRandom(20261205);
  const formTypes = ['1099-INT', '1099-DIV', '1099-B', '1099-MISC', 'W-2', '1098'];
  const recipients = [
    'Alex Rivera',
    'Rivera Family Revocable Trust',
    'Jordan Taylor',
    'Casey Morgan',
    'Riley Chen',
    'Quinn Alvarez',
    'Avery Brooks',
    'Rowan Sterling',
    'Harper Bennett',
    'Meridian Horizon Holdings LLC',
  ];
  const accountMasks = ['•••• 4819', '•••• 7302', '•••• 1940', '•••• 6255', '•••• 9034', '•••• 3187'];
  const deliveryMethods = ['Certified Mail', 'Electronic Vault', 'Dual Delivery'];
  const statuses = ['Issued', 'Issued', 'Issued', 'Corrected', 'Pending Review', 'Archived'];
  const tinSuffixes = ['0192', '0148', '0163', '0174', '0129', '0185', '0116', '0151'];

  const docs = new Array(count);
  for (let i = 0; i < count; i++) {
    const taxYear = 2025 - (i % 5);
    const formType = formTypes[Math.floor(rand() * formTypes.length)];
    const recipientName = recipients[Math.floor(rand() * recipients.length)];
    const accountMask = accountMasks[Math.floor(rand() * accountMasks.length)];
    const deliveryMethod = deliveryMethods[Math.floor(rand() * deliveryMethods.length)];
    const status = statuses[Math.floor(rand() * statuses.length)];
    const tinSuffix = tinSuffixes[i % tinSuffixes.length];
    const amountCents = Math.floor(rand() * 9850000) + 12500;
    const month = String((i % 2) + 1).padStart(2, '0');
    const day = String((i % 27) + 1).padStart(2, '0');

    docs[i] = {
      id: `TAX-${taxYear}-${String(i + 1).padStart(5, '0')}`,
      taxYear,
      formType,
      accountMask,
      recipientName,
      recipientTinMasked: `***-**-${tinSuffix}`,
      reportedAmount: Number((amountCents / 100).toFixed(2)),
      deliveryMethod,
      status,
      archived: status === 'Archived',
      issuedAt: `${taxYear + 1}-${month}-${day}T14:15:00.000Z`,
    };
  }
  return docs;
}

let taxDocuments = generateTaxDocuments(5000);

function createInitialActivityFeed() {
  return [
    {
      id: 'ACT-1001',
      category: 'TAX',
      severity: 'info',
      title: 'Annual 1099-INT statement batch queued for print',
      detail: 'Scheduled against primary custody profile MFS-8841-209 (Alex Rivera).',
      actor: 'Meridian Tax Operations',
      timestamp: '2026-12-05T14:52:10.000Z',
      unread: true,
      archived: false,
    },
    {
      id: 'ACT-1002',
      category: 'SECURITY',
      severity: 'info',
      title: 'Session hardware key verified',
      detail: 'Operator session authenticated from Seattle custody workstation.',
      actor: 'Alex Rivera',
      timestamp: '2026-12-05T14:41:03.000Z',
      unread: true,
      archived: false,
    },
    {
      id: 'ACT-1003',
      category: 'COMPLIANCE',
      severity: 'warning',
      title: 'Year-end mailing address attestation window open',
      detail: 'Confirm verified postal destination prior to December 31 statutory cutoff.',
      actor: 'Jordan Taylor',
      timestamp: '2026-12-05T13:18:44.000Z',
      unread: true,
      archived: false,
    },
    {
      id: 'ACT-1004',
      category: 'CUSTODY',
      severity: 'info',
      title: 'Quarterly dividend sweep settled',
      detail: 'Distribution posted to account •••• 4819 ($4,820.50).',
      actor: 'Meridian Core Servicing',
      timestamp: '2026-12-05T11:05:22.000Z',
      unread: false,
      archived: false,
    },
    {
      id: 'ACT-1005',
      category: 'TAX',
      severity: 'info',
      title: 'Corrected 1099-DIV revision indexed',
      detail: 'Document TAX-2025-00014 checksum verified in electronic vault.',
      actor: 'Casey Morgan',
      timestamp: '2026-12-04T22:30:00.000Z',
      unread: false,
      archived: false,
    },
  ];
}

let activityFeed = createInitialActivityFeed();

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

app.get('/api/v1/health', (_req, res) => {
  res.json({ status: 'ok', service: 'meridian-mock-api' });
});

app.get('/api/v1/account/profile', (_req, res) => {
  res.json(accountProfile);
});

app.post('/api/v1/address/validate', async (req, res) => {
  const { line1 = '', city = '', state = '', postalCode = '' } = req.body ?? {};
  const rawLine1 = String(line1);
  const rawPostalCode = String(postalCode).trim();

  const hasExplicitDelay = req.query.delayMs !== undefined;
  const simulatedDelayMs = hasExplicitDelay
    ? Math.max(0, Number(req.query.delayMs) || 0)
    : rawLine1.includes('Slow') || rawLine1.length % 2 === 0
      ? 1400
      : 200;

  await delay(simulatedDelayMs);

  if (!rawLine1.trim() || !String(city).trim() || !String(state).trim() || !rawPostalCode) {
    res.status(400).json({
      error: 'MISSING_ADDRESS_FIELDS',
      message: 'Street address, city, state, and postal code are required.',
    });
    return;
  }

  if (req.query.failMode === '503') {
    res.status(503).json({
      error: 'UPSTREAM_UNAVAILABLE',
      message: 'Postal verification gateway temporarily unavailable.',
    });
    return;
  }

  if (rawPostalCode === '99999') {
    const now = Date.now();
    if (now - zip99999FailureState.lastAttemptMs > 15000) {
      zip99999FailureState.count = 0;
    }
    zip99999FailureState.lastAttemptMs = now;

    if (zip99999FailureState.count < 2) {
      zip99999FailureState.count += 1;
      res.status(503).json({
        error: 'UPSTREAM_UNAVAILABLE',
        attempt: zip99999FailureState.count,
        message: 'Upstream postal registry timed out. Please retry shortly.',
      });
      return;
    }

    // Succeeds on 3rd attempt (initial + 2 retries), then resets counter for next cycle
    zip99999FailureState.count = 0;
  }

  if (rawPostalCode === '00000') {
    res.status(422).json({
      error: 'INVALID_POSTAL_CODE',
      message: 'Postal code 00000 is not assignable in the national postal directory.',
    });
    return;
  }

  const normalized = normalizeAddress({ line1, city, state, postalCode });
  const verificationToken = computeVerificationToken(normalized);
  const validatedAt = new Date().toISOString();

  res.status(200).json({
    normalized,
    verificationToken,
    validatedAt,
    simulatedDelayMs,
  });
});

app.put('/api/v1/account/address', async (req, res) => {
  const { address, verificationToken } = req.body ?? {};
  const putDelayMs = req.query.delayMs !== undefined ? Math.max(0, Number(req.query.delayMs) || 0) : 160;
  await delay(putDelayMs);

  const normalizedCandidate = normalizeAddress(address ?? {});
  const expectedToken = computeVerificationToken(normalizedCandidate);
  const receivedAt = new Date().toISOString();

  if (
    !address ||
    !normalizedCandidate.line1 ||
    !verificationToken ||
    verificationToken !== expectedToken
  ) {
    const rejectedEntry = {
      status: 409,
      address: address ?? null,
      normalizedCandidate,
      verificationToken: verificationToken ?? null,
      expectedToken,
      receivedAt,
    };
    addressSubmissionLog.push(rejectedEntry);

    activityFeed.unshift({
      id: `ACT-${++liveEventSequence + 1000}`,
      category: 'COMPLIANCE',
      severity: 'error',
      title: 'Address update rejected (409 Token Mismatch)',
      detail: `Submitted token ${verificationToken || 'none'} did not match ${normalizedCandidate.line1 || 'empty address'}.`,
      actor: 'Postal Verification Gateway',
      timestamp: receivedAt,
      unread: true,
      archived: false,
    });

    res.status(409).json({
      error: 'VERIFICATION_TOKEN_MISMATCH',
      message: 'Verification token does not match the submitted mailing address.',
    });
    return;
  }

  const updatedAt = new Date().toISOString();
  accountProfile = {
    ...accountProfile,
    address: normalizedCandidate,
    verificationToken,
    lastVerifiedAt: updatedAt,
  };

  const acceptedEntry = {
    status: 200,
    address,
    savedAddress: normalizedCandidate,
    verificationToken,
    receivedAt: updatedAt,
  };
  addressSubmissionLog.push(acceptedEntry);

  activityFeed.unshift({
    id: `ACT-${++liveEventSequence + 1000}`,
    category: 'CUSTODY',
    severity: 'info',
    title: 'Verified mailing address committed',
    detail: `1099 delivery address updated to ${normalizedCandidate.line1}, ${normalizedCandidate.city}, ${normalizedCandidate.state} ${normalizedCandidate.postalCode}.`,
    actor: 'Alex Rivera',
    timestamp: updatedAt,
    unread: true,
    archived: false,
  });

  res.status(200).json({
    savedAddress: normalizedCandidate,
    updatedAt,
  });
});

app.get('/api/v1/tax-documents', (_req, res) => {
  res.json(taxDocuments);
});

app.patch('/api/v1/tax-documents/:id/archive', (req, res) => {
  const doc = taxDocuments.find((item) => item.id === req.params.id);
  if (!doc) {
    res.status(404).json({ error: 'DOCUMENT_NOT_FOUND' });
    return;
  }
  doc.archived = true;
  doc.status = 'Archived';
  res.json(doc);
});

app.get('/api/v1/activity-feed', (_req, res) => {
  res.json(activityFeed);
});

app.patch('/api/v1/activity-feed/:id/archive', (req, res) => {
  const item = activityFeed.find((entry) => entry.id === req.params.id);
  if (!item) {
    res.status(404).json({ error: 'ACTIVITY_NOT_FOUND' });
    return;
  }
  item.archived = true;
  item.unread = false;
  res.json(item);
});

app.get('/api/v1/dev/submissions', (_req, res) => {
  res.json({
    currentAddress: accountProfile.address,
    currentVerificationToken: accountProfile.verificationToken,
    submissions: addressSubmissionLog,
  });
});

app.post('/api/v1/dev/reset', (_req, res) => {
  accountProfile = createInitialProfile();
  addressSubmissionLog = [];
  zip99999FailureState = { count: 0, lastAttemptMs: 0 };
  activityFeed = createInitialActivityFeed();
  res.status(200).json({ reset: true, profile: accountProfile });
});

if (import.meta.url === `file://${process.argv[1]}`) {
  app.listen(PORT, '127.0.0.1', () => {
    console.log(`[meridian-mock-api] listening on http://127.0.0.1:${PORT}`);
  });
}

export { app };
