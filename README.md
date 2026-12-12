# Noma 🇿🇼

**A free, offline Android app for Zimbabwean primary school teachers (ECD A – Grade 7).**

No adverts, no account, no data bundles needed: everything runs and is stored on the phone.

## Features

| | |
|---|---|
| 📘 **Scheme of work generator** | Pick a grade, term and one or several learning areas (or all six at once). Noma builds the term in the official MoPSE layout: week ending, content/topic, objectives, competencies/skills/knowledge, S.O.M, media, suggested methods/activities and evaluation, with the general aims at the top. Topics follow the official syllabus scope and sequence. Edit anything, reorder weeks, regenerate or duplicate. |
| 📄 **Professional PDFs** | Every document has a polished PDF with a school letterhead, page numbers and signature blocks. Share it straight to WhatsApp, email or Drive, save it to the phone, or open it. Covers schemes (landscape A4), lesson plans, learner reports, merit lists, mark lists, mark books, class lists, attendance summaries and timetables. |
| 📝 **Lesson plans** | One tap turns any scheme week into a lesson plan in the MoPSE format: SOM, equipment, assumed knowledge, objectives, a stages table (stage, content, organisation, coaching points), written work, and an evaluation of strengths, weaknesses and way forward. |
| 📅 **Teaching this week** | The home screen shows this week's topic from every scheme, with a "Plan" button for each. |
| ✅ **Class register** | Mark present, absent or late in seconds, move between days, and see the monthly attendance summary. |
| 📊 **Mark book** | Record test marks with automatic percentages, class average and pass rate. Export a PDF or a CSV for Excel. |
| 🧾 **Term reports** | Averages, positions, attendance, progress bars and suggested comments. Includes a merit list. |
| 🗓 **Timetable** | A weekly class timetable; today's lessons appear on the home screen. |
| 📚 **Syllabus topics + My Topic Bank** | Browse each grade's syllabus topics by term, and add your own topics. |
| 🗣 **Local touches** | All six learning areas of the Heritage-Based Curriculum 2024–2030; Indigenous Language schemes in 14 languages, including Zimbabwe Sign Language; greetings; Zimbabwe's three-term calendar. |
| 💾 **Backup & restore** | Save a backup file and send it anywhere. |

Learning areas (Heritage-Based Curriculum 2024–2030): Indigenous Language, English Language, Mathematics,
Science and Technology (including Agriculture and ICT), Social Science (Heritage Studies and FRME), and
Physical Education and Arts. ECD A and B are supported too. Schemes made with older versions of Noma that
use the old learning-area names are converted automatically.

> **About curriculum content:** the topics follow the MoPSE syllabus and teacher's guides
> (2015–2022 editions) as rearranged into the 2024–2030 Heritage-Based Curriculum learning areas.
> Teachers should check each scheme against the syllabus their school uses, and can add exact topics
> in *My Topic Bank*. Term dates can be changed in *Settings*.

## Install on your phone

1. On your Android phone, open this repository's **Releases** page (or go straight to
   `https://github.com/eugene04/noma/releases/latest`).
2. Download **noma.apk**.
3. Open it. If Android asks, allow *Install unknown apps* for your browser or file manager, then tap **Install**.

Each push to `main` builds a new APK automatically with GitHub Actions (`.github/workflows/build.yml`)
and publishes it as a new release. Newer versions install over the old one and keep your data.

## How it is built

- `app/src/main/assets/www/`: the whole app (HTML, CSS and JavaScript, no internet needed).
  - `data.js`: curriculum topics, methods, media, objectives and competencies.
  - `app.js`: screens, scheme and lesson-plan generators, register, marks, reports and settings.
  - `pdf.js`: the PDF layouts (letterhead, tables, signatures, page numbers).
  - `lib/`: [jsPDF](https://github.com/parallax/jsPDF) and
    [jsPDF-AutoTable](https://github.com/simonbengtsson/jsPDF-AutoTable) (MIT), bundled for offline use.
- `app/src/main/java/zw/noma/app/MainActivity.java`: the Android shell (WebView, PDF share/save/open,
  file saving, sharing and the back button).
- `NomaFileProvider.java`: lets other apps (WhatsApp, Gmail, PDF viewers) read the PDFs you share.

To try the app in a desktop browser, open `app/src/main/assets/www/index.html`.

Build locally with Android Studio, or run `./gradlew assembleRelease` with the Android SDK installed.

### Signing

APKs are signed with `app/noma.keystore` so every build installs as an update. The key lives in the repo,
so anyone with the repo can sign an APK as Noma. Before publishing on Google Play, create a private key
and keep it out of the repository (for example in GitHub Actions secrets).

## License

MIT: free to use, share and improve.
