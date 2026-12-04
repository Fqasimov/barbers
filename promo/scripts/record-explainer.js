// The iOS explainer: how a client uses the app, as one continuous take from a cold start
// (so the account made on camera stays signed in for the booking).
// APP_DIR=<web export built with EXPO_PUBLIC_APP_LOOK=1> node record-explainer.js <outDir> client
// The take logs `MARK <name> <frame>` lines; the edit cuts by those frames.
const { clip, chromium } = require('./harness');

(async () => {
  const b = await chromium.launch();

  await clip(
    b,
    'client',
    '/',
    async (a) => {
      const { p } = a;
      const marks = {};
      const mark = async (name) => {
        const f = await a.frame();
        marks[name] = f;
        console.log('MARK', name, f);
      };
      const text = () => p.evaluate(() => document.body.innerText);
      // Tab bar: Kəşf et, Xəritə, Növbələr, Profil (the harness only looks above it).
      const tab = (i) => ({ x: (390 * (i + 0.5)) / 4, y: 803 });
      /** The centre of the last visible element with this exact text (for buttons without a label). */
      const byText = async (t) => {
        const loc = p.getByText(t, { exact: true });
        for (let i = (await loc.count()) - 1; i >= 0; i--) {
          const bx = await loc.nth(i).boundingBox();
          if (bx && bx.width > 0) return { x: bx.x + bx.width / 2, y: bx.y + bx.height / 2 };
        }
        await a.labels();
        throw new Error(`[client] no text "${t}"`);
      };
      const labelLike = (re) =>
        p.evaluate(
          (src) =>
            [...document.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).find((l) => new RegExp(src).test(l)),
          re.source,
        );

      // 1. Cold start: the launch animation, then the welcome screen.
      await mark('launch');
      await a.hold(5500);
      // The welcome screen opens once the stores are read; wait for it (max ~6 s more).
      for (let i = 0; i < 18 && !(await labelLike(/^Hesab yarat$/)); i++) await a.hold(333);
      await a.hold(600);
      await mark('welcome');
      await a.hold(1500);

      // 2. A new account.
      await a.tap('Hesab yarat');
      await a.hold(700);
      await mark('signup');
      await a.type('Adınızı daxil edin', 'Elvin');
      await a.type('Soyadınızı daxil edin', 'Rzayev');
      await a.type('Nömrənizi daxil edin', '501234567');
      await a.reveal(p.getByPlaceholder('Doğum tarixinizi daxil edin', { exact: true }));
      await a.type('Doğum tarixinizi daxil edin', '12.05.1996');
      await a.reveal(p.getByLabel('Kişi', { exact: true }));
      await a.tap('Kişi', { exact: true });
      await a.hold(200);
      await a.reveal(p.getByPlaceholder('E-poçtunuzu daxil edin', { exact: true }));
      await a.type('E-poçtunuzu daxil edin', 'elvin@mail.az');
      await a.reveal(p.getByPlaceholder('Şifrənizi daxil edin', { exact: true }));
      await a.type('Şifrənizi daxil edin', 'yazil2026');
      await a.hold(200);
      await a.tap(await byText('Kodu göndər'));
      await a.hold(900);
      await mark('code');
      const code = (await text()).match(/\b\d{6}\b/)?.[0];
      if (!code) {
        await a.labels();
        throw new Error('[client] no demo code on screen');
      }
      await a.type(null, code, { locator: p.locator('input[autocomplete="one-time-code"]'), perKey: 4 });
      await a.hold(1800);
      await mark('home');

      // 3. Discover.
      await a.hold(900);
      await a.scroll(620, 2000);
      await a.hold(700);
      await a.scroll(-620, 1400);
      await a.hold(400);

      // 4. Search.
      await mark('search');
      await a.tap('Xidmət, salon və ya usta');
      await a.hold(700);
      await a.type(null, 'fade', { locator: p.locator('input').first(), perKey: 5 });
      await a.hold(1600);
      await a.tap(await labelLike(/^(Geri|Bağla|Ləğv et)$/), { exact: true });
      await a.hold(700);

      // 5. A free time across the city.
      await mark('find');
      await a.tap('Boş vaxt tap');
      await a.hold(800);
      await a.tap('Sabah');
      await a.hold(500);
      await a.tap('Axşam');
      await a.hold(900);
      await a.scroll(380, 1400);
      await a.hold(700);
      await a.tap(await labelLike(/^(Geri|Bağla)$/), { exact: true });
      await a.hold(700);

      // 6. The map.
      await mark('map');
      await a.tap(tab(1));
      await a.hold(1500);
      await a.tap('Ən yaxın');
      await a.hold(1400);

      // 7. A salon, opened from the map's card.
      await mark('salon');
      await a.tap(await labelLike(/^Old Town Barbers, \d+ m, /), { exact: true });
      await a.hold(1100);
      await a.scroll(420, 1500);
      await a.hold(600);
      await a.tap('Ustalar', { exact: true });
      await a.hold(1000);
      await a.tap('Rəylər', { exact: true });
      await a.hold(1200);
      await a.tap('Xidmətlər', { exact: true });
      await a.hold(600);

      // 8. Booking: service, master, day, time, confirm.
      await mark('book');
      await a.tap(await byText('Növbə götür'));
      await a.hold(800);
      await a.tap('Skin fade');
      await a.hold(250);
      await a.tap('Saqqal düzəlişi');
      await a.hold(400);
      await a.tap('Davam et');
      await a.hold(700);
      await a.tap('Rauf Məmmədov');
      await a.hold(350);
      await a.tap('Davam et');
      await a.hold(700);
      const day = await labelLike(/, \d+ boş vaxt$/);
      await a.tap(day, { exact: true });
      await a.hold(500);
      const time = (await labelLike(/^1[5-8]:[03]0$/)) ?? (await labelLike(/^\d\d:\d\d$/));
      await a.tap(time, { exact: true });
      await a.hold(450);
      await a.tap('Davam et');
      await a.hold(1000);
      await a.tap('Təsdiqlə');
      await a.hold(2600);
      await mark('booked');

      // 9. My bookings.
      const done = await labelLike(/^(Hazırdır|Bağla|Növbələrimə bax|Növbələrim)$/);
      if (done) {
        await a.tap(done, { exact: true });
        await a.hold(800);
      }
      await a.tap(tab(2));
      await a.hold(1400);
      await mark('bookings');
      await a.hold(2600);
      await mark('end');
      console.log('MARKS', JSON.stringify(marks));
    },
    { seed: { authPrompted: false }, launch: true },
  );

  await b.close();
})();
