# Noma 🇿🇼

**A free, offline Android app for Zimbabwean primary school teachers (ECD A – Grade 7).**

No adverts, no account, no data bundles needed: everything runs and is stored on the phone.

## Features

| | |
|---|---|
| 📘 **Scheme of work generator** | Pick grade, learning area and term. Noma builds the whole term: week-ending dates, topics and content, objectives, competencies, methods, media, references and an evaluation column. Edit anything, reorder weeks, regenerate, duplicate, share. |
| 🖨 **Print / Save as PDF** | Schemes (landscape A4 with signature lines), lesson plans, reports, registers and timetables, in the standard Zimbabwean layouts. |
| 📝 **Lesson plans** | One tap turns any scheme week into a full daily lesson plan: introduction, step-by-step lesson development (teacher and learner activities), conclusion, written work and evaluation. |
| ✅ **Class register** | Mark present, absent or late in seconds (with an "All present" button), plus printable monthly attendance summaries. |
| 📊 **Mark book** | Record test marks with automatic percentages, class average, highest mark and pass rate. Export to CSV (Excel). |
| 🧾 **Term reports** | Subject averages, class positions, attendance and suggested teacher's comments. Print every report at once. |
| 🗓 **Timetable** | Weekly class timetable; today's lessons show on the home screen. |
| 📚 **My Topic Bank** | Type in topics from your official syllabus and Noma uses them when it generates schemes. |
| 🗣 **Local touches** | Greetings in ChiShona, isiNdebele and English; all 16 officially recognised languages for Indigenous Language schemes; Zimbabwe's three-term calendar. |
| 💾 **Backup & restore** | Save a backup file and send it to WhatsApp, email or Drive. |

Learning areas: Mathematics, English, Indigenous Language, Science and Technology, Heritage-Social Studies,
Agriculture, Visual and Performing Arts, Physical Education, ICT, and Family, Religion and Moral Education.

> **About curriculum content:** the built-in topics are starter suggestions organised by Heritage-Based
> Curriculum learning areas. Teachers should check their schemes against the official MoPSE syllabus,
> and can add exact syllabus topics in *My Topic Bank*. Term dates are editable in *Settings*.

## Install on your phone

1. On your Android phone, open this repository's **Releases** page (or go straight to
   `https://github.com/<your-username>/noma/releases/latest`).
2. Download **noma.apk**.
3. Open it. If Android asks, allow *Install unknown apps* for your browser or file manager, then tap **Install**.

Each push to `main` builds a new APK automatically with GitHub Actions (`.github/workflows/build.yml`)
and publishes it as a new release. Newer versions install over the old one and keep your data.

## How it is built

- `app/src/main/assets/www/`: the whole app (HTML, CSS and JavaScript, no internet needed).
  - `data.js`: curriculum topics, methods, media, objectives and competencies.
  - `app.js`: screens, scheme and lesson-plan generators, register, marks, reports and settings.
- `app/src/main/java/zw/noma/app/MainActivity.java`: the Android shell (WebView plus native print-to-PDF,
  file saving, sharing and the back button).

To try the app in a desktop browser, open `app/src/main/assets/www/index.html`.

Build locally with Android Studio, or run `./gradlew assembleRelease` with the Android SDK installed.

### Signing

APKs are signed with `app/noma.keystore` so every build installs as an update. The key lives in the repo,
so anyone with the repo can sign an APK as Noma. Before publishing on Google Play, create a private key
and keep it out of the repository (for example in GitHub Actions secrets).

## License

MIT: free to use, share and improve.
