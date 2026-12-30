import { agents } from '@/data/agents';

// Invented examples for the public walkthrough. No production records or services.
export const examples = [
  {
    business:'Real estate', name:'Asha', interest:'Two-bedroom flat', meeting:'site visit',
    enquiry:'I’m looking for a two-bedroom flat. Could I visit this week?',
    missing:'Preferred area', reply:'Hi Asha! Which neighbourhood would you like to visit?',
    choices:['Jubilee Hills','Banjara Hills'],
    faq:'Is there visitor parking?', answer:'Yes. Use the visitor bays beside Gate 2 and check in at reception.',
    source:'Visitor guide · p. 2', issue:'I arrived for my visit, but nobody was there.',
    voice:'Offer Asha a video tour as well.', alternative:'Hi Asha, would a video tour be easier for you?',
  },
  {
    business:'Clinic', name:'Kiran', interest:'Dental check-up', meeting:'consultation',
    enquiry:'Can I book a dental check-up for tomorrow?',
    missing:'Preferred branch', reply:'Hi Kiran! Which clinic branch works best for you?',
    choices:['Central clinic','Lake Road clinic'],
    faq:'What do I need at reception?', answer:'Please bring a photo ID. Reception can look up your booking by name.',
    source:'First visit guide · p. 1', issue:'I was charged twice for my visit.',
    voice:'Offer to call Kiran about the booking.', alternative:'Hi Kiran, would you like us to call about your booking?',
  },
  {
    business:'Coaching', name:'Riya', interest:'Design course', meeting:'trial class',
    enquiry:'I’m interested in your design course. Could I try a class?',
    missing:'Class format', reply:'Hi Riya! Would you prefer an online class or a classroom session?',
    choices:['Online','In person'],
    faq:'Do I need my own software?', answer:'No. Your trial includes a browser workspace and a sample project.',
    source:'Trial class FAQ · p. 3', issue:'My class was cancelled without notice.',
    voice:'Offer Riya a short course preview.', alternative:'Hi Riya, would you like to see a preview of the design course?',
  },
] as const;

export const slots=['10:30 am','2:00 pm','5:30 pm'];
type Actor=typeof agents[number]['name'] | 'Owner';
export type Entry={by:Actor; text:string};
export function start(id=0){
  const item=examples[id];
  return {
    id, agent:0, detail:'', slot:'', confirmation:'', manual:false, reminded:false,
    follow:'', followByOwner:false, voice:false, faq:false, ticket:'' as ''|'complaint'|'unknown', resolved:'',
    alert:false, checked:false, report:'daily' as 'daily'|'monthly',
    log:[
      {by:'Nila',text:'Sent a first reply in 42 seconds and alerted the owner on Telegram.'},
      {by:'Nila',text:'Saved '+item.name+'’s website enquiry. Missing field — '+item.missing.toLowerCase()+'.'},
    ] as Entry[],
  };
}
export type Case=ReturnType<typeof start>;
export type Step=
  | {type:'tab';index:number}
  | {type:'qualify'|'slot';value:string}
  | {type:'send';value:string;manual:boolean}
  | {type:'remind'|'voice'|'faq'|'complaint'|'unknown'|'check'|'alert'|'daily'|'monthly'};

export function draft(s:Case){
  const item=examples[s.id];
  if(s.agent===1)return 'See you tomorrow at '+s.slot+', '+item.name+'! We’ll send a reminder before your '+item.meeting+'.';
  if(s.agent===2)return s.voice?item.alternative:
    s.confirmation&&!s.manual?'Hi '+item.name+', is there anything else you need for your '+item.meeting+'?':
    'Hi '+item.name+', are you still interested in a '+item.meeting+'? We can find a time that works for you.';
  if(s.ticket==='unknown')return 'Thanks for asking, '+item.name+'. I’ll check the available options and get back to you.';
  return 'I’m sorry about that, '+item.name+'. I’ll look into it and get back to you today.';
}
export function status(s:Case){
  if(s.manual)return 'Owner handling';
  if(s.confirmation)return 'Appointment booked';
  if(s.slot)return 'Awaiting approval';
  return s.detail?'Qualified':'Qualifying';
}
export function nextAction(s:Case){
  if(s.ticket&&!s.resolved)return 'Owner review · Now';
  if(s.manual)return 'Owner to arrange a time';
  if(s.slot&&!s.confirmation)return 'Approve the appointment';
  if(s.follow)return 'Milo · In 3 days if there is no reply';
  if(s.confirmation)return s.reminded?'Attend the '+examples[s.id].meeting:'Ori · Send a reminder';
  return s.detail?'Ori · Offer appointment times':'Nila · Collect '+examples[s.id].missing.toLowerCase();
}
export function pending(s:Case){
  return [
    s.slot&&!s.confirmation&&!s.manual&&'Confirm the '+s.slot+' booking in Telegram',
    s.ticket&&!s.resolved&&(s.ticket==='complaint'?'Urgent complaint for the owner':'Question outside the approved FAQ'),
    s.alert&&'Calendar sync failed in the sample workflow',
    s.checked&&!s.follow&&!s.slot&&'No recent customer reply. Review Milo’s follow-up.',
  ].filter((x):x is string=>!!x);
}

