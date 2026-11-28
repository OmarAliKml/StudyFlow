
const themeButton = document.getElementById("themeButton");
const currentDate = document.getElementById("currentDate");

const addSubjectButton = document.getElementById("addSubjectButton");
const subjectModal = document.getElementById("subjectModal");
const closeSubjectModal = document.getElementById("closeSubjectModal");
const cancelSubject = document.getElementById("cancelSubject");
const subjectForm = document.getElementById("subjectForm");
const subjectModalTitle = document.getElementById("subjectModalTitle");
const subjectsGrid = document.getElementById("subjectsGrid");

const subjectName = document.getElementById("subjectName");
const subjectColor = document.getElementById("subjectColor");
const subjectExamDate = document.getElementById("subjectExamDate");
const subjectNotes = document.getElementById("subjectNotes");

const lessonsModal = document.getElementById("lessonsModal");
const closeLessonsModal = document.getElementById("closeLessonsModal");
const lessonsModalTitle = document.getElementById("lessonsModalTitle");
const lessonsCount = document.getElementById("lessonsCount");
const lessonsList = document.getElementById("lessonsList");

const manualLessonForm = document.getElementById("manualLessonForm");
const manualLessonName = document.getElementById("manualLessonName");

const autoLessonForm = document.getElementById("autoLessonForm");
const autoLessonCount = document.getElementById("autoLessonCount");

const totalSubjectsElement = document.getElementById("totalSubjects");
const totalLessonsElement = document.getElementById("totalLessons");
const completedLessonsElement = document.getElementById("completedLessons");
const overallProgressElement = document.getElementById("overallProgress");
const dashboardSubjects = document.getElementById("dashboardSubjects");

let subjects = JSON.parse(localStorage.getItem("studyflow-subjects") || "[]");
let editingSubjectId = null;
let activeSubjectId = null;

const availableThemes = [
    "midnight",
    "ocean",
    "forest",
    "rose",
    "light"
];

function updateDate() {
    const today = new Date();

    currentDate.textContent = new Intl.DateTimeFormat("ar-EG", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    }).format(today);
}

function updateThemeOptions() {
    const currentTheme = document.documentElement.getAttribute("data-theme");

    const themeOptions = document.querySelectorAll(
        "[data-theme-option], [data-theme-choice], .theme-option"
    );

    themeOptions.forEach((button) => {
        const buttonTheme =
            button.dataset.themeOption ||
            button.dataset.themeChoice ||
            button.dataset.theme;

        const isActive = buttonTheme === currentTheme;

        button.classList.toggle("active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
    });
}


const availableFonts = {
    cairo: '"Cairo", sans-serif',
    tajawal: '"Tajawal", sans-serif',
    ibm: '"IBM Plex Sans Arabic", sans-serif',
    noto: '"Noto Sans Arabic", sans-serif',
    ruqaa: '"Aref Ruqaa", serif'
};

function updateFontOptions() {
    const currentFont = localStorage.getItem("studyflow-font") || "cairo";

    document.querySelectorAll("[data-font-option]").forEach((button) => {
        const isActive = button.dataset.fontOption === currentFont;

        button.classList.toggle("active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
    });
}

function applyFont(font) {
    if (!availableFonts[font]) {
        font = "cairo";
    }

    document.documentElement.style.setProperty(
        "--app-font",
        availableFonts[font]
    );

    localStorage.setItem("studyflow-font", font);

    updateFontOptions();
}

function initializeFonts() {
    const savedFont = localStorage.getItem("studyflow-font") || "cairo";

    applyFont(savedFont);

    document.querySelectorAll("[data-font-option]").forEach((button) => {
        button.addEventListener("click", () => {
            applyFont(button.dataset.fontOption);
        });
    });
}

function applyTheme(theme) {
    if (!availableThemes.includes(theme)) {
        theme = "midnight";
    }

    document.documentElement.setAttribute("data-theme", theme);

    if (theme !== "light") {
        localStorage.setItem("studyflow-last-dark-theme", theme);
    }

    localStorage.setItem("studyflow-theme", theme);

    if (themeButton) {
        themeButton.textContent = theme === "light" ? "☾" : "☀";

        themeButton.setAttribute(
            "aria-label",
            theme === "light"
                ? "تفعيل الوضع الداكن"
                : "تفعيل الوضع الفاتح"
        );

        themeButton.title = theme === "light"
            ? "تفعيل الوضع الداكن"
            : "تفعيل الوضع الفاتح";
    }

    updateThemeOptions();
}

function saveSubjects() {
    localStorage.setItem("studyflow-subjects", JSON.stringify(subjects));
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (character) => {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];
    });
}

