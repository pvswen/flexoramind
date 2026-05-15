import { addDoc, collection, db, serverTimestamp } from '../firebase';

export type SupportTicketType = 'bug' | 'suggestion' | 'support';

export type SubmitSupportTicketInput = {
  userId: string;
  email?: string | null;
  name?: string | null;
  type: SupportTicketType;
  message: string;
  appVersion?: string;
  userAgent?: string;
  locationHref?: string;
};

export async function submitSupportTicket(input: SubmitSupportTicketInput) {
  const message = input.message.trim();
  if (message.length < 8) {
    throw new Error('Descreva um pouco mais para que o suporte consiga entender.');
  }

  const ticket = {
    userId: input.userId,
    email: input.email || null,
    name: input.name || null,
    type: input.type,
    message: message.slice(0, 4000),
    status: 'open',
    source: 'web',
    appVersion: input.appVersion || 'unknown',
    userAgent: input.userAgent?.slice(0, 500) || null,
    locationHref: input.locationHref?.slice(0, 500) || null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const ref = await addDoc(collection(db, 'supportTickets'), ticket);
  return ref.id;
}
