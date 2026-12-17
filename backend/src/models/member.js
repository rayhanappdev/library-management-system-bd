/** Member model: input validation + borrowing summary decoration. */
import { optionalString, requireEmail, requireString } from '../utils/validation.js';

/** Validate and normalise create/update payloads for a member. */
export function parseMemberInput(body) {
  return {
    name: requireString(body, 'name'),
    email: requireEmail(body),
    phone: optionalString(body, 'phone'),
    address: optionalString(body, 'address'),
    active: body?.active === undefined ? true : Boolean(body.active),
  };
}

/** Member as the API returns it, with active-loan and fine totals. */
export function presentMember(member, loans) {
  const own = loans.filter((loan) => loan.memberId === member.id);
  return {
    ...member,
    activeLoans: own.filter((loan) => loan.status === 'active').length,
    totalLoans: own.length,
    totalFinesBdt: own.reduce((sum, loan) => sum + (loan.fineBdt || 0), 0),
  };
}
