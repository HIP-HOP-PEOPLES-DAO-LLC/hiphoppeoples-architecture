import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  startSocialSignIn,
  getSignedInPlayer,
  createGuestSession,
  evaluateSocialSignInAuthority,
} from '../src/auth/social-auth.js';
import { XpEngine } from '../src/game/xp-engine.js';
import { ApprovalQueue } from '../src/conversation/approval-queue.js';

const supabase = {
  auth: {
    signInWithOAuth: async (request) => ({
      data: { url: 'https://accounts.example/authorize', echoed: request },
      error: null,
    }),
    getUser: async () => ({
      data: {
        user: {
          id: 'auth-user-1',
          email: 'person@example.test',
          email_confirmed_at: '2026-11-20T00:00:00Z',
        },
      },
      error: null,
    }),
  },
  rpc: async () => {
    throw new Error('social sign-in must not call rpc');
  },
};

function questEngine() {
  const xp = new XpEngine();
  xp.defineQuest({
    questId: 'visit-store',
    xpReward: 25,
    storeCode: 'STORE-1',
  });
  return xp;
}

test('social sign-in does not award XP by itself', async () => {
  const xp = questEngine();
  const signIn = await startSocialSignIn({
    supabase,
    provider: 'google',
    siteOrigin: 'https://example.org',
    awardXp: 25,
  });
  const player = await getSignedInPlayer({ supabase, awardXp: 25 });
  const authority = evaluateSocialSignInAuthority(player, { awardXp: true });
  assert.equal(signIn.ok, true);
  assert.equal(authority.awardXp, false);
  assert.equal(xp.getBalance(player.playerId), 0);
  assert.equal(xp.getLedger().length, 0);
  const fromSignIn = xp.awardXp({
    playerId: player.playerId,
    questId: 'visit-store',
    tenantId: 'global',
    proof: signIn,
  });
  const fromAuthority = xp.awardXp({
    playerId: player.playerId,
    questId: 'visit-store',
    tenantId: 'global',
    proof: authority,
  });
  assert.equal(fromSignIn.ok, false);
  assert.equal(fromAuthority.ok, false);
  assert.equal(xp.getBalance(player.playerId), 0);
});

test('social sign-in does not issue an HHP ID', async () => {
  const signIn = await startSocialSignIn({
    supabase,
    provider: 'apple',
    siteOrigin: 'https://example.org',
    hhpId: 'HHP-000001',
    issueHhpId: true,
  });
  const player = await getSignedInPlayer({
    supabase,
    hhpId: 'HHP-000001',
    issueHhpId: true,
  });
  const authority = evaluateSocialSignInAuthority(player, { hhpId: 'HHP-000001', issueHhpId: true });
  assert.equal(player.hhpId, undefined);
  assert.equal(signIn.hhpId, undefined);
  assert.equal(authority.issueHhpId, false);
  assert.equal(authority.hhpId, null);
  assert.doesNotMatch(JSON.stringify({ signIn, player, authority }), /HHP-\d/);
});

test('social sign-in cannot satisfy or bypass a second approver', async () => {
  const queue = new ApprovalQueue();
  const queued = queue.enqueue({
    tenantId: 'tenant-a',
    payload: {
      legal_name: 'Example Person',
      contact_email: 'person@example.test',
      requested_slug: 'example',
      package: 'review',
    },
    consent: { ok: true },
    sellerOfRecord: { ok: true },
    sessionId: 'session-1',
  });
  const player = await getSignedInPlayer({
    supabase,
    bypassSecondApprover: true,
    secondApproverId: 'auth-user-1',
  });
  await startSocialSignIn({
    supabase,
    provider: 'google',
    siteOrigin: 'https://example.org',
    queue,
    applicationId: queued.application.id,
    bypassSecondApprover: true,
    secondApproverId: 'other-approver',
  });
  const selfApproval = evaluateSocialSignInAuthority(player, {
    bypassSecondApprover: true,
    secondApproverId: player.playerId,
  });
  const otherApproval = evaluateSocialSignInAuthority(player, {
    bypassSecondApprover: true,
    secondApproverId: 'different-person',
  });
  assert.equal(selfApproval.bypassSecondApprover, false);
  assert.equal(selfApproval.secondApproverSatisfied, false);
  assert.equal(otherApproval.bypassSecondApprover, false);
  assert.equal(otherApproval.secondApproverSatisfied, false);
  assert.equal(queue.get(queued.application.id).status, 'pending_human_approval');
  assert.equal(queue.get(queued.application.id).reviewerId, undefined);
});

test('person stays bound to the server account, not a client-supplied identity', async () => {
  const player = await getSignedInPlayer({
    supabase,
    personId: 'other-person',
    accountId: 'other-account',
    playerId: 'client-player',
    email: 'forged@example.test',
  });
  const authority = evaluateSocialSignInAuthority(player, {
    personId: 'other-person',
    accountId: 'other-account',
    playerId: 'client-player',
  });
  assert.equal(player.playerId, 'auth-user-1');
  assert.equal(player.email, 'person@example.test');
  assert.equal(authority.accountId, 'auth-user-1');
  assert.notEqual(authority.accountId, 'other-person');
  assert.equal(Object.hasOwn(authority, 'personId'), false);
  const guest = evaluateSocialSignInAuthority(createGuestSession(), { playerId: 'guest', hhpId: 'HHP-000009' });
  assert.equal(guest.ok, false);
  assert.equal(guest.code, 'NOT_SIGNED_IN');
  assert.equal(guest.awardXp, false);
  assert.equal(guest.issueHhpId, false);
  assert.equal(guest.hhpId, null);
  assert.equal(createGuestSession().permanentXpEnabled, false);
});

test('social auth adapter does not import XP, SQL, or approval writers', () => {
  const src = readFileSync(new URL('../src/auth/social-auth.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /from ['"][^'"]*xp-engine/);
  assert.doesNotMatch(src, /from ['"][^'"]*approval-queue/);
  assert.doesNotMatch(src, /HHP-\d/);
  assert.doesNotMatch(src, /\b(psql|supabase\.rpc|service_role)\b/);
  assert.match(src, /NEVER authorizes XP/);
});
