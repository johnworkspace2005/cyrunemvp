const companyGuideSlug = 'what-is-cyrune-creative';
export const companyGuidePath = '/blog/' + companyGuideSlug;
export const companyGuideTitle = 'What is CYRUNE Creative?';

export const articles = [
  {
    slug:companyGuideSlug, category:'Meet CYRUNE', agent:'Nila', theme:'blue', minutes:2,
    title:companyGuideTitle,
    description:'CYRUNE Creative builds AI employees called Cookies for local businesses. Here’s how to choose a first task for one of them.',
    published:'2026-12-26', team:true,
    sections:[
      ['Why five Cookies?', 'John Kothapalli and Prudvini Naidu founded CYRUNE to help business owners keep up with customers. Think of a salon at closing time. Someone wants a Saturday appointment, another person needs to change a booking and a third is unhappy with a visit. Each message needs a different response.'],
      ['Who takes the first message?', 'Nila handles new enquiries. If someone asks for a haircut on Saturday, Nila can ask whether they have a preferred stylist. Ori handles scheduling. Ori can offer three free times from the calendar, then send reminders 24 hours and 2 hours before the confirmed visit.'],
      ['Who looks after the open conversations?', 'Milo follows up people who have gone quiet, at most three times. Luma answers routine questions using information the business approves and brings complaints to a person. Tavi checks every hour for anything stuck and sends the owner a summary at 8 pm.'],
      ['How much control does the owner keep?', 'You decide what the Cookies can answer, which messages need review and when a person takes over. Each decision takes one tap on Telegram. For the salon, the team might allow an immediate reply about opening hours and reserve a complaint about a visit for the manager.'],
      ['Which Cookie should you try first?', 'Look at your last five unanswered messages. If customers were waiting for a first reply, try Nila. If most were waiting for a time, try Ori. Bring one example without personal details to the demo and see what happens when the customer changes their mind.'],
    ],
  },
  {
    slug:'clinic-appointment-bookings', category:'Clinics', agent:'Ori', theme:'mint', minutes:2,
    title:'How can a clinic confirm the right appointment?',
    description:'A sample booking at a two-branch dental clinic shows how Nila and Ori collect a preference, check availability and leave the final decision with reception.',
    published:'2026-12-26',
    sections:[
      ['Start with the missing detail', 'In the CYRUNE clinic demo, Kiran asks, “Can I book a dental check-up for tomorrow?” The clinic has two locations. Nila asks which branch works best. Kiran has already supplied the type of visit and the day, so there is no reason to ask for either again.'],
      ['Offer a time at the chosen branch', 'Suppose Kiran chooses Lake Road. Ori checks the available times there. If only Central has an opening, ask whether Kiran would consider that branch before offering the appointment. A free slot across town might be impossible to reach.'],
      ['Make the status clear', 'If reception needs to approve the request, an example reply is “We’ve asked the Lake Road team for Tuesday at 5 pm. Please wait for confirmation before travelling.” Once the team approves it, the confirmation should repeat the branch, date and time and explain how to request a change.'],
      ['Give the front desk the right question', 'In the demo, the visitor guide explains what to bring to reception. Luma can use that guide to answer a routine question. If Kiran reports a duplicate charge, a staff member needs to check the payment record before promising a refund.'],
      ['Test the booking before you use it', 'Try three fictional requests with your team. Pick a time that just filled up, change the branch halfway through and ask for a booking after closing. For each test, check what the customer sees and who at reception owns the next step. Use fictional details throughout the demo.'],
    ],
  },
  {
    slug:'ai-employees-and-automation', category:'Business workflows', agent:'Milo', theme:'orange', minutes:2,
    title:'When should you use an AI employee or a fixed rule?',
    description:'A booking reminder can run on a timer. A customer who replies “Can we do it later?” needs a different kind of help.',
    published:'2026-12-26',
    sections:[
      ['Use a rule when the next step is certain', 'Say your showroom sends a reminder the day before each confirmed visit. A simple rule can check the booking status and the time. Cancelled appointments should drop out of that list. You can test the rule against a calendar without interpreting a single message.'],
      ['Use an AI employee when the words change the task', 'A buyer replies, “Can we do it later?” Later might mean this afternoon or next week. A useful reply asks which day works before offering another slot. In CYRUNE, Ori handles scheduling and offers new slots when someone needs to move. Milo follows up when a conversation goes quiet, after 1, 3 and 7 days.'],
      ['Keep the decision with a person when the stakes change', 'If the buyer says, “You cancelled twice. Can I get my deposit back?”, a booking reminder is the wrong next step. Luma can pass the complaint to the owner, who can review the booking history and decide how to respond.'],
      ['Try a three-message test', 'Write down how your team would handle “See you at five”, “Can we move it?” and “Please stop contacting me.” The first can leave the booking unchanged. The second needs a question. The third needs follow-ups to stop. Walk through each case before approving the workflow.'],
      ['Measure one thing this week', 'Count how many customers had to repeat a detail they already gave you. Review the messages where it happened. That gives you a concrete place to improve the handoff between a rule, an AI employee and a person.'],
    ],
  },
  {
    slug:'what-is-an-ai-employee', team:true, category:'Operations', agent:'Tavi', theme:'yellow', minutes:2,
    title:'What does an AI employee do at a local business?',
    description:'Follow a sample property enquiry through CYRUNE’s five AI employees, from the first question to the owner’s daily report.',
    sections:[
      ['What is an AI employee?', 'At CYRUNE, an AI employee is software that handles a specific business task using rules you set. We call our five AI employees Cookies. In this example from our real estate demo, a customer named Asha wants to see a two-bedroom flat this week.'],
      ['Nila asks for one missing detail', 'Asha has already said what she wants and when. Nila asks, “Which neighbourhood would you like to visit?” Asha chooses Jubilee Hills. Now the team can check viewing times for the right property.'],
      ['Ori checks the calendar', 'Ori offers three free viewing times. The time Asha picks stays pending until the owner confirms it with one tap. A confirmation can then include the date, time and meeting point.'],
      ['Milo follows up if Asha goes quiet', 'Suppose Asha stops replying before picking a time. After a day, Milo prepares a short message for the owner to review. “Hi Asha, would a video tour be easier for you?” Once Asha books, she no longer needs a prompt to choose a time.'],
      ['Luma knows when to involve the owner', 'If Asha asks about parking, Luma can use the property’s visitor guide to direct her to the bays beside Gate 2. If she arrives and nobody is there, the owner needs to step in. Luma passes the complaint along with a suggested reply.'],
      ['Tavi shows what still needs attention', 'Every hour, Tavi looks for work that is stuck. At 8 pm the owner gets a summary of the day. A pending visit needs a decision. A missed visit needs a person to contact Asha. Those two situations call for different actions, even though both involve the same property.'],
      ['Try it on your last enquiry', 'Write down the first question your team asked, where they checked the answer and which decision needed a person. Use those three details to choose one task to try in a demo. Leave out customer names and contact details.'],
    ],
  },
  {
    slug:'after-hours-enquiries', category:'Enquiries', agent:'Nila', theme:'blue', minutes:3,
    title:'What happens after closing time?',
    description:'Build a first reply that makes the next morning easier for your customers and your team.',
    sections:[
      ['Start with an acknowledgement', 'Tell the customer their message arrived, when they can expect a reply, and what happens next. A salon can explain that the team will confirm availability in the morning. A property business can ask for a preferred neighbourhood before suggesting a viewing.'],
      ['Ask one useful question', 'Pick the detail that changes what your team does next. For a service enquiry, that could be the type of work. For a viewing, it could be the area or budget. Asking one question at a time keeps the exchange simple.'],
      ['Make the handoff easy', 'Give the person taking over the original question, the details already collected, and the next action. In the CYRUNE walkthrough, Nila gathers what’s missing before Ori can offer a time. Nila replies day and night, so that part can be done before you open.'],
      ['Try it with your own last five enquiries', 'Look for the first question your team asked and the information they needed before moving forward. Those examples are a useful starting point for your after-hours reply.'],
    ],
  },
  {
    slug:'appointment-confirmations', category:'Scheduling', agent:'Ori', theme:'mint', minutes:3,
    title:'A better way to confirm appointments',
    description:'Make the difference between an offered time, a held time, and a confirmed booking clear.',
    sections:[
      ['Offer times the team can honour', 'Start with accurate business hours, blocked dates, and the right appointment length. Offer a small number of times and include the time zone when there could be any doubt.'],
      ['Tell customers what stage they’re at', 'If the team needs to approve a requested time, explain that it is pending. Once it is confirmed, repeat the date and time and explain how to reschedule. That gives customers a clear next step at either stage.'],
      ['Use reminders to answer practical questions', 'A useful reminder repeats the confirmed time and says what to bring or how to join. It can also make it easier to cancel early so the slot can be offered to someone else.'],
      ['Walk through the approval', 'In the CYRUNE sample, Ori offers three free slots after Nila collects the required details. The owner confirms the choice with one tap before the confirmation goes out. Reminders follow 24 hours and 2 hours before.'],
    ],
  },
  {
    slug:'customer-care-handoffs', category:'Customer care', agent:'Luma', theme:'lilac', minutes:3,
    title:'When an AI employee should hand over to a person',
    description:'Give routine questions quick answers and put complaints and exceptions in the right hands.',
    sections:[
      ['Define the repeatable answers', 'Start with questions your team already answers consistently, such as opening hours, an appointment process, or what to bring. Give your AI employee a reliable source and assign someone to keep it current.'],
      ['Choose the cases a person should review', 'Complaints, payment disputes, exceptions, and safety concerns are good candidates for human review. Write down when to stop and who gets the case, including what happens outside business hours.'],
      ['Carry the context forward', 'A handoff should include what the customer asked for, which answer they received, and what remains unresolved. Acknowledge the issue and avoid promising an outcome someone still needs to approve.'],
      ['Review the handoffs together', 'Look for common cases the team could answer more consistently and for messages that should have been escalated sooner. In the walkthrough, Luma passes concerns to the owner for a personal reply. Once a ticket is dealt with, Luma asks “Was this solved?”, and a “no” opens it again.'],
    ],
  },
];

export const blogDescription='Practical notes on enquiries, appointments, and customer care for local businesses.';
