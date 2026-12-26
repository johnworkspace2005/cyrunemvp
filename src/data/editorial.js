export const articles = [
  {
    slug:'what-is-an-ai-employee', category:'Operations', agent:'Tavi', theme:'yellow', minutes:2,
    title:'What does an AI employee do at a local business?',
    description:'Follow a sample property enquiry through CYRUNE’s five AI employees, from the first question to the owner’s daily report.',
    sections:[
      ['What is an AI employee?', 'At CYRUNE, an AI employee is software that handles a specific business task using rules you set. We call our five AI employees Cookies. In this example from our real estate demo, a customer named Asha wants to see a two-bedroom flat this week.'],
      ['Nila asks for one missing detail', 'Asha has already said what she wants and when. Nila asks, “Which neighbourhood would you like to visit?” Asha chooses Jubilee Hills. Now the team can check viewing times for the right property.'],
      ['Ori checks the calendar', 'Ori offers available viewing times. If the owner needs to approve visits, the time Asha picks stays pending until the owner accepts it. A confirmation can then include the date, time and meeting point.'],
      ['Milo follows up if Asha goes quiet', 'Suppose Asha stops replying before picking a time. Milo can prepare a short message for the owner to review. “Hi Asha, would a video tour be easier for you?” Once Asha books, she no longer needs a prompt to choose a time.'],
      ['Luma knows when to involve the owner', 'If Asha asks about parking, Luma can use the property’s visitor guide to direct her to the bays beside Gate 2. If she arrives and nobody is there, the owner needs to step in. Luma passes the complaint along with a suggested reply.'],
      ['Tavi shows what still needs attention', 'At the end of the day, Tavi flags unresolved work in the owner’s report. A pending visit needs a decision. A missed visit needs a person to contact Asha. Those two situations call for different actions, even though both involve the same property.'],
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
      ['Make the handoff easy', 'Give the person taking over the original question, the details already collected, and the next action. In the CYRUNE walkthrough, Nila gathers what’s missing before Ori can offer a time.'],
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
      ['Walk through the approval', 'In the CYRUNE sample, Ori offers a time after Nila collects the required details. The owner can review the choice before the confirmation goes out.'],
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
      ['Review the handoffs together', 'Look for common cases the team could answer more consistently and for messages that should have been escalated sooner. In the walkthrough, Luma passes concerns to the owner for a personal reply.'],
    ],
  },
];

export const blogDescription='Practical notes on enquiries, appointments, and customer care for local businesses.';
