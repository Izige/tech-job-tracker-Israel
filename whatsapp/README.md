# WhatsApp Job Agent

מאזין לקבוצות המשרות שלך בוואטסאפ ושולח לך הודעה ברגע שמתפרסמת משרה שמתאימה לך. כל משרה נשמרת גם בתור של ה-tracker, כדי ש-Claude יוכל לעבור עליה ולהכין קורות חיים.

## התקנה (3 דקות)

צריך [Node.js](https://nodejs.org/) 20 ומעלה.

```bash
cd whatsapp
npm install
npm run setup
```

`setup` מציג קוד QR לסריקה מהטלפון (הגדרות ← מכשירים מקושרים) ואחריו את רשימת הקבוצות שלך. קבוצות משרות כבר מסומנות, אז מספיק ללחוץ Enter.

```bash
npm start
```

זהו. ההתראות יגיעו לצ'אט "הודעה לעצמי" שלך בוואטסאפ. לא צריך שום מפתח או חשבון נוסף.

> ⚠️ החיבור לוואטסאפ נעשה דרך ספרייה לא רשמית ([Baileys](https://github.com/WhiskeySockets/Baileys)). הסוכן רק קורא הודעות ושולח הודעות לך בלבד, אבל תמיד קיים סיכון קטן שוואטסאפ תגביל את החשבון.

<details>
<summary><b>הגדרות נוספות (לא חובה)</b></summary>

כל ההגדרות נמצאות בקובץ `.env` ש-`setup` יוצר:

| הגדרה | מה היא עושה |
|---|---|
| `GEMINI_API_KEY` | סינון חכם יותר וקריאת משרות שמגיעות כתמונה. מפתח חינמי ב-[Google AI Studio](https://aistudio.google.com/). בלעדיו הסינון נעשה לפי מילות מפתח. |
| `ALERT_MODE` | לאן נשלחות ההתראות: `whatsapp` (ברירת מחדל), `telegram`, או `none` (רק שמירה לתור, בלי התראות). |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | רק אם בחרת טלגרם: יוצרים בוט אצל [@BotFather](https://t.me/BotFather), ואת ה-chat ID מקבלים מ-[@userinfobot](https://t.me/userinfobot). |

* **החלפת קבוצות:** מריצים שוב `npm run setup` (אם הסוכן רץ ב-pm2, עוצרים אותו קודם).
* **תפקידים ורמת ניסיון:** בקובץ `config.js`.

</details>

<details>
<summary><b>הרצה קבועה ברקע (pm2)</b></summary>

```bash
npm install -g pm2
pm2 start agent.js --name wa-jobs
pm2 save && pm2 startup   # עלייה אוטומטית אחרי הפעלה מחדש של המחשב
pm2 logs wa-jobs          # לוגים
```

</details>

<details>
<summary><b>חיבור ל-tracker ול-Claude</b></summary>

כל משרה נכתבת לקובץ `whatsapp/jobs_inbox.jsonl`, שנשמר רק אצלך. מתיקיית השורש של ה-repo:

```bash
python job_agent.py import --all   # מוסיף את משרות הוואטסאפ לתור הסקירה
```

ב-Claude Code מספיק לכתוב "תמצא לי משרות", והסקירה כוללת גם את הוואטסאפ.

</details>

<details>
<summary><b>פיתוח</b></summary>

`npm test` מריץ את הבדיקות. הקבצים המקומיים, שלא עולים ל-git: `.env`, `wa_auth_session/`, `groups.local.json`, `jobs_inbox.jsonl`, `sent_links.json`.

</details>
