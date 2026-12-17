export const INVITATION_URL = 'https://wedding-invitation-13.netlify.app/?to=';

export const invitationLink = (nama) => `${INVITATION_URL}${encodeURIComponent(String(nama ?? '').trim())}`;

export const guestLink = (guest) => safeUrl(guest.custom_link) || invitationLink(guest.nama);

// Hanya http/https. Selain itu (mis. javascript:) dianggap tidak ada.
export function safeUrl(value) {
  try {
    const url = new URL(String(value ?? '').trim());
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : '';
  } catch {
    return '';
  }
}

export function whatsappLink(phone) {
  const digits = String(phone ?? '').replace(/\D/g, '');
  if (!digits) return '';
  return `https://wa.me/${digits.startsWith('0') ? `62${digits.slice(1)}` : digits}`;
}
