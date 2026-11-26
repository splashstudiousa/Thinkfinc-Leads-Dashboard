/**
 * Security TDD verification spec for Thinkific OS Firestore rules.
 * Covers all 12 adversarial "Dirty Dozen" payloads against DRAFT_firestore.rules / firestore.rules.
 */
export const DIRTY_DOZEN_CASES = [
  {
    id: 1,
    name: 'Unauthenticated read/list/write to /users/userA/leads',
    path: 'users/userA/leads',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified email (email_verified=false) create on /users/userA/leads/L-001',
    path: 'users/userA/leads/L-001',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Cross-tenant read/list on /users/userB/leads by userA',
    path: 'users/userB/leads',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Spoofed ownerId on create under /users/userA/leads/L-001',
    path: 'users/userA/leads/L-001',
    payload: { ownerId: 'userB', leadId: 'L-001' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow/ghost field injection (isAdmin: true) on Lead write',
    path: 'users/userA/leads/L-001',
    payload: { ownerId: 'userA', leadId: 'L-001', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Invalid document ID poisoning (oversized or invalid chars)',
    path: `users/userA/leads/${'x'.repeat(200)}`,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Oversized notes (> 4000 chars) resource exhaustion attack',
    path: 'users/userA/leads/L-001',
    payload: { notes: 'a'.repeat(4001) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Invalid Lead status enum injection',
    path: 'users/userA/leads/L-001',
    payload: { status: '99 - Hacked' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Immutable createdAt / ownerId mutation during Lead update',
    path: 'users/userA/leads/L-001',
    payload: { ownerId: 'userB', createdAt: 'tampered' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Client-forged timestamp (createdAt != request.time)',
    path: 'users/userA/workspace/settings',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Unbounded auditItems array (> 20 items) on PitchKit write',
    path: 'users/userA/pitchKits/L-001',
    payload: { auditItems: Array.from({ length: 21 }, (_, i) => ({ id: String(i) })) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Users collection enumeration (list /users)',
    path: 'users',
    expected: 'PERMISSION_DENIED',
  },
];
