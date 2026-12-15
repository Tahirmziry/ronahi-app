
import webpush from 'web-push';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

const json = (obj, status = 200) => new Response(JSON.stringify(obj), {
  status,
  headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' }
});

const adhkarMessages = [
  'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ.',
  'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ.',
  'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ.',
  'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ.',
  'سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ.',
  'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.',
  'حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ، عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ.'
];

const pushLocales = {
  ar: {
    prayers: { Fajr: 'الفجر', Dhuhr: 'الظهر', Asr: 'العصر', Maghrib: 'المغرب', Isha: 'العشاء' },
    beforeTitle: 'استعد للصلاة 🌙',
    before: (m, p) => `باقي ${m} دقيقة على صلاة ${p}`,
    adhanTitle: 'حان وقت الصلاة 🕌',
    adhan: p => `دخل الآن وقت صلاة ${p}`,
    adhkarTitle: 'لحظة ذكر 🤲',
    testTitle: 'اختبار إشعارات Ronahî ✅',
    testBody: 'تم الاتصال بنجاح. ستصلك تذكيرات الصلاة قبل الأذان وعند دخول الوقت.'
  },
  ku: {
    prayers: { Fajr: 'Sibê', Dhuhr: 'Nîvro', Asr: 'Êvarî', Maghrib: 'Xevateng', Isha: 'Şev' },
    beforeTitle: 'Amade be ji bo nimêjê 🌙',
    before: (m, p) => `${m} deqe ji bo nimêja ${p} mane.`,
    adhanTitle: 'Wextê nimêjê ye 🕌',
    adhan: p => `Niha wextê nimêja ${p} hatiye.`,
    adhkarTitle: 'Demeke zikrê 🤲',
    testTitle: 'Ceribandina agahdariyên Ronahî ✅',
    testBody: 'Girêdan bi serkeftî çêbû. Bîranînên nimêjê dê bigihêjin te.'
  },
  'ku-sorani': {
    prayers: { Fajr: 'بەیانی', Dhuhr: 'نیوەڕۆ', Asr: 'عەسر', Maghrib: 'مەغریب', Isha: 'عیشا' },
    beforeTitle: 'خۆت بۆ نوێژ ئامادە بکە 🌙',
    before: (m, p) => `${m} خولەک ماوە بۆ نوێژی ${p}.`,
    adhanTitle: 'کاتی نوێژە 🕌',
    adhan: p => `ئێستا کاتی نوێژی ${p}یە.`,
    adhkarTitle: 'ساتێک زیکر 🤲',
    testTitle: 'تاقیکردنەوەی ئاگادارکردنەوەکانی Ronahî ✅',
    testBody: 'پەیوەندی بە سەرکەوتوویی ئەنجامدرا. ئاگادارکردنەوەکانی نوێژت بۆ دێن.'
  },
  en: {
    prayers: { Fajr: 'Fajr', Dhuhr: 'Dhuhr', Asr: 'Asr', Maghrib: 'Maghrib', Isha: 'Isha' },
    beforeTitle: 'Prepare for prayer 🌙',
    before: (m, p) => `${m} minutes until ${p}.`,
    adhanTitle: 'It is time to pray 🕌',
    adhan: p => `It is now time for ${p}.`,
    adhkarTitle: 'A moment of dhikr 🤲',
    testTitle: 'Ronahî notification test ✅',
    testBody: 'Connection successful. Prayer reminders will arrive before and at prayer time.'
  },
  tr: {
    prayers: { Fajr: 'Sabah', Dhuhr: 'Öğle', Asr: 'İkindi', Maghrib: 'Akşam', Isha: 'Yatsı' },
    beforeTitle: 'Namaza hazırlanın 🌙',
    before: (m, p) => `${p} namazına ${m} dakika kaldı.`,
    adhanTitle: 'Namaz vakti 🕌',
    adhan: p => `${p} namazının vakti geldi.`,
    adhkarTitle: 'Bir zikir anı 🤲',
    testTitle: 'Ronahî bildirim testi ✅',
    testBody: 'Bağlantı başarılı. Namaz hatırlatmaları vakit öncesinde ve vaktinde ulaşacak.'
  },
  fa: {
    prayers: { Fajr: 'صبح', Dhuhr: 'ظهر', Asr: 'عصر', Maghrib: 'مغرب', Isha: 'عشا' },
    beforeTitle: 'برای نماز آماده شوید 🌙',
    before: (m, p) => `${m} دقیقه تا نماز ${p} باقی مانده است.`,
    adhanTitle: 'وقت نماز است 🕌',
    adhan: p => `اکنون وقت نماز ${p} است.`,
    adhkarTitle: 'لحظه‌ای ذکر 🤲',
    testTitle: 'آزمایش اعلان Ronahî ✅',
    testBody: 'اتصال موفق بود. یادآوری نماز پیش از اذان و هنگام فرارسیدن وقت ارسال می‌شود.'
  }
};

