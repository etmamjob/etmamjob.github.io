/* إتمام — تفاعلات الموقع: الهيدر، درج الموبايل، المعالج، نافذة الترحيب،
   فلترة الوظائف، أكورديون الأسئلة، العدادات، وحركات الظهور. */
(function () {
  "use strict";

  var PHONE = "966561089688";
  var EMAIL = "etmamjob1@gmail.com";

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------- header shadow ---------- */
  var header = $(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-stuck", window.scrollY > 8);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- mobile drawer ---------- */
  var burger = $(".burger"), drawer = $("#drawer"), drawerClose = $("#drawerClose");
  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle("is-open", open);
    if (burger) { burger.classList.toggle("is-open", open); burger.setAttribute("aria-expanded", open ? "true" : "false"); }
    document.body.style.overflow = open ? "hidden" : "";
  }
  if (burger) burger.addEventListener("click", function () { setDrawer(!drawer.classList.contains("is-open")); });
  if (drawerClose) drawerClose.addEventListener("click", function () { setDrawer(false); });
  if (drawer) drawer.addEventListener("click", function (e) { if (e.target === drawer) setDrawer(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { setDrawer(false); closeModal(); } });

  /* ---------- toast ---------- */
  var toastEl = $("#toast"), toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-on"); }, 3200);
  }
  window.etmamToast = toast;

  /* ---------- reveal on scroll ---------- */
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- counters ---------- */
  var counters = $$("[data-count]");
  if (counters.length && "IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, target = parseInt(el.getAttribute("data-count"), 10) || 0, start = null;
        var suffix = el.getAttribute("data-suffix") || "";
        function tick(ts) {
          if (!start) start = ts;
          var p = Math.min((ts - start) / 900, 1);
          el.textContent = Math.round(target * (0.2 + 0.8 * p)) + suffix;
          if (p < 1) requestAnimationFrame(tick); else el.textContent = target + suffix;
        }
        requestAnimationFrame(tick);
        co.unobserve(el);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { co.observe(el); });
  }

  /* ---------- FAQ accordion ---------- */
  $$(".faq__item").forEach(function (item) {
    var q = $(".faq__q", item), a = $(".faq__a", item);
    if (!q || !a) return;
    q.addEventListener("click", function () {
      var open = item.classList.contains("is-open");
      $$(".faq__item.is-open").forEach(function (o) {
        o.classList.remove("is-open");
        var oa = $(".faq__a", o); if (oa) oa.style.maxHeight = "0px";
      });
      if (!open) { item.classList.add("is-open"); a.style.maxHeight = a.scrollHeight + 40 + "px"; }
    });
  });

  /* ---------- hero wizard ---------- */
  var wizard = $("#wizard");
  if (wizard) {
    var state = { step: 1, need: "", name: "", phone: "", city: "" };
    var bars = $$(".wizard__bars i", wizard);
    var stepLabel = $(".wizard__step", wizard);
    var body = $(".wizard__body", wizard);

    function renderStep() {
      bars.forEach(function (b, i) { b.classList.toggle("on", i < state.step); });
      if (stepLabel) stepLabel.textContent = "الخطوة " + state.step + " من 3";
      if (state.step === 1) {
        body.innerHTML =
          '<h3>وش تحتاج بالضبط؟</h3>' +
          '<div class="wizard__opts">' +
          opt("job", "أدور على وظيفة", "وظائف حقيقية منشورة الآن") +
          opt("cv", "أبي سيرة تعدّي ATS", "تنسيق ومراجعة احترافية") +
          opt("course", "أبي دورة معتمدة", "برامج مراس للتدريب") +
          opt("linkedin", "أبي أظبط لينكد إن", "عنوان وملف يلفت نظر الـHR") +
          "</div>" +
          '<p class="wizard__note">اختر واحداً ونكمّل — الرد يوصلك على واتساب خلال ساعة عمل.</p>';
      } else if (state.step === 2) {
        body.innerHTML =
          '<h3>بيانات سريعة</h3>' +
          '<div class="wizard__fields">' +
          '<div class="field"><label for="wzName">الاسم</label><input id="wzName" type="text" placeholder="اسمك الكامل" value="' + esc(state.name) + '"></div>' +
          '<div class="field"><label for="wzPhone">رقم الواتساب</label><input id="wzPhone" type="tel" inputmode="tel" placeholder="05XXXXXXXX" value="' + esc(state.phone) + '"></div>' +
          '<div class="field"><label for="wzCity">المدينة</label><input id="wzCity" type="text" placeholder="الرياض" value="' + esc(state.city) + '"></div>' +
          "</div>" +
          '<div class="wizard__foot"><button class="btn btn--outline btn--sm" data-wz="back" type="button">رجوع</button>' +
          '<button class="btn btn--primary btn--sm" data-wz="next" type="button">كمّل</button></div>';
      } else {
        var label = needLabel(state.need);
        var msg = "السلام عليكم، أنا " + (state.name || "—") + " من " + (state.city || "—") + ". محتاج: " + label + ".";
        var wa = "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(msg);
        body.innerHTML =
          '<div class="wizard__done">' +
          '<div class="tick">✓</div>' +
          "<h3>جاهز، " + esc(state.name || "بالتوفيق") + "</h3>" +
          '<p class="wizard__note">اضغط الزر ورسالتك تكون مكتوبة في واتساب، أرسلها ونرد عليك خلال ساعة عمل.</p>' +
          '<div class="wizard__foot"><a class="btn btn--primary btn--sm" target="_blank" rel="noopener" href="' + wa + '">افتح واتساب</a>' +
          '<button class="btn btn--outline btn--sm" data-wz="restart" type="button">من البداية</button></div>' +
          "</div>";
      }
    }
    function opt(val, title, sub) {
      return '<button type="button" class="wizard__opt" data-need="' + val + '"><span>' + title + "<small>" + sub + "</small></span><span aria-hidden=\"true\">←</span></button>";
    }
    function needLabel(v) {
      return ({ job: "وظيفة مناسبة", cv: "تعديل سيرة ذاتية متوافقة مع ATS", course: "دورة معتمدة من مراس", linkedin: "تظبيط ملف لينكد إن" })[v] || "استشارة";
    }
    function esc(s) { return String(s || "").replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }

    wizard.addEventListener("click", function (e) {
      var optBtn = e.target.closest("[data-need]");
      if (optBtn) {
        state.need = optBtn.getAttribute("data-need");
        state.step = 2; renderStep(); return;
      }
      var act = e.target.closest("[data-wz]");
      if (!act) return;
      var a = act.getAttribute("data-wz");
      if (a === "back") {
        state.name = ($("#wzName") || {}).value || "";
        state.phone = ($("#wzPhone") || {}).value || "";
        state.city = ($("#wzCity") || {}).value || "";
        state.step = 1; renderStep();
      } else if (a === "next") {
        state.name = ($("#wzName") || {}).value || "";
        state.phone = ($("#wzPhone") || {}).value || "";
        state.city = ($("#wzCity") || {}).value || "";
        if (!state.name.trim() || !state.phone.trim()) { toast("اكتب الاسم ورقم الواتساب"); return; }
        state.step = 3; renderStep();
      } else if (a === "restart") {
        state = { step: 1, need: "", name: "", phone: "", city: "" };
        renderStep();
      }
    });
    renderStep();
  }

  /* ---------- welcome modal (نصيحة اليوم) ---------- */
  var TIPS = [
    { cat: "السيرة الذاتية", title: "حوّل مسؤولياتك إلى إنجازات", text: "بدل ما تكتب أنك كنت مسؤولاً عن التقارير، وضّح كيف حسّنت دقتها أو قلّلت وقت إعدادها. الأرقام والنتائج تجعل خبرتك أوضح لمسؤول التوظيف." },
    { cat: "لينكد إن", title: "خلّي عنوانك المهني محدداً", text: "اكتب تخصصك والمجال الذي تستهدفه وأبرز مهارة لديك في عنوان لينكد إن، بدل الاكتفاء بعبارة عامة مثل «باحث عن عمل»." },
    { cat: "المقابلات", title: "حضّر أمثلة حقيقية قبل المقابلة", text: "جهّز موقفاً يوضح كيف واجهت تحدياً أو حللت مشكلة أو عملت ضمن فريق. استخدم تسلسل الموقف والمهمة والإجراء والنتيجة." },
    { cat: "البحث عن وظيفة", title: "خصص سيرتك لكل فرصة", text: "راجع متطلبات الإعلان، ثم أبرز الخبرات والمهارات المرتبطة بالوظيفة. لا ترسل نفس السيرة لكل الوظائف دون مراجعة." },
    { cat: "التطوير المهني", title: "اختر مهارة واحدة وطبّقها", text: "بدل جمع الدورات دون تطبيق، اختر مهارة يحتاجها مجالك ونفّذ بها مشروعاً صغيراً أو نموذج عمل يثبت مستواك." },
    { cat: "التواصل المهني", title: "اكتب رسالة تواصل قصيرة وواضحة", text: "عرّف بنفسك في سطر، ووضّح سبب التواصل، واطلب خطوة محددة باحترام. الرسالة المختصرة أسهل في القراءة والرد." },
    { cat: "السيرة الذاتية", title: "راجع الكلمات المفتاحية بذكاء", text: "استخدم المصطلحات الموجودة في وصف الوظيفة عندما تكون معبّرة فعلاً عن خبرتك، ولا تضف مهارات لا تمتلكها لمجرد اجتياز ATS." }
  ];
  function tipOfDay() {
    var day = Math.floor(Date.now() / 86400000);
    return TIPS[day % TIPS.length];
  }
  var modal = $("#welcomeModal");
  function openModal(t) {
    if (!modal) return;
    var tip = t || tipOfDay();
    var slot = $("#welcomeTip", modal);
    var tx = window.etmamTexts || {};
    var wTitle = $("#welcomeTitle", modal);
    if (wTitle && tx.welcomeTitle) wTitle.textContent = tx.welcomeTitle;
    if (tx.welcomeBody) {
      var wb = $("#welcomeBody", modal);
      if (wb) wb.textContent = tx.welcomeBody;
    }
    if (slot) {
      var tt = tx.tipTitle || tip.title, txt = tx.tipText || tip.text, tc = tx.tipTitle ? "نصيحة اليوم" : "نصيحة اليوم · " + tip.cat;
      slot.innerHTML = "<b>" + tc + "</b><h4>" + tt + "</h4><p>" + txt + "</p>";
    }
    modal.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    if (!modal || !modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    document.body.style.overflow = "";
    try { sessionStorage.setItem("etmam_welcome_seen", "1"); } catch (e) {}
  }
  if (modal) {
    $$("[data-close-modal]", modal).forEach(function (b) { b.addEventListener("click", closeModal); });
    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
    var seen = null;
    try { seen = sessionStorage.getItem("etmam_welcome_seen"); } catch (e) {}
    if (!seen) setTimeout(function () { openModal(); }, 700);
    $$("[data-open-modal]").forEach(function (b) {
      b.addEventListener("click", function (e) { e.preventDefault(); openModal(); });
    });
  }
  window.etmamOpenTip = openModal;

  /* ---------- jobs filter ---------- */
  var jobsRoot = $("#jobsList");
  if (jobsRoot) {
    var jobs = [];
    var search = $("#jobSearch"), citySel = $("#jobCity"), typeSel = $("#jobType"), countEl = $("#jobCount"), emptyEl = $("#jobsEmpty"), emptyTitle = $("#jobsEmptyTitle"), emptyText = $("#jobsEmptyText");

    function cityOf(j) { return j.location || ""; }
    function fillSelects() {
      if (citySel) {
        var cities = uniq(jobs.map(cityOf).filter(Boolean));
        cities.forEach(function (c) {
          var o = document.createElement("option"); o.value = c; o.textContent = c; citySel.appendChild(o);
        });
      }
      if (typeSel) {
        var types = uniq(jobs.map(function (j) { return j.type; }).filter(Boolean));
        types.forEach(function (t) {
          var o = document.createElement("option"); o.value = t; o.textContent = t; typeSel.appendChild(o);
        });
      }
    }
    function uniq(a) { return a.filter(function (v, i) { return a.indexOf(v) === i; }); }
    function esc2(s) { return String(s || "").replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }
    function card(j) {
      var initial = (j.company || "و").trim().charAt(0);
      return '<article class="job-card">' +
        '<div class="job-card__head"><div><h3><a href="job.html?id=' + j.slug + '">' + esc2(j.title) + "</a></h3>" +
        '<div class="job-card__co">' + esc2(j.company) + "</div></div>" +
        '<div class="job-card__logo" aria-hidden="true">' + esc2(initial) + "</div></div>" +
        '<p>' + esc2((j.desc || "").replace(/\n/g, " ").slice(0, 150)) + "…</p>" +
        '<div class="job-meta"><span>📍 ' + esc2(j.location) + "</span><span>🕒 " + esc2(j.type) + "</span></div>" +
        '<div class="job-card__foot"><a class="link-arrow" href="job.html?id=' + j.slug + '">تفاصيل الوظيفة <span aria-hidden="true">←</span></a>' +
        '<a class="btn btn--dark btn--sm" href="job.html?id=' + j.slug + '">تقدّم</a></div>' +
        "</article>";
    }
    function render() {
      var q = (search && search.value || "").trim().toLowerCase();
      var city = citySel ? citySel.value : "";
      var type = typeSel ? typeSel.value : "";
      var list = jobs.filter(function (j) {
        var hay = (j.title + " " + j.company + " " + j.location + " " + j.desc).toLowerCase();
        return (!q || hay.indexOf(q) > -1) && (!city || j.location === city) && (!type || j.type === type);
      });
      jobsRoot.innerHTML = list.map(card).join("");
      if (countEl) countEl.textContent = list.length + " وظيفة";
      if (emptyEl) emptyEl.style.display = list.length ? "none" : "block";
      if (emptyTitle) emptyTitle.textContent = jobs.length ? "ما فيه وظيفة مطابقة للفلتر" : "لا توجد وظائف منشورة حالياً";
      if (emptyText) emptyText.textContent = jobs.length ? "جرّب بحثاً أوسع أو امسح الفلاتر." : "ستظهر الوظائف الجديدة هنا عند نشرها. سجّل كمرشح إذا رغبت أن نعود إليك عند توفر فرصة مناسبة.";
    }
    fillSelects(); render();
    [search, citySel, typeSel].forEach(function (el) {
      if (!el) return;
      el.addEventListener(el === search ? "input" : "change", render);
    });
    window.etmamSetJobs = function (list) {
      if (!Array.isArray(list)) return;
      jobs = list;
      if (citySel) citySel.length = 1;
      if (typeSel) typeSel.length = 1;
      fillSelects(); render();
    };
  }

  /* ---------- courses filter ---------- */
  var coursesRoot = $("#coursesList");
  if (coursesRoot) {
    var cData = [];
    try { cData = JSON.parse($("#coursesData").textContent); } catch (e) {}
    var tabs = $$(".mtab");
    var catNow = "الكل";
    function cCard(c) {
      var q = "دورة " + c.title + " — مراس للتدريب والتطوير المهني";
      return '<article class="course" data-cat="' + c.category + '">' +
        '<span class="course__cat">' + c.category + "</span>" +
        '<h4><a href="course.html?id=' + encodeURIComponent(c.id) + '" style="color:inherit">' + c.title + "</a></h4>" +
        (c.desc ? "<p>" + c.desc + "</p>" : "") +
        '<div class="course__foot"><span class="course__dur">' + (c.duration || "") + "</span>" +
        '<a class="link-arrow" href="course.html?id=' + encodeURIComponent(c.id) + '">تفاصيل البرنامج <span aria-hidden="true">←</span></a>' +
        '<a class="link-arrow" target="_blank" rel="noopener" href="https://wa.me/' + PHONE + "?text=" + encodeURIComponent(q) + '">استفسار</a></div>' +
        "</article>";
    }
    function renderCourses() {
      var list = cData.filter(function (c) { return catNow === "الكل" || c.category === catNow; });
      coursesRoot.innerHTML = list.map(cCard).join("");
      document.querySelectorAll("[data-course-count]").forEach(function (el) {
        el.textContent = String(cData.length);
      });
    }
    tabs.forEach(function (t) {
      t.addEventListener("click", function () {
        tabs.forEach(function (x) { x.classList.remove("is-active"); });
        t.classList.add("is-active");
        catNow = t.getAttribute("data-cat") || "الكل";
        renderCourses();
      });
    });
    renderCourses();
    window.etmamSetCourses = function (list) {
      if (!Array.isArray(list) || !list.length) return;
      cData = list; renderCourses();
    };
  }

  /* ---------- ATS quick check tool ---------- */
  var atsForm = $("#atsForm");
  if (atsForm) {
    var boxes = $$("input[type=checkbox]", atsForm);
    var out = $("#atsScore");
    function score() {
      var n = boxes.filter(function (b) { return b.checked; }).length;
      var pct = Math.round((n / boxes.length) * 100);
      var msg = pct >= 80 ? "جاهزة للتقديم — راجع التنسيق النهائي فقط."
        : pct >= 50 ? "متوسطة — فيه نقاط لازم تتظبط قبل ما ترسل."
        : "ضعيفة — السيرة تحتاج إعادة كتابة قبل التقديم.";
      if (out) {
        out.innerHTML = '<b style="font-size:1.5rem;color:var(--ink-700)">' + pct + "%</b><span style=\"display:block;font-size:.9rem;color:var(--text-muted);margin-top:4px\">" + msg + "</span>";
      }
    }
    boxes.forEach(function (b) { b.addEventListener("change", score); });
    score();
  }

  /* ---------- contact form ---------- */
  var cForm = $("#contactForm");
  if (cForm) {
    cForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = new FormData(cForm);
      var name = (f.get("name") || "").toString().trim();
      var phone = (f.get("phone") || "").toString().trim();
      var msg = (f.get("message") || "").toString().trim();
      var kind = (f.get("kind") || "").toString();
      if (!name || !phone) { toast("اكتب الاسم ورقم الجوال"); return; }
      var text = "السلام عليكم، أنا " + name + " (" + phone + "). بخصوص: " + kind + ". " + msg;
      window.open("https://wa.me/" + PHONE + "?text=" + encodeURIComponent(text), "_blank");
      toast("فتحنا واتساب برسالتك جاهزة");
    });
  }

  /* ---------- year ---------- */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