function renderDashboard() {
    const totalSubjects = subjects.length;

    const allLessons = subjects.flatMap((subject) => subject.lessons || []);
    const totalLessons = allLessons.length;
    const completedLessons = allLessons.filter((lesson) => lesson.completed).length;

    const overallProgress = totalLessons === 0
        ? 0
        : Math.round((completedLessons / totalLessons) * 100);

    totalSubjectsElement.textContent = totalSubjects;
    totalLessonsElement.textContent = totalLessons;
    completedLessonsElement.textContent = completedLessons;
    overallProgressElement.textContent = `${overallProgress}%`;

    if (subjects.length === 0) {
        dashboardSubjects.innerHTML = `
            <div class="lessons-empty">
                أضف أول مادة دراسية لعرض تقدمك هنا.
            </div>
        `;
        return;
    }

    dashboardSubjects.innerHTML = subjects.map((subject) => {
        const lessons = subject.lessons || [];
        const completed = lessons.filter((lesson) => lesson.completed).length;

        const progress = lessons.length === 0
            ? 0
            : Math.round((completed / lessons.length) * 100);

        return `
            <div class="dashboard-subject-item">
                <div class="dashboard-subject-info">
                    <strong>${escapeHTML(subject.name)}</strong>
                    <span>${progress}%</span>
                </div>

                <div class="progress-track">
                    <div
                        class="progress-fill"
                        style="width: ${progress}%; background: ${escapeHTML(subject.color)}"
                    ></div>
                </div>

                <p>${completed} من ${lessons.length} درس مكتمل</p>
            </div>
        `;
    }).join("");
}

function renderSubjects() {
    renderDashboard();

    if (subjects.length === 0) {
        subjectsGrid.innerHTML = `
            <div class="empty-state panel" id="subjectsEmpty">
                <div class="empty-icon">▤</div>
                <h3>لسه مفيش مواد دراسية</h3>
                <p>ابدأ بإضافة أول مادة لتنظيم دروسك.</p>
            </div>
        `;
        return;
    }

    subjectsGrid.innerHTML = subjects.map((subject) => {
        const lessons = subject.lessons || [];

        const completedLessons = lessons.filter(
            (lesson) => lesson.completed
        ).length;

        const totalLessons = lessons.length;

        const progress = totalLessons === 0
            ? 0
            : Math.round((completedLessons / totalLessons) * 100);

        const examDate = subject.examDate
            ? new Date(`${subject.examDate}T00:00:00`).toLocaleDateString("ar-EG")
            : "لم يتم تحديده";

        return `
            <article class="panel subject-card">
                <div class="subject-card-header">
                    <div
                        class="subject-color"
                        style="background: ${escapeHTML(subject.color)}"
                    ></div>

                    <div class="subject-card-title">
                        <h3>${escapeHTML(subject.name)}</h3>
                        <span>تاريخ الامتحان: ${examDate}</span>
                    </div>

                    <div class="subject-actions">
                        <button
                            class="subject-action edit-subject"
                            data-id="${escapeHTML(subject.id)}"
                            aria-label="تعديل المادة"
                        >✎</button>

                        <button
                            class="subject-action delete-subject"
                            data-id="${escapeHTML(subject.id)}"
                            aria-label="حذف المادة"
                        >×</button>
                    </div>
                </div>

                <div class="subject-progress-info">
                    <span>إنجاز الدروس</span>
                    <strong>${progress}%</strong>
                </div>

                <div class="progress-track">
                    <div
                        class="progress-fill"
                        style="width: ${progress}%; background: ${escapeHTML(subject.color)}"
                    ></div>
                </div>

                <div class="subject-card-footer">
                    <span>${completedLessons} من ${totalLessons} درس مكتمل</span>
                    <span>${totalLessons - completedLessons} متبقي</span>
                </div>

                <button
                    class="manage-lessons-button"
                    data-id="${escapeHTML(subject.id)}"
                >
                    إدارة الدروس
                    <span>←</span>
                </button>

                ${subject.notes
                    ? `<p class="subject-notes">${escapeHTML(subject.notes)}</p>`
                    : ""}
            </article>
        `;
    }).join("");
}

function openSubjectModal(subject = null) {
    subjectForm.reset();
    editingSubjectId = subject ? subject.id : null;

    if (subject) {
        subjectModalTitle.textContent = "تعديل المادة";
        subjectName.value = subject.name;
        subjectColor.value = subject.color;
        subjectExamDate.value = subject.examDate || "";
        subjectNotes.value = subject.notes || "";
    } else {
        subjectModalTitle.textContent = "إضافة مادة جديدة";
        subjectColor.value = "#818cf8";
    }

    subjectModal.classList.add("show");
    subjectName.focus();
}

