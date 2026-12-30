import { examples, slots } from '../chapters/cookie-demo';

// How each Cookie works, written as the automation it runs. All customers and messages are the
// invented examples from the hands-on demo, so every page tells the same story.
export type Business = (typeof examples)[number];
export type Kind = 'trigger' | 'step' | 'decision' | 'approval' | 'done' | 'alert';
export type Pane = 'flow' | 'customer' | 'owner';
export type FlowNode = { id: string; kind: Kind; label: string; col: 1 | 2; row: number };
export type Notice = { title: string; text: string; tone?: 'alert'; action?: string };
export type Moment = {
  node: string; say: string; look: Pane;
  chat?: { by: 'customer' | 'cookie' | 'owner' | 'time'; name?: string; text: string }[];
  record?: Record<string, string>;
  notice?: Notice;
  approval?: { draft: string; options: { label: string; path: number }[] };
};
export type Path = { label: string; moments: Moment[] };
export type Engine = {
  starts: string; uses: string; asks: string; passes: string;
  nodes: FlowNode[]; edges: [from: string, to: string, label?: string][];
  paths: (item: Business) => Path[];
};
const node = (id: string, kind: Kind, label: string, row: number, col: 1 | 2 = 1): FlowNode => ({ id, kind, label, row, col });
const time = slots[1];

