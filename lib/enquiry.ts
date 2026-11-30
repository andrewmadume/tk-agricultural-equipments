type MailEnv={RESEND_API_KEY?:string;COMPANY_EMAIL?:string;EMAIL_FROM?:string};
const windows=new Map<string,{count:number;until:number}>();
const kinds=['Product Enquiry','Request for Quotation','Bulk Purchase','Equipment Sourcing','General Enquiry'];
const limits:Record<string,number>={'Full name':100,'Company or farm':150,'Email address':254,'Phone number':40,Equipment:200,'Enquiry type':50,Quantity:6,Message:5000,website:200};
const reply=(message:string,status:number)=>Response.json({message},{status,headers:{'Cache-Control':'no-store'}});
export function validateEnquiry(d:Record<string,unknown>,now=Date.now()):string|null{
 for(const [key,max]of Object.entries(limits)){if(d[key]!==undefined&&(typeof d[key]!=='string'||String(d[key]).length>max))return 'Please check the length and format of your enquiry.'}
 for(const key of ['Full name','Email address','Phone number','Equipment','Message'])if(typeof d[key]!=='string'||!String(d[key]).trim())return 'Please complete all required fields.';
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(d['Email address'])))return 'Please enter a valid email address.';
 if(!kinds.includes(String(d['Enquiry type'])))return 'Please choose a valid enquiry type.';
 const qty=Number(d.Quantity);if(!Number.isInteger(qty)||qty<1||qty>100000)return 'Please enter a valid quantity between 1 and 100000.';
 if(d.website||typeof d.started!=='number'||now-d.started<2500||now-d.started>86400000)return 'Please wait a moment and try again.';
 return null;
}
export async function handleEnquiry(req:Request,env:MailEnv){
 if(req.method!=='POST')return reply('Method not allowed.',405);
 if(req.headers.get('origin')!==new URL(req.url).origin)return reply('Please submit the form from this website.',403);
 if(!req.headers.get('content-type')?.includes('application/json'))return reply('Expected a JSON enquiry.',415);
 const ip=req.headers.get('cf-connecting-ip')||'local';const now=Date.now();for(const [key,v]of windows)if(v.until<now)windows.delete(key);
 if(windows.size>10000)return reply('Enquiry service is busy. Please try again shortly.',429);
 const entry=windows.get(ip)||{count:0,until:now+60000};if(++entry.count>5)return reply('Please wait a minute before submitting another enquiry.',429);windows.set(ip,entry);
 let body='';const reader=req.body?.getReader();if(!reader)return reply('Please complete your enquiry.',400);let bytes=0;const decoder=new TextDecoder();while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>20000){await reader.cancel();return reply('Enquiry is too large.',413)}body+=decoder.decode(value,{stream:true})}body+=decoder.decode();
 let data:Record<string,unknown>;try{const parsed=JSON.parse(body);if(!parsed||Array.isArray(parsed)||typeof parsed!=='object')throw Error();data=parsed}catch{return reply('Please provide a valid enquiry.',400)}
 const error=validateEnquiry(data);if(error)return reply(error,400);
 if(!env.RESEND_API_KEY||!env.EMAIL_FROM||!env.COMPANY_EMAIL||env.COMPANY_EMAIL==='EMAIL_TO_BE_PROVIDED')return reply('Email delivery is awaiting company setup. Your enquiry has not been sent. Please download it, or use WhatsApp once the number is available.',503);
 try{const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${env.RESEND_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({from:env.EMAIL_FROM,to:[env.COMPANY_EMAIL],reply_to:String(data['Email address']),subject:`TK equipment enquiry: ${String(data['Enquiry type'])}`,text:Object.keys(limits).filter(k=>k!=='website'&&data[k]).map(k=>`${k}: ${data[k]}`).join('\n\n')}),signal:AbortSignal.timeout(15000)});
 if(!response.ok)return reply('Email delivery could not be confirmed. Please try again later or use WhatsApp. Your enquiry has not been confirmed sent.',502);
 const result=await response.json() as {id?:string};if(!result.id)return reply('Delivery could not be confirmed. Please contact the team before resubmitting.',502);
 return reply('Your enquiry has been submitted to our email service. The team will respond using your contact details.',200);
 }catch{return reply('Email delivery could not be confirmed. Please try again later or download your enquiry.',502)}
}