function closeModal() {
    subjectModal.classList.remove("show");
    subjectForm.reset();
    editingSubjectId = null;
}

function getActiveSubject() {
    return subjects.find(
        (subject) => subject.id === activeSubjectId
    );
}

function renderLessons() {
    const subject = getActiveSubject();

    if (!subject) {
        return;
    }

    if (!subject.lessons) {
        subject.lessons = [];
    }

    const completedCount = subject.lessons.filter(
        (lesson) => lesson.completed
    ).length;

    lessonsModalTitle.textContent = `دروس ${subject.name}`;

    lessonsCount.textContent =
        `${completedCount} من ${subject.lessons.length} درس مكتمل`;

    if (subject.lessons.length === 0) {
        lessonsList.innerHTML = `
            <div class="lessons-empty">
                لا توجد دروس حتى الآن. أضف أول درس!
            </div>
        `;
        return;
    }

    lessonsList.innerHTML = subject.lessons.map((lesson) => `
        <div class="lesson-item ${lesson.completed ? "completed" : ""}">
            <input
                type="checkbox"
                class="lesson-checkbox"
                data-id="${escapeHTML(lesson.id)}"
                ${lesson.completed ? "checked" : ""}
                aria-label="تحديد الدرس كمكتمل"
            >

            <span class="lesson-name">
                ${escapeHTML(lesson.name)}
            </span>

            <div class="lesson-actions">
                <button
                    class="edit-lesson"
                    data-id="${escapeHTML(lesson.id)}"
                >
                    تعديل
                </button>

                <button
                    class="delete-lesson"
                    data-id="${escapeHTML(lesson.id)}"
                >
                    حذف
                </button>
            </div>
        </div>
    `).join("");
}

function openLessonsModal(subjectId) {
    activeSubjectId = subjectId;

    const subject = getActiveSubject();

    if (!subject) {
        return;
    }

    if (!subject.lessons) {
        subject.lessons = [];
    }

    renderLessons();
    lessonsModal.classList.add("show");
}

function closeLessons() {
    lessonsModal.classList.remove("show");
    activeSubjectId = null;
    manualLessonForm.reset();
    autoLessonForm.reset();
}

function refreshSubjectData() {
    saveSubjects();
    renderSubjects();
    renderLessons();
}

const savedTheme = localStorage.getItem("studyflow-theme") || "midnight";

applyTheme(savedTheme);

if (themeButton) {
    themeButton.addEventListener("click", () => {
        const currentTheme = document.documentElement.getAttribute("data-theme");

        if (currentTheme === "light") {
            const lastDarkTheme =
                localStorage.getItem("studyflow-last-dark-theme") || "midnight";

            applyTheme(lastDarkTheme);
        } else {
            applyTheme("light");
        }
    });
}

document.querySelectorAll(
    "[data-theme-option], [data-theme-choice], .theme-option"
).forEach((button) => {
    button.addEventListener("click", () => {
        const selectedTheme =
            button.dataset.themeOption ||
            button.dataset.themeChoice ||
            button.dataset.theme;

        applyTheme(selectedTheme);
    });
});

addSubjectButton.addEventListener("click", () => {
    openSubjectModal();
});

closeSubjectModal.addEventListener("click", closeModal);
cancelSubject.addEventListener("click", closeModal);

subjectModal.addEventListener("click", (event) => {
    if (event.target === subjectModal) {
        closeModal();
    }
});

subjectForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = subjectName.value.trim();

    if (!name) {
        return;
    }

    if (editingSubjectId) {
        const subject = subjects.find(
            (item) => item.id === editingSubjectId
        );

        if (subject) {
            subject.name = name;
            subject.color = subjectColor.value;
            subject.examDate = subjectExamDate.value;
            subject.notes = subjectNotes.value.trim();
        }
    } else {
        subjects.push({
            id: crypto.randomUUID(),
            name: name,
            color: subjectColor.value,
            examDate: subjectExamDate.value,
            notes: subjectNotes.value.trim(),
            lessons: []
        });
    }

    saveSubjects();
    renderSubjects();
    closeModal();
});

subjectsGrid.addEventListener("click", (event) => {
    const editButton = event.target.closest(".edit-subject");
    const deleteButton = event.target.closest(".delete-subject");
    const manageButton = event.target.closest(".manage-lessons-button");

    if (editButton) {
        const subject = subjects.find(
            (item) => item.id === editButton.dataset.id
        );

        if (subject) {
            openSubjectModal(subject);
        }
    }

    if (deleteButton) {
        const subjectId = deleteButton.dataset.id;
        const confirmed = confirm("هل أنت متأكد أنك تريد حذف هذه المادة؟");

        if (confirmed) {
            subjects = subjects.filter(
                (item) => item.id !== subjectId
            );

            saveSubjects();
            renderSubjects();
        }
    }

    if (manageButton) {
        openLessonsModal(manageButton.dataset.id);
    }
});

closeLessonsModal.addEventListener("click", closeLessons);

lessonsModal.addEventListener("click", (event) => {
    if (event.target === lessonsModal) {
        closeLessons();
    }
});

manualLessonForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const subject = getActiveSubject();
    const name = manualLessonName.value.trim();

    if (!subject || !name) {
        return;
    }

    subject.lessons.push({
        id: crypto.randomUUID(),
        name: name,
        completed: false
    });

    refreshSubjectData();

    manualLessonForm.reset();
    manualLessonName.focus();
});

autoLessonForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const subject = getActiveSubject();
    const count = Number(autoLessonCount.value);

    if (!subject || !Number.isInteger(count) || count < 1 || count > 100) {
        alert("من فضلك أدخل عددًا صحيحًا من 1 إلى 100.");
        return;
    }

    const startNumber = subject.lessons.length + 1;

    for (let i = 0; i < count; i++) {
        subject.lessons.push({
            id: crypto.randomUUID(),
            name: `Lesson ${startNumber + i}`,
            completed: false
        });
    }

    refreshSubjectData();
    autoLessonForm.reset();
});

lessonsList.addEventListener("change", (event) => {
    const checkbox = event.target.closest(".lesson-checkbox");

    if (!checkbox) {
        return;
    }

    const subject = getActiveSubject();

    if (!subject) {
        return;
    }

    const lesson = subject.lessons.find(
        (item) => item.id === checkbox.dataset.id
    );

    if (!lesson) {
        return;
    }

    lesson.completed = checkbox.checked;

    refreshSubjectData();
});

lessonsList.addEventListener("click", (event) => {
    const editButton = event.target.closest(".edit-lesson");
    const deleteButton = event.target.closest(".delete-lesson");

    const subject = getActiveSubject();

    if (!subject) {
        return;
    }

    if (editButton) {
        const lesson = subject.lessons.find(
            (item) => item.id === editButton.dataset.id
        );

        if (!lesson) {
            return;
        }

        const newName = prompt("اكتب الاسم الجديد للدرس:", lesson.name);

        if (newName === null) {
            return;
        }

        if (!newName.trim()) {
            alert("اسم الدرس لا يمكن أن يكون فارغًا.");
            return;
        }

        lesson.name = newName.trim();
        refreshSubjectData();
    }

    if (deleteButton) {
        const confirmed = confirm("هل تريد حذف هذا الدرس؟");

        if (!confirmed) {
            return;
        }

        subject.lessons = subject.lessons.filter(
            (lesson) => lesson.id !== deleteButton.dataset.id
        );

        refreshSubjectData();
    }
});


const addScheduleButton = document.getElementById("addScheduleButton");
const scheduleModal = document.getElementById("scheduleModal");
const closeScheduleModal = document.getElementById("closeScheduleModal");
const cancelSchedule = document.getElementById("cancelSchedule");
const scheduleForm = document.getElementById("scheduleForm");

const scheduleSubject = document.getElementById("scheduleSubject");
const scheduleLesson = document.getElementById("scheduleLesson");
const scheduleDate = document.getElementById("scheduleDate");
const scheduleTime = document.getElementById("scheduleTime");
const scheduleNotes = document.getElementById("scheduleNotes");

const scheduleList = document.getElementById("scheduleList");
const totalScheduleItems = document.getElementById("totalScheduleItems");
const todayScheduleItems = document.getElementById("todayScheduleItems");
const upcomingScheduleItems = document.getElementById("upcomingScheduleItems");
const scheduleCurrentDate = document.getElementById("scheduleCurrentDate");

let scheduleItems = JSON.parse(
    localStorage.getItem("studyflow-schedule") || "[]"
);

function saveSchedule() {
    localStorage.setItem(
        "studyflow-schedule",
        JSON.stringify(scheduleItems)
    );
}

function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function renderScheduleSubjects() {
    scheduleSubject.innerHTML = `
        <option value="">اختر المادة</option>
        ${subjects.map((subject) => `
            <option value="${escapeHTML(subject.id)}">
                ${escapeHTML(subject.name)}
            </option>
        `).join("")}
    `;
}

