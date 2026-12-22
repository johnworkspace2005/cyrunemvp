// Shared by the email draft and the server. No recipient comes from form data.
export const contactEmail='info@cyrunecreative.com';
export const requests=['Demo','Callback','Enquiry'];
export const hours=Array.from({length:19},(_,i)=>String(10+Math.floor(i/2))+':'+(i%2?'30':'00'));

export function indiaDate(daysAhead=0){
  return new Date(Date.now()+330*60000+daysAhead*86400000).toISOString().slice(0,10);
}

export const halfHour=time=>typeof time==='string' && /^(?:[01]\d|2[0-3]):(?:00|30)$/.test(time);
export const slotStamp=slot=>Date.parse(slot+':00+05:30');

export function checkRequest(data){
  if(!data || !requests.includes(data.kind) || data.consent!==true)return 'Choose a request and agree to be contacted.';
  const max={name:80,business:100,industry:80,email:180,phone:28,message:600,team:60};
  for(const [key,limit] of Object.entries(max)){
    const val=data[key];
    if(typeof val!=='string'||val.length>limit||(key!=='message'&&/[\r\n]/.test(val)))return 'Check the details and try again.';
  }
  if(!data.name.trim()||!data.business.trim()||!data.industry.trim())return 'Enter your name, business and industry.';
  if(data.team&&!data.team.split(', ').every(name=>['Nila','Ori','Milo','Luma','Tavi'].includes(name)))
    return 'Check the selected Cookies.';
  if(!/^[^\s@,;<>?&#:]+@[a-z\d.-]+\.[a-z]{2,}$/i.test(data.email))return 'Enter a valid email address.';
  if((data.phone||data.kind!=='Enquiry')&&(!/^\+?[\d(). -]+$/.test(data.phone)||!(/^\d{7,15}$/.test(data.phone.replace(/\D/g,'')))))
    return 'Enter a phone number with 7 to 15 digits.';
  if(data.kind==='Enquiry'&&!data.message.trim())return 'Tell us what you need help with.';
  if(data.kind==='Demo'){
    if(typeof data.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(data.date)||!halfHour(data.time))
      return 'Choose a date and time.';
    const when=slotStamp(data.date+'T'+data.time);
    if(!(when>Date.now())||new Date(when+330*60000).toISOString().slice(0,10)!==data.date)return 'Choose a future time in India.';
  }
  return '';
}

export function emailContent(data){
  const subject='CYRUNE website / '+data.kind+' request';
  const text=[
    'Name: '+data.name,'Business: '+data.business,'Industry: '+data.industry,
    'Email: '+data.email,'Phone / WhatsApp: '+(data.phone||'Not supplied'),
    'Cookies: '+(data.team||'Undecided'),
    ...(data.kind==='Demo'?['Preferred time: '+data.date+' at '+data.time+' IST (30 minutes)']:[]),
    'Consent to contact: Yes','','Message',data.message||'No additional message.'
  ].join('\r\n');
  return {subject,text};
}

export function emailDraft(data){
  const {subject,text}=emailContent(data);
  return 'mailto:'+contactEmail+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(text);
}
