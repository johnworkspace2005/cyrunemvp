export const cookies=[
 ['nila','Nila','AI Enquiry Agent','Answers new enquiries and finds out what customers need.','Nila is CYRUNE’s AI enquiry agent. Nila replies to new customers and asks what they need so your team can plan the next step.'],
 ['ori','Ori','AI Scheduling Agent','Offers appointment times and sends reminders.','Ori checks availability, offers free slots and helps customers book appointments. Your team can review requests in the CYRUNE owner inbox.'],
 ['milo','Milo','AI Follow-up Agent','Checks in with leads who have gone quiet.','Milo is CYRUNE’s follow-up agent. When a lead goes quiet after a quote, Milo prepares a check-in for your approval.'],
 ['luma','Luma','AI Customer Care Agent','Answers routine questions and brings complaints to the owner.','Luma answers routine questions from your approved FAQ. When a customer complains, Luma brings you a draft to review, edit or replace.'],
 ['tavi','Tavi','AI Operations Agent','Monitors the Cookies, flags blockers and prepares daily reports.','Tavi monitors the other CYRUNE agents, flags stalled enquiries and sends a daily report showing which bookings or follow-ups need your attention.']
];
export const examples=[
  ['A customer asks about a flat', 'Nila asks which neighbourhood they prefer and when they would like to visit.'],
  ['A patient needs an evening appointment', 'Ori offers time slots after work, then sends a reminder for the date the patient chooses.'],
  ['A buyer goes quiet after a quote', 'Milo checks whether the buyer has questions or would like to arrange a visit.'],
  ['A customer reports a missed delivery', 'Luma brings the complaint and a suggested reply to you for review.'],
  ['A booking needs attention', 'Tavi flags the calendar issue in your report so you know which appointment to check.'],
];
export const industries=[
  ['Clinics','Can I see the dentist tomorrow after work?','Ori checks the calendar, offers evening appointments and sends a reminder once the patient picks a time.'],
  ['Salons','Do you have time for a cut on Saturday?','Nila asks which stylist the client prefers while your team is busy with appointments.'],
  ['Coaching institutes','Is there a weekend class for my daughter?','Nila gathers the class and subject. Milo follows up if the parent still needs help choosing a batch.'],
  ['Real estate','Could we see the apartment this Sunday?','Ori offers available viewing times and schedules a visit for the buyer.'],
  ['Travel','What would a week in the Alps cost for four?','Nila collects travel dates, group size and budget so your team can prepare a quote.'],
  ['Showrooms','Can I see this model in person?','Milo follows up on a stock enquiry and helps the customer arrange a showroom visit.'],
  ['Home services','The kitchen pipe is leaking. Can someone come now?','Luma alerts you to the urgent repair so you can step in and coordinate a visit.'],
];
export const answers=[
 ['What is CYRUNE?','CYRUNE builds AI agents called Cookies for local businesses. They answer enquiries, manage appointments, follow up with leads, handle customer questions and send daily reports.'],
 ['What does each Cookie do?','Nila answers enquiries, Ori helps book appointments, Milo follows up with quiet leads, Luma handles routine customer questions and escalates complaints, and Tavi flags blockers and prepares daily reports.'],
 ['How quickly do Cookies reply?','Cookies aim to reply in about a minute. Important messages can wait for your approval.'],
 ['How does appointment scheduling work?','Ori checks availability, offers free appointment slots and sends reminders. The CYRUNE team helps connect your calendar and set your business hours.'],
 ['Do I need technical experience?','No. The CYRUNE team helps set up your calendar, opening hours, rules and tone.'],
 ['Can I start with one Cookie?','Yes. Start with one or two, then add or pause Cookies as your needs change.'],
 ['What happens if a customer complains?','Luma brings the conversation to you so you can review the draft, edit it or take over.'],
 ['How is CYRUNE priced?','Your monthly quote depends on the Cookies you choose and the number of messages you receive. Request a demo to discuss your needs.'],
 ['How do I book a CYRUNE demo?','Use the booking form to choose an available time for a 30-minute demo, or request a callback. You can also email info@cyrunecreative.com.']
];
export const pages={
 '/cookies':['Meet the Five AI Agents Called Cookies | CYRUNE','Compare CYRUNE’s five AI agents. Nila handles enquiries, Ori books appointments, Milo follows up, Luma supports customers and Tavi reports on daily work.','Meet the Cookies',cookies.map(([,name,,summary])=>[name,summary])],
 '/how-it-works':['How CYRUNE AI Agents Work Together','Follow a sample customer enquiry from Nila’s first reply to Tavi’s daily report. See how appointments, follow-ups and owner approvals work.','How CYRUNE works',[
  ['Meet the team','Nila handles enquiries, Ori helps schedule appointments, Milo follows up, Luma supports customers and Tavi monitors operations.'],
  ['Set your rules','The CYRUNE team helps connect your calendar and set your opening hours, business rules and preferred tone.'],
  ['Review what matters','Use the owner inbox to review requests and manage decisions. Customer concerns can be brought to your team.']]],
 '/industries':['AI Agents for Local Businesses | CYRUNE','See how CYRUNE Cookies support clinics, salons, coaching institutes, real estate, travel, showrooms and home services.','AI agents for local businesses',industries.map(([sector,question,answer])=>[sector,'“'+question+'” '+answer])],
 '/pricing':['AI Agent Pricing and Custom Quotes | CYRUNE','CYRUNE’s monthly price depends on the AI agents you choose and your message volume. Select a team and request a quote during a demo.','Choose your Cookie team',[
  ['How quotes work','Your monthly quote depends on the Cookies you choose and the number of messages you receive.'],
  ['Start small','Start with one or two Cookies and discuss your calendar, replies and business rules during a demo.']]],
 '/about':['About CYRUNE','John Kothapalli and Prudvini Naidu founded CYRUNE to build AI agents that help local businesses manage enquiries, bookings and customer care.','About CYRUNE',[
  ['Our purpose','We started CYRUNE so local business owners could put down their phones after closing time.'],
  ['Our founders','John Kothapalli is the founder and Prudvini Naidu is the co-founder. The team helps set up Cookies around your hours, calendar and communication style.']]],
 '/questions':['CYRUNE FAQ | AI Agent Setup, Pricing and Approvals','Learn how CYRUNE sets up your AI agents, how quickly they respond, when a customer concern goes to you and how monthly quotes work.','Frequently asked questions',answers],
 '/book-demo':['Book a 30-Minute AI Agent Demo | CYRUNE','Request a 30-minute CYRUNE demo to see how AI Cookies handle customer enquiries and appointments.','Book a CYRUNE demo',[
  ['What to expect','Bring a question your customers often ask. In 30 minutes, we’ll show how the team replies and how you can approve it.'],
  ['Choose a time','Choose an available date and time in the demo form or request a callback.']]],
 '/contact':['Contact CYRUNE | Enquiries and Callbacks','Email info@cyrunecreative.com, call +91 99082 21370 or send an enquiry about CYRUNE’s AI agents. You can also request a callback.','Contact CYRUNE',[
  ['Email us','Write to info@cyrunecreative.com or use the enquiry form in the interactive experience.'],
  ['Request a callback','Use the callback option to share your details with the CYRUNE team.']]]
};