function renderScheduleLessons(subjectId) {
    const subject = subjects.find(
        (item) => item.id === subjectId
    );

    if (!subject || !subject.lessons || subject.lessons.length === 0) {
        scheduleLesson.innerHTML = `
            <option value="">لا توجد دروس في هذه المادة</option>
        `;
        scheduleLesson.disabled = true;
        return;
    }

    scheduleLesson.innerHTML = `
        <option value="">اختر الدرس</option>
        ${subject.lessons.map((lesson) => `
            <option value="${escapeHTML(lesson.id)}">
                ${escapeHTML(lesson.name)}
            </option>
        `).join("")}
    `;

    scheduleLesson.disabled = false;
}

function openScheduleModal() {
    scheduleForm.reset();
    scheduleModal.classList.add("show");

    scheduleDate.value = getTodayDate();
    scheduleLesson.innerHTML = `
        <option value="">اختر الدرس</option>
    `;
    scheduleLesson.disabled = true;

    renderScheduleSubjects();
}

function closeSchedule() {
    scheduleModal.classList.remove("show");
    scheduleForm.reset();
}

function renderSchedule() {
    const today = getTodayDate();

    const sortedItems = [...scheduleItems].sort((a, b) => {
        return `${a.date}T${a.time}`.localeCompare(
            `${b.date}T${b.time}`
        );
    });

    const todayItems = scheduleItems.filter(
        (item) => item.date === today
    );

    const upcomingItems = scheduleItems.filter(
        (item) => `${item.date}T${item.time}` >= `${today}T00:00`
    );

    totalScheduleItems.textContent = scheduleItems.length;
    todayScheduleItems.textContent = todayItems.length;
    upcomingScheduleItems.textContent = upcomingItems.length;

    scheduleCurrentDate.textContent =
        new Intl.DateTimeFormat("ar-EG", {
            weekday: "long",
            day: "numeric",
            month: "long"
        }).format(new Date());

    if (sortedItems.length === 0) {
        scheduleList.innerHTML = `
            <div class="schedule-empty">
                لا توجد مواعيد مذاكرة حتى الآن.
                <br>
                أضف أول موعد وابدأ تنظيم وقتك.
            </div>
        `;
        return;
    }

    scheduleList.innerHTML = sortedItems.map((item) => {
        const subject = subjects.find(
            (subject) => subject.id === item.subjectId
        );

        const lesson = subject?.lessons?.find(
            (lesson) => lesson.id === item.lessonId
        );

        const formattedDate = new Date(
            `${item.date}T00:00:00`
        ).toLocaleDateString("ar-EG", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

        return `
            <div class="schedule-item">
                <div class="schedule-item-info">
                    <strong>${escapeHTML(subject?.name || "مادة محذوفة")}</strong>
                    <span>${escapeHTML(lesson?.name || "درس غير متاح")}</span>
                    ${formattedDate} - ${escapeHTML(new Date(`2000-01-01T${item.time}`).toLocaleTimeString("ar-EG", {
                        hour: "numeric",
                        minute: "2-digit",
                        hour12: true
                    }))}
                    ${item.notes
                        ? `<p>${escapeHTML(item.notes)}</p>`
                        : ""}
                </div>

                <button
                    class="schedule-delete-button"
                    data-id="${escapeHTML(item.id)}"
                    aria-label="حذف الموعد"
                >
                    حذف
                </button>
            </div>
        `;
    }).join("");
}

addScheduleButton.addEventListener("click", openScheduleModal);

closeScheduleModal.addEventListener("click", closeSchedule);
cancelSchedule.addEventListener("click", closeSchedule);

scheduleModal.addEventListener("click", (event) => {
    if (event.target === scheduleModal) {
        closeSchedule();
    }
});

scheduleSubject.addEventListener("change", () => {
    renderScheduleLessons(scheduleSubject.value);
});

scheduleForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const subject = subjects.find(
        (item) => item.id === scheduleSubject.value
    );

    const lesson = subject?.lessons?.find(
        (item) => item.id === scheduleLesson.value
    );

    if (!subject || !lesson) {
        alert("من فضلك اختر المادة والدرس.");
        return;
    }

    scheduleItems.push({
        id: crypto.randomUUID(),
        subjectId: subject.id,
        lessonId: lesson.id,
        date: scheduleDate.value,
        time: scheduleTime.value,
        notes: scheduleNotes.value.trim()
    });

    saveSchedule();
    renderSchedule();
    closeSchedule();
});

