import { contactEmail } from './enquiries.js';
import { agents } from './agents-data.js';

const topics = [
  /enquir|inquir|inbound|new lead|first response/,
  /schedul|appointment|reserv|reminder|calendar|book/,
  /follow.?up|quiet lead|re.?engage/,
  /complaint|customer (care|support|service)|customer question/,
  /report|monitor|operation|blocker|oversight/,
];

export const orbitLinks={
  book_demo:{href:'/book-demo',label:'Book a demo'},
  contact:{href:'/contact',label:'Contact CYRUNE'},
  walkthrough:{href:'/how-it-works',label:'Try the walkthrough'}
};
export const orbitSections=['home','cookies','how-it-works','industries','pricing','about','questions','book-demo','contact'];
export function validOrbitReply(reply){
  return !!reply && typeof reply.text==='string' && !!reply.text.trim() && reply.text.length<=700 &&
    typeof reply.action==='string' && (reply.action==='none'||Object.hasOwn(orbitLinks,reply.action));
}

export function orbitReply(question) {
  const q = question.toLowerCase();
  if (/pric|cost|how much|trial|subscription|quote|fees?\b/.test(q))
    return {action:'book_demo',text:'Monthly quotes depend on the Cookies you choose and your message volume. Setup is free for founding customers. Book a 30-minute demo for a quote.'};
  if (/contact|phone|email|talk to|speak to/.test(q))
    return {action:'contact',text:'Email '+contactEmail+' or call +91 99082 21370.'};
  if (/call me|callback|call back|demo|sign up|get started|hire/.test(q))
    return {action:'book_demo',text:'Choose a preferred 30-minute time in India or request a callback. Our team will confirm the time by email.'};
  if (/integrat|whatsapp|crm|security|secure|privacy|gdpr|language|guarantee|how long/.test(q))
    return {action:'contact',text:'I don’t have verified details about that. Please check with our team.'};
  if (/approv|take over|in control|voice note/.test(q))
    return {action:'walkthrough',text:'You decide from Telegram. Approve, edit or take over any draft before it reaches a customer, or approve a type of reply once and let it go out on its own. You can also answer with a voice note.'};
  if (/night|quiet hours|9 pm|unsubscribe|\bstop\b|spam|too many messages/.test(q))
    return {action:'walkthrough',text:'Nila replies to new enquiries day and night. Follow-ups are not sent between 9 pm and 9 am. They end after three attempts without a reply, and a customer who says stop is not messaged again.'};
  if (/who are you|your name|what can you do|are you a/.test(q))
    return {action:'none',text:'I’m CYRUNE’s visitor assistant. I answer questions using this website’s information. I’m separate from the five Cookies that work for businesses.'};
  if (/how .*work|example|workflow|walk me through/.test(q) && !agents.some(a=>q.includes(a.name.toLowerCase())))
    return {action:'walkthrough',text:'For example, Nila replies to a new customer and finds out what they need. Ori offers three free slots and books the one you confirm. If the lead goes quiet, Milo follows up. Luma handles questions and Tavi sends your 8 pm summary.'};
  const matches = agents.filter((a,i)=>new RegExp('\\b'+a.name+'\\b','i').test(q) || topics[i].test(q));
  if (matches.length) return {action:'walkthrough',text:matches.map(a=>a.name+' '+a.description[0].toLowerCase()+a.description.slice(1)).join(' ')};
  if (/cookie|employees?|agents?|team|how many/.test(q))
    return {action:'walkthrough',text:'Cookies are CYRUNE’s five AI employees. '+agents.map(a=>a.name+' handles '+a.role.toLowerCase()).join('. ')+'.'};
  if (/cyrune|business|company|services|offer|what do you|help me|^hi\b|hello|^hey\b/.test(q))
    return {action:'walkthrough',text:'CYRUNE builds AI employees for businesses. They answer enquiries, book appointments, follow up with leads, handle customer questions and send daily reports.'};
  return {action:'contact',text:'I don’t have that information on this site. Try asking “What does CYRUNE do?” or “Who handles bookings?”'};
}
