export const policy='market-review-2026-12-31';
export const options={
 categories:['Electronics','Books','Home','Furniture','Clothing','Art & crafts','Sports equipment','Musical instruments'],
 conditions:['New','Refurbished','Open Box','Used','Broken'],
 cities:['Newport News, VA','Hampton, VA','Yorktown, VA','Williamsburg, VA','Norfolk, VA','Suffolk, VA','Virginia Beach, VA','Chesapeake, VA','Portsmouth, VA','Richmond, VA'],
 reasons:['Unsafe or recalled item','Fraud or counterfeit','Harassment','Private information','Intimate image or child safety','Other violation']
};
export const rules=[
 'Only approved adult accounts may use Market. Post physical goods you own and have the right to sell. Describe defects and condition honestly.',
 'No weapons, drugs, alcohol, nicotine, medicines, animals, adult goods, dangerous, recalled, stolen or counterfeit items. No accounts, tickets, services, financial products or digital goods.',
 'No abuse, threats, hate, exploitation, sexual content, child abuse imagery or private images. Only upload your own media. Keep faces, addresses, labels, contact details and payment information out.',
 'New posts require review. Report a listing or seller, or block them. We may hide posts or suspend accounts. Contact Support to appeal or request urgent removal. Never pay in messages.',
 'This version cannot take payments. Auction previews use test amounts only. They cannot result in a purchase, winner or obligation.'
];
export class Reject extends Error {constructor(status,message){super(message);this.status=status}}
export const requireThat=(ok,status,msg)=>{if(!ok) throw new Reject(status,msg)};
export const isId=v=>typeof v==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(v);
export function price(s){
 requireThat(typeof s==='string'&&/^\d{1,5}(?:\.\d{1,2})?$/.test(s),400,'Use a dollar amount with up to two decimal places.');
 const [a,b='']=s.split('.'), n=Number(a)*100+Number(b.padEnd(2,'0'));
 requireThat(n>0&&n<=1000000,400,'Use $0.01 to $10,000.');return n;
}
export function listing(x){
 const t=typeof x.title==='string'?x.title.normalize('NFKC').trim():'';
 const d=typeof x.description==='string'?x.description.normalize('NFKC').trim():'';
 requireThat(t.length>=3&&t.length<=80&&d.length<=1200,400,'Use 3–80 characters for the title and up to 1,200 for details.');
 const copy=t+' '+d;
 requireThat(!/[<>@]|https?:|www\.|(?:\d[\s().+-]*){7}|\b\d+\s+(?:[\w.-]+\s+){1,4}(?:lane|street|road|drive|avenue|blvd|ln|dr|ave|rd|st)\b/i.test(copy.replace(/[\u200b-\u200f\u202a-\u202e]/g,'<')),400,'Remove personal contact details, addresses, links or markup.');
 requireThat(!/\b(guns?|ammo|firearms?|weapon[s]?|pistols?|rifles?|knives|knife|vapes?|nicotine|thc|cigarettes?|cannabis|pills?|marijuana|alcohol|beer|liquor|tobacco|prescription|explicit|porn|gift cards?|counterfeit|stolen|crypto|bitcoin|cashapp|recalled|explosives?|fireworks|passwords?)\b/i.test(copy),400,'This item requires a safety check. Review the market rules.');
 requireThat(options.categories.includes(x.category)&&options.conditions.includes(x.condition)&&options.cities.includes(x.city),400,'Choose a category, condition and city from the list.');
 requireThat(['sale','auction'].includes(x.kind)&& (x.kind==='sale'||[1,3,7].includes(x.days)),400,'Choose a sale or auction duration.');
 requireThat(isId(x.key)&&Array.isArray(x.media)&&x.media.length<=13&&x.media.every(isId)&&new Set(x.media).size===x.media.length,400,'Check your media attachments.');
 return [t,d,price(x.price),x.kind,x.kind==='auction'?x.days:30,x.category,x.condition,x.city,x.auto===true?1:0];
}
