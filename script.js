
const app = document.getElementById("app");

const todayKey = new Date().toISOString().slice(0, 10);
const now = new Date();

let state = JSON.parse(localStorage.getItem("moodstudy_v2")) || {
  mood: "尚未填寫",
  stress: "-",
  note: "",
  pressureReason: [],
  streak: 0,
  lastCheckinDate: "",
  checkinDates: [],
  todos: [
    { text: "整理今天的筆記重點", time: "20 分鐘", done: false },
    { text: "完成數學作業練習題", time: "40 分鐘", done: false },
    { text: "閱讀一篇英文課文", time: "30 分鐘", done: false }
  ]
};


const demoAccounts = {
  student: { username: "student", password: "1234", name: "王小明" },
  teacher: { username: "teacher", password: "1234", name: "陳老師" }
};

function loginWithDemoAccount() {
  const role = document.querySelector("input[name='role']:checked").value;
  const username = document.getElementById("loginUser").value.trim();
  const password = document.getElementById("loginPass").value.trim();
  const account = demoAccounts[role];

  const error = document.getElementById("loginError");

  if (username === account.username && password === account.password) {
    localStorage.setItem("moodstudy_login", JSON.stringify({
      role,
      username,
      name: account.name,
      loginAt: new Date().toISOString()
    }));
    renderDashboard();
  } else {
    error.textContent = "帳號或密碼錯誤，請確認後再試一次。";
    error.style.display = "block";
  }
}

function loginWithGoogleDemo() {
  localStorage.setItem("moodstudy_pending_google", "true");
  window.open("https://accounts.google.com/", "_blank");
  alert("展示版會開啟 Google 登入頁。真正串接 Google 登入需要後端或 Firebase OAuth 設定。");
}

function logout() {
  localStorage.removeItem("moodstudy_login");
  renderLogin();
}

function save() {
  localStorage.setItem("moodstudy_v2", JSON.stringify(state));
}

function getAdvice() {
  if (state.mood === "焦慮") return "你今天感到有些焦慮，建議先從小任務開始，逐步建立學習節奏，記得適時休息喔！";
  if (state.mood === "疲累") return "你今天比較疲累，建議先休息 10 分鐘，再做一個低強度任務，例如整理筆記。";
  if (state.mood === "沒動力") return "你今天動力較低，建議先完成一個 5 分鐘小任務，降低開始學習的壓力。";
  if (state.mood === "開心") return "你今天狀態很好，可以安排需要專注力的任務，維持目前節奏。";
  if (state.mood === "普通") return "你目前狀態穩定，建議依照 To-Do List 完成今日任務。";
  return "完成學習狀態回饋後，AI 將為你產生個人化學習建議。";
}

function getPressureAdvice() {
  const s = Number(state.stress);
  if (!s) return "尚未完成壓力檢測。";
  if (s <= 2) return "目前壓力偏低，可以維持現在的學習節奏。";
  if (s === 3) return "目前壓力中等，建議安排明確待辦，避免任務累積。";
  if (s === 4) return "目前壓力偏高，建議優先處理最急迫的一件事，並安排短暫休息。";
  return "目前壓力很高，建議先停止追加任務，進行休息或呼吸練習後再開始。";
}

function topbar(simple = false) {
  return `
    <header class="topbar">
      <div class="logo" onclick="renderLogin()">
        <div class="logo-mark">M</div>
        <span>MoodStudy</span>
      </div>
      ${simple ? `<button class="back-btn" onclick="renderDashboard()">⌂ 返回首頁</button>` : `
        <nav class="top-nav">
          <button onclick="renderDashboard()">首頁</button>
          <button onclick="renderMoodFeedback()">學習狀態回饋</button>
          <button onclick="renderPressureTest()">壓力檢測</button>
          <button onclick="renderAI()">AI 學習引導</button>
        </nav>
        <div class="top-actions">
          <button class="icon-btn">🔔</button>
          <button class="user-btn">王小明⌄</button>
        </div>`}
    </header>
  `;
}

