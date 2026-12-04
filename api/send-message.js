const BOT_TOKEN=process.env.BOT_TOKEN, GROUP_ID=process.env.GROUP_ID;
const blocked=s=>/^(russia|russian federation|russland|russische föderation|россия|российская федерация|рф|ru)$/iu.test(s.trim());
export default async function handler(req,res){
 if(req.method!=='POST')return res.status(405).json({success:false});
 try{
 const b=req.body||{}, val=k=>typeof b[k]==='string'?b[k].trim():'';
 const name=val('name'),last=val('last'),country=val('country'),code=val('countryCode'),lang=val('language'),method=val('contactMethod'),need=val('need');
 if(!name||name.length>80||!last||last.length>80||!country||country.length>100||!need||need.length>2000||!['en','ru','de'].includes(lang)||!/^([A-Z]{2}|OTHER)$/.test(code)||['RU','MC','MT','LU','XK'].includes(code)||blocked(country))return res.status(400).json({success:false});
 let contact='',keyboard;
 if(method==='phone'){const phone=val('phone').replace(/[\s().-]/g,'');if(!/^\+[1-9]\d{6,14}$/.test(phone)||/^\+7[3489]/.test(phone))return res.status(400).json({success:false});contact='Телефон: '+phone;}
 else if(method==='telegram'){const username=val('username').replace(/^@/,'');if(!/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(username))return res.status(400).json({success:false});contact='Telegram: @'+username;keyboard={inline_keyboard:[[{text:'Написать в Telegram',url:'https://t.me/'+username}]]};}
 else if(method==='facebook'){let u;try{u=new URL(val('facebook'))}catch{return res.status(400).json({success:false})}if(u.protocol!=='https:'||!['facebook.com','www.facebook.com','m.facebook.com','fb.com','www.fb.com'].includes(u.hostname)||u.pathname.length<2||u.username||u.password||u.href.length>300)return res.status(400).json({success:false});contact='Facebook: '+u.href;keyboard={inline_keyboard:[[{text:'Открыть Facebook',url:u.href}]]};}
 else return res.status(400).json({success:false});
 if(!BOT_TOKEN||!GROUP_ID)return res.status(503).json({success:false});
 const text=['🙏 Новая молитвенная нужда','', 'Имя: '+name,'Фамилия: '+last,'Страна: '+country,'Язык: '+lang,contact,'','Молитвенная нужда:',need].join('\n');
 const r=await fetch('https://api.telegram.org/bot'+BOT_TOKEN+'/sendMessage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:GROUP_ID,text,reply_markup:keyboard,link_preview_options:{is_disabled:true}})});
 const data=await r.json();if(!r.ok||!data.ok)return res.status(502).json({success:false});return res.status(200).json({success:true});
 }catch{return res.status(500).json({success:false})}
}