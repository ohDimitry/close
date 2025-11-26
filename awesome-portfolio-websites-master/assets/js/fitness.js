const STORAGE_KEYS = {
  exercises: 'gym_exercise_status',
  attendance: 'gym_attendance_log',
  redMode: 'gym_red_mode'
};

const workouts = [
  {
    day: 'الاثنين',
    focus: 'صدر / تراي',
    vibe: 'قوة و ضخ دم',
    exercises: [
      { id: 'bench-press', name: 'بنش بار', notes: '4 مجاميع × 8-10 تكرارات' },
      { id: 'incline-dumbbell', name: 'بنش مائل دمبل', notes: '3 مجاميع × 10 تكرارات' },
      { id: 'flyes', name: 'تفتيح حبل أو دمبل', notes: '3 مجاميع × 12 تكرارات' },
      { id: 'tricep-rope', name: 'ضغط حبل تراي', notes: '4 مجاميع × 12 تكرارات' }
    ]
  },
  {
    day: 'الاربعاء',
    focus: 'ظهر / باي',
    vibe: 'سحب و قوة قبضة',
    exercises: [
      { id: 'deadlift', name: 'ديدلفت روماني', notes: '4 مجاميع × 8 تكرارات' },
      { id: 'lat-pulldown', name: 'سحب علوي', notes: '4 مجاميع × 10 تكرارات' },
      { id: 'row', name: 'عقلة أو سحب مستقيم', notes: '3 مجاميع × 8-10 تكرارات' },
      { id: 'bicep-curl', name: 'باي دامبل', notes: '4 مجاميع × 12 تكرارات' }
    ]
  },
  {
    day: 'الجمعة',
    focus: 'رجل / كور',
    vibe: 'ثبات و توازن',
    exercises: [
      { id: 'squat', name: 'سكوات', notes: '4 مجاميع × 6-8 تكرارات' },
      { id: 'lunges', name: 'اندفاع أمامي', notes: '3 مجاميع × 10 تكرارات لكل رجل' },
      { id: 'leg-press', name: 'ضغط أرجل', notes: '4 مجاميع × 12 تكرارات' },
      { id: 'plank', name: 'بلانك', notes: '3 مجاميع × 45 ثانية' }
    ]
  }
];

function loadState(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    console.warn('تعذر قراءة البيانات المخزنة', error);
    return fallback;
  }
}

function saveState(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function renderWorkouts(state) {
  const container = document.getElementById('workoutDays');
  container.innerHTML = '';

  workouts.forEach((plan) => {
    const card = document.createElement('div');
    card.className = 'fitness-card workout-day';
    card.innerHTML = `
      <div class="workout-meta">
        <h3>${plan.day}</h3>
        <span class="badge">${plan.focus}</span>
      </div>
      <p class="note">${plan.vibe}</p>
      <div class="exercise-list"></div>
    `;

    const list = card.querySelector('.exercise-list');
    plan.exercises.forEach((exercise) => {
      const exerciseId = `${plan.day}-${exercise.id}`;
      const checked = state[exerciseId] || false;

      const item = document.createElement('div');
      item.className = 'exercise-item';
      item.innerHTML = `
        <div>
          <label for="${exerciseId}">${exercise.name}</label>
          <div class="exercise-notes">${exercise.notes}</div>
        </div>
        <input type="checkbox" id="${exerciseId}" class="fitness-checkbox" ${checked ? 'checked' : ''}>
      `;

      item.querySelector('input').addEventListener('change', (event) => {
        state[exerciseId] = event.target.checked;
        saveState(STORAGE_KEYS.exercises, state);
        updateProgress(state);
        updateMiniSummary(state);
      });

      list.appendChild(item);
    });

    container.appendChild(card);
  });
}

function updateProgress(state) {
  const total = workouts.reduce((sum, plan) => sum + plan.exercises.length, 0);
  const done = Object.values(state).filter(Boolean).length;
  const percent = Math.round((done / total) * 100);
  const bar = document.querySelector('.progress-bar-inner');
  const text = document.getElementById('progressLabel');

  bar.style.width = `${percent}%`;
  text.textContent = `التقدم العام: ${percent}% (${done}/${total})`;
}

function updateMiniSummary(exerciseState) {
  const summaryTargets = document.querySelectorAll('[data-summary-target]');
  if (!summaryTargets.length) return;

  const total = workouts.reduce((sum, plan) => sum + plan.exercises.length, 0);
  const done = Object.values(exerciseState).filter(Boolean).length;
  const percent = total ? Math.round((done / total) * 100) : 0;

  summaryTargets.forEach((target) => {
    target.textContent = `${percent}%`;
  });
}

function markAttendance(status) {
  const log = loadState(STORAGE_KEYS.attendance, {});
  const today = new Date().toISOString().slice(0, 10);
  log[today] = status;
  saveState(STORAGE_KEYS.attendance, log);
  updateAttendance(log);
}

function updateAttendance(log) {
  const entries = Object.values(log);
  const attended = entries.filter((v) => v === 'attended').length;
  const missed = entries.filter((v) => v === 'missed').length;
  const total = entries.length;
  const rate = total ? Math.round((attended / total) * 100) : 0;

  document.getElementById('attendedCount').textContent = attended;
  document.getElementById('missedCount').textContent = missed;
  document.getElementById('attendanceRate').textContent = `${rate}%`;

  const daysList = document.getElementById('attendanceHistory');
  daysList.innerHTML = '';
  Object.entries(log)
    .sort((a, b) => b[0].localeCompare(a[0]))
    .slice(0, 5)
    .forEach(([date, status]) => {
      const pill = document.createElement('div');
      pill.className = 'mini-pill';
      pill.innerHTML = `<span>${date}</span><span>${status === 'attended' ? '✔️ حضور' : '⏸ غياب'}</span>`;
      daysList.appendChild(pill);
    });
}

function toggleRedMode(forceValue) {
  const body = document.body;
  const enabled = forceValue !== undefined ? forceValue : !body.classList.contains('fitness-red');

  body.classList.toggle('fitness-red', enabled);
  saveState(STORAGE_KEYS.redMode, enabled);

  const toggleText = enabled ? 'إلغاء الوضع الأحمر' : 'وضع أحمر 🔴';
  const toggle = document.getElementById('redModeToggle');
  if (toggle) toggle.textContent = toggleText;
}

function hydrateFromStorage() {
  const exerciseState = loadState(STORAGE_KEYS.exercises, {});
  const attendanceLog = loadState(STORAGE_KEYS.attendance, {});
  const redMode = loadState(STORAGE_KEYS.redMode, false);

  renderWorkouts(exerciseState);
  updateProgress(exerciseState);
  updateMiniSummary(exerciseState);
  updateAttendance(attendanceLog);
  toggleRedMode(redMode);

  document.getElementById('redModeToggle').addEventListener('click', () => toggleRedMode());
  document.getElementById('btnPresent').addEventListener('click', () => markAttendance('attended'));
  document.getElementById('btnMissed').addEventListener('click', () => markAttendance('missed'));
  document.getElementById('btnResetAttendance').addEventListener('click', () => {
    saveState(STORAGE_KEYS.attendance, {});
    updateAttendance({});
  });
}

document.addEventListener('DOMContentLoaded', hydrateFromStorage);
