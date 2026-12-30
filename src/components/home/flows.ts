import { examples } from '../chapters/cookie-demo';

// Each Cookie as an automation: what starts it, what it does, where the owner decides, how it ends.
// The wording matches the interactive demo, so both tell the same sample story.
export type Node = { kind: 'trigger' | 'step' | 'approval' | 'done'; label: string; detail: string };
const kiran = examples[1];
export const customer = kiran.name;
export const flows: { line: string; short: string; nodes: Node[] }[] = [
  { short: 'Replies within about a minute', line: 'Replies to form, chat and email enquiries day and night, asks for what is missing and alerts you to every new lead.', nodes: [
    { kind: 'trigger', label: 'New enquiry', detail: kiran.enquiry },
    { kind: 'step', label: 'Save the lead, alert you', detail: 'Interested in a dental check-up, missing: preferred branch' },
    { kind: 'step', label: 'Reply, ask one question', detail: kiran.reply },
    { kind: 'done', label: 'Qualified', detail: 'Kiran chose Lake Road. Ori takes it from here' },
  ] },
  { short: 'Offers three free slots', line: 'Offers three free slots from your calendar, books the one you confirm and sends two reminders.', nodes: [
    { kind: 'trigger', label: 'Qualified lead', detail: 'Passed on by Nila' },
    { kind: 'step', label: 'Offer three free slots', detail: '10:30 am, 2:00 pm or 5:30 pm tomorrow' },
    { kind: 'approval', label: 'You confirm with one tap', detail: 'Kiran picked 5:30 pm' },
    { kind: 'done', label: 'Booked', detail: 'Reminders go out 24 hours and 2 hours before' },
  ] },
  { short: 'Follows up after 1, 3 and 7 days', line: 'Gives every lead a next step and a date, then drafts each follow-up for your approval.', nodes: [
    { kind: 'trigger', label: 'No reply after a day', detail: 'Follow-up 1 of 3 is due' },
    { kind: 'step', label: 'Draft a follow-up', detail: 'Hi Kiran, are you still interested in a consultation?' },
    { kind: 'approval', label: 'You approve', detail: 'Or answer with a voice note, or take over' },
    { kind: 'done', label: 'Sent', detail: 'Next after 3 and 7 days, then the lead is marked Cold' },
  ] },
  { short: 'Answers from your approved FAQ', line: 'Opens a ticket for every question, answers only from your approved FAQ and brings complaints to you.', nodes: [
    { kind: 'trigger', label: 'Customer question', detail: kiran.faq },
    { kind: 'step', label: 'Find the approved answer', detail: 'First visit guide, page 1' },
    { kind: 'step', label: 'Reply, then ask if it is solved', detail: kiran.answer },
    { kind: 'done', label: 'Ticket closed', detail: 'A complaint goes to you with a “Call now” button' },
  ] },
  { short: 'Sends your 8 pm summary', line: 'Watches the other four and sends one grouped alert when something is stuck.', nodes: [
    { kind: 'trigger', label: 'Every hour', detail: 'No customer message needed' },
    { kind: 'step', label: 'Check leads and approvals', detail: 'Nothing has waited too long' },
    { kind: 'step', label: 'Check hand-offs and services', detail: 'Everything was picked up and is working' },
    { kind: 'done', label: '8 pm summary', detail: 'New leads, reply speed, appointments, open tickets' },
  ] },
];
