
"use strict";

/* =========================================
   1. ASOSIY O'ZGARUVCHILAR
========================================= */

const $ = id => document.getElementById(id);

let allClasses = [];
let allWeeks = [];
let allEvaluations = [];
let allCriteria = [];
let allStaff = [];
let allStaffCriteria = [];

let currentWeekId = null;

const classTeachers = [
  { class: "1 A", name: "Shokirova Munojat" },
  { class: "1 B", name: "Isomuhamedova Kamola" },
  { class: "2 A", name: "Mullaboyeva Mo'tabar" },
  { class: "2 B", name: "Nurmatova Durdona" },
  { class: "3 A", name: "Nasriddinov Nodir" },
  { class: "4 A", name: "Bozorova Muhayyo" },
  { class: "4 B", name: "Turg'unpo'latova Dildora" },
  { class: "5 B", name: "Raufjonova Nozima" },
  { class: "5 A", name: "Imomaliyev Nuriddin" },
  { class: "6", name: "Aslanova Mahliyo" },
  { class: "7", name: "Axmadjonova Zebiniso" },
  { class: "8", name: "Ibragimov Oybek" },
  { class: "9", name: "Sobirova Dildora" },
  { class: "11", name: "Abdurahmonova Dilfuza" }
];

/* =========================================
   2. XAVFSIZ MATN VA XATOLIKLAR
========================================= */

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function showStatus(message) {
  $("statusBox").hidden = false;
  $("statusBox").textContent = message;
}

function hideStatus() {
  $("statusBox").hidden = true;
}

function showError(message) {
  $("errorBox").hidden = false;
  $("errorBox").textContent = "❌ " + message;
  hideStatus();
  console.error(message);
}

function normalizeName(value) {
  return String(value ?? "")
    .replace(/[\s-]/g, "")
    .toUpperCase();
}

function getTeacher(className) {
  const found = classTeachers.find(
    item => normalizeName(item.class) === normalizeName(className)
  );

  return found ? found.name : "Kiritilmagan";
}

/* =========================================
   3. MODAL OYNASI
========================================= */

function openModal(title, html) {
  $("modalTitle").textContent = title;
  $("modalBody").innerHTML = html;
  $("infoModal").hidden = false;
}

function closeModal() {
  $("infoModal").hidden = true;
}

$("modalClose").addEventListener("click", closeModal);

$("infoModal").addEventListener("click", event => {
  if (event.target === $("infoModal")) closeModal();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeModal();
});

/* =========================================
   4. MEZONLAR HAQIDA MA'LUMOT
========================================= */

const criteriaInfo = {
  "Tashabbuskorlik": `
    <h3>Mezon mazmuni</h3>
    <p>O'quvchilarning darsda va darsdan tashqari vaqtda faolligi,
    mustaqil fikrlashi, yangi g'oya va takliflar bildirishi.</p>
  `,

  "Maktab tadbirlaridagi faollik": `
    <h3>Mezon mazmuni</h3>
    <p>Maktab miqyosidagi bayramlar, tanlovlar, sport musobaqalari
    va ijtimoiy loyihalarda sinfning ishtiroki.</p>
  `,

  "Oquv natijalari": `
    <h3>Mezon mazmuni</h3>
    <p>Sinfning o'zlashtirish ko'rsatkichlari, nazorat ishlari
    natijalari va fan olimpiadalaridagi ishtiroki.</p>
  `,

  "O'quv natijalari": `
    <h3>Mezon mazmuni</h3>
    <p>Sinfning o'zlashtirish ko'rsatkichlari, nazorat ishlari
    natijalari va fan olimpiadalaridagi ishtiroki.</p>
  `,

  "Davomat": `
    <h3>Mezon mazmuni</h3>
    <p>Darslarga qatnashish, sababsiz dars qoldirmaslik
    va darsga o'z vaqtida kelish.</p>
  `,

  "Tozalik va tartib": `
    <h3>Mezon mazmuni</h3>
    <p>Sinf xonasining tozaligi, partalar, doska va jihozlarning
    ozodaligi hamda tartibga rioya qilinishi.</p>
  `,

  "Intizom va xulq-atvor": `
    <h3>Mezon mazmuni</h3>
    <p>O'quvchilarning dars va tanaffusdagi xulqi,
    maktab ichki tartib-qoidalariga rioya qilishi.</p>
  `,

  "Kitobxonlik": `
    <h3>Mezon mazmuni</h3>
    <p>Kutubxonadan foydalanish, kitob mutolaasi va
    o'qilgan asarlar bo'yicha suhbatlarda qatnashish.</p>
  `
};

function renderCriteria() {
  const container = $("criteriaList");

  if (!allCriteria.length) {
    container.innerHTML = '<div class="empty">Mezonlar topilmadi.</div>';
    return;
  }

  container.innerHTML = allCriteria.map((item, index) => `
    <div class="criterion-item" data-index="${index}">
      <strong>${escapeHTML(item.name)}</strong>
      <span>${escapeHTML(item.max_score)} ball</span>
    </div>
  `).join("");

  container.querySelectorAll("[data-index]").forEach(element => {
    element.addEventListener("click", () => {
      const criterion = allCriteria[Number(element.dataset.index)];

      const description =
        criteriaInfo[criterion.name] ||
        "<p>Ushbu mezon uchun batafsil izoh kiritilmagan.</p>";

      openModal(
        criterion.name,
        `
          <div class="stat-box">
            <div class="stat-label">MAKSIMAL BALL</div>
            <div class="stat-value">${escapeHTML(criterion.max_score)}</div>
          </div>
          ${description}
        `
      );
    });
  });
}

/* =========================================
   5. HAKAMLARNI CHIQARISH
========================================= */

function renderJudges() {
  const container = $("judgesList");

  if (!allStaffCriteria.length || !allStaff.length) {
    container.innerHTML = '<div class="empty">Hakamlar ma’lumoti topilmadi.</div>';
    return;
  }

  const staffMap = new Map(
    allStaff.map(person => [String(person.id), person])
  );

  const criteriaMap = new Map(
    allCriteria.map(item => [String(item.id), item])
  );

  const grouped = new Map();

  allStaffCriteria.forEach(link => {
    const key = String(link.staff_id);
    const person = staffMap.get(key);

    if (!person) return;

    if (!grouped.has(key)) {
      grouped.set(key, {
        person,
        criteria: []
      });
    }

    const criterion = criteriaMap.get(String(link.criterion_id));

    if (criterion) {
      const list = grouped.get(key).criteria;

      if (!list.some(item => String(item.id) === String(criterion.id))) {
        list.push(criterion);
      }
    }
  });

  const judges = [...grouped.values()];

  if (!judges.length) {
    container.innerHTML = '<div class="empty">Hakamlar topilmadi.</div>';
    return;
  }

  container.innerHTML = judges.map((judge, index) => `
    <div class="judge-item" data-judge="${index}">
      <div class="judge-avatar">
        ${escapeHTML(String(judge.person.full_name).charAt(0).toUpperCase())}
      </div>
      <div>
        <div class="judge-name">${escapeHTML(judge.person.full_name)}</div>
        <div class="judge-detail">
          ${judge.criteria.length} ta mezon biriktirilgan
        </div>
      </div>
    </div>
  `).join("");

  container.querySelectorAll("[data-judge]").forEach(element => {
    element.addEventListener("click", () => {
      const judge = judges[Number(element.dataset.judge)];

      const list = judge.criteria.map(item => `
        <li>
          <strong>${escapeHTML(item.name)}</strong>
          — ${escapeHTML(item.max_score)} ball
        </li>
      `).join("");

      openModal(
        judge.person.full_name,
        `
          <p>Hakamga biriktirilgan baholash mezonlari:</p>
          <ul>${list || "<li>Mezon biriktirilmagan.</li>"}</ul>
        `
      );
    });
  });
}

/* =========================================
   6. HAFTALIK NATIJALAR
========================================= */

function getClassScores(weekId) {
  const scores = new Map();

  allClasses.forEach(item => {
    scores.set(String(item.id), {
      info: item,
      score: 0
    });
  });

  allEvaluations.forEach(item => {
    if (String(item.week_id) !== String(weekId)) return;

    const key = String(item.class_id);
    const current = scores.get(key);

    if (!current) return;

    current.score += Number(item.score) || 0;
  });

  return [...scores.values()].sort((a, b) => {
    return b.score - a.score ||
      String(a.info.name).localeCompare(String(b.info.name), "uz");
  });
}

/* =========================================
   7. REYTINGNI CHIZISH
========================================= */

function renderRanking(items, level, podiumId, listId) {
  const podium = $(podiumId);
  const list = $(listId);

  podium.innerHTML = "";
  list.innerHTML = "";

  const filtered = items.filter(item =>
    String(item.info.level).toLowerCase() === level
  );

  if (!filtered.length) {
    podium.innerHTML = '<div class="empty">Bu bo‘limda sinflar topilmadi.</div>';
    return;
  }

  if (filtered.every(item => item.score === 0)) {
    podium.innerHTML = `
      <div style="width:100%">
        <div class="empty">⏳ Ushbu hafta uchun natijalar hali kiritilmagan.</div>
        <div class="class-pills">
          ${filtered.map(item => `
            <button class="class-pill" data-class="${escapeHTML(item.info.id)}">
              ${escapeHTML(item.info.name)}
            </button>
          `).join("")}
        </div>
      </div>
    `;

    podium.querySelectorAll("[data-class]").forEach(button => {
      button.addEventListener("click", () => {
        showClassStatistics(button.dataset.class);
      });
    });

    return;
  }

  const winners = filtered.filter(item => item.score > 0).slice(0, 3);

  const podiumData = [
    { item: winners[1], rank: 2, medal: "🥈" },
    { item: winners[0], rank: 1, medal: "🥇" },
    { item: winners[2], rank: 3, medal: "🥉" }
  ];

  podiumData.forEach(data => {
    if (!data.item) return;

    const element = document.createElement("div");
    element.className = `podium-item rank-${data.rank}`;

    element.innerHTML = `
      <div class="podium-name">${escapeHTML(data.item.info.name)}</div>
      <div class="podium-score">${data.item.score} ball</div>
      <div class="podium-block">${data.medal}</div>
    `;

    element.addEventListener("click", () => {
      showClassStatistics(data.item.info.id);
    });

    podium.appendChild(element);
  });

  const remaining = filtered.filter(item =>
    item.score > 0 && !winners.some(winner =>
      String(winner.info.id) === String(item.info.id)
    )
  );

  remaining.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "ranking-row";

    row.innerHTML = `
      <div class="ranking-number">${index + 4}</div>
      <div class="ranking-name">${escapeHTML(item.info.name)}</div>
      <div class="ranking-score">${item.score} ball</div>
    `;

    row.addEventListener("click", () => {
      showClassStatistics(item.info.id);
    });

    list.appendChild(row);
  });
}

function renderWeek(weekId) {
  if (!weekId) return;

  currentWeekId = weekId;

  const scores = getClassScores(weekId);

  renderRanking(
    scores,
    "primary",
    "primaryPodium",
    "primaryList"
  );

  renderRanking(
    scores,
    "upper",
    "upperPodium",
    "upperList"
  );
}

/* =========================================
   8. SINF STATISTIKASI
========================================= */

function showClassStatistics(classId) {
  const classInfo = allClasses.find(item =>
    String(item.id) === String(classId)
  );

  if (!classInfo) return;

  const weeklyScores = allWeeks.map(week => {
    const score = allEvaluations.reduce((sum, evaluation) => {
      if (
        String(evaluation.class_id) === String(classId) &&
        String(evaluation.week_id) === String(week.id)
      ) {
        return sum + (Number(evaluation.score) || 0);
      }

      return sum;
    }, 0);

    return {
      week,
      score
    };
  });

  const total = weeklyScores.reduce((sum, item) =>
    sum + item.score, 0
  );

  const active = weeklyScores.filter(item => item.score > 0);

  const average = active.length
    ? (total / active.length).toFixed(1)
    : "0.0";

  const sorted = [...active].sort((a, b) =>
    new Date(b.week.start_date) - new Date(a.week.start_date)
  );

  let trend = "Ma’lumot yetarli emas";
  let trendClass = "";

  if (sorted.length >= 2) {
    const difference = sorted[0].score - sorted[1].score;

    if (difference > 0) {
      trend = `▲ +${difference} ball`;
      trendClass = "trend-up";
    } else if (difference < 0) {
      trend = `▼ ${difference} ball`;
      trendClass = "trend-down";
    } else {
      trend = "— O‘zgarishsiz";
    }
  }

  const maxScore = Math.max(
    1,
    ...weeklyScores.map(item => item.score)
  );

  const chart = [...weeklyScores].reverse().map(item => {
    const height = item.score
      ? Math.max(3, item.score / maxScore * 100)
      : 0;

    return `
      <div class="chart-column">
        <div class="chart-number">${item.score}</div>
        <div class="chart-bar" style="height:${height}%"></div>
        <div class="chart-label">
          ${escapeHTML(item.week.title)}
        </div>
      </div>
    `;
  }).join("");

  openModal(
    `${classInfo.name} sinfi statistikasi`,
    `
      <p>
        <strong>Sinf rahbari:</strong>
        ${escapeHTML(getTeacher(classInfo.name))}
      </p>

      <div class="stat-grid">
        <div class="stat-box">
          <div class="stat-label">JAMI BALL</div>
          <div class="stat-value">${total}</div>
        </div>

        <div class="stat-box">
          <div class="stat-label">O‘RTACHA HAFTALIK BALL</div>
          <div class="stat-value">${average}</div>
        </div>

        <div class="stat-box">
          <div class="stat-label">NATIJALAR KIRITILGAN HAFTALAR</div>
          <div class="stat-value">${active.length}</div>
        </div>

        <div class="stat-box">
          <div class="stat-label">OXIRGI DINAMIKA</div>
          <div class="stat-value ${trendClass}" style="font-size:18px">
            ${trend}
          </div>
        </div>
      </div>

      <div class="chart-box">
        <strong>📊 Haftalar bo‘yicha natijalar</strong>
        <div class="chart-bars">
          ${chart || '<div class="empty">Statistika mavjud emas.</div>'}
        </div>
      </div>
    `
  );
}