scheduleList.addEventListener("click", (event) => {
    const deleteButton = event.target.closest(
        ".schedule-delete-button"
    );

    if (!deleteButton) {
        return;
    }

    const confirmed = confirm("هل تريد حذف هذا الموعد؟");

    if (!confirmed) {
        return;
    }

    scheduleItems = scheduleItems.filter(
        (item) => item.id !== deleteButton.dataset.id
    );

    saveSchedule();
    renderSchedule();
});


const calendarDays = document.getElementById("calendarDays");
const calendarMonthTitle = document.getElementById("calendarMonthTitle");
const prevMonthButton = document.getElementById("prevMonth");
const nextMonthButton = document.getElementById("nextMonth");
const selectedDateTitle = document.getElementById("selectedDateTitle");
const selectedDateCount = document.getElementById("selectedDateCount");
const calendarScheduleList = document.getElementById("calendarScheduleList");

let calendarDate = new Date();
let selectedCalendarDate = getTodayDate();

function formatCalendarDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function renderCalendar() {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    calendarMonthTitle.textContent = new Intl.DateTimeFormat("ar-EG", {
        month: "long",
        year: "numeric"
    }).format(calendarDate);

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const previousMonthDays = new Date(year, month, 0).getDate();

    let calendarHTML = "";

    for (let i = 0; i < 42; i++) {
        let day;
        let date;
        let isOtherMonth = false;

        if (i < firstDay) {
            day = previousMonthDays - firstDay + i + 1;
            date = new Date(year, month - 1, day);
            isOtherMonth = true;
        } else if (i >= firstDay + daysInMonth) {
            day = i - firstDay - daysInMonth + 1;
            date = new Date(year, month + 1, day);
            isOtherMonth = true;
        } else {
            day = i - firstDay + 1;
            date = new Date(year, month, day);
        }

        const dateString = formatCalendarDate(date);

        const hasSchedule = scheduleItems.some(
            (item) => item.date === dateString
        );

        const isToday = dateString === getTodayDate();
        const isSelected = dateString === selectedCalendarDate;

        const classes = [
            "calendar-day",
            isOtherMonth ? "other-month" : "",
            isToday ? "today" : "",
            isSelected ? "selected" : ""
        ].filter(Boolean).join(" ");

        calendarHTML += `
            <button
                type="button"
                class="${classes}"
                data-date="${dateString}"
            >
                <span class="day-number">${day}</span>
                ${hasSchedule ? '<span class="calendar-event-dot"></span>' : ""}
            </button>
        `;
    }

    calendarDays.innerHTML = calendarHTML;

    renderCalendarSchedule();
}

function renderCalendarSchedule() {
    const selectedDate = new Date(
        `${selectedCalendarDate}T00:00:00`
    );

    const items = scheduleItems
        .filter((item) => item.date === selectedCalendarDate)
        .sort((a, b) => a.time.localeCompare(b.time));

    selectedDateTitle.textContent = new Intl.DateTimeFormat("ar-EG", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    }).format(selectedDate);

    selectedDateCount.textContent = `${items.length} موعد`;

    if (items.length === 0) {
        calendarScheduleList.innerHTML = `
            <div class="schedule-empty">
                لا توجد مواعيد مذاكرة في هذا اليوم.
            </div>
        `;
        return;
    }

    calendarScheduleList.innerHTML = items.map((item) => {
        const subject = subjects.find(
            (subject) => subject.id === item.subjectId
        );

        const lesson = subject?.lessons?.find(
            (lesson) => lesson.id === item.lessonId
        );

        const formattedTime = new Date(
            `2000-01-01T${item.time}`
        ).toLocaleTimeString("ar-EG", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true
        });

        return `
            <div class="schedule-item">
                <div class="schedule-item-info">
                    <strong>${escapeHTML(subject?.name || "مادة محذوفة")}</strong>
                    <span>${escapeHTML(lesson?.name || "درس غير متاح")}</span>
                    <p>${escapeHTML(formattedTime)}</p>
                    ${item.notes
                        ? `<p>${escapeHTML(item.notes)}</p>`
                        : ""}
                </div>
            </div>
        `;
    }).join("");
}

calendarDays.addEventListener("click", (event) => {
    const dayButton = event.target.closest(".calendar-day");

    if (!dayButton) {
        return;
    }

    selectedCalendarDate = dayButton.dataset.date;

    calendarDate = new Date(
        `${selectedCalendarDate}T00:00:00`
    );

    renderCalendar();
});

prevMonthButton.addEventListener("click", () => {
    calendarDate.setMonth(calendarDate.getMonth() - 1);
    renderCalendar();
});

