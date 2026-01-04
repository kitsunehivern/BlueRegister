(() => {
    const endpointPath = "/dang-ky-hoc-phan/sinh-vien-apcs";
    const columnHeaderText = "Mã MG";
    const cellClassName = "ext-mamg-cell";

    const courseKeyToCourseIdMap = new Map();

    const tableToLastRowCountMap = new WeakMap();

    let isFetchingCourseIndex = false;
    let lastCourseIndexUpdateTimeMs = 0;
    let latestCourseIndexFetchToken = 0;

    let burstApplyTimer = null;
    let burstApplyEndTimeMs = 0;

    function sleep(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }

    async function postMultipartForm(action, data) {
        const formData = new FormData();
        formData.append("action", action);
        formData.append("data", data);

        const requestVerificationToken = document.querySelector(
            'input[name="__RequestVerificationToken"]'
        )?.value;
        if (requestVerificationToken) {
            formData.append(
                "__RequestVerificationToken",
                requestVerificationToken
            );
        }

        const response = await fetch(endpointPath, {
            method: "POST",
            body: formData,
            credentials: "include",
            headers: {
                Accept: "*/*",
                "X-Requested-With": "XMLHttpRequest",
                "X-OFFICIAL-REQUEST": "TRUE",
            },
        });

        const text = await response.text();
        let json = null;
        try {
            json = JSON.parse(text);
        } catch {}

        return { response, text, json };
    }

    async function fetchStudentId() {
        const { json } = await postMultipartForm(
            "loadSinhVienInfo",
            "undefined"
        );
        const studentId = json?.Results?.MSSV;
        if (!studentId) {
            throw new Error("Could not read MSSV from loadSinhVienInfo");
        }
        return String(studentId);
    }

    function mergeCourseIndexFromLists(registeredList, availableList) {
        const combined = [...(registeredList || []), ...(availableList || [])];
        for (const course of combined) {
            const key = `${String(course.KyHieu).trim()}||${String(
                course.MaLopHP
            ).trim()}`;
            courseKeyToCourseIdMap.set(key, course.MaMG);
        }
    }

    async function refreshCourseIndex({ force = false } = {}) {
        const now = Date.now();
        if (!force && now - lastCourseIndexUpdateTimeMs < 1500) return;
        if (isFetchingCourseIndex) return;

        isFetchingCourseIndex = true;
        const fetchToken = ++latestCourseIndexFetchToken;

        try {
            const studentId = await fetchStudentId();
            const { json } = await postMultipartForm(
                "loadDangKyHocPhan",
                studentId
            );
            const results = json?.Results;
            if (!results) throw new Error("No Results from loadDangKyHocPhan");

            if (fetchToken !== latestCourseIndexFetchToken) return;

            mergeCourseIndexFromLists(
                results.ListDaDangKy,
                results.ListChuaDangKy
            );
            lastCourseIndexUpdateTimeMs = Date.now();
        } catch (error) {
            console.warn("Index refresh failed:", error);
        } finally {
            isFetchingCourseIndex = false;
        }
    }

    function getTableHeaderIndex(table, headerText) {
        const headerRow = table.querySelector("thead tr");
        if (!headerRow) return -1;
        const headers = Array.from(headerRow.querySelectorAll("th"));
        return headers.findIndex(
            (th) => (th.textContent || "").trim() === headerText
        );
    }

    function ensureCourseIdHeaderAndCells(table) {
        const headerRow = table.querySelector("thead tr");
        if (!headerRow) return;

        const hasCourseIdHeader = Array.from(
            headerRow.querySelectorAll("th")
        ).some((th) => (th.textContent || "").trim() === columnHeaderText);

        const courseCodeHeaderIndex = getTableHeaderIndex(table, "Mã MH");
        const insertIndex =
            courseCodeHeaderIndex >= 0 ? courseCodeHeaderIndex + 1 : 1;

        if (!hasCourseIdHeader) {
            const th = document.createElement("th");
            th.className = "text-center";
            th.style.width = "80px";
            th.textContent = columnHeaderText;

            const existingHeaders = Array.from(
                headerRow.querySelectorAll("th")
            );
            if (insertIndex >= existingHeaders.length)
                headerRow.appendChild(th);
            else headerRow.insertBefore(th, existingHeaders[insertIndex]);
        }

        const courseIdHeaderIndex = getTableHeaderIndex(
            table,
            columnHeaderText
        );
        if (courseIdHeaderIndex < 0) return;

        const rows = Array.from(table.querySelectorAll("tbody tr"));
        for (const row of rows) {
            if (row.querySelector(`td.${cellClassName}`)) continue;

            const cells = Array.from(row.querySelectorAll("td"));
            const td = document.createElement("td");
            td.className = `text-center ${cellClassName}`;
            td.textContent = "";

            if (courseIdHeaderIndex >= cells.length) row.appendChild(td);
            else row.insertBefore(td, cells[courseIdHeaderIndex]);
        }
    }

    function fillCourseIdCells(table) {
        const courseCodeCellIndex = getTableHeaderIndex(table, "Mã MH");
        const classCellIndex = getTableHeaderIndex(table, "Lớp");
        if (courseCodeCellIndex < 0 || classCellIndex < 0) return;

        const rows = Array.from(table.querySelectorAll("tbody tr"));
        for (const row of rows) {
            const cells = Array.from(row.querySelectorAll("td"));
            if (cells.length <= Math.max(courseCodeCellIndex, classCellIndex))
                continue;

            const courseCode = (
                cells[courseCodeCellIndex]?.textContent || ""
            ).trim();
            const classCode = (cells[classCellIndex]?.textContent || "").trim(); // MaLopHP
            const key = `${courseCode}||${classCode}`;

            const courseId = courseKeyToCourseIdMap.get(key);
            const courseIdCell = row.querySelector(`td.${cellClassName}`);
            if (courseIdCell)
                courseIdCell.textContent =
                    courseId != null ? String(courseId) : "";
        }
    }

    function processCourseTable(table) {
        ensureCourseIdHeaderAndCells(table);

        const rowCount = table.querySelectorAll("tbody tr").length;
        const previousRowCount = tableToLastRowCountMap.get(table);
        if (previousRowCount !== rowCount) {
            tableToLastRowCountMap.set(table, rowCount);
        }

        fillCourseIdCells(table);
    }

    function applyToAllTables() {
        const availableCoursesTable = document.querySelector("#tblSinhVien");
        if (availableCoursesTable) processCourseTable(availableCoursesTable);

        const registeredCoursesTable =
            document.querySelector("#divMonDaDK table");
        if (registeredCoursesTable) processCourseTable(registeredCoursesTable);
    }

    function captureCourseIdFromClickedRow(target) {
        const row = target.closest?.("tr");
        const table = target.closest?.("table");
        if (!row || !table) return;

        const courseCodeCellIndex = getTableHeaderIndex(table, "Mã MH");
        const classCellIndex = getTableHeaderIndex(table, "Lớp");
        if (courseCodeCellIndex < 0 || classCellIndex < 0) return;

        const cells = Array.from(row.querySelectorAll("td"));
        const courseCode = (
            cells[courseCodeCellIndex]?.textContent || ""
        ).trim();
        const classCode = (cells[classCellIndex]?.textContent || "").trim();
        const key = `${courseCode}||${classCode}`;

        const courseIdCell = row.querySelector(`td.${cellClassName}`);
        const courseIdText = (courseIdCell?.textContent || "").trim();
        if (/^\d+$/.test(courseIdText)) {
            courseKeyToCourseIdMap.set(key, Number(courseIdText));
        }
    }

    function startBurstApply() {
        burstApplyEndTimeMs = Date.now() + 2000;
        if (burstApplyTimer) return;

        burstApplyTimer = setInterval(() => {
            applyToAllTables();
            if (Date.now() >= burstApplyEndTimeMs) {
                clearInterval(burstApplyTimer);
                burstApplyTimer = null;
            }
        }, 120);
    }

    function handleAddRemoveClick(event) {
        const clickableImage = event.target?.closest?.("img.clickable");
        if (!clickableImage) return;

        const src = clickableImage.getAttribute("src") || "";
        const isAdd = src.includes("/images/up.gif");
        const isRemove = src.includes("/images/delete.gif");
        if (!isAdd && !isRemove) return;

        captureCourseIdFromClickedRow(clickableImage);
        startBurstApply();

        setTimeout(() => refreshCourseIndex({ force: true }), 400);
        setTimeout(() => refreshCourseIndex({ force: true }), 1200);
    }

    async function start() {
        const startTimeMs = Date.now();

        refreshCourseIndex({ force: true });

        const interval = setInterval(async () => {
            applyToAllTables();
            await refreshCourseIndex({ force: false });

            if (Date.now() - startTimeMs > 30000) clearInterval(interval);
        }, 500);
    }

    document.addEventListener("click", handleAddRemoveClick, true);
    window.addEventListener("pageshow", () => start());
    start();
})();
