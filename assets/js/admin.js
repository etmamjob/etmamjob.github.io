/* إتمام — لوحة المدير
   تسجيل دخول بنفس حساب Firebase الخاص بالموقع، وتعديل الوظايف والدورات والروابط
   والنصوص والصور. كل حفظ يذهب إلى Firestore ويظهر للزوار فوراً. */
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut, sendPasswordResetEmail }
  from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDchkxgQeatucF-BqV1_kqFm31EBmheQUI",
  authDomain: "etmam-job1.firebaseapp.com",
  projectId: "etmam-job1",
  storageBucket: "etmam-job1.firebasestorage.app",
  messagingSenderId: "537683515275",
  appId: "1:537683515275:web:4c07eacde4be779f71418e"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const DOC = doc(db, "artifacts", "etmam-official-site", "public", "data", "siteConfig", "main");

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let state = { jobs: [], courses: [], contacts: {}, texts: {}, logos: {}, loaded: false };

/* ---------- status ---------- */
function status(msg, tone = "ok") {
  const el = $("#adminStatus");
  if (!el) return;
  el.textContent = msg;
  el.className = "admin-status is-" + tone;
  el.style.display = "block";
  clearTimeout(status._t);
  status._t = setTimeout(() => { el.style.display = "none"; }, 4200);
}

/* ---------- auth ---------- */
const loginView = $("#loginView"), appView = $("#appView");

$("#loginForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = $("#adminEmail").value.trim(), pass = $("#adminPass").value;
  $("#loginBtn").disabled = true;
  try {
    await signInWithEmailAndPassword(auth, email, pass);
  } catch (err) {
    const map = {
      "auth/invalid-credential": "الإيميل أو كلمة السر غير صحيحة.",
      "auth/user-not-found": "ما فيه حساب بهذا الإيميل.",
      "auth/wrong-password": "كلمة السر غير صحيحة.",
      "auth/too-many-requests": "محاولات كثيرة — جرّب بعد شوي."
    };
    $("#loginMsg").textContent = map[err.code] || ("تعذّر الدخول: " + err.code);
  } finally {
    $("#loginBtn").disabled = false;
  }
});

$("#resetPass")?.addEventListener("click", async (e) => {
  e.preventDefault();
  const email = $("#adminEmail").value.trim();
  if (!email) { $("#loginMsg").textContent = "اكتب الإيميل أولاً."; return; }
  try {
    await sendPasswordResetEmail(auth, email);
    $("#loginMsg").textContent = "أرسلنا رابط استعادة كلمة السر على الإيميل.";
  } catch (err) {
    $("#loginMsg").textContent = "تعذّر الإرسال: " + err.code;
  }
});

$("#logoutBtn")?.addEventListener("click", () => signOut(auth));

onAuthStateChanged(auth, async (user) => {
  window.__etmamUser = user || null;
  if (!user) {
    loginView.style.display = "block";
    appView.style.display = "none";
    $("#whoami").textContent = "";
    return;
  }
  loginView.style.display = "none";
  appView.style.display = "block";
  $("#whoami").textContent = user.email || "";
  await load();
});

/* ---------- load ---------- */
async function load() {
  try {
    const snap = await getDoc(DOC);
    const d = snap.exists() ? snap.data() : {};
    state.jobs = Array.isArray(d.jobs) ? d.jobs : [];
    state.courses = Array.isArray(d.courses) ? d.courses : [];
    state.contacts = d.contacts || {};
    state.texts = d.texts || {};
    state.logos = d.logos || {};
    state.loaded = true;
    renderJobs(); renderCourses(); renderContacts(); renderTexts(); renderLogos();
  } catch (err) {
    status("تعذّر تحميل البيانات: " + err.code, "err");
  }
}

async function save(patch, msg = "تم الحفظ — التعديل ظاهر على الموقع الآن.") {
  try {
    await setDoc(DOC, patch, { merge: true });
    status(msg);
    return true;
  } catch (err) {
    status("تعذّر الحفظ: " + (err.code || err.message), "err");
    return false;
  }
}

/* ---------- jobs ---------- */
function jobRow(j, i) {
  return `<div class="arow" data-i="${i}">
    <div class="arow__main">
      <b>${esc(j.title)}</b>
      <span>${esc(j.company)} · ${esc(j.location)} · ${esc(j.type)}</span>
    </div>
    <div class="arow__acts">
      <button class="btn btn--outline btn--xs" data-edit-job="${i}" type="button">تعديل</button>
      <button class="btn btn--danger btn--xs" data-del-job="${i}" type="button">حذف</button>
    </div>
  </div>`;
}

function renderJobs() {
  const box = $("#jobsAdmin");
  box.innerHTML = state.jobs.length ? state.jobs.map(jobRow).join("") : '<p class="admin-empty">ما فيه وظايف بعد. أضف أول وظيفة من الفورم.</p>';
}

