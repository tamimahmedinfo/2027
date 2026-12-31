/**
 * Security Rules TDD Specification Tests (Dirty Dozen)
 * Run against the Firebase Local Emulator Suite when configured locally:
 *   npm install --save-dev @firebase/rules-unit-testing
 *
 * Verifies all 12 adversarial payloads from security_spec.md return PERMISSION_DENIED.
 */

export const DIRTY_DOZEN_CASES = [
  {
    id: 1,
    name: 'Identity Spoofing on Universe create',
    path: '/universes/alice-2027',
    auth: { uid: 'user-a', email_verified: true },
    payload: { ownerId: 'user-b', slug: 'alice-2027' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified email write blocked',
    path: '/universes/unverified-2027',
    auth: { uid: 'user-a', email_verified: false },
    payload: { ownerId: 'user-a', slug: 'unverified-2027' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Shadow ghost field on create',
    path: '/universes/alice-2027',
    auth: { uid: 'user-a', email_verified: true },
    payload: { ownerId: 'user-a', slug: 'alice-2027', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow ghost field on update',
    path: '/universes/alice-2027',
    auth: { uid: 'user-a', email_verified: true },
    payload: { ownerEmail: 'spoof@example.com' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Immutable ownerId / slug / createdAt modification',
    path: '/universes/alice-2027',
    auth: { uid: 'user-a', email_verified: true },
    payload: { ownerId: 'user-b', slug: 'tampered-slug' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Forged client timestamp',
    path: '/universes/alice-2027',
    auth: { uid: 'user-a', email_verified: true },
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Document ID poisoning (invalid characters / > 128 chars)',
    path: `/universes/${'a'.repeat(160)}`,
    auth: { uid: 'user-a', email_verified: true },
    payload: { ownerId: 'user-a', slug: 'a'.repeat(160) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Unfiltered list enumeration on /universes',
    path: '/universes',
    auth: { uid: 'user-a', email_verified: true },
    operation: 'list_all',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Cross-owner update and delete',
    path: '/universes/alice-2027',
    auth: { uid: 'user-b', email_verified: true },
    operation: 'delete',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Value poisoning / oversized string & list',
    path: '/universes/alice-2027',
    auth: { uid: 'user-a', email_verified: true },
    payload: { music: { title: 'x'.repeat(500), artist: 'a', customAudioUrl: '' } },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Orphaned wish creation without existing parent universe',
    path: '/universes/nonexistent-999/wishes/wish-1',
    auth: { uid: 'user-a', email_verified: true },
    payload: {
      universeId: 'nonexistent-999',
      authorUid: 'user-a',
      author: 'Me',
      text: 'Happy 2027!',
      dateLabel: 'Jan 1, 2027',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Cross-universe wish spoofing, update, and unauthorized delete',
    path: '/universes/u1/wishes/wish-2',
    auth: { uid: 'user-c', email_verified: true },
    payload: {
      universeId: 'u2',
      authorUid: 'user-c',
      author: 'Spoofer',
      text: 'Cross-tenant write',
      dateLabel: 'Jan 1, 2027',
    },
    expected: 'PERMISSION_DENIED',
  },
] as const;
