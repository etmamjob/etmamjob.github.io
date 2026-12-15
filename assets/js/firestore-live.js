/* إتمام — طبقة البيانات السحابية (Firestore REST)
   تقرأ الوظايف والدورات والروابط من نفس مشروع Firebase الذي يعمل عليه الموقع الحالي،
   وتحدّث الصفحة فوراً. لو الشبكة فشلت، تبقى النسخة الثابتة داخل الصفحة كما هي. */
(function () {
  "use strict";
  var PROJECT = "etmam-job1";
  var KEY = "AIzaSyDchkxgQeatucF-BqV1_kqFm31EBmheQUI";
  var DOC = "projects/" + PROJECT + "/databases/(default)/documents/artifacts/etmam-official-site/public/data/siteConfig/main";
  var URL = "https://firestore.googleapis.com/v1/" + DOC + "?key=" + KEY;

  function unwrap(v) {
    if (!v || typeof v !== "object") return v;
    if ("stringValue" in v) return v.stringValue;
    if ("integerValue" in v) return parseInt(v.integerValue, 10);
    if ("doubleValue" in v) return v.doubleValue;
    if ("booleanValue" in v) return v.booleanValue;
    if ("nullValue" in v) return null;
    if ("arrayValue" in v) return (v.arrayValue.values || []).map(unwrap);
    if ("mapValue" in v) {
      var o = {}, f = v.mapValue.fields || {};
      Object.keys(f).forEach(function (k) { o[k] = unwrap(f[k]); });
      return o;
    }
    return v;
  }

  function getConfig() {
    return fetch(URL, { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }).then(function (j) {
      var out = {}, f = (j.fields || {});
      Object.keys(f).forEach(function (k) { out[k] = unwrap(f[k]); });
      return out;
    });
  }

  function normaliseJobs(list) {
    if (!Array.isArray(list)) return [];
    return list.filter(function (j) { return j && j.title; }).map(function (j, i) {
      return {
        id: j.id || ("live-" + i),
        slug: String(j.id || ("live-" + i)),
        title: (j.title || "").trim(),
        company: (j.company || "").trim(),
        location: (j.location || "").trim(),
        type: (j.type || "").trim(),
        desc: (j.desc || "").trim()
      };
    });
  }

  function normaliseCourses(list) {
    if (!Array.isArray(list)) return [];
    return list.filter(function (c) { return c && c.title; }).map(function (c, i) {
      return {
        id: c.id || ("c-" + i),
        category: (c.category || "برامج إضافية").trim(),
        title: (c.title || "").trim(),
        duration: (c.duration || "").trim(),
        desc: (c.desc || "").trim()
      };
    });
  }

  function apply(cfg) {
    if (!cfg) return;
    var jobCount = Array.isArray(cfg.jobs) ? cfg.jobs.length : 0;
    document.querySelectorAll("[data-job-count]").forEach(function (el) {
      el.textContent = String(jobCount);
    });
    if (window.etmamSetJobs) window.etmamSetJobs(normaliseJobs(cfg.jobs));
    var liveCourses = Array.isArray(cfg.courses) ? normaliseCourses(cfg.courses) : [];
    if (liveCourses.length) {
      document.querySelectorAll("[data-course-count]").forEach(function (el) {
        el.textContent = String(liveCourses.length);
      });
      if (window.etmamSetCourses) window.etmamSetCourses(liveCourses);
    }
    var c = cfg.contacts || {};
    if (c.phone) {
      document.querySelectorAll("[data-phone]").forEach(function (el) { el.textContent = "+" + c.phone; el.href = "tel:+" + c.phone; });
      document.querySelectorAll("[data-wa]").forEach(function (el) { el.href = "https://wa.me/" + c.phone; });
    }
    if (cfg.texts && typeof cfg.texts === "object") window.etmamTexts = cfg.texts;
    var lg = cfg.logos || {};
    if (lg.etmam && String(lg.etmam).indexOf("data:image") === 0) {
      document.querySelectorAll('img[data-logo="etmam"]').forEach(function (el) { el.src = lg.etmam; });
    }
    if (lg.meras && String(lg.meras).indexOf("data:image") === 0) {
      document.querySelectorAll('img[data-logo="meras"]').forEach(function (el) { el.src = lg.meras; });
    }
    if (c.email) {
      document.querySelectorAll("[data-email]").forEach(function (el) { el.textContent = c.email; el.href = "mailto:" + c.email; });
    }
  }

  window.etmamLive = { getConfig: getConfig, normaliseJobs: normaliseJobs, normaliseCourses: normaliseCourses };

  document.addEventListener("DOMContentLoaded", function () {
    getConfig().then(apply).catch(function (e) {
      if (window.console) console.warn("[إتمام] تعذّر تحميل البيانات السحابية، تم الاعتماد على النسخة الثابتة:", e.message);
    });
  });
})();