function renderLogin() {
  app.innerHTML = `
    <div class="app-frame">
      ${topbar(true)}
      <main class="login-body">
        <section class="login-hero">
          <h1>歡迎回到<span>MoodStudy</span></h1>
          <p>綜合情緒回饋與學習分析的<br>LMS 學習平台</p>
          <div class="illustration">
            <div class="plant">🪴</div>
            <div class="person">👩🏻‍💻</div>
            <div class="bubbles">
              <span>🙂</span><span>😐</span><span>☹️</span>
            </div>
          </div>
        </section>

        <section class="login-card">
          <h2>登入您的帳號</h2>
          <div class="role-row">
            <label><input type="radio" name="role" value="student" checked> 學生</label>
            <label><input type="radio" name="role" value="teacher"> 教師</label>
          </div>
          <div class="field"><span>👤</span><input id="loginUser" placeholder="帳號，例如 student"></div>
          <div class="field"><span>🔒</span><input id="loginPass" type="password" placeholder="密碼，例如 1234"></div>
          <div id="loginError" class="login-error"></div>
          <div class="login-options">
            <label><input type="checkbox"> 記住我</label>
            <a href="#">忘記密碼？</a>
          </div>
          <button class="primary" onclick="loginWithDemoAccount()">登入</button>
          <div class="divider"><span>或</span></div>
          <button class="google" onclick="loginWithGoogleDemo()">G　使用 Google 帳號登入</button>
          <p class="register">還沒有帳號？ <a href="#">立即註冊</a></p>
        </section>
      </main>
      <footer class="footer">
        <span>© 2024 MoodStudy. All rights reserved.</span>
        <span>隱私權政策　使用條款　聯絡我們</span>
      </footer>
    </div>
  `;
}

function appLayout(page, title, content) {
  app.innerHTML = `
    <div class="app-frame workspace">
      <aside class="sidebar">
        <div class="logo"><div class="logo-mark">M</div><span>MoodStudy</span></div>
        <nav class="side-nav">
          <button class="${page === "home" ? "active" : ""}" onclick="renderDashboard()">⌂　首頁</button>
          <button class="${page === "mood" ? "active" : ""}" onclick="renderMoodFeedback()">◎　學習狀態回饋</button>
          <button class="${page === "pressure" ? "active" : ""}" onclick="renderPressureTest()">♡　壓力檢測</button>
          <button class="${page === "ai" ? "active" : ""}" onclick="renderAI()">♧　AI 學習引導</button>
          <button class="${page === "calendar" ? "active" : ""}" onclick="renderCalendar()">📅　連續學習</button>
        </nav>
        <div class="side-bottom">
          <button onclick="alert('這是展示用頁面')">⚙　設定</button>
          <button onclick="logout()">↪　登出</button>
        </div>
      </aside>
      <section class="main-panel">
        <div class="panel-top">
          <h2>${title}</h2>
          <div class="top-actions">
            <button class="icon-btn">🔔</button>
            <button class="user-btn">王小明⌄</button>
          </div>
        </div>
        <div class="panel-content">${content}</div>
      </section>
    </div>
  `;
}

function renderDashboard() {
  const checkedToday = state.lastCheckinDate === todayKey;
  const content = `
    <div class="greeting">
      <h1>Hi, 王小明 👋</h1>
      <p>今天是 ${todayKey}，讓我們一起高效學習吧！</p>
    </div>

    <div class="stats">
      <div class="stat-card">
        <h3>今日學習狀態</h3>
        <div class="face">🙂</div>
        <strong>${state.mood}</strong>
        <p>${state.mood === "尚未填寫" ? "請完成今日學習狀態回饋" : "已完成今日回饋"}</p>
        <button class="small-outline" onclick="renderMoodFeedback()">立即填寫</button>
      </div>

      <div class="stat-card">
        <h3>近期壓力程度</h3>
        <div class="gauge"></div>
        <strong>${state.stress === "-" ? "-" : state.stress + " / 5"}</strong>
        <p>${state.stress === "-" ? "尚未檢測" : "已完成壓力檢測"}</p>
        <button class="small-outline" onclick="renderPressureTest()">前往檢測</button>
      </div>

      <div class="stat-card">
        <h3>連續學習天數</h3>
        <div class="calendar">📅</div>
        <strong>${state.streak} 天</strong>
        <p>${checkedToday ? "今日已完成打卡" : "今天尚未打卡"}</p>
        <button class="small-outline" onclick="renderCalendar()">查看月曆</button>
      </div>
    </div>

    <div class="ai-strip">
      <div>
        <h3>AI 學習建議</h3>
        <p>${getAdvice()}</p>
      </div>
      <div class="bot">🤖</div>
    </div>
  `;
  appLayout("home", "首頁", content);
}