nextMonthButton.addEventListener("click", () => {
    calendarDate.setMonth(calendarDate.getMonth() + 1);
    renderCalendar();
});


const progressOverall = document.getElementById("progressOverall");
const progressCompleted = document.getElementById("progressCompleted");
const progressRemaining = document.getElementById("progressRemaining");
const progressSubjects = document.getElementById("progressSubjects");
const subjectProgressList = document.getElementById("subjectProgressList");
const upcomingExamsList = document.getElementById("upcomingExamsList");

function renderProgress() {
    const totalLessons = subjects.reduce(
        (total, subject) => total + (subject.lessons?.length || 0),
        0
    );

    const completed = subjects.reduce(
        (total, subject) =>
            total + (subject.lessons || []).filter(
                (lesson) => lesson.completed
            ).length,
        0
    );

    const remaining = totalLessons - completed;

    const overallPercentage = totalLessons > 0
        ? Math.round((completed / totalLessons) * 100)
        : 0;

    progressOverall.textContent = `${overallPercentage}%`;
    progressCompleted.textContent = completed;
    progressRemaining.textContent = remaining;
    progressSubjects.textContent = subjects.length;

    if (subjects.length === 0) {
        subjectProgressList.innerHTML = `
            <div class="progress-empty">
                لم تضف أي مواد دراسية حتى الآن.
            </div>
        `;
    } else {
        subjectProgressList.innerHTML = subjects.map((subject) => {
            const lessons = subject.lessons || [];

            const subjectCompleted = lessons.filter(
                (lesson) => lesson.completed
            ).length;

            const percentage = lessons.length > 0
                ? Math.round((subjectCompleted / lessons.length) * 100)
                : 0;

            return `
                <div class="progress-subject-item">
                    <div class="progress-subject-header">
                        <strong>${escapeHTML(subject.name)}</strong>
                        <span>${percentage}%</span>
                    </div>

                    <div class="progress-bar">
                        <div
                            class="progress-bar-fill"
                            style="width: ${percentage}%; background: ${escapeHTML(subject.color || "#818cf8")}"
                        ></div>
                    </div>

                    <div class="progress-subject-info">
                        ${subjectCompleted} من ${lessons.length} درس مكتمل
                    </div>
                </div>
            `;
        }).join("");
    }

    const today = getTodayDate();

    const upcomingExams = subjects
        .filter((subject) => subject.examDate && subject.examDate >= today)
        .sort((a, b) => a.examDate.localeCompare(b.examDate));

    if (upcomingExams.length === 0) {
        upcomingExamsList.innerHTML = `
            <div class="progress-empty">
                لا توجد امتحانات قادمة مسجلة.
            </div>
        `;
    } else {
        upcomingExamsList.innerHTML = upcomingExams.map((subject) => {
            const examDate = new Date(
                `${subject.examDate}T00:00:00`
            ).toLocaleDateString("ar-EG", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            });

            return `
                <div class="exam-item">
                    <strong>${escapeHTML(subject.name)}</strong>
                    <span>${escapeHTML(examDate)}</span>
                </div>
            `;
        }).join("");
    }
}

const progressPageButton = document.querySelector('[data-page="progress"]');

if (progressPageButton) {
    progressPageButton.addEventListener("click", renderProgress);
}


const timerDisplay = document.getElementById("timerDisplay");
const timerStatus = document.getElementById("timerStatus");
const startTimerButton = document.getElementById("startTimer");
const resetTimerButton = document.getElementById("resetTimer");
const timerModeButtons = document.querySelectorAll(".timer-mode");
const focusDurationInput = document.getElementById("focusDuration");
const shortBreakDurationInput = document.getElementById("shortBreakDuration");
const longBreakDurationInput = document.getElementById("longBreakDuration");
const saveTimerSettingsButton = document.getElementById("saveTimerSettings");
const timerSettingsStatus = document.getElementById("timerSettingsStatus");
const resetAllSettingsButton = document.getElementById("resetAllSettings");
const resetSettingsStatus = document.getElementById("resetSettingsStatus");

let timerSettings = JSON.parse(
    localStorage.getItem("studyflow-timer-settings") || "null"
) || {
    focus: 25,
    short: 5,
    long: 15
};

const timerDurations = {
    focus: timerSettings.focus * 60,
    short: timerSettings.short * 60,
    long: timerSettings.long * 60
};

let currentTimerMode = "focus";
let remainingSeconds = timerDurations.focus;
let timerInterval = null;
let isTimerRunning = false;

