# iOS explainer: voiceover script

Video: `out/yazilnow-ios-explainer.mp4`, 9:16, 52 s, no sound (re-rendered with the code screen under its caption). Render: `npx remotion render Explainer out/yazilnow-ios-explainer.mp4`.
Recording: `APP_DIR=<web export built with EXPO_PUBLIC_APP_LOOK=1> node scripts/record-explainer.js <outDir> client`.

The script below fits the cuts. Each line is short enough to say calmly in its window
(about 2.5 words a second). Generate it as one take, then line it up with the timings.

| Time | On screen | Voiceover (AZ) |
|---|---|---|
| 0:00–0:06 | Launch animation | yazılnow artıq App Store-da. Gəlin, necə işlədiyinə baxaq. |
| 0:06–0:12 | Create account, e-mail code | Əvvəlcə bir dəqiqəyə hesab yaradın: ad, nömrə və e-poçt. Gələn kodu yazın, hazırdır. |
| 0:12–0:18 | Home screen | Ana səhifədə Bakının salonları, bərbərxanaları və bu gün boş olan vaxtlar. |
| 0:18–0:22 | Search | İstədiyiniz xidməti, salonu və ya ustanı axtarın. |
| 0:22–0:28 | Find a free time | "Boş vaxt tap" ilə xidmət, gün və saatı seçin: bütün şəhərdə uyğun vaxtlar çıxır. |
| 0:28–0:31 | Map | Xəritədə yaxınlığınızdakı salonları görün. |
| 0:31–0:36 | Salon page | Salonun səhifəsində qiymətlər, ustalar və yalnız real müştərilərin rəyləri var. |
| 0:36–0:43 | Booking | "Növbə götür": xidməti seçin, ustanı seçin, günü və saatı seçin, təsdiqləyin. |
| 0:43–0:48 | Confirmed, "Növbələr" | Növbəniz təsdiqləndi. Hamısı "Növbələr" bölməsində: lazım olsa, ləğv edin və ya WhatsApp-dan yazın. |
| 0:48–0:52 | End card | yazılnow. Ustanı tap, vaxtını tut. İndi App Store-da. |

## Prompt for Gemini (voice only)

> Read this Azerbaijani script as a friendly, calm narrator for a 52-second app walkthrough.
> Natural pace, warm and clear, no music, no sound effects. Leave a short pause between lines.

# Horizontal cut (16:9, 27 s)

Video: `out/yazilnow-ios-explainer-16x9.mp4`, 1920×1080, 27 s, no sound.
Render: `npx remotion render ExplainerWide out/yazilnow-ios-explainer-16x9.mp4`.
Same take, tighter: no search or map shots. About 2.5 words a second fits each window.

| Time | On screen | Voiceover (AZ) |
|---|---|---|
| 0:00–0:03 | Launch animation | yazılnow artıq App Store-da. |
| 0:03–0:07 | Account and code | Bir dəqiqəyə hesab yaradın, e-poçta gələn kodu yazın. |
| 0:07–0:10 | Home | Bakının salonları və bu gün boş vaxtlar. |
| 0:10–0:13 | Find a free time | Xidməti, günü və saatı seçin: boş vaxt tapılır. |
| 0:13–0:16 | Salon page | Qiymətlərə, ustalara və real rəylərə baxın. |
| 0:16–0:21 | Booking | Usta, vaxt, təsdiq: dörd toxunuşla növbə hazırdır. |
| 0:21–0:24 | Confirmed, "Növbələr" | Bütün növbələriniz bir yerdə. |
| 0:24–0:27 | End card | yazılnow. Ustanı tap, vaxtını tut. |

# Short vertical cut (9:16, 27 s)

Video: `out/yazilnow-ios-explainer-30s.mp4`, 1080×1920, 27 s, no sound.
Render: `npx remotion render ExplainerShort out/yazilnow-ios-explainer-30s.mp4`.
Same cuts and timings as the horizontal cut above, so the same voiceover script fits it.