export const engines: Engine[] = [
  { // Nila
    starts: 'A customer writes by form, chat or email, day or night', uses: 'The information you have approved',
    asks: 'A Telegram alert for each new lead', passes: 'Ori to book, or you when the answer is not approved',
    nodes: [node('in', 'trigger', 'New enquiry', 1), node('save', 'step', 'Save the lead', 2), node('know', 'decision', 'In approved information?', 3), node('you', 'alert', 'Hand it to you', 3, 2),
      node('ask', 'step', 'Reply, ask one question', 4), node('wait', 'decision', 'Did they answer?', 5), node('milo', 'done', 'Pass to Milo', 5, 2), node('ori', 'done', 'Qualified, pass to Ori', 6)],
    edges: [['in', 'save'], ['save', 'know'], ['know', 'ask', 'Yes'], ['know', 'you', 'No'], ['ask', 'wait'], ['wait', 'ori', 'Yes'], ['wait', 'milo', 'No']],
    paths: item => {
      const missing = item.missing.toLowerCase(), wants = item.interest.toLowerCase();
      const start: Moment[] = [
        { node: 'in', look: 'customer', say: `${item.name} sends an enquiry. It could come from your website form, chat or email.`, chat: [{ by: 'customer', text: item.enquiry }] },
        { node: 'save', look: 'owner', say: `Nila saves the lead, works out what ${item.name} wants and spots what is missing. You get an alert on Telegram.`, record: { Customer: item.name, Interest: item.interest, [item.missing]: 'Missing', Status: 'New' }, notice: { title: 'New lead', text: `${item.name}, interested in ${wants}, missing: ${missing}` } },
        { node: 'know', look: 'flow', say: 'Before replying, Nila checks the information you have approved. This one is covered.' },
        { node: 'ask', look: 'customer', say: 'Nila replies within about a minute, day or night, and asks one question at a time. In this sample it takes 42 seconds.', chat: [{ by: 'cookie', text: item.reply }], record: { Status: 'Qualifying' } },
      ];
      return [
        { label: 'Customer answers', moments: [...start,
          { node: 'wait', look: 'customer', say: `${item.name} answers, so Nila fills in the gap.`, chat: [{ by: 'customer', text: item.choices[0] }], record: { [item.missing]: item.choices[0] } },
          { node: 'ori', look: 'owner', say: 'Nothing is missing now. Nila marks the lead as Qualified and hands it to Ori to book.', record: { Status: 'Qualified' }, notice: { title: 'Lead qualified', text: `Ori will offer ${item.name} three free times` } }] },
        { label: 'Customer goes quiet', moments: [...start,
          { node: 'wait', look: 'customer', say: `A day passes and ${item.name} has not answered.`, chat: [{ by: 'time', text: 'One day later' }] },
          { node: 'milo', look: 'flow', say: 'The follow-up is already scheduled, so Milo picks up the lead from here.', record: { Status: 'With Milo' } }] },
        { label: 'Asks something you have not approved', moments: [
          { ...start[0], chat: [{ by: 'customer', text: 'How much will it cost?' }] },
          { node: 'save', look: 'owner', say: 'Nila saves the lead and alerts you on Telegram.', record: { Customer: item.name, Interest: item.interest, Status: 'New' }, notice: { title: 'New lead', text: `${item.name}, asking about the price` } },
          { node: 'know', look: 'flow', say: 'In this example you have not given Nila a price list, so there is no approved answer.' },
          { node: 'you', look: 'owner', say: 'Nila never guesses a price. The customer hears that the team will confirm, and the question comes to you.', chat: [{ by: 'cookie', text: `Thanks for asking, ${item.name}. Our team will confirm the price for you.` }], record: { Status: 'Needs you' }, notice: { title: 'Answer needed', text: `${item.name} asked: How much will it cost?`, tone: 'alert' } }] },
      ];
    },
  },
  { // Ori
    starts: 'A lead is qualified, or a customer asks to book or move a visit', uses: 'Your calendar and working hours',
    asks: 'One tap on Telegram to confirm each booking', passes: 'Milo, for the thank-you and what comes next',
    nodes: [node('in', 'trigger', 'Qualified lead', 1), node('offer', 'step', 'Offer 3 free slots', 2), node('pick', 'step', 'Customer picks one', 3), node('ok', 'approval', 'You confirm', 4), node('own', 'done', 'You take over', 4, 2),
      node('book', 'step', 'Create the event, confirm', 5), node('move', 'step', 'Offer new slots', 5, 2), node('remind', 'done', 'Remind 24 h and 2 h before', 6)],
    edges: [['in', 'offer'], ['offer', 'pick'], ['pick', 'ok'], ['ok', 'book', 'Confirm'], ['ok', 'own', 'Take over'], ['book', 'move', 'Reschedule'], ['book', 'remind'], ['move', 'remind']],
    paths: item => {
      const reply = `See you tomorrow at ${time}, ${item.name}! We’ll send a reminder before your ${item.meeting}.`;
      const start: Moment[] = [
        { node: 'in', look: 'flow', say: `Nila has everything it needs from ${item.name}. The qualified lead starts Ori.`, record: { Customer: item.name, Interest: item.interest, Appointment: 'Not booked', Status: 'Qualified' } },
        { node: 'offer', look: 'customer', say: 'Ori reads your calendar and offers three slots that are free inside your working hours.', chat: [{ by: 'cookie', text: `Tomorrow is open at ${slots[0]}, ${slots[1]} or ${slots[2]}. What works for you?` }] },
        { node: 'pick', look: 'customer', say: `${item.name} chooses ${time}. The booking is pending until you confirm it.`, chat: [{ by: 'customer', text: `${time} would be great!` }], record: { Appointment: `Tomorrow, ${time}`, Status: 'Awaiting approval' } },
        { node: 'ok', look: 'owner', say: 'Ori stops here. You confirm with one tap on Telegram, or take over.', approval: { draft: reply, options: [{ label: 'Confirm', path: 0 }, { label: 'Take over', path: 2 }] } },
      ];
      const booked: Moment = { node: 'book', look: 'customer', say: 'Ori checks the slot once more, creates the calendar event and sends the confirmation.', chat: [{ by: 'cookie', text: reply }], record: { Status: 'Booked' }, notice: { title: 'Added to calendar', text: `${item.name}, tomorrow at ${time}` } };
      const remind = (at: string): Moment => ({ node: 'remind', look: 'customer', say: 'Reminders go out 24 hours and 2 hours before the appointment.', chat: [{ by: 'cookie', text: `A reminder for your ${item.meeting} at ${at}. See you soon!` }], record: { Reminders: '24 h and 2 h before' } });
      return [
        { label: 'You confirm', moments: [...start, booked, remind(time)] },
        { label: 'Customer reschedules', moments: [...start, booked,
          { node: 'move', look: 'customer', say: 'Ori offers new slots. The new time goes through the same approval and updates the same calendar event.', chat: [{ by: 'customer', text: 'Can we make it later?' }, { by: 'cookie', text: `${slots[2]} is free too. Shall I move you to that?` }, { by: 'customer', text: 'Yes, please.' }], record: { Appointment: `Tomorrow, ${slots[2]}`, Status: 'Rescheduled' }, notice: { title: 'Booking moved', text: `${item.name}, now ${slots[2]}` } }, remind(slots[2])] },
        { label: 'You take over', moments: [...start,
          { node: 'own', look: 'customer', say: 'You reply yourself. Ori steps back and leaves the calendar unchanged.', chat: [{ by: 'owner', text: `Hi ${item.name}, I’ll call you to arrange this.` }], record: { Appointment: 'Not booked', Status: 'Owner handling' } }] },
      ];
    },
  },
  { // Milo
    starts: 'A lead has not replied for a day', uses: 'The whole conversation, and your text or voice notes',
    asks: 'A draft to approve, edit or take over', passes: 'Ori to book, Luma for a complaint, you for a price',
    nodes: [node('in', 'trigger', 'No reply after 1 day', 1), node('draft', 'step', 'Draft a follow-up', 2), node('ok', 'approval', 'You decide', 3), node('own', 'done', 'You take over', 3, 2), node('voice', 'step', 'Redraft from your note', 4, 2),
      node('send', 'step', 'Send the message', 5), node('reply', 'decision', 'Did they reply?', 6), node('cold', 'done', 'Mark the lead Cold', 6, 2), node('ori', 'done', 'Pass to Ori', 7)],
    edges: [['in', 'draft'], ['draft', 'ok'], ['ok', 'send', 'Approve'], ['ok', 'own', 'Take over'], ['ok', 'voice', 'Your note'], ['voice', 'send'], ['send', 'reply'], ['reply', 'ori', 'Yes'], ['reply', 'cold', 'No']],
    paths: item => {
      const first = `Hi ${item.name}, are you still interested in a ${item.meeting}? We can find a time that works for you.`;
      const start: Moment[] = [
        { node: 'in', look: 'customer', say: `${item.name} asked a question, then went quiet. Every lead has a next action and a date, so Milo knows it is due.`, chat: [{ by: 'customer', text: item.enquiry }, { by: 'cookie', name: 'Nila', text: item.reply }, { by: 'time', text: 'One day later' }], record: { Customer: item.name, Interest: item.interest, 'Follow-ups': '0 of 3', Status: 'Quiet' } },
        { node: 'draft', look: 'flow', say: `Milo reads the conversation and writes a short message about what ${item.name} asked for.`, record: { Status: 'Draft ready' } },
        { node: 'ok', look: 'owner', say: 'The draft comes to you on Telegram. Approve it, answer with a quick text or voice note, or take over.', approval: { draft: first, options: [{ label: 'Approve', path: 0 }, { label: 'Voice note', path: 1 }, { label: 'Take over', path: 3 }] } },
      ];
      const send = (text: string): Moment => ({ node: 'send', look: 'customer', say: 'Milo sends it between 9 am and 9 pm. Follow-ups never go out at night.', chat: [{ by: 'cookie', text }], record: { 'Follow-ups': '1 of 3', Status: 'Followed up' } });
      const back: Moment[] = [
        { node: 'reply', look: 'customer', say: `${item.name} replies, so the remaining follow-ups are cancelled.`, chat: [{ by: 'customer', text: 'Yes! Can I still book?' }], record: { Status: 'Replied' } },
        { node: 'ori', look: 'flow', say: 'This lead wants to book, so it goes to Ori. A complaint would go to Luma, and a price negotiation to you.', record: { Status: 'With Ori' } },
      ];
      return [
        { label: 'You approve', moments: [...start, send(first), ...back] },
        { label: 'You send a voice note', moments: [...start,
          { node: 'voice', look: 'owner', say: 'You say it in your own words. Milo turns it into a polished message for one-tap approval.', notice: { title: 'Your voice note', text: item.voice } }, send(item.alternative), ...back] },
        { label: 'Customer never replies', moments: [...start, send(first),
          { node: 'reply', look: 'customer', say: 'Still quiet. Milo tries again after 3 days, and one last time after 7.', chat: [{ by: 'time', text: 'Second follow-up after 3 days' }, { by: 'time', text: 'Last follow-up after 7 days' }], record: { 'Follow-ups': '3 of 3' } },
          { node: 'cold', look: 'owner', say: 'Three follow-ups is the limit. Milo marks the lead Cold and stops writing.', record: { Status: 'Cold' }, notice: { title: 'Lead marked Cold', text: `${item.name} did not reply to 3 follow-ups` } }] },
        { label: 'You take over', moments: [...start,
          { node: 'own', look: 'customer', say: 'You write to the customer yourself. The Cookies stay out of this chat until you hand it back.', chat: [{ by: 'owner', text: `Hi ${item.name}, it’s the owner here. Can I help with anything?` }], record: { Status: 'Owner handling' } }] },
      ];
    },
  },
  { // Luma
    starts: 'A customer has a question or a problem', uses: 'Your approved FAQ',
    asks: 'A draft for anything else, and a “Call now” alert for complaints', passes: 'Ori for appointment changes, you for everything sensitive',
    nodes: [node('in', 'trigger', 'Customer message', 1), node('ticket', 'step', 'Open a ticket', 2), node('ori', 'done', 'Pass to Ori', 2, 2), node('faq', 'decision', 'In your approved FAQ?', 3), node('alert', 'alert', 'Alert you with a draft', 3, 2),
      node('answer', 'step', 'Answer from the FAQ', 4), node('ok', 'approval', 'You reply', 4, 2), node('solved', 'decision', 'Was this solved?', 5), node('close', 'done', 'Close the ticket', 6)],
    edges: [['in', 'ticket'], ['ticket', 'ori', 'Booking'], ['ticket', 'faq'], ['faq', 'answer', 'Yes'], ['faq', 'alert', 'No'], ['alert', 'ok'], ['answer', 'solved'], ['ok', 'solved'], ['solved', 'close', 'Yes']],
    paths: item => {
      const open = (message: string, category: string, priority: string): Moment[] => [
        { node: 'in', look: 'customer', say: `${item.name} sends a message, and Luma reads it.`, chat: [{ by: 'customer', text: message }], record: { Customer: item.name } },
        { node: 'ticket', look: 'owner', say: 'It becomes a ticket with a category and a priority.', record: { Category: category, Priority: priority, Status: 'Open' } },
      ];
      const end: Moment[] = [
        { node: 'solved', look: 'customer', say: 'Luma asks whether the problem is solved. A “no” would reopen the ticket.', chat: [{ by: 'cookie', text: 'Was this solved?' }, { by: 'customer', text: 'Yes, thank you.' }], record: { Status: 'Solved' } },
        { node: 'close', look: 'owner', say: 'The ticket is closed and every step stays in the customer’s history.', record: { Status: 'Closed' } },
      ];
      const handOver = (message: string, category: string, priority: string, why: string, title: string, draft: string, action?: string): Moment[] => [
        ...open(message, category, priority),
        { node: 'faq', look: 'flow', say: why },
        { node: 'alert', look: 'owner', say: action ? 'It goes straight to you on Telegram, with a “Call now” button.' : 'Luma drafts a reply and sends it to you on Telegram.', record: { Status: 'Needs you' }, notice: { title, text: `From ${item.name}`, tone: 'alert', action } },
        { node: 'ok', look: 'owner', say: 'Nothing is promised to the customer until you decide what to say.', approval: { draft, options: [{ label: 'Send reply', path: -1 }] } },
        { ...end[0], say: 'Your reply goes out. Later, Luma asks whether the problem is solved. A “no” would reopen the ticket.', chat: [{ by: 'owner', text: draft }, ...end[0].chat!] }, end[1],
      ];
      return [
        { label: 'Routine question', moments: [...open(item.faq, 'Question', 'Normal'),
          { node: 'faq', look: 'flow', say: `Luma finds the answer in your approved FAQ: ${item.source.replace(' · ', ', ')}.` },
          { node: 'answer', look: 'customer', say: 'Because the answer is approved, Luma can send it without you.', chat: [{ by: 'cookie', text: item.answer }], record: { Status: 'Answered' } }, ...end] },
        { label: 'Complaint', moments: handOver(item.issue, 'Complaint', 'Urgent', 'Complaints, refunds and anything urgent are never answered alone.', 'Urgent complaint', `I’m sorry about that, ${item.name}. I’ll look into it and get back to you today.`, 'Call now') },
        { label: 'Asks for a discount', moments: handOver('Can you offer me a special discount?', 'Request', 'Normal', 'There is no approved answer about discounts, and Luma will not invent one.', 'Outside the FAQ', `Thanks for asking, ${item.name}. I’ll check the available options and get back to you.`) },
        { label: 'Wants to change a booking', moments: [...open('Can I move my appointment?', 'Appointment', 'Normal'),
          { node: 'ori', look: 'flow', say: 'Appointment changes belong to Ori, who can see the calendar. The whole conversation goes along.', record: { Status: 'With Ori' } }] },
      ];
    },
  },
  { // Tavi
    starts: 'Every hour, at 8 pm and once a month', uses: 'The shared record all five Cookies write to',
    asks: 'One grouped alert when something is stuck', passes: 'You, in an evening summary and a monthly report',
    nodes: [node('in', 'trigger', 'Hourly check', 1), node('leads', 'step', 'Check leads and approvals', 2), node('hand', 'step', 'Check every hand-off', 3), node('links', 'step', 'Check the services', 4), node('stuck', 'decision', 'Anything stuck?', 5),
      node('alert', 'alert', 'One grouped alert', 5, 2), node('fix', 'step', 'You sort it out', 6, 2), node('report', 'done', '8 pm summary', 7)],
    edges: [['in', 'leads'], ['leads', 'hand'], ['hand', 'links'], ['links', 'stuck'], ['stuck', 'report', 'No'], ['stuck', 'alert', 'Yes'], ['alert', 'fix'], ['fix', 'report']],
    paths: item => {
      const ok = ['No lead is stuck and no approval has waited too long.', 'Every lead passed from one Cookie to another was picked up.', 'Every automation and connected service is working.'];
      const begin = (at: number, problem = ''): Moment[] => [
        { node: 'in', look: 'flow', say: 'The clock starts Tavi. No customer message is needed.', record: { 'New leads': '1', Appointments: '1', 'Waiting for approval': '0', 'Open tickets': '0' } },
        ...['leads', 'hand', 'links'].map((id, i): Moment => ({ node: id, look: 'flow', say: i === at ? problem : ok[i], record: i === 0 && at === 0 ? { 'Waiting for approval': '1' } : undefined })),
      ];
      const report: Moment = { node: 'report', look: 'owner', say: 'At 8 pm you get one message about the day. A monthly report adds bookings, reply times, won and lost.', record: { 'Waiting for approval': '0' }, notice: { title: '8 pm summary', text: '1 new lead, first reply in 42 seconds, 1 appointment, nothing waiting for approval, no open tickets' } };
      const problem = (at: number, found: string, title: string, text: string, fixed: string): Moment[] => [...begin(at, found),
        { node: 'stuck', look: 'flow', say: 'Something is stuck, so this cannot wait until the evening.' },
        { node: 'alert', look: 'owner', say: 'Tavi puts everything that needs you into one alert, so your phone is not flooded.', notice: { title, text, tone: 'alert' } },
        { node: 'fix', look: 'owner', say: fixed }, report];
      return [
        { label: 'All clear', moments: [...begin(-1), { node: 'stuck', look: 'flow', say: 'Nothing is stuck, so Tavi does not disturb you.' }, report] },
        { label: 'An approval is waiting', moments: problem(0, `A booking for ${item.name} has been waiting for your approval too long.`, 'Approval waiting', `${item.name}: confirm the ${item.meeting}`, 'You confirm it from the alert, and the booking goes ahead.') },
        { label: 'A hand-off is missed', moments: problem(1, `Nila passed ${item.name} to Ori, but the lead was not picked up.`, 'Hand-off not picked up', `${item.name}, from Nila to Ori`, 'You can see exactly where the lead stopped, so it is not lost.') },
        { label: 'A service breaks', moments: problem(2, 'The calendar connection has stopped working.', 'Calendar connection failed', 'New bookings may not appear', 'The alert says what failed. Once the calendar is reconnected, the check passes again.') },
      ];
    },
  },
];

// The same safety rules for all five, in the owner's words.
export const rules = [
  ['Approval first', 'Only replies you have approved go out by themselves. Everything else waits for you.'],
  ['No invented facts', 'Prices, discounts, availability and legal answers come from your information or from you.'],
  ['Quiet hours', 'No follow-ups between 9 pm and 9 am. Nila still answers customers who write at night.'],
  ['“Stop” means stop', 'A customer who says stop is never messaged again.'],
  ['Three follow-ups at most', 'After three without a reply, the lead is marked Cold.'],
  ['Everything logged', 'Every action is saved to the customer’s history.'],
  ['One shared record', 'All five read and write the same customer record, so a hand-off never loses context.'],
] as const;
export const commands = [
  ['/today', 'Today’s appointments and tasks'],
  ['/stuck', 'Leads that have stalled'],
  ['/lead [phone]', 'One customer’s full history'],
] as const;
