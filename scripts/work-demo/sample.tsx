import type { AnchorHTMLAttributes } from 'react';
export const Link = (props: AnchorHTMLAttributes<HTMLAnchorElement>) => <a {...props} />;
export const Wordmark = (_props: unknown) => <img src="/work/demo/kaaya.webp" width="150" alt="Kaaya Café" />;
export const formatINR = (value: number) => new Intl.NumberFormat('en-IN', {style:'currency',currency:'INR',maximumFractionDigits:0}).format(value/100);
const owner = {id:'owner',name:'Sample owner',email:'owner@example.test',role:'OWNER',active:true};
let team = [owner,{id:'manager',name:'Sample manager',email:'manager@example.test',role:'MANAGER',active:true},{id:'kitchen',name:'Sample kitchen',email:'kitchen@example.test',role:'KITCHEN',active:true}];
const items = [
 {id:'latte',slug:'iced-caramel-latte',name:'Iced Caramel Latte',basePrice:21000,categoryId:'coffee',image:{src:'/work/demo/latte.webp'},tagline:'Espresso, chilled milk and caramel.',description:'A chilled café favourite.',prepMinutes:5,available:true,archivedAt:null},
 {id:'pasta',slug:'alfredo-pasta',name:'Creamy Alfredo Pasta',basePrice:34000,categoryId:'mains',image:{src:'/work/demo/pasta.webp'},tagline:'Pasta in a creamy Alfredo sauce.',description:'Made to order in the kitchen.',prepMinutes:15,available:true,archivedAt:null},
 {id:'tiramisu',slug:'classic-tiramisu',name:'Classic Tiramisu',basePrice:26000,categoryId:'desserts',image:{src:'/work/demo/tiramisu.webp'},tagline:'Coffee-soaked layers and cocoa.',description:'A classic café dessert.',prepMinutes:5,available:false,archivedAt:null},
];
let orders = ['PENDING_PAYMENT','PREPARING','READY','ACCEPTED'].map((status,i)=>({id:'sample-'+i,number:101+i,status,held:false,total:[42000,68000,26000,21000][i],note:i===1?'No extra chilli.':'',createdAt:'2026-12-04T06:30:00Z',table:['Table 04','Table 02','Takeaway','Table 07'][i],customer:{name:'Sample guest '+(i+1),phoneLast4:'0000'},items:[{name:items[i%3].name,qty:i<2?2:1,summary:i===0?['Less ice']:[]}]}));
let loyalty={earnPointsPer100:5,expiryDays:180,tiers:[{tier:'REGULAR',minVisits:0,multiplierBps:10000},{tier:'FRIEND',minVisits:5,multiplierBps:12500},{tier:'FAMILY',minVisits:12,multiplierBps:15000}],frequencyBonuses:[{visit:5,points:50},{visit:10,points:100}],tierWindowDays:90,bonusWindowDays:30};
// All changes live in this tab's memory. No fetch, credentials, or remote writes.
export async function api<T>(path:string, method='GET', body?:any):Promise<T> {
 let result:unknown;
 if(path==='/me'||path==='/login')result=owner;
 else if(path==='/logout')result=null;
 else if(path==='/orders'&&method==='GET')result=orders;
 else if(path.startsWith('/orders/')){const order=orders.find(o=>o.id===path.split('/')[2]);if(!order)throw Error('Sample order not found');Object.assign(order,path.endsWith('/confirm-payment')?{status:'PAID'}:body);result=order;}
 else if(path==='/menu'&&method==='GET')result={items,categories:[{id:'coffee',name:'Coffee'},{id:'mains',name:'Mains'},{id:'desserts',name:'Desserts'}]};
 else if(path==='/menu'&&method==='POST'){const template=items.find(d=>d.id===body.templateId)??items[0];const dish={...template,...body,id:'sample-dish-'+items.length,slug:'sample-dish-'+items.length,available:false,archivedAt:null};items.push(dish);result=dish;}
 else if(path.startsWith('/menu/')){const dish=items.find(d=>d.id===path.split('/')[2]);if(!dish)throw Error('Sample dish not found');Object.assign(dish,body.state ? {available:body.state==='available',archivedAt:body.state==='hidden'?'2026-12-04':null} : body);result=dish;}
 else if(path==='/team'&&method==='GET')result=team;
 else if(path==='/team'&&method==='POST'){const {password,...entry}=body;team.push({...entry,id:'sample-'+team.length,active:true});result=entry;}
 else if(path.startsWith('/team/')){const person=team.find(s=>s.id===path.split('/')[2]);Object.assign(person??{},body);result=person;}
 else if(path==='/loyalty'){if(method!=='GET')loyalty={...loyalty,...body};result=loyalty;}
 else throw Error('This sample supports orders, menu edits, team roles and loyalty settings.');
 return structuredClone(result) as T;
}