function renderMoodFeedback() {
  const content = `
    <div class="form-title">
      <h1>學習狀態回饋</h1>
      <p>這裡只記錄「今天的學習心情與狀態」，壓力程度請到壓力檢測頁填寫。</p>
    </div>

    <div class="form-card">
      <h3>1. 你今天的學習狀態如何？</h3>
      <div class="moods">
        ${["開心","普通","焦慮","疲累","沒動力"].map((m, i) => `
          <label class="mood-card">
            <span>${["😊","🙂","😰","😵","😞"][i]}</span>
            <b>${m}</b>
            <input type="radio" name="mood" value="${m}" ${state.mood === m || (state.mood === "尚未填寫" && i === 0) ? "checked" : ""}>
          </label>
        `).join("")}
      </div>

      <h3>2. 今天學習上遇到什麼狀況？</h3>
      <textarea id="note" placeholder="例如：今天覺得作業有點多、上課比較累、但還是想完成一個小任務...">${state.note || ""}</textarea>

      <div class="submit-wrap">
        <button class="primary submit-btn" onclick="submitMood()">儲存學習狀態</button>
      </div>
    </div>
  `;
  appLayout("mood", "學習狀態回饋", content);
}

function submitMood() {
  const mood = document.querySelector("input[name='mood']:checked").value;
  const note = document.getElementById("note").value;
  state.mood = mood;
  state.note = note;
  save();
  renderDashboard();
}

function renderPressureTest() {
  const checkedReasons = state.pressureReason || [];
  const options = ["作業或考試接近截止", "任務太多不知道從哪裡開始", "最近睡眠不足或精神疲累", "擔心成績或進度落後"];
  const content = `
    <div class="page-title">
      <h1>壓力程度檢測</h1>
      <p>這裡專門檢測近期學習壓力，與學習狀態回饋分開記錄。</p>
    </div>

    <div class="pressure-grid">
      <div class="form-card">
        <h3>1. 你目前的壓力程度是多少？（1 最低～5 最高）</h3>
        <div class="range-row">
          <span>1</span>
          <input id="stress" type="range" min="1" max="5" value="${state.stress === "-" ? 3 : state.stress}">
          <span>5</span>
        </div>

        <h3>2. 造成壓力的可能原因</h3>
        <div class="pressure-options">
          ${options.map(o => `
            <label>
              <input type="checkbox" value="${o}" ${checkedReasons.includes(o) ? "checked" : ""}>
              ${o}
            </label>
          `).join("")}
        </div>

        <div class="submit-wrap">
          <button class="primary submit-btn" onclick="submitPressure()">儲存壓力檢測</button>
        </div>
      </div>

      <div class="info-card pressure-score">
        <h3>目前壓力指數</h3>
        <div class="score-circle">${state.stress === "-" ? "?" : state.stress}</div>
        <p>${getPressureAdvice()}</p>
      </div>
    </div>
  `;
  appLayout("pressure", "壓力檢測", content);
}

function submitPressure() {
  state.stress = document.getElementById("stress").value;
  state.pressureReason = Array.from(document.querySelectorAll(".pressure-options input:checked")).map(i => i.value);
  save();
  renderDashboard();
}

