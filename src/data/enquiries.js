// Shared by the email draft and the server. No recipient comes from form data.
export const contactEmail='info@cyrunecreative.com';
export const requests=['Demo','Callback','Enquiry'];
export const hours=Array.from({length:19},(_,i)=>String(10+Math.floor(i/2))+':'+(i%2?'30':'00'));
export const bookingWindowDays=90;

export function indiaDate(daysAhead=0){
  return new Date(Date.now()+330*60000+daysAhead*86400000).toISOString().slice(0,10);
}

export const halfHour=time=>typeof time==='string' && /^(?:[01]\d|2[0-3]):(?:00|30)$/.test(time);
export const slotStamp=slot=>Date.parse(slot+':00+05:30');

export function dateOK(date, first=indiaDate(), last=indiaDate(bookingWindowDays)){
  if(typeof date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(date))return false;
  const stamp=Date.parse(date+'T00:00:00Z');
  return Number.isFinite(stamp) && new Date(stamp).toISOString().slice(0,10)===date && date>=first && date<=last;
}

export function requestFieldErrors(data){
  const errors={};
  if(!data.name.trim())errors.name='Enter your name.';
  if(data.kind==='Enquiry'&&!data.business.trim())errors.business='Enter your business name.';
  if(data.kind==='Enquiry'&&!data.industry.trim())errors.industry='Choose an industry.';
  if(!/^[^\s@,;<>?&#:]+@[a-z\d.-]+\.[a-z]{2,}$/i.test(data.email))errors.email='Enter a valid email address.';
  if((data.phone||data.kind!=='Enquiry')&&(!/^\+?[\d(). -]+$/.test(data.phone)||!/^\d{7,15}$/.test(data.phone.replace(/\D/g,'')))){
    errors.phone='Enter a phone number with 7 to 15 digits.';
  }
  if(data.kind==='Enquiry'&&!data.message.trim())errors.message='Tell us what you need help with.';
  if(data.kind==='Demo'){
    if(!data.date)errors.date='Choose a date.';
    else if(!dateOK(data.date))errors.date='Choose a date within the booking window below.';
    if(!halfHour(data.time))errors.time='Choose an available time.';
    else if(!errors.date && !(slotStamp(data.date+'T'+data.time)>Date.now()))errors.time='Choose a future time in India.';
  }
  if(!data.consent)errors.consent='Agree to be contacted about this request.';
  return errors;
}

export function checkRequest(data){
  if(!data || !requests.includes(data.kind) || data.consent!==true)return 'Choose a request and agree to be contacted.';
  const max={name:80,business:100,industry:80,email:180,phone:28,message:600,team:60};
  for(const [key,limit] of Object.entries(max)){
    const val=data[key];
    if(typeof val!=='string'||val.length>limit||(key!=='message'&&/[\r\n]/.test(val)))return 'Check the details and try again.';
  }
  if(data.team&&!data.team.split(', ').every(name=>['Nila','Ori','Milo','Luma','Tavi'].includes(name)))
    return 'Check the selected Cookies.';
  return Object.values(requestFieldErrors(data))[0]||'';
}

export function emailContent(data){
  const subject='CYRUNE website / '+data.kind+' request';
  const text=[
    'Name: '+data.name,'Business: '+(data.business||'Not supplied'),'Industry: '+(data.industry||'Not supplied'),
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