function jobForm(j = {}) {
  return `<div class="aform">
    <div class="form-grid">
      <div class="field"><label>المسمى الوظيفي *</label><input id="jTitle" value="${esc(j.title)}"></div>
      <div class="field"><label>الجهة المعلنة</label><input id="jCompany" value="${esc(j.company)}"></div>
      <div class="field"><label>المدينة</label><input id="jLocation" value="${esc(j.location)}" placeholder="الرياض"></div>
      <div class="field"><label>نوع الدوام</label><input id="jType" value="${esc(j.type)}" placeholder="دوام كامل"></div>
      <div class="field field--full"><label>تفاصيل الوظيفة (كل سطر يظهر كنقطة)</label><textarea id="jDesc" rows="6">${esc(j.desc)}</textarea></div>
    </div>
    <div class="aform__acts">
      <button class="btn btn--primary btn--sm" id="jSave" type="button">${j.id ? "حفظ التعديل" : "أضف الوظيفة"}</button>
      <button class="btn btn--outline btn--sm" id="jCancel" type="button">إلغاء</button>
    </div>
  </div>`;
}

$("#addJobBtn")?.addEventListener("click", () => {
  $("#jobEditor").innerHTML = jobForm();
  $("#jobEditor").style.display = "block";
  bindJobSave(null);
  $("#jobEditor").scrollIntoView({ behavior: "smooth", block: "center" });
});

function bindJobSave(index) {
  $("#jCancel").onclick = () => { $("#jobEditor").style.display = "none"; };
  $("#jSave").onclick = async () => {
    const title = $("#jTitle").value.trim();
    if (!title) { status("اكتب المسمى الوظيفي على الأقل.", "err"); return; }
    const job = {
      id: index === null ? Date.now() : (state.jobs[index].id || Date.now()),
      title,
      company: $("#jCompany").value.trim(),
      location: $("#jLocation").value.trim(),
      type: $("#jType").value.trim(),
      desc: $("#jDesc").value.trim()
    };
    const list = state.jobs.slice();
    if (index === null) list.unshift(job); else list[index] = job;
    if (await save({ jobs: list })) {
      state.jobs = list; renderJobs();
      $("#jobEditor").style.display = "none";
    }
  };
}

$("#jobsAdmin")?.addEventListener("click", async (e) => {
  const ed = e.target.closest("[data-edit-job]"), dl = e.target.closest("[data-del-job]");
  if (ed) {
    const i = +ed.dataset.editJob;
    $("#jobEditor").innerHTML = jobForm(state.jobs[i]);
    $("#jobEditor").style.display = "block";
    bindJobSave(i);
    $("#jobEditor").scrollIntoView({ behavior: "smooth", block: "center" });
  }
  if (dl) {
    const i = +dl.dataset.delJob;
    if (!confirm("تأكيد حذف الوظيفة: " + state.jobs[i].title + "؟")) return;
    const list = state.jobs.filter((_, k) => k !== i);
    if (await save({ jobs: list }, "تم حذف الوظيفة.")) { state.jobs = list; renderJobs(); }
  }
});

/* ---------- courses ---------- */
const CATS = ["ماجستير مهني", "تأهيل لشهادة احترافية", "برامج إضافية"];

function renderCourses() {
  const box = $("#coursesAdmin");
  const counts = CATS.map((c) => `${c}: ${state.courses.filter((x) => x.category === c).length}`).join(" · ");
  box.innerHTML = (state.courses.length
    ? state.courses.map((c, i) => `<div class="arow" data-i="${i}">
        <div class="arow__main"><b>${esc(c.title)}</b><span>${esc(c.category)} · ${esc(c.duration || "—")}</span></div>
        <div class="arow__acts">
          <button class="btn btn--outline btn--xs" data-edit-course="${i}" type="button">تعديل</button>
          <button class="btn btn--danger btn--xs" data-del-course="${i}" type="button">حذف</button>
        </div></div>`).join("")
    : '<p class="admin-empty">ما فيه دورات بعد.</p>') + `<p class="admin-hint">${counts}</p>`;
}

function courseForm(c = {}) {
  return `<div class="aform">
    <div class="form-grid">
      <div class="field field--full"><label>اسم البرنامج *</label><input id="cTitle" value="${esc(c.title)}"></div>
      <div class="field"><label>المسار</label><select id="cCat">${CATS.map((x) => `<option ${x === c.category ? "selected" : ""}>${x}</option>`).join("")}</select></div>
      <div class="field"><label>المدة / الوصف القصير</label><input id="cDur" value="${esc(c.duration)}" placeholder="برنامج مهني"></div>
      <div class="field field--full"><label>وصف البرنامج</label><textarea id="cDesc" rows="3">${esc(c.desc)}</textarea></div>
    </div>
    <div class="aform__acts">
      <button class="btn btn--primary btn--sm" id="cSave" type="button">${c.id ? "حفظ التعديل" : "أضف البرنامج"}</button>
      <button class="btn btn--outline btn--sm" id="cCancel" type="button">إلغاء</button>
    </div>
  </div>`;
}