function localeFor(language) {
  return pushLocales[language] || pushLocales.ar;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: cors });
    }

    if (url.pathname === '/api/vapid-public-key' && request.method === 'GET') {
      return json({ publicKey: env.VAPID_PUBLIC_KEY || '' });
    }

    if (url.pathname === '/api/subscribe' && request.method === 'POST') {
      try {
        const body = await request.json();
        const sub = body.subscription;

        if (!sub?.endpoint || !sub?.keys?.p256dh || !sub?.keys?.auth) {
          return json({ error: 'invalid_subscription' }, 400);
        }

        const id = crypto.randomUUID();

        await env.DB.prepare(`
          INSERT INTO subscriptions
            (id, endpoint, subscription_json, city, country, latitude, longitude, method, school, timezone, reminder_minutes, before_enabled, at_prayer_enabled, adhkar_enabled, language, active)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
          ON CONFLICT(endpoint) DO UPDATE SET
            subscription_json=excluded.subscription_json,
            city=excluded.city,
            country=excluded.country,
            latitude=excluded.latitude,
            longitude=excluded.longitude,
            method=excluded.method,
            school=excluded.school,
            timezone=excluded.timezone,
            reminder_minutes=excluded.reminder_minutes,
            before_enabled=excluded.before_enabled,
            at_prayer_enabled=excluded.at_prayer_enabled,
            adhkar_enabled=excluded.adhkar_enabled,
            language=excluded.language,
            active=1
        `).bind(
          id,
          sub.endpoint,
          JSON.stringify(sub),
          String(body.city || 'Duhok'),
          String(body.country || 'Iraq'),
          Number(body.latitude),
          Number(body.longitude),
          String(body.method || '3'),
          String(body.school || '0'),
          String(body.timezone || 'Asia/Baghdad'),
          Math.max(1, Math.min(180, Number(body.reminderMinutes) || 30)),
          body.beforeEnabled === false ? 0 : 1,
          body.atPrayerEnabled === false ? 0 : 1,
          body.adhkarEnabled === true ? 1 : 0,
          ['ar', 'ku', 'ku-sorani', 'en', 'tr', 'fa'].includes(body.language) ? body.language : 'ar'
        ).run();

        return json({ ok: true });
      } catch (e) {
        return json({ error: 'subscription_failed', detail: String(e) }, 500);
      }
    }

    if (url.pathname === '/api/test-push' && request.method === 'POST') {
      if (!env.PUSH_TEST_TOKEN ||
          request.headers.get('X-Push-Test-Token') !== env.PUSH_TEST_TOKEN) {
        return json({ error: 'unauthorized' }, 401);
      }

      if (!env.VAPID_PUBLIC_KEY || !env.VAPID_PRIVATE_KEY || !env.VAPID_SUBJECT) {
        return json({ error: 'vapid_not_configured' }, 503);
      }

      webpush.setVapidDetails(
        env.VAPID_SUBJECT,
        env.VAPID_PUBLIC_KEY,
        env.VAPID_PRIVATE_KEY
      );

      const { results = [] } = await env.DB.prepare(
        'SELECT id, subscription_json, language FROM subscriptions WHERE active=1'
      ).all();

      let sent = 0;
      let failed = 0;
      let removed = 0;

      for (const row of results) {
        try {
          const copy = localeFor(row.language);

          await webpush.sendNotification(
            JSON.parse(row.subscription_json),
            JSON.stringify({
              title: copy.testTitle,
              body: copy.testBody,
              tag: 'ronahi-push-test',
              url: '/'
            })
          );

          sent++;
        } catch (err) {
          failed++;
          const code = err.statusCode || err.status;

          if (code === 404 || code === 410) {
            await env.DB.prepare(
              'UPDATE subscriptions SET active=0 WHERE id=?'
            ).bind(row.id).run();
            removed++;
          }
        }
      }

      return json({ ok: true, total: results.length, sent, failed, removed });
    }

    if (url.pathname === '/api/health') {
      return json({ ok: true, service: 'Ronahî Push' });
    }

    return env.ASSETS.fetch(request);
  },

  async scheduled(controller, env, ctx) {
    ctx.waitUntil(dispatchPrayerPush(env));
  }
};

