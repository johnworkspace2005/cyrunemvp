export const profiles=[
  {
    tasks:['Replies to incoming enquiries.', 'Asks for the details your team needs.', 'Passes qualified requests to the next Cookie.'],
    sample:['Customer · Could I view a two-bedroom flat this week?', 'Nila · Which neighbourhood would you like to visit?'],
    approval:'Your team handles unusual requests and decides which replies need review.',
    handoff:'Ori', next:'Nila passes viewing and appointment requests to Ori.',
    faq:[
      ['Can Nila handle enquiries after closing?', 'Nila can collect enquiry details after hours for your team to review.'],
      ['Can we choose which questions Nila asks?', 'Yes. Set the questions around the details you need from customers.'],
      ['Can Nila offer appointment times?', 'Nila gathers the details. Ori checks availability and offers times.'],
    ],
  },
  {
    tasks:['Checks availability in your connected calendar.', 'Offers available times.', 'Sends appointment reminders.'],
    sample:['Customer · Is there anything after 5 pm?', 'Ori · Thursday at 5:30 pm or Friday at 6 pm. Which works for you?'],
    approval:'Choose whether a requested booking needs approval before it’s confirmed.',
    handoff:'Tavi', next:'Ori passes booking updates to Tavi for the daily report.',
    faq:[
      ['Does Ori work around our opening hours?', 'Yes. Your opening hours and calendar availability guide the times Ori offers.'],
      ['Can my team approve bookings?', 'Yes. Your team can review requests in the owner inbox.'],
      ['Can Ori send reminders?', 'Yes. Ori can remind customers about their appointments.'],
    ],
  },
  {
    tasks:['Finds enquiries where the customer has gone quiet.', 'Prepares a friendly check-in.', 'Flags replies for your team.'],
    sample:['Milo · Would you like to talk through the quote we sent?', 'Customer · Yes, could we speak on Friday?'],
    approval:'Milo can prepare follow-ups for you to review before they go out.',
    handoff:'Ori', next:'If the customer wants to book, Ori can take over scheduling.',
    faq:[
      ['Do follow-ups use our tone?', 'Yes. During setup, we use your preferred tone and examples.'],
      ['Can I edit a follow-up?', 'Yes. Review the draft and edit it before approving it.'],
      ['What happens when a lead replies?', 'Milo brings the reply back into the workflow so the team can take the next step.'],
    ],
  },
  {
    tasks:['Answers questions using your approved FAQ.', 'Recognises complaints that need a person.', 'Brings the conversation and a draft to your team.'],
    sample:['Customer · My order hasn’t arrived.', 'Luma · I’ll pass this to the team so they can check what happened.'],
    approval:'Your team reviews complaint replies and can edit the draft or take over.',
    handoff:'Tavi', next:'Tavi includes escalated issues in the owner’s daily report.',
    faq:[
      ['What does Luma use to answer questions?', 'Luma uses the FAQ and business information you approve.'],
      ['What if Luma doesn’t know the answer?', 'Luma can bring the question to your team.'],
      ['Can I take over a complaint?', 'Yes. Review the draft, write your own response or take over the conversation.'],
    ],
  },
  {
    tasks:['Summarises enquiries, bookings, follow-ups and issues.', 'Flags stalled work that needs attention.', 'Shows the owner what to review next.'],
    sample:['Owner · What still needs my attention today?', 'Tavi · One visit needs approval and one customer issue needs a reply.'],
    approval:'The owner decides how to resolve any flagged work and which actions to approve.',
    handoff:'Luma', next:'Tavi flags unresolved work for the owner, who can hand customer issues back to Luma.',
    faq:[
      ['What appears in the daily report?', 'Enquiries, visits, follow-ups and unresolved issues from the Cookie team.'],
      ['Does Tavi handle incoming enquiries?', 'Nila handles new enquiries. Tavi reports on the team’s work.'],
      ['Does Tavi resolve flagged issues automatically?', 'Tavi surfaces what needs attention so you can decide what happens next.'],
    ],
  },
];