export function advance(s:Case,step:Step):Case{
  const item=examples[s.id];
  const record=(by:Actor,text:string,change:Partial<Case>)=>({...s,...change,log:[{by,text},...s.log]});
  switch(step.type){
    case 'tab':return {...s,agent:step.index};
    case 'qualify':return s.detail||!step.value.trim()?s:record('Nila','Qualified the lead. '+item.missing+' — '+step.value+'.',{detail:step.value});
    case 'slot':return !s.detail||s.confirmation||s.manual||step.value===s.slot?s:
      record('Ori','Customer chose tomorrow at '+step.value+'. Requested owner confirmation.',{slot:step.value});
    case 'send':{
      const text=step.value.trim();
      if(!text)return s;
      if(s.agent===1&&s.slot&&!s.confirmation&&!s.manual){
        if(step.manual)return record('Owner','Took over scheduling. No calendar event created. “'+text+'”',{manual:true,confirmation:text});
        return record('Ori','Owner confirmed. Added the '+item.meeting+' to the sample calendar for tomorrow at '+s.slot+'. “'+text+'”',{confirmation:text});
      }
      if(s.agent===2&&!s.follow)return record(step.manual?'Owner':'Milo','Sent a follow-up. “'+text+'”',{follow:text,followByOwner:step.manual});
      if(s.agent===3&&s.ticket&&!s.resolved)return record('Owner','Replied to the support ticket. “'+text+'”',{resolved:text});
      return s;
    }
    case 'remind':return s.reminded||!s.confirmation||s.manual?s:record('Ori','Set the simulated reminders for 24 hours and 2 hours before '+s.slot+'.',{reminded:true});
    case 'voice':return s.voice||s.follow?s:record('Milo','Prepared a draft from the sample voice note.',{voice:true});
    case 'faq':return s.faq?s:record('Luma','Answered from the approved '+item.source+'. Closed the FAQ ticket.',{faq:true});
    case 'complaint':
    case 'unknown':return s.ticket?s:record('Luma',step.type==='complaint'?'Opened an urgent ticket and alerted the owner.':'No approved answer. Routed the question to the owner.',{ticket:step.type});
    case 'check':return s.checked?s:record('Tavi','Ran the hourly check. '+(s.slot||s.follow?'No stalled lead.':'Flagged the quiet enquiry for review.'),{checked:true});
    case 'alert':return record('Tavi',s.alert?'Calendar sync restored.':'Detected a broken calendar sync and alerted the owner.',{alert:!s.alert});
    case 'monthly':case 'daily':return {...s,report:step.type};
  }
}

// Automatic playback uses exactly the same decisions as the manual controls.
export function nextStep(s:Case):Step|null{
  const tab=(index:number):Step=>({type:'tab',index});
  const approve:Step={type:'send',value:draft(s),manual:false};
  switch(s.agent){
    case 0:return s.detail?tab(1):{type:'qualify',value:examples[s.id].choices[0]};
    case 1:
      if(!s.detail)return tab(0);
      if(!s.slot)return {type:'slot',value:slots[1]};
      if(!s.confirmation)return approve;
      if(!s.manual&&!s.reminded)return {type:'remind'};
      return tab(2);
    case 2:
      if(s.follow)return tab(3);
      return s.voice?approve:{type:'voice'};
    case 3:
      if(!s.faq&&!s.ticket)return {type:'faq'};
      if(!s.ticket)return {type:'complaint'};
      return tab(4);
    case 4:return s.checked?null:{type:'check'};
    default:return null;
  }
}

// The one line the owner sees first.
export function ownerUpdate(s:Case){
  switch(s.agent){
    case 0: return s.detail?'Qualified lead':'New enquiry';
    case 1:
      if(s.manual)return 'Owner replied';
      if(s.reminded)return 'Reminder sent';
      if(s.confirmation)return 'Booked · '+s.slot;
      if(s.slot)return 'Approve '+s.slot;
      return s.detail?'Times offered':'Waiting for details';
    case 2: return s.follow?'Follow-up sent':s.voice?'Voice draft ready':'Review draft';
    case 3:
      if(s.resolved)return 'Ticket closed';
      if(s.ticket)return s.ticket==='complaint'?'Urgent ticket':'Review request';
      return s.faq?'FAQ answered':'Checking FAQ';
    default: {
      const count=pending(s).length;
      if(s.alert)return 'Sync failed';
      if(count)return count===1?'1 open alert':count+' open alerts';
      return s.checked?'All clear':s.report==='daily'?'Daily report':'Monthly report';
    }
  }
}
