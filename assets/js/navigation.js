
const navItems = document.querySelectorAll(".nav-item");
const pages = document.querySelectorAll(".page");
const pageTitle = document.getElementById("pageTitle");
const sidebar = document.getElementById("sidebar");
const menuButton = document.getElementById("menuButton");

const pageTitles = {
    dashboard: "لوحة التحكم",
    subjects: "المواد والدروس",
    schedule: "جدول المذاكرة",
    calendar: "التقويم",
    progress: "التقدم الدراسي",
    timer: "مؤقت التركيز",
    settings: "الإعدادات"
};

navItems.forEach((item) => {
    item.addEventListener("click", () => {
        const targetPage = item.dataset.page;

        navItems.forEach((navItem) => {
            navItem.classList.remove("active");
        });

        pages.forEach((page) => {
            page.classList.remove("active");
        });

        item.classList.add("active");

        const selectedPage = document.getElementById(targetPage);

        if (selectedPage) {
            selectedPage.classList.add("active");
        }

        pageTitle.textContent = pageTitles[targetPage] || "StudyFlow";

        sidebar.classList.remove("open");
    });
});

menuButton.addEventListener("click", () => {
    sidebar.classList.toggle("open");
});
