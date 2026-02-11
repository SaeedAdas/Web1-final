# StudyBuddy SPA

مشروع نهائي لمساق برمجة ويب 1 عملي SDEV 2105.

التطبيق عبارة عن Single Page Application يساعد الطالب على:

* تنظيم Tasks / Assignments.
* تتبع Weekly Habits.
* حفظ Resources تعليمية مع بحث ومفضلة.
* عرض Dashboard يوضح التقدم.

## الملفات

* index.html
* style.css
* js/state.js
* js/storage.js
* js/ui.js
* js/app.js
* resources.json
* github.txt

## المزايا المطلوبة والمنفذة

* SPA حقيقي.

  * ملف HTML واحد.
  * تنقل بين الأقسام عبر JavaScript فقط.
  * بدون إعادة تحميل للصفحة.
  * تم استخدام location.hash + حدث hashchange.

* Dashboard

  * Summary Cards: soon due tasks, completed tasks, habit streak للأسبوع الحالي.
  * Today: المهام المستحقة اليوم أو خلال يومين.
  * Progress Bar لنسبة إنجاز المهام.
  * نموذج إضافة سريعة (Title + Due Date).

* Tasks

  * CRUD كامل: إضافة، عرض، تعديل، حذف مع تأكيد.
  * Complete / Uncomplete.
  * Validation مع رسائل خطأ واضحة.
  * Filter: All / Active / Completed.
  * Category Filter ديناميكي من بيانات المهام.
  * Sort: Due Date أو Priority.
  * حفظ في localStorage.
  * Event Delegation داخل قائمة المهام.

* Habits

  * إضافة Habit (اسم + Goal 1-7).
  * 7 أيام Sat–Fri.
  * عرض X / goal.
  * Weekly Summary.
  * حفظ في localStorage.
  * منطق أسبوعي مع weekStartDate وإعادة تهيئة عند أسبوع جديد.

* Resources

  * تحميل من resources.json عبر fetch.
  * حالات Loading و Error.
  * Search + Category filter.
  * Favorites بنجمة وحفظها في localStorage.

* Settings / About

  * Theme toggle Light/Dark وحفظه في localStorage.
  * Reset Data مع Confirmation.
  * About: وصف التطبيق + اسم الطالب.

## طريقة التشغيل

مهم.
fetch يحتاج تشغيل عبر سيرفر محلي.

الخيار 1.
شغل VS Code.
ثبت إضافة Live Server.
افتح index.html واضغط Open with Live Server.

الخيار 2.
بايثون.
افتح Terminal داخل مجلد المشروع.
نفّذ:
python -m http.server 5500
ثم افتح:
http://localhost:5500

