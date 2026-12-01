# iOS explainer: voiceover script

Video: `out/yazilnow-ios-explainer.mp4`, 9:16, 52 s, no sound. Render: `npx remotion render Explainer out/yazilnow-ios-explainer.mp4`.
Recording: `APP_DIR=<web export built with EXPO_PUBLIC_APP_LOOK=1> node scripts/record-explainer.js <outDir> client`.

The script below fits the cuts. Each line is short enough to say calmly in its window
(about 2.5 words a second). Generate it as one take, then line it up with the timings.

| Time | On screen | Voiceover (AZ) |
|---|---|---|
| 0:00–0:06 | Launch animation | yazılnow artıq App Store-da. Gəlin, necə işlədiyinə baxaq. |
| 0:06–0:13 | Create account, e-mail code | Əvvəlcə bir dəqiqəyə hesab yaradın: ad, nömrə və e-poçt. Gələn kodu yazın, hazırdır. |
| 0:13–0:18 | Home screen | Ana səhifədə Bakının salonları, bərbərxanaları və bu gün boş olan vaxtlar. |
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
