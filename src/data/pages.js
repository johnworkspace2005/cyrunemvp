export const cookies=[
 ['nila','Nila','AI Enquiry Agent','Answers new enquiries and finds out what customers need.','When someone contacts your business, Nila starts the conversation, asks about their needs and helps your team understand the enquiry.'],
 ['ori','Ori','AI Scheduling Agent','Offers appointment times and sends reminders.','Ori checks availability, offers free slots and helps customers book appointments. Your team can review requests in the CYRUNE owner inbox.'],
 ['milo','Milo','AI Follow-up Agent','Checks in with leads who have gone quiet.','Milo helps keep conversations moving by following up on quiet leads so opportunities are less likely to be forgotten.'],
 ['luma','Luma','AI Customer Care Agent','Answers routine questions and brings complaints to the owner.','Luma handles everyday customer questions and brings sensitive concerns to your team so you can review the draft or take over.'],
 ['tavi','Tavi','AI Operations Agent','Monitors the Cookies, flags blockers and prepares daily reports.','Tavi watches the team’s work, highlights anything stuck and sends a daily report so you can see what needs attention.']
];
export const answers=[
 ['What is CYRUNE?','CYRUNE helps local businesses handle daily customer operations with AI agents called Cookies. The team covers enquiries, scheduling, follow-ups, customer care and operations monitoring.'],
 ['What does each Cookie do?','Nila answers enquiries, Ori helps book appointments, Milo follows up with quiet leads, Luma handles routine customer questions and escalates complaints, and Tavi flags blockers and prepares daily reports.'],
 ['How quickly do Cookies reply?','Cookies aim to reply in about a minute. Important messages can wait for your approval.'],
 ['How does appointment scheduling work?','Ori checks availability, offers free appointment slots and sends reminders. The CYRUNE team helps connect your calendar and set your business hours.'],
 ['Do I need technical experience?','The CYRUNE team helps set up your calendar, opening hours, rules and tone.'],
 ['Can I start with one Cookie?','Yes. Start with one or two, then add or pause Cookies as your needs change.'],
 ['What happens if a customer complains?','Luma brings the conversation to you so you can review the draft, edit it or take over.'],
 ['How is CYRUNE priced?','Your monthly quote depends on the Cookies you choose and the number of messages you receive. Request a demo to discuss your needs.'],
 ['How do I book a CYRUNE demo?','Use the booking form to choose an available time for a 30-minute demo, or request a callback. You can also email info@cyrunecreative.com.']
];
export const pages={
 '/cookies':['Meet the AI Agents | CYRUNE','Choose a Cookie for enquiries, scheduling, follow-ups, customer care or daily reports.','Meet the Cookies',cookies.map(([,name,,summary])=>[name,summary])],
 '/how-it-works':['How CYRUNE Works','Explore how CYRUNE’s AI Cookies handle enquiries, scheduling, follow-ups and customer care.','How CYRUNE works',[
  ['Meet the team','Nila handles enquiries, Ori helps schedule appointments, Milo follows up, Luma supports customers and Tavi monitors operations.'],
  ['Set your rules','The CYRUNE team helps connect your calendar and set your opening hours, business rules and preferred tone.'],
  ['Review what matters','Use the owner inbox to review requests and manage decisions. Customer concerns can be brought to your team.']]],
 '/industries':['AI Agents for Local Businesses | CYRUNE','See how CYRUNE Cookies support clinics, salons, coaching institutes, real estate, travel, showrooms and home services.','AI agents for local businesses',[
  ['Clinics and salons','Nila gathers appointment enquiries while Ori helps offer available times and reminders.'],
  ['Coaching and real estate','Nila collects class or property details, Ori helps schedule visits and Milo follows up with interested leads.'],
  ['Travel, showrooms and home services','Collect details for quotes or visits and bring urgent customer concerns to the owner.']]],
 '/pricing':['CYRUNE Pricing and Quotes','Choose the CYRUNE Cookies your business needs and request a quote based on your team and message volume.','Choose your Cookie team',[
  ['How quotes work','Your monthly quote depends on the Cookies you choose and the number of messages you receive.'],
  ['Start small','Start with one or two Cookies and discuss your calendar, replies and business rules during a demo.']]],
 '/about':['About CYRUNE','Meet CYRUNE, founded by John Kothapalli and Prudvini Naidu to help local businesses manage daily customer operations.','About CYRUNE',[
  ['Our purpose','We started CYRUNE so local business owners could put down their phones after closing time.'],
  ['Our founders','John Kothapalli is the founder and Prudvini Naidu is the co-founder. The team helps set up Cookies around your hours, calendar and communication style.']]],
 '/questions':['CYRUNE Frequently Asked Questions','Find answers about Cookie setup, reply times, customer concerns and choosing an AI agent team.','Frequently asked questions',answers],
 '/book-demo':['Book a CYRUNE Demo','Request a 30-minute CYRUNE demo to see how AI Cookies handle customer enquiries and appointments.','Book a CYRUNE demo',[
  ['What to expect','Bring a question your customers often ask. In 30 minutes, we’ll show how the team replies and how you can approve it.'],
  ['Choose a time','Open the booking form in the interactive experience to select an available time or request a callback.']]],
 '/contact':['Contact CYRUNE','Contact CYRUNE about AI agents, demos and business enquiries.','Contact CYRUNE',[
  ['Email us','Write to info@cyrunecreative.com or use the enquiry form in the interactive experience.'],
  ['Request a callback','Use the callback option to share your details with the CYRUNE team.']]]
};