function renderCalendar() {
  const checkedToday = state.lastCheckinDate === todayKey;
  const content = `
    <div class="page-title">
      <h1>連續學習月曆</h1>
      <p>每日最多只能打卡一次，避免連續學習天數被重複增加。</p>
    </div>

    <div class="calendar-layout">
      <div class="calendar-card">
        <div class="calendar-head">
          <h2>${now.getFullYear()} 年 ${now.getMonth() + 1} 月</h2>
          <button class="small-outline" ${checkedToday ? "disabled" : ""} onclick="checkInToday()">
            ${checkedToday ? "今日已打卡" : "今日打卡"}
          </button>
        </div>
        ${buildCalendar()}
      </div>

      <div class="info-card">
        <h3>目前連續學習天數</h3>
        <div class="big-number">${state.streak} 天</div>
        <p>${checkedToday ? "今天已經完成學習打卡，明天再繼續累積。" : "今天尚未打卡，完成今日學習後可以打卡一次。"}</p>
        <hr>
        <h3>打卡規則</h3>
        <p>同一天只能打卡一次，系統會用日期判斷是否已完成今日打卡。</p>
      </div>
    </div>
  `;
  appLayout("calendar", "連續學習", content);
}

function buildCalendar() {
  const year = now.getFullYear();
  const month = now.getMonth();
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const startDay = first.getDay();
  const totalDays = last.getDate();
  let cells = ["日","一","二","三","四","五","六"].map(d => `<div class="day-name">${d}</div>`).join("");

  for (let i = 0; i < startDay; i++) {
    cells += `<div></div>`;
  }

  for (let d = 1; d <= totalDays; d++) {
    const key = `${year}-${String(month+1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const done = state.checkinDates.includes(key);
    const isToday = key === todayKey;
    cells += `<div class="day ${done ? "done" : ""} ${isToday ? "today" : ""}">${d}</div>`;
  }

  return `<div class="calendar-grid">${cells}</div>`;
}

function checkInToday() {
  if (state.lastCheckinDate === todayKey) {
    alert("今天已經打卡過囉！每日最多只能打卡一次。");
    return;
  }
  state.lastCheckinDate = todayKey;
  if (!state.checkinDates.includes(todayKey)) {
    state.checkinDates.push(todayKey);
  }
  state.streak += 1;
  save();
  renderCalendar();
}

function renderAI() {
  const content = `
    <div class="ai-title">
      <h1>AI 學習建議</h1>
      <p>根據你的學習狀態與壓力檢測，我們為你生成以下建議：</p>
    </div>

    <div class="ai-message">
      <p><strong>${getAdvice()}</strong><br>${getPressureAdvice()}</p>
      <div class="bot">🤖</div>
    </div>

    <div class="ai-grid">
      <div class="todo-card">
        <h2>To-Do List</h2>
        ${state.todos.map((todo, index) => `
          <label class="todo-item">
            <input type="checkbox" ${todo.done ? "checked" : ""} onchange="toggleTodo(${index})">
            <span>${todo.text}</span>
            <small>建議時間：${todo.time}</small>
          </label>
        `).join("")}
        <button class="link-btn" onclick="addTodo()">＋ 新增任務</button>
      </div>

      <div class="side-cards">
        <div class="small-card">
          <h3>自律養成</h3>
          <p>連續學習天數</p>
          <div class="big-number">${state.streak} 天</div>
          <p>每日最多打卡一次。</p>
          <button class="small-outline" onclick="renderCalendar()">查看月曆</button>
        </div>

        <div class="small-card">
          <h3>目標拆解</h3>
          <p>將大目標拆解為小任務，一步一步完成！</p>
          <button class="small-outline" onclick="alert('範例：期末報告 → 查資料 → 寫大綱 → 完成初稿 → 修改')">前往拆解</button>
        </div>
      </div>
    </div>
  `;
  appLayout("ai", "AI 學習引導", content);
}

function toggleTodo(index) {
  state.todos[index].done = !state.todos[index].done;
  save();
}

function addTodo() {
  const text = prompt("請輸入新的任務：");
  if (text) {
    state.todos.push({ text, time: "30 分鐘", done: false });
    save();
    renderAI();
  }
}

renderLogin();