$("#addCourseBtn")?.addEventListener("click", () => {
  $("#courseEditor").innerHTML = courseForm();
  $("#courseEditor").style.display = "block";
  bindCourseSave(null);
  $("#courseEditor").scrollIntoView({ behavior: "smooth", block: "center" });
});

function bindCourseSave(index) {
  $("#cCancel").onclick = () => { $("#courseEditor").style.display = "none"; };
  $("#cSave").onclick = async () => {
    const title = $("#cTitle").value.trim();
    if (!title) { status("اكتب اسم البرنامج.", "err"); return; }
    const c = {
      id: index === null ? Date.now() : (state.courses[index].id || Date.now()),
      title, category: $("#cCat").value, duration: $("#cDur").value.trim(), desc: $("#cDesc").value.trim()
    };
    const list = state.courses.slice();
    if (index === null) list.push(c); else list[index] = c;
    if (await save({ courses: list })) { state.courses = list; renderCourses(); $("#courseEditor").style.display = "none"; }
  };
}

$("#coursesAdmin")?.addEventListener("click", async (e) => {
  const ed = e.target.closest("[data-edit-course]"), dl = e.target.closest("[data-del-course]");
  if (ed) {
    const i = +ed.dataset.editCourse;
    $("#courseEditor").innerHTML = courseForm(state.courses[i]);
    $("#courseEditor").style.display = "block";
    bindCourseSave(i);
    $("#courseEditor").scrollIntoView({ behavior: "smooth", block: "center" });
  }
  if (dl) {
    const i = +dl.dataset.delCourse;
    if (!confirm("تأكيد حذف: " + state.courses[i].title + "؟")) return;
    const list = state.courses.filter((_, k) => k !== i);
    if (await save({ courses: list }, "تم حذف البرنامج.")) { state.courses = list; renderCourses(); }
  }
});

/* ---------- contacts ---------- */
function renderContacts() {
  const c = state.contacts || {};
  $("#cPhone").value = c.phone || "";
  $("#cEmail").value = c.email || "";
  $("#cX").value = c.x || "";
  $("#cLinkedin").value = c.linkedin || "";
  $("#cInstagram").value = c.instagram || "";
  $("#cTelegram").value = c.telegram || "";
}
$("#saveContacts")?.addEventListener("click", async () => {
  const contacts = {
    phone: $("#cPhone").value.replace(/[^\d]/g, ""),
    email: $("#cEmail").value.trim(),
    x: $("#cX").value.trim(), linkedin: $("#cLinkedin").value.trim(),
    instagram: $("#cInstagram").value.trim(), telegram: $("#cTelegram").value.trim()
  };
  if (await save({ contacts })) state.contacts = contacts;
});

/* ---------- texts ---------- */
function renderTexts() {
  const t = state.texts || {};
  $("#tWelcomeTitle").value = t.welcomeTitle || "";
  $("#tWelcomeBody").value = t.welcomeBody || "";
  $("#tTipTitle").value = t.tipTitle || "";
  $("#tTipText").value = t.tipText || "";
}
$("#saveTexts")?.addEventListener("click", async () => {
  const texts = {
    welcomeTitle: $("#tWelcomeTitle").value.trim(),
    welcomeBody: $("#tWelcomeBody").value.trim(),
    tipTitle: $("#tTipTitle").value.trim(),
    tipText: $("#tTipText").value.trim()
  };
  if (await save({ texts })) state.texts = texts;
});

/* ---------- logos ---------- */
function renderLogos() {
  const l = state.logos || {};
  ["etmam", "meras"].forEach((k) => {
    const img = $("#logo_" + k);
    if (!img) return;
    if (typeof l[k] === "string" && l[k].startsWith("data:image")) img.src = l[k];
  });
}
async function pickImage(inputId, key) {
  const input = $("#" + inputId);
  const file = input.files && input.files[0];
  if (!file) { status("اختر صورة أولاً.", "err"); return; }
  if (file.size > 900 * 1024) { status("الصورة كبيرة — استخدم صورة أقل من 900 كيلوبايت.", "err"); return; }
  const reader = new FileReader();
  reader.onload = async () => {
    const logos = Object.assign({}, state.logos);
    logos[key] = reader.result;
    if (await save({ logos }, "تم تحديث الصورة على الموقع.")) { state.logos = logos; renderLogos(); }
  };
  reader.readAsDataURL(file);
}
$("#uploadEtmam")?.addEventListener("click", () => pickImage("fileEtmam", "etmam"));
$("#uploadMeras")?.addEventListener("click", () => pickImage("fileMeras", "meras"));

/* ---------- tabs ---------- */
$$(".atab").forEach((tab) => {
  tab.addEventListener("click", () => {
    $$(".atab").forEach((t) => t.classList.remove("is-active"));
    tab.classList.add("is-active");
    $$(".apanel").forEach((p) => (p.style.display = "none"));
    const target = $("#" + tab.dataset.panel);
    if (target) target.style.display = "block";
  });
});

