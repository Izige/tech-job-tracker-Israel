# Israeli Tech Job Tracker

עוזר אישי לחיפוש עבודה בהייטק בישראל: סורק יותר מ-325 עמודי קריירה, מאזין לקבוצות המשרות שלך בוואטסאפ, ועם Claude Code גם מסנן את המשרות לפי הפרופיל שלך ומעביר את המתאימות להכנת קורות חיים (אם מותקן אצלך skill לקורות חיים).

## להתחיל

**עם [Claude Code](https://claude.com/claude-code) (הכי פשוט):**
```bash
git clone https://github.com/amitshtark/tech-job-tracker-Israel.git
```
פותחים את התיקייה ב-Claude Code וכותבים **"תמצא לי משרות"**. Claude שואל כמה שאלות קצרות על מה שאתה מחפש, ומשם הוא עושה את העבודה. כדי להוסיף התראות מוואטסאפ, כותבים **"תתקין לי את סוכן הוואטסאפ"**.

**רק התראות מוואטסאפ, בלי Claude:** שלוש פקודות, ב-[whatsapp/README.md](whatsapp/README.md).

**לוח משרות משלך באינטרנט, שמתעדכן 4 פעמים ביום:** עושים Fork ופועלים לפי "לוח משרות משלך" למטה.

---

<details>
<summary><b>לוח משרות משלך (Fork + GitHub Actions)</b></summary>

אם עשית **Fork** למאגר הזה וברצונך שהסריקה והאתר יעבדו אוטומטית בחשבון ה-GitHub שלך, בצע את 4 השלבים הבאים:

### שלב 1: התאמת דרישות החיפוש שלך (`config.json`)
אין צורך לגעת בקוד ה-Python. ניתן לערוך ישירות באתר של GitHub את הקובץ `config.json` (לחיצה על הקובץ -> אייקון העיפרון):
* `min_yoe` / `max_yoe`: טווח שנות הניסיון הרצוי (ברירת מחדל: `0` עד `2`).
* `location`: מיקום המשרה (ברירת מחדל: `"Israel"`).
* `include_student_and_graduate`: האם לכלול משרות סטודנט ובוגרים טריים (`true` / `false`).
* `target_roles`: רשימת תפקידי הפיתוח/טכנולוגיה שהסורק יאשר.
* `excluded_roles`: רשימת תחומים שייפסלו מראש (כגון `"Manual QA"`, `"DevOps"`).

הערה: ניתן להעתיק את `config.json` אל `config.local.json` ולשנות את ההעדפות האישיות שם. הקובץ המקומי אינו מנוהל ב-Git, כך שעדכוני `Sync fork` לא ידרסו אותו.

### שלב 2: הגדרת הרשאות כתיבה לבוט (חובה)
כדי שהבוט יוכל לעדכן אוטומטית את מאגר המשרות שנצפו (`seen_jobs.json`) לאחר כל ריצה:
1. היכנס במאגר שלך ל-**Settings**.
2. בתפריט השמאלי, בחר **Actions** -> **General**.
3. גלול לסעיף **Workflow permissions**.
4. סמן **Read and write permissions** ולחץ **Save**.

### שלב 3: הגדרת מפתח Gemini API (חינמי)
הסורק נעזר במודל Gemini (`gemini-flash-lite-latest`) כדי לקרוא את מלוא דרישות המשרה ולוודא התאמה לקריטריונים:
1. צור מפתח API חינמי ב-[Google AI Studio](https://aistudio.google.com/).
2. במאגר שלך ב-GitHub, היכנס ל-**Settings** -> **Secrets and variables** -> **Actions**.
3. לחץ על **New repository secret**.
4. תחת **Name** הזן: `GEMINI_API_KEY`.
5. תחת **Secret** הדבק את המפתח ולחץ **Add secret**.

### שלב 4: הפעלת ה-Actions ולוח המשרות (GitHub Pages)
1. היכנס ללשונית **Actions** -> אם מופיע כפתור ירוק **I understand my workflows, go ahead and enable them**, לחץ עליו. להרצת בדיקה ראשונה: **Daily Israeli Tech Job Crawler** -> **Run workflow**.
2. להפעלת האתר: היכנס ל-**Settings** -> **Pages**, בחר תחת **Branch** את **`main`** ותיקיית **`/ (root)`**, ולחץ **Save**.
3. בתוך כדקה לוח המשרות יעלה לאוויר בכתובת:  
   `https://<your-username>.github.io/tech-job-tracker-Israel/`

</details>

<details>
<summary><b>שימוש בלוח, ברפרלים פרטיים ובדוחות</b></summary>

* **לוח המשרות באתר (`index.html`):** ב-GitHub Pages טוען את `seen_jobs.json` מענף `data` (ובמקרה הצורך משתמש בקובץ המקומי), מאפשר חיפוש וסינון לפי תחום או סוג רפרל, ומאפשר לסמן משרות כ**"הגשתי"**, לשמור להמשך או להסיר משרות לא מתאימות (הסימונים נשמרים מקומית בדפדפן ב-`localStorage`).
* **טעינת רפרלים אישיים (פרטי בדפדפן בלבד):** ניתן ללחוץ באתר על כפתור **"רפרלים אישיים"** ולטעון פעם אחת קובץ JSON מקומי מהמחשב בפורמט:
  ```json
  [
    {
      "name": "Company Name",
      "referral_contact": "שם איש הקשר",
      "referral_type": "איש קשר אישי"
    }
  ]
  ```
  המיפוי נשמר אך ורק ב-`localStorage` בדפדפן שלך ואינו עולה ל-GitHub, כך שתוכל לראות את שמות אנשי הקשר שלך על כל משרה מבלי לחשוף מידע פרטי במאגר ציבורי.
* **קובץ אקסל יומי:** בסיום כל ריצה ב-**Actions**, ניתן להיכנס לריצה האחרונה ולהוריד מתחתית העמוד (תחת **Artifacts**) את הקובץ `daily-jobs-excel`.

</details>

<details>
<summary><b>עבודה עם סוכן AI: הפקודות</b></summary>

ניתן לתת לסוכן AI לעבור על המשרות ולהחליט מה מתאים **לך אישית**, בלי מפתח Gemini:

```bash
python job_agent.py sync --days 14          # משרות שהסורק בענן כבר אישר (מענף data)
python job_agent.py crawl --limit 30        # סריקה מקומית ללא Gemini: הסוכן הוא השופט
python job_agent.py import jobs.jsonl --source whatsapp   # משרות ממקור אחר
python job_agent.py list --status new
python job_agent.py show <id> --fetch       # הטקסט המלא של המשרה
python job_agent.py mark <id> --status relevant --score 80 --note "..."
```

* כל המידע האישי נשמר מקומית בלבד: תור הסקירה ב-`.job_agent/` והפרופיל שלך ב-`candidate_profile.local.md` (שניהם ב-`.gitignore`). התחל מהתבנית `candidate_profile.example.md`.
* ב-Claude Code, ה-skill שבתיקייה `.claude/skills/find-jobs` מגדיר את התהליך המלא: איסוף, סינון, דירוג מול הפרופיל, והעברת המשרות הרלוונטיות ל-skill של התאמת קורות חיים (אם מותקן).
* `job_crawler.py --judge external` מריץ את שלבי הסריקה והסינון הדטרמיניסטי בלבד וכותב את המועמדים עם הטקסט המלא לקובץ JSON. ברירת המחדל (`--judge gemini`) לא השתנתה.
* **סקירה אוטומטית:** ב-Claude Code אפשר להגדיר משימה מתוזמנת (למשל 4 פעמים ביום) עם ההוראה "תמצא לי משרות חדשות; אם אין, תענה רק 'אין משרות חדשות'". ריצה בלי משרות חדשות עולה מעט מאוד.

</details>

<details>
<summary><b>הרצת הסורק על המחשב שלך</b></summary>

1. שכפול המאגר והתקנת התלויות:
```bash
git clone https://github.com/<your-username>/tech-job-tracker-Israel.git
cd tech-job-tracker-Israel
pip install -r requirements.txt
playwright install chromium
```

2. יצירת קובץ `.env` על בסיס `.env.example` עם מפתח ה-Gemini שלך:
```env
GEMINI_API_KEY="your-free-gemini-api-key"
```

3. התאמת `config.json` (במידת הצורך) והפעלת הסורק:
```bash
python job_crawler.py
```

</details>

<details>
<summary><b>מבנה הקבצים</b></summary>

* `config.json` — קובץ הגדרות הדרישות (שנות ניסיון, תפקידים, מיקום).
* `job_crawler.py` — מנוע הסריקה המקבילי והסינון מול Gemini AI.
* `index.html` — ממשק הווב האינטראקטיבי למעקב אחר משרות וטעינת רפרלים מקומית.
* `seen_jobs.json` — מאגר המשרות שאותרו (מתעדכן אוטומטית על ידי הבוט).
* `companies_registry_public.json` — רשימת החברות והקישורים לעמודי הקריירה.
* `.env.example` — קובץ תבנית למשתני הסביבה להרצה מקומית.
* `.github/workflows/job_crawler.yml` — הגדרת התזמון האוטומטי ב-GitHub Actions (4 פעמים ביום).
* `whatsapp/` — סוכן הוואטסאפ (ראו [whatsapp/README.md](whatsapp/README.md)).
* `job_agent.py` — תור הסקירה האישי שסוכן ה-AI עובד מולו.

</details>
