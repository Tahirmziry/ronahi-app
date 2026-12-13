import webpush from 'web-push';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
const json = (obj,status=200)=>new Response(JSON.stringify(obj),{status,headers:{...cors,'Content-Type':'application/json; charset=utf-8'}});

export default {
 async fetch(request, env, ctx) {
  const url=new URL(request.url);
  if(request.method==='OPTIONS') return new Response(null,{headers:cors});
  if(url.pathname==='/api/vapid-public-key' && request.method==='GET') return json({publicKey:env.VAPID_PUBLIC_KEY||''});
  if(url.pathname==='/api/subscribe' && request.method==='POST') {
   try {
    const body=await request.json();const s=body.subscription;
    if(!s?.endpoint||!s?.keys?.p256dh||!s?.keys?.auth) return json({error:'invalid_subscription'},400);
    const id=crypto.randomUUID();
    await env.DB.prepare(`INSERT INTO subscriptions (id,endpoint,subscription_json,city,country,latitude,longitude,method,school,timezone,reminder_minutes,before_enabled,at_prayer_enabled,active) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1) ON CONFLICT(endpoint) DO UPDATE SET subscription_json=excluded.subscription_json,city=excluded.city,country=excluded.country,latitude=excluded.latitude,longitude=excluded.longitude,method=excluded.method,school=excluded.school,timezone=excluded.timezone,reminder_minutes=excluded.reminder_minutes,before_enabled=excluded.before_enabled,at_prayer_enabled=excluded.at_prayer_enabled,active=1`)
     .bind(id,s.endpoint,JSON.stringify(s),String(body.city||'Duhok'),String(body.country||'Iraq'),Number(body.latitude),Number(body.longitude),String(body.method||'3'),String(body.school||'0'),String(body.timezone||'Asia/Baghdad'),Math.max(1,Math.min(180,Number(body.reminderMinutes)||30)),body.beforeEnabled===false?0:1,body.atPrayerEnabled===false?0:1).run();
    return json({ok:true});
   } catch(e){return json({error:'subscription_failed',detail:String(e)},500)}
  }
  if(url.pathname==='/api/health') return json({ok:true,service:'Ronahî Push'});
  return env.ASSETS.fetch(request);
 },
 async scheduled(controller,env,ctx){ ctx.waitUntil(dispatchPrayerPush(env)); }
};

async function dispatchPrayerPush(env){
 if(!env.VAPID_PUBLIC_KEY||!env.VAPID_PRIVATE_KEY||!env.VAPID_SUBJECT)return;
 webpush.setVapidDetails(env.VAPID_SUBJECT,env.VAPID_PUBLIC_KEY,env.VAPID_PRIVATE_KEY);
 const {results=[]}=await env.DB.prepare('SELECT * FROM subscriptions WHERE active=1').all();
 for(const row of results){
  try{
   const now=new Date();const localParts=new Intl.DateTimeFormat('en-CA',{timeZone:row.timezone||'Asia/Baghdad',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now);
   const part=k=>localParts.find(x=>x.type===k)?.value;const date=`${part('year')}-${part('month')}-${part('day')}`;const hhmm=`${part('hour')}:${part('minute')}`;
   const stamp=Math.floor(new Date(`${date}T12:00:00Z`).getTime()/1000);
   const api=`https://api.aladhan.com/v1/timings/${stamp}?latitude=${encodeURIComponent(row.latitude)}&longitude=${encodeURIComponent(row.longitude)}&method=${encodeURIComponent(row.method)}&school=${encodeURIComponent(row.school)}`;
   const res=await fetch(api);if(!res.ok)continue;const data=await res.json();if(data.code!==200)continue;
   const labels={Fajr:'الفجر',Dhuhr:'الظهر',Asr:'العصر',Maghrib:'المغرب',Isha:'العشاء'};
   for(const key of Object.keys(labels)){
    const raw=String(data.data.timings[key]||'').split(' ')[0];if(!/^\d{1,2}:\d{2}$/.test(raw))continue;
    const [h,m]=raw.split(':').map(Number);const total=h*60+m;const [nh,nm]=hhmm.split(':').map(Number);const current=nh*60+nm;
    const checks=[];if(row.before_enabled&&current===total-(Number(row.reminder_minutes)||30))checks.push({kind:'before',title:'استعد للصلاة 🌙',body:`باقي ${row.reminder_minutes} دقيقة على صلاة ${labels[key]}`});
    if(row.at_prayer_enabled&&current===total)checks.push({kind:'adhan',title:'حان وقت الصلاة 🕌',body:`دخل الآن وقت صلاة ${labels[key]}`});
    for(const item of checks){
     const notificationKey=`${row.id}:${date}:${key}:${item.kind}`;
     const inserted=await env.DB.prepare('INSERT OR IGNORE INTO sent_notifications(notification_key) VALUES (?)').bind(notificationKey).run();
     if(!inserted.meta?.changes)continue;
     try{await webpush.sendNotification(JSON.parse(row.subscription_json),JSON.stringify({title:item.title,body:item.body,tag:`${date}-${key}-${item.kind}`,url:'/'}));}
     catch(err){const code=err.statusCode||err.status;if(code===404||code===410)await env.DB.prepare('UPDATE subscriptions SET active=0 WHERE id=?').bind(row.id).run();else await env.DB.prepare('DELETE FROM sent_notifications WHERE notification_key=?').bind(notificationKey).run();}
    }
   }
  }catch(e){/* A single device must not block other subscriptions. */}
 }
}
