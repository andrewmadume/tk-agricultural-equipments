import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateEnquiry,handleEnquiry} from '../lib/enquiry.ts';
const valid=()=>({'Full name':'Test Farmer','Email address':'farmer@example.com','Phone number':'0770000000',Equipment:'Equipment enquiry','Enquiry type':'Request for Quotation',Quantity:'2',Message:'Please advise on options.',website:'',started:Date.now()-5000});
test('accepts a complete quotation enquiry',()=>assert.equal(validateEnquiry(valid()),null));
test('rejects missing data, invalid email, quantity and spam',()=>{for(const change of [{'Full name':''},{'Email address':'invalid'},{Quantity:'0'},{Quantity:'1.5'},{Quantity:'100001'},{website:'spam'},{started:Date.now()},{Message:'x'.repeat(5001)}])assert.ok(validateEnquiry({...valid(),...change}))});
test('unconfigured mail never claims delivery',async()=>{const request=new Request('https://tk.example/api/enquiry',{method:'POST',headers:{origin:'https://tk.example','content-type':'application/json'},body:JSON.stringify(valid())});const response=await handleEnquiry(request,{});assert.equal(response.status,503);assert.match(((await response.json()) as {message:string}).message,/not been sent/)});
test('rejects foreign origins',async()=>{const response=await handleEnquiry(new Request('https://tk.example/api/enquiry',{method:'POST',headers:{origin:'https://foreign.example','content-type':'application/json'},body:'{}'}),{});assert.equal(response.status,403)});
test('email provider acceptance and rejection give truthful responses',async()=>{
 const original=globalThis.fetch;let sent:Record<string,unknown>={};
 const request=()=>new Request('https://tk.example/api/enquiry',{method:'POST',headers:{origin:'https://tk.example','content-type':'application/json'},body:JSON.stringify(valid())});
 const env={RESEND_API_KEY:'test-only',COMPANY_EMAIL:'business@example.com',EMAIL_FROM:'sender@example.com'};
 try{globalThis.fetch=async(_input,init)=>{sent=JSON.parse(String(init?.body));return Response.json({id:'test-id'})};
 const accepted=await handleEnquiry(request(),env);assert.equal(accepted.status,200);assert.deepEqual(sent.to,['business@example.com']);assert.equal(sent.reply_to,'farmer@example.com');assert.match(String(sent.text),/Quantity: 2/);
 globalThis.fetch=async()=>Response.json({error:'provider error'},{status:500});assert.equal((await handleEnquiry(request(),env)).status,502);
 }finally{globalThis.fetch=original}
});