async function sendPush(env, row, payload) {
  try {
    await webpush.sendNotification(
      JSON.parse(row.subscription_json),
      JSON.stringify(payload)
    );
    return true;
  } catch (err) {
    const code = err.statusCode || err.status;

    if (code === 404 || code === 410) {
      await env.DB.prepare(
        'UPDATE subscriptions SET active=0 WHERE id=?'
      ).bind(row.id).run();
    }

    return false;
  }
}

// Reserve each notification key once.
// If sending fails, release the key so a later Cron run can retry.
async function sendOnce(env, row, notificationKey, payload) {
  const inserted = await env.DB.prepare(
    'INSERT OR IGNORE INTO sent_notifications(notification_key) VALUES (?)'
  ).bind(notificationKey).run();

  if (!inserted.meta?.changes) return false;

  const sent = await sendPush(env, row, payload);

  if (!sent) {
    const check = await env.DB.prepare(
      'SELECT active FROM subscriptions WHERE id=?'
    ).bind(row.id).first();

    if (check?.active) {
      await env.DB.prepare(
        'DELETE FROM sent_notifications WHERE notification_key=?'
      ).bind(notificationKey).run();
    }
  }

  return sent;
}

async function dispatchPrayerPush(env) {
  if (!env.VAPID_PUBLIC_KEY || !env.VAPID_PRIVATE_KEY || !env.VAPID_SUBJECT) {
    return;
  }

  webpush.setVapidDetails(
    env.VAPID_SUBJECT,
    env.VAPID_PUBLIC_KEY,
    env.VAPID_PRIVATE_KEY
  );

  const { results = [] } = await env.DB.prepare(
    'SELECT * FROM subscriptions WHERE active=1'
  ).all();

  for (const row of results) {
    try {
      const now = new Date();

      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: row.timezone || 'Asia/Baghdad',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
      }).formatToParts(now);

      const part = key => parts.find(item => item.type === key)?.value;
      const date = `${part('year')}-${part('month')}-${part('day')}`;
      const hour = part('hour');
      const minute = part('minute');
      const current = Number(hour) * 60 + Number(minute);
      const copy = localeFor(row.language);

      // Hourly adhkar: first five minutes of each hour.
      // Database key prevents duplicate notifications.
      if (row.adhkar_enabled && Number(minute) <= 4) {
        const notificationKey = `${row.id}:${date}:${hour}:adhkar`;
        const message = adhkarMessages[Number(hour) % adhkarMessages.length];

        await sendOnce(env, row, notificationKey, {
          title: copy.adhkarTitle,
          body: message,
          tag: `adhkar-${date}-${hour}`,
          url: '/'
        });
      }

      // Prayer times are fetched independently.
      const stamp = Math.floor(
        new Date(`${date}T12:00:00Z`).getTime() / 1000
      );

      const api = `https://api.aladhan.com/v1/timings/${stamp}?latitude=${encodeURIComponent(row.latitude)}&longitude=${encodeURIComponent(row.longitude)}&method=${encodeURIComponent(row.method)}&school=${encodeURIComponent(row.school)}`;

      const response = await fetch(api);
      if (!response.ok) continue;

      const data = await response.json();
      if (data.code !== 200 || !data.data?.timings) continue;

      const labels = copy.prayers;

      for (const key of Object.keys(labels)) {
        const raw = String(data.data.timings[key] || '').split(' ')[0];
        if (!/^\d{1,2}:\d{2}$/.test(raw)) continue;

        const [hours, minutes] = raw.split(':').map(Number);
        const total = hours * 60 + minutes;
        const reminderMinutes = Math.max(
          1,
          Math.min(180, Number(row.reminder_minutes) || 30)
        );

        const checks = [];
        const beforeDifference = current - (total - reminderMinutes);
        const prayerDifference = current - total;

        // Catch up if Cron runs a few minutes late.
        if (row.before_enabled &&
            beforeDifference >= 0 &&
            beforeDifference <= 4) {
          checks.push({
            kind: 'before',
            title: copy.beforeTitle,
            body: copy.before(reminderMinutes, labels[key])
          });
        }

        if (row.at_prayer_enabled &&
            prayerDifference >= 0 &&
            prayerDifference <= 4) {
          checks.push({
            kind: 'adhan',
            title: copy.adhanTitle,
            body: copy.adhan(labels[key])
          });
        }

        for (const item of checks) {
          const notificationKey = `${row.id}:${date}:${key}:${item.kind}`;

          await sendOnce(env, row, notificationKey, {
            title: item.title,
            body: item.body,
            tag: `${date}-${key}-${item.kind}`,
            url: '/'
          });
        }
      }
    } catch (e) {
      // One device must not block notifications to other devices.
      // Failed notifications can be retried by the next Cron run.
    }
  }
}
