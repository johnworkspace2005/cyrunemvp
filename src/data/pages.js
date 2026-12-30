export const cookies=[
 ['nila','Nila','AI Employee for Enquiries','Replies to new enquiries within about a minute and finds out what customers need.','Nila is CYRUNE’s AI employee for enquiries. When a customer writes by form, chat or email, Nila saves the lead, replies within about a minute, day or night, and asks for whatever is missing, one question at a time. You get a Telegram alert for each new lead.'],
 ['ori','Ori','AI Employee for Scheduling','Offers three free slots, books the one you confirm and sends reminders.','Ori offers three free slots from your calendar. When the customer picks one, you confirm it with one tap on Telegram. Ori creates the calendar event, sends the confirmation and reminds the customer 24 hours and 2 hours before.'],
 ['milo','Milo','AI Employee for Follow-ups','Follows up quiet leads after 1, 3 and 7 days, then stops.','Milo is CYRUNE’s AI employee for follow-ups. When a lead goes quiet, Milo follows up after 1, 3 and 7 days, then marks the lead Cold. You can answer any draft with a quick text or voice note and Milo turns it into a finished message for your approval.'],
 ['luma','Luma','AI Employee for Customer Care','Answers from your approved FAQ and brings complaints to you.','Luma turns every question or problem into a ticket. If the answer is in your approved FAQ, Luma replies. For anything else, Luma drafts a reply for you. Complaints, refunds and urgent messages reach you straight away with a “Call now” button.'],
 ['tavi','Tavi','AI Employee for Operations','Checks every hour for anything stuck and sends your 8 pm summary.','Tavi watches the other CYRUNE AI employees. Every hour, Tavi looks for stuck leads, approvals that have waited too long, missed hand-offs and broken connections, then sends one grouped alert. You also get a summary at 8 pm and a report each month.']
];
export const examples=[
  ['A customer asks about a flat', 'Nila replies, then asks which neighbourhood they prefer. You see the new lead and the missing detail on Telegram.'],
  ['A patient needs an evening appointment', 'Ori offers three free slots after work. Once you confirm, the patient gets a confirmation and two reminders.'],
  ['A buyer goes quiet after a quote', 'Milo follows up after a day. If the buyer wants to visit, the lead goes to Ori. If they want to negotiate, it comes to you.'],
  ['A customer reports a missed delivery', 'Luma opens an urgent ticket, alerts you with a “Call now” button and suggests a reply for you to review.'],
  ['A booking needs attention', 'Tavi notices that a booking has waited too long for your approval and reminds you before the customer has to ask.'],
];
export const industries=[
  ['Clinics','Can I see the dentist tomorrow after work?','Ori offers available times. A patient’s choice goes to the clinic for approval before the booking is confirmed.'],
  ['Salons','Do you have time for a cut on Saturday?','Nila asks which stylist the client prefers while your team is busy with appointments.'],
  ['Coaching institutes','Is there a weekend class for my daughter?','Nila gathers the class and subject. Milo follows up if the parent still needs help choosing a batch.'],
  ['Real estate','Could we see the apartment this Sunday?','Ori offers available viewing times and schedules a visit for the buyer.'],
  ['Travel','What would a week in the Alps cost for four?','Nila collects travel dates, group size and budget so your team can prepare a quote.'],
  ['Showrooms','Can I see this model in person?','Milo follows up on a stock enquiry and helps the customer arrange a showroom visit.'],
  ['Home services','The kitchen pipe is leaking. Can someone come now?','Luma alerts you to the urgent repair so you can step in and coordinate a visit.'],
];
export const answers=[
 ['What is CYRUNE?','CYRUNE (CYRUNE Creative) builds AI employees called Cookies for local businesses. They answer enquiries, manage appointments, follow up with leads, handle customer questions and send daily reports.'],
 ['What does each Cookie do?','Nila replies to new enquiries, Ori books appointments and sends reminders, Milo follows up quiet leads, Luma answers from your approved FAQ and brings complaints to you, and Tavi flags anything stuck and sends a daily summary.'],
 ['Who founded CYRUNE?','John Kothapalli and Prudvini Naidu founded CYRUNE to help local businesses manage customer enquiries, appointments and follow-ups.'],
 ['Which AI employee should I start with?','Choose the task that most often keeps a customer waiting. Start with Nila for new enquiries, Ori for bookings, Milo for follow-ups or Luma for routine questions. Choose Tavi if you already use Cookies and need to see what still needs attention.'],
 ['What can I review before a message goes out?','Only replies you have approved go out by themselves. Everything else waits for you on Telegram, where you can approve it, edit it or take over the conversation. You can also approve a type of reply once and let it go out on its own from then on.'],
 ['How quickly do Cookies reply?','Nila aims to reply to a new enquiry within about a minute, day or night. Messages that need your approval wait until you decide.'],
 ['How does appointment scheduling work?','Ori offers three free slots from your calendar. The customer picks one and you confirm with one tap. Ori then creates the event, sends a confirmation and reminds the customer 24 hours and 2 hours before. If they need to reschedule, Ori offers new slots.'],
 ['What happens if a customer never replies?','Milo follows up after 1, 3 and 7 days. If there is still no reply, the lead is marked Cold and the follow-ups stop.'],
 ['Can a Cookie make up a price or a promise?','Cookies are set up not to. Prices, discounts, availability and legal answers come from the information you approve or from you. If the answer is not there, the customer hears that your team will confirm, and the question comes to you.'],
 ['When do the Cookies stay silent?','Follow-ups are not sent between 9 pm and 9 am, although Nila still replies to customers who write at night. A customer who says “stop” is not messaged again, and when you take over a conversation the Cookies stay out of it.'],
 ['Do I need technical experience?','No. The CYRUNE team helps set up your calendar, opening hours, rules and tone. You approve messages from Telegram.'],
 ['Can I start with one Cookie?','Yes. Start with one or two, then add or pause Cookies as your needs change.'],
 ['What happens if a customer complains?','Luma opens an urgent ticket and alerts you straight away with a “Call now” button and a suggested reply. Luma does not promise a refund or answer a complaint alone.'],
 ['How is CYRUNE priced?','Your monthly quote depends on the Cookies you choose and the number of messages you receive. Request a demo to discuss your needs.'],
 ['How do I book a CYRUNE demo?','Use the booking form to choose an available time for a 30-minute demo, or request a callback. You can also email info@cyrunecreative.com.']
];
export const pages={
 '/cookies':['Meet the Cookies | CYRUNE’s Five AI Employees','Compare CYRUNE’s five AI employees. Nila handles enquiries, Ori books appointments, Milo follows up, Luma supports customers and Tavi reports on daily work.','Meet the Cookies',cookies.map(([,name,,summary])=>[name,summary])],
 '/how-it-works':['How CYRUNE AI Employees Work Together','Follow a sample customer enquiry from Nila’s first reply to Tavi’s daily report. See how appointments, follow-ups and owner approvals work.','How CYRUNE works',[
  ['One lead, passed along','Nila replies and qualifies the lead. Ori offers three slots and books the one you confirm. Milo follows up after 1, 3 and 7 days if a lead goes quiet. Luma handles questions and problems at any point, and Tavi checks every hour that nothing is stuck.'],
  ['Set your rules','The CYRUNE team helps connect your calendar and set your opening hours, business rules and preferred tone.'],
  ['Decide from Telegram','Approve, edit or take over any draft before it reaches a customer. Reply with a voice note, approve a type of reply once, or ask for today’s appointments and stalled leads.'],
  ['Rules every Cookie follows','Only approved replies go out by themselves. Prices and promises are never invented. Nila replies day and night, but follow-ups stop between 9 pm and 9 am, after three attempts, or when a customer says stop. Every action is saved to one shared customer record.']]],
 '/industries':['AI Employees for Local Businesses | CYRUNE','See how CYRUNE Cookies support clinics, salons, coaching institutes, real estate, travel, showrooms and home services.','AI employees for local businesses',industries.map(([sector,question,answer])=>[sector,'“'+question+'” '+answer])],
 '/pricing':['AI Employee Pricing and Custom Quotes | CYRUNE','CYRUNE’s monthly price depends on the AI employees you choose and your message volume. Select a team and request a quote during a demo.','Choose your Cookie team',[
  ['How quotes work','Your monthly quote depends on the Cookies you choose and the number of messages you receive.'],
  ['Start small','Start with one or two Cookies and discuss your calendar, replies and business rules during a demo.']]],
 '/about':['About CYRUNE Creative | Our Founders and AI Employees','John Kothapalli and Prudvini Naidu founded CYRUNE to build AI employees that help local businesses manage enquiries, bookings and customer care.','About CYRUNE Creative',[
  ['Our purpose','CYRUNE (CYRUNE Creative) builds AI employees called Cookies for local businesses. We started CYRUNE so owners could put down their phones after closing time.'],
  ['Our founders','John Kothapalli is the founder and Prudvini Naidu is the co-founder. The team helps set up Cookies around your hours, calendar and communication style.']]],
 '/questions':['CYRUNE FAQ | AI Employee Setup, Pricing and Approvals','Learn how CYRUNE sets up your AI employees, how quickly they respond, when a customer concern goes to you and how monthly quotes work.','Frequently asked questions',answers],
 '/book-demo':['Book a 30-Minute AI Employee Demo | CYRUNE','Request a 30-minute CYRUNE demo to see how AI Cookies handle customer enquiries and appointments.','Book a CYRUNE demo',[
  ['What to expect','Bring a question your customers often ask. In 30 minutes, we’ll show how the team replies and how you can approve it.'],
  ['Choose a time','Choose an available date and time in the demo form or request a callback.']]],
 '/contact':['Contact CYRUNE | Enquiries and Callbacks','Email info@cyrunecreative.com, call +91 99082 21370 or send an enquiry about CYRUNE’s AI employees. You can also request a callback.','Contact CYRUNE',[
  ['Email us','Write to info@cyrunecreative.com or use the enquiry form in the interactive experience.'],
  ['Request a callback','Use the callback option to share your details with the CYRUNE team.']]]
};