function updateTimerDisplay() {
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;

    timerDisplay.textContent =
        `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function selectTimerMode(mode) {
    pauseTimer();

    currentTimerMode = mode;
    remainingSeconds = timerDurations[mode];

    timerModeButtons.forEach((button) => {
        button.classList.toggle(
            "active",
            button.dataset.mode === mode
        );
    });

    timerStatus.textContent = mode === "focus"
        ? "حان وقت التركيز!"
        : mode === "short"
            ? "استمتع باستراحة قصيرة."
            : "خذ استراحة طويلة واستعد للمذاكرة.";

    startTimerButton.textContent = "ابدأ";
    updateTimerDisplay();
}

function startTimer() {
    if (isTimerRunning) {
        pauseTimer();
        return;
    }

    if (remainingSeconds <= 0) {
        remainingSeconds = timerDurations[currentTimerMode];
    }

    isTimerRunning = true;
    startTimerButton.textContent = "إيقاف مؤقت";

    timerInterval = setInterval(() => {
        remainingSeconds--;

        updateTimerDisplay();

        if (remainingSeconds <= 0) {
            pauseTimer();
            timerStatus.textContent = "انتهى الوقت! أحسنت.";
            startTimerButton.textContent = "ابدأ من جديد";
        }
    }, 1000);
}

function pauseTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    isTimerRunning = false;
    startTimerButton.textContent = "استكمال";
}

function resetTimer() {
    pauseTimer();
    remainingSeconds = timerDurations[currentTimerMode];
    timerStatus.textContent = "تمت إعادة ضبط المؤقت.";
    updateTimerDisplay();
}

timerModeButtons.forEach((button) => {
    button.addEventListener("click", () => {
        selectTimerMode(button.dataset.mode);
    });
});

startTimerButton.addEventListener("click", startTimer);
resetTimerButton.addEventListener("click", resetTimer);
function initializeTimerSettings() {
    focusDurationInput.value = timerSettings.focus;
    shortBreakDurationInput.value = timerSettings.short;
    longBreakDurationInput.value = timerSettings.long;
}

function saveTimerSettings() {
    const focus = Number(focusDurationInput.value);
    const short = Number(shortBreakDurationInput.value);
    const long = Number(longBreakDurationInput.value);

    if (
        !Number.isInteger(focus) || focus < 1 || focus > 180 ||
        !Number.isInteger(short) || short < 1 || short > 60 ||
        !Number.isInteger(long) || long < 1 || long > 120
    ) {
        timerSettingsStatus.textContent =
            "من فضلك أدخل مددًا صحيحة ضمن الحدود المحددة.";
        return;
    }

    timerSettings = { focus, short, long };

    localStorage.setItem(
        "studyflow-timer-settings",
        JSON.stringify(timerSettings)
    );

    timerDurations.focus = focus * 60;
    timerDurations.short = short * 60;
    timerDurations.long = long * 60;

    pauseTimer();
    remainingSeconds = timerDurations[currentTimerMode];

    timerStatus.textContent = "تم تحديث إعدادات المؤقّت بنجاح.";
    timerSettingsStatus.textContent = "تم حفظ الإعدادات بنجاح.";

    updateTimerDisplay();
}

saveTimerSettingsButton.addEventListener("click", saveTimerSettings);
function resetAllSettings() {
    const confirmed = confirm(
        "هل أنت متأكد من استعادة جميع الإعدادات الافتراضية؟"
    );

    if (!confirmed) {
        return;
    }

    applyTheme("midnight");
    applyFont("cairo");

    timerSettings = {
        focus: 25,
        short: 5,
        long: 15
    };

    localStorage.setItem(
        "studyflow-timer-settings",
        JSON.stringify(timerSettings)
    );

    timerDurations.focus = 25 * 60;
    timerDurations.short = 5 * 60;
    timerDurations.long = 15 * 60;

    focusDurationInput.value = 25;
    shortBreakDurationInput.value = 5;
    longBreakDurationInput.value = 15;

    selectTimerMode("focus");

    timerSettingsStatus.textContent = "";
    resetSettingsStatus.textContent =
        "تمت استعادة جميع الإعدادات الافتراضية بنجاح.";
}

resetAllSettingsButton.addEventListener("click", resetAllSettings);


const quranBanner = document.getElementById("quranBanner");
const hideQuranBanner = document.getElementById("hideQuranBanner");

if (quranBanner && hideQuranBanner) {
    hideQuranBanner.addEventListener("click", () => {
        quranBanner.classList.add("hidden");
    });
}

initializeFonts();
initializeTimerSettings();
updateTimerDisplay();
renderProgress();
renderCalendar();
renderSchedule();
updateDate();
renderSubjects();
