import {equipmentGroups,equipmentCatalogue} from './catalogue';
export type Product = { id:string; name:string; category:string; categories?:string[]; type:string; types?:string[]; description:string; image:string; confirmed:boolean; specifications?:Record<string,string>; accessories?:string[]; availability?:string };
export const company = {
 name:'TK Agricultural Equipment Supplier', slogan:'Powering Agriculture. Growing Tomorrow.', location:'Harare, Zimbabwe',
 logo:'/favicon.svg', address:'TO_BE_PROVIDED', telephone:'TO_BE_PROVIDED', WHATSAPP_NUMBER:'TO_BE_PROVIDED', COMPANY_EMAIL:'EMAIL_TO_BE_PROVIDED', hours:'TO_BE_PROVIDED', history:'',
 ENQUIRY_ENDPOINT:'',
 socials:{Facebook:'',Instagram:'',LinkedIn:'',TikTok:'',YouTube:''}, categories:equipmentGroups.map(group=>group.name), products:equipmentCatalogue,
 services:[{name:'Agricultural equipment supply',description:'Helping farmers and agricultural businesses access equipment for their farming needs.',confirmed:true}],
};
export const photos={tractor:'/images/tractor.jpg',fields:'/images/fields.jpg'};
export function whatsappUrl(message:string){return /^\d{8,15}$/.test(company.WHATSAPP_NUMBER)?`https://wa.me/${company.WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`:null}