/* =========================================
   9. HAFTALAR RO'YXATI
========================================= */

function renderWeeks() {
  const select = $("weekSelect");

  if (!allWeeks.length) {
    select.innerHTML = '<option value="">Haftalar mavjud emas</option>';
    return;
  }

  select.innerHTML = allWeeks.map(week => `
    <option value="${escapeHTML(week.id)}">
      ${escapeHTML(week.title)}
      (${escapeHTML(week.start_date)} – ${escapeHTML(week.end_date)})
    </option>
  `).join("");

  select.value = String(allWeeks[0].id);
  currentWeekId = allWeeks[0].id;

  select.addEventListener("change", () => {
    renderWeek(select.value);
  });
}

/* =========================================
   10. SUPABASE MA'LUMOTLARINI YUKLASH
========================================= */

async function loadApplication() {
  try {
    showStatus("⏳ Supabase bilan bog‘lanilmoqda...");

    if (window.supabaseConfigError) {
      throw new Error(window.supabaseConfigError);
    }

    const client = window.supabaseClient;

    if (!client) {
      throw new Error(
        "supabaseClient topilmadi. supabase-config.js va CDN yuklanishini tekshiring."
      );
    }

    const [
      classesResult,
      weeksResult,
      evaluationsResult,
      criteriaResult,
      staffResult,
      staffCriteriaResult
    ] = await Promise.all([
      client.from("classes")
        .select("id,name,level"),

      client.from("weeks")
        .select("id,title,start_date,end_date")
        .order("start_date", { ascending: false }),

      client.from("evaluations")
        .select("class_id,week_id,score"),

      client.from("criteria")
        .select("id,name,max_score"),

      client.from("staff")
        .select("id,full_name"),

      client.from("staff_criteria")
        .select("staff_id,criterion_id")
    ]);

    const results = [
      ["Sinflar", classesResult],
      ["Haftalar", weeksResult],
      ["Baholash natijalari", evaluationsResult],
      ["Mezonlar", criteriaResult],
      ["Hakamlar", staffResult],
      ["Hakam-mezon bog‘lanishi", staffCriteriaResult]
    ];

    for (const [name, result] of results) {
      if (result.error) {
        throw new Error(
          `${name} jadvalida xatolik: ${result.error.message}`
        );
      }
    }

    allClasses = classesResult.data || [];
    allWeeks = weeksResult.data || [];
    allEvaluations = evaluationsResult.data || [];
    allCriteria = criteriaResult.data || [];
    allStaff = staffResult.data || [];
    allStaffCriteria = staffCriteriaResult.data || [];

    renderCriteria();
    renderJudges();

    if (!allWeeks.length) {
      $("primaryPodium").innerHTML =
        '<div class="empty">Haftalar jadvaliga ma’lumot kiriting.</div>';

      $("upperPodium").innerHTML =
        '<div class="empty">Haftalar jadvaliga ma’lumot kiriting.</div>';

      renderWeeks();
      showStatus("ℹ️ Supabase ulandi, ammo haftalar jadvali bo‘sh.");
      return;
    }

    renderWeeks();
    renderWeek(currentWeekId);

    hideStatus();

    console.log("CLASS RATING 360: ma’lumotlar yuklandi.", {
      classes: allClasses.length,
      weeks: allWeeks.length,
      evaluations: allEvaluations.length,
      criteria: allCriteria.length,
      staff: allStaff.length
    });

  } catch (error) {
    showError(error.message || String(error));
  }
}

/* =========================================
   11. DASTURNI ISHGA TUSHIRISH
========================================= */

document.addEventListener("DOMContentLoaded", loadApplication);
