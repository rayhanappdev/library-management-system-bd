/** Member register endpoints: list (search), CRUD. */
import { parseMemberInput, presentMember } from '../models/member.js';
import { assertNoActiveLoans } from '../services/libraryService.js';
import { toIsoDate } from '../utils/dates.js';
import { conflict, notFound } from '../utils/http.js';

export function listMembers({ store, query }) {
  const search = (query.get('search') || '').toLowerCase();
  let members = store.data.members.map((member) => presentMember(member, store.data.loans));
  if (search) {
    members = members.filter((member) =>
      [member.name, member.email, member.phone].join(' ').toLowerCase().includes(search),
    );
  }
  return { status: 200, data: members };
}

export function getMember({ store, params }) {
  const member = store.find('members', params.id);
  if (!member) throw notFound('Member not found');
  return { status: 200, data: presentMember(member, store.data.loans) };
}

export function createMember({ store, body }) {
  const input = parseMemberInput(body);
  if (store.data.members.some((member) => member.email === input.email)) {
    throw conflict('A member with this email already exists');
  }
  const member = store.insert('members', {
    id: store.nextId('member'),
    ...input,
    joinedAt: toIsoDate(new Date()),
  });
  return { status: 201, data: presentMember(member, store.data.loans) };
}

export function updateMember({ store, params, body }) {
  const member = store.find('members', params.id);
  if (!member) throw notFound('Member not found');
  const input = parseMemberInput(body);
  if (
    store.data.members.some((other) => other.id !== member.id && other.email === input.email)
  ) {
    throw conflict('A member with this email already exists');
  }
  Object.assign(member, input);
  store.save();
  return { status: 200, data: presentMember(member, store.data.loans) };
}

export function deleteMember({ store, params }) {
  const member = store.find('members', params.id);
  if (!member) throw notFound('Member not found');
  assertNoActiveLoans(store, 'memberId', member.id, 'member');
  store.remove('members', member.id);
  return { status: 200, data: { deleted: member.id } };
}
