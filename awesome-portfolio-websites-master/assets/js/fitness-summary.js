(function () {
  const STORAGE_KEYS = {
    exercises: 'gym_exercise_status',
    attendance: 'gym_attendance_log'
  };

  function loadState(key, fallback) {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function populateSummary() {
    const exerciseState = loadState(STORAGE_KEYS.exercises, {});
    const attendanceLog = loadState(STORAGE_KEYS.attendance, {});

    const totalExercises = 12;
    const doneExercises = Object.values(exerciseState).filter(Boolean).length;
    const percent = totalExercises ? Math.round((doneExercises / totalExercises) * 100) : 0;

    const attendanceValues = Object.values(attendanceLog);
    const attended = attendanceValues.filter((v) => v === 'attended').length;
    const missed = attendanceValues.filter((v) => v === 'missed').length;
    const totalDays = attendanceValues.length;
    const commitment = totalDays ? Math.round((attended / totalDays) * 100) : 0;

    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };

    setText('homeProgress', `${percent}%`);
    setText('homeCompleted', `${doneExercises}/12 تمارين`);
    setText('homeAttendance', `${attended} حضور`);
    setText('homeMissed', `${missed} غياب`);
    setText('homeCommitment', `${commitment}% التزام`);
  }

  document.addEventListener('DOMContentLoaded', populateSummary);
})();
