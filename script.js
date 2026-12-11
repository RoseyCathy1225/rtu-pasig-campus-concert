
import { auth, db, ADMIN_UID } from "./firebase-config.js";

import {
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    collection,
    doc,
    setDoc,
    getDocs,
    query,
    orderBy,
    serverTimestamp,
    updateDoc,
    deleteDoc
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";


/* =========================================
   GENERAL HELPERS
========================================= */

function showMessage(element, message, type = "") {
    if (!element) return;

    element.textContent = message;
    element.className = "form-message";

    if (type) {
        element.classList.add(type);
    }
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function formatDate(timestamp) {
    if (!timestamp || typeof timestamp.toDate !== "function") {
        return "Not available";
    }

    return timestamp.toDate().toLocaleString();
}

function validStudentId(studentId) {
    const pattern = /^([2-9][0-9]{3})-([0-9]{6})$/;

    if (!pattern.test(studentId)) return false;

    const year = Number(studentId.substring(0, 4));

    return year >= 2000;
}


/* =========================================
   MOBILE NAVIGATION
========================================= */

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle?.addEventListener("click", () => {
    navLinks.classList.toggle("open");
});

document.querySelectorAll(".nav-links a").forEach(link => {
    link.addEventListener("click", () => {
        navLinks.classList.remove("open");
    });
});


/* =========================================
   COUNTDOWN
========================================= */

// December 18, 2026, 10:00 AM Philippine time
const eventDate = new Date("2026-12-18T10:00:00+08:00").getTime();

function updateCountdown() {
    const now = Date.now();
    const distance = eventDate - now;

    const days = document.getElementById("days");
    const hours = document.getElementById("hours");
    const minutes = document.getElementById("minutes");
    const seconds = document.getElementById("seconds");

    if (distance <= 0) {
        if (days) days.textContent = "00";
        if (hours) hours.textContent = "00";
        if (minutes) minutes.textContent = "00";
        if (seconds) seconds.textContent = "00";

        const countdown = document.getElementById("countdown");

        if (countdown) {
            countdown.innerHTML = "<h3>THE CAMPUS CONCERT IS HERE!</h3>";
        }

        return;
    }

    if (days) days.textContent = String(
        Math.floor(distance / (1000 * 60 * 60 * 24))
    ).padStart(2, "0");

    if (hours) hours.textContent = String(
        Math.floor((distance / (1000 * 60 * 60)) % 24)
    ).padStart(2, "0");

    if (minutes) minutes.textContent = String(
        Math.floor((distance / (1000 * 60)) % 60)
    ).padStart(2, "0");

    if (seconds) seconds.textContent = String(
        Math.floor((distance / 1000) % 60)
    ).padStart(2, "0");
}

updateCountdown();
setInterval(updateCountdown, 1000);


/* =========================================
   STUDENT REGISTRATION
========================================= */

const registrationForm = document.getElementById("registrationForm");
const registrationMessage = document.getElementById("registrationMessage");
const registerButton = document.getElementById("registerButton");

registrationForm?.addEventListener("submit", async event => {
    event.preventDefault();

    const fullName = document.getElementById("fullName").value.trim();
    const studentId = document.getElementById("studentId").value.trim();
    const studentEmail = document.getElementById("studentEmail").value.trim().toLowerCase();

    // The HTML ID remains "department" for compatibility.
    // Its selected value is now the student's Course Program.
    const department = document.getElementById("department").value;

    // Required field validation
    if (!fullName || !studentId || !studentEmail || !department) {
        showMessage(
            registrationMessage,
            "Please complete all required fields.",
            "error"
        );
        return;
    }

    // Student ID validation
    if (!validStudentId(studentId)) {
        showMessage(
            registrationMessage,
            "Invalid Student ID. Use YYYY-000000 with a year of 2000 or later.",
            "error"
        );
        return;
    }

    // Institutional email validation
    const expectedEmail = `${studentId}@rtu.edu.ph`;

    if (studentEmail !== expectedEmail) {
        showMessage(
            registrationMessage,
            `Your email must exactly match ${expectedEmail}`,
            "error"
        );
        return;
    }

    if (fullName.length < 2 || fullName.length > 100) {
        showMessage(
            registrationMessage,
            "Please enter a valid full name.",
            "error"
        );
        return;
    }

    registerButton.disabled = true;
    registerButton.textContent = "SUBMITTING...";

    try {
        // Student ID is the document ID.
        // A duplicate Student ID cannot create another record.
        await setDoc(doc(db, "participants", studentId), {
            fullName,
            studentId,
            email: studentEmail,
            department,
            createdAt: serverTimestamp()
        });

        showMessage(
            registrationMessage,
            "Registration successful! Your information has been recorded.",
            "success"
        );

        registrationForm.reset();

    } catch (error) {
        console.error("Registration error:", error);

        if (error.code === "permission-denied") {
            showMessage(
                registrationMessage,
                "Registration could not be completed. This Student ID may already be registered, or Firebase rejected the submitted information.",
                "error"
            );
        } else {
            showMessage(
                registrationMessage,
                "Unable to submit your registration. Please try again later.",
                "error"
            );
        }

    } finally {
        registerButton.disabled = false;
        registerButton.textContent = "SUBMIT REGISTRATION";
    }
});


/* =========================================
   CONTACT FORM
========================================= */

const contactForm = document.getElementById("contactForm");
const contactFeedback = document.getElementById("contactFeedback");

contactForm?.addEventListener("submit", event => {
    event.preventDefault();

    showMessage(
        contactFeedback,
        "Thank you! Your message has been received.",
        "success"
    );

    contactForm.reset();
});


/* =========================================
   ADMIN LOGIN
========================================= */

const adminLoginForm = document.getElementById("adminLoginForm");
const adminLoginMessage = document.getElementById("adminLoginMessage");
const adminLoginPanel = document.getElementById("adminLoginPanel");
const adminDashboard = document.getElementById("adminDashboard");

adminLoginForm?.addEventListener("submit", async event => {
    event.preventDefault();

    const email = document.getElementById("adminEmail").value.trim();
    const password = document.getElementById("adminPassword").value;

    try {
        showMessage(adminLoginMessage, "Checking login...");

        await signInWithEmailAndPassword(auth, email, password);

    } catch (error) {
        console.error("Admin login error:", error);

        showMessage(
            adminLoginMessage,
            "Login failed. Check your email and password.",
            "error"
        );
    }
});

document.getElementById("logoutButton")?.addEventListener("click", async () => {
    try {
        await signOut(auth);
    } catch (error) {
        console.error("Logout error:", error);
    }
});


/* =========================================
   ADMIN AUTHENTICATION CHECK
========================================= */

onAuthStateChanged(auth, async user => {
    if (!user) {
        adminLoginPanel.hidden = false;
        adminDashboard.hidden = true;
        return;
    }

    // Only the configured administrator UID is accepted.
    if (ADMIN_UID === "PASTE_ADMIN_UID_HERE" || user.uid !== ADMIN_UID) {
        showMessage(
            adminLoginMessage,
            "This account is not authorized to access the administrator dashboard.",
            "error"
        );

        await signOut(auth);
        return;
    }

    adminLoginPanel.hidden = true;
    adminDashboard.hidden = false;

    await loadParticipants();
});


/* =========================================
   PARTICIPANT MANAGEMENT
========================================= */

let participants = [];
let selectedParticipantId = null;

const participantTableBody = document.getElementById("participantTableBody");
const totalParticipants = document.getElementById("totalParticipants");
const participantSearch = document.getElementById("participantSearch");
const departmentFilter = document.getElementById("departmentFilter");
const dashboardMessage = document.getElementById("dashboardMessage");

async function loadParticipants() {
    try {
        showMessage(dashboardMessage, "Loading participant records...");

        const participantsQuery = query(
            collection(db, "participants"),
            orderBy("createdAt", "desc")
        );

        const snapshot = await getDocs(participantsQuery);

        participants = snapshot.docs.map(documentSnapshot => ({
            id: documentSnapshot.id,
            ...documentSnapshot.data()
        }));

        totalParticipants.textContent = participants.length;

        populateDepartmentFilter();
        renderParticipants();

        showMessage(
            dashboardMessage,
            "Participant records loaded.",
            "success"
        );

    } catch (error) {
        console.error("Loading participants error:", error);

        showMessage(
            dashboardMessage,
            "Unable to load participants. Check your Firebase administrator permissions and security rules.",
            "error"
        );
    }
}


/* =========================================
   COURSE PROGRAM FILTER
========================================= */

function populateDepartmentFilter() {
    const currentValue = departmentFilter.value;

    const coursePrograms = [
        ...new Set(
            participants
                .map(person => person.department)
                .filter(Boolean)
        )
    ].sort();

    departmentFilter.innerHTML =
        '<option value="">All Course Programs</option>';

    coursePrograms.forEach(courseProgram => {
        const option = document.createElement("option");

        option.value = courseProgram;
        option.textContent = courseProgram;

        departmentFilter.appendChild(option);
    });

    if (coursePrograms.includes(currentValue)) {
        departmentFilter.value = currentValue;
    }
}


/* =========================================
   SEARCH AND FILTER PARTICIPANTS
========================================= */

function getFilteredParticipants() {
    const searchValue = participantSearch.value.trim().toLowerCase();
    const courseProgramValue = departmentFilter.value;

    return participants.filter(person => {
        const matchesStudentId =
            person.studentId.toLowerCase().includes(searchValue);

        const matchesCourseProgram =
            !courseProgramValue ||
            person.department === courseProgramValue;

        return matchesStudentId && matchesCourseProgram;
    });
}


/* =========================================
   DISPLAY PARTICIPANTS
========================================= */

function renderParticipants() {
    const filtered = getFilteredParticipants();

    if (filtered.length === 0) {
        participantTableBody.innerHTML = `
            <tr>
                <td colspan="5">No matching participants found.</td>
            </tr>
        `;
        return;
    }

    participantTableBody.innerHTML = filtered.map(person => `
        <tr>
            <td>${escapeHTML(person.studentId)}</td>
            <td>${escapeHTML(person.fullName)}</td>
            <td>${escapeHTML(person.email)}</td>
            <td>${escapeHTML(person.department)}</td>
            <td>
                <button class="table-action"
                    data-action="view"
                    data-id="${escapeHTML(person.id)}">
                    VIEW
                </button>

                <button class="table-action"
                    data-action="edit"
                    data-id="${escapeHTML(person.id)}">
                    EDIT
                </button>

                <button class="table-action delete"
                    data-action="delete"
                    data-id="${escapeHTML(person.id)}">
                    DELETE
                </button>
            </td>
        </tr>
    `).join("");
}

participantSearch?.addEventListener("input", renderParticipants);
departmentFilter?.addEventListener("change", renderParticipants);

document.getElementById("refreshButton")?.addEventListener(
    "click",
    loadParticipants
);


/* =========================================
   VIEW PARTICIPANT DETAILS
========================================= */

const participantModal = document.getElementById("participantModal");
const participantDetails = document.getElementById("participantDetails");
const modalTitle = document.getElementById("modalTitle");
const editParticipantForm = document.getElementById("editParticipantForm");

function showParticipantDetails(person) {
    modalTitle.textContent = "Participant Details";
    editParticipantForm.hidden = true;

    participantDetails.hidden = false;

    participantDetails.innerHTML = `
        <div class="detail-row">
            <span>Full Name</span>
            <strong>${escapeHTML(person.fullName)}</strong>
        </div>

        <div class="detail-row">
            <span>Student ID</span>
            <strong>${escapeHTML(person.studentId)}</strong>
        </div>

        <div class="detail-row">
            <span>Institutional Email</span>
            <strong>${escapeHTML(person.email)}</strong>
        </div>

        <div class="detail-row">
            <span>Course Program</span>
            <strong>${escapeHTML(person.department)}</strong>
        </div>

        <div class="detail-row">
            <span>Registration Date</span>
            <strong>${escapeHTML(formatDate(person.createdAt))}</strong>
        </div>
    `;

    participantModal.hidden = false;
}


/* =========================================
   EDIT PARTICIPANT
========================================= */

function openEditForm(person) {
    selectedParticipantId = person.id;

    modalTitle.textContent = "Edit Participant";

    participantDetails.hidden = true;
    editParticipantForm.hidden = false;

    document.getElementById("editFullName").value = person.fullName;
    document.getElementById("editStudentId").value = person.studentId;
    document.getElementById("editEmail").value = person.email;

    const editDepartment = document.getElementById("editDepartment");

    // Preserve an existing value even if it is no longer in the dropdown.
    if (
        ![...editDepartment.options].some(
            option => option.value === person.department
        )
    ) {
        const option = document.createElement("option");

        option.value = person.department;
        option.textContent = person.department;

        editDepartment.appendChild(option);
    }

    editDepartment.value = person.department;

    participantModal.hidden = false;
}

editParticipantForm?.addEventListener("submit", async event => {
    event.preventDefault();

    if (!selectedParticipantId) return;

    const fullName = document.getElementById("editFullName").value.trim();
    const department = document.getElementById("editDepartment").value;

    if (!fullName || !department) {
        alert("Please complete all required fields.");
        return;
    }

    try {
        await updateDoc(
            doc(db, "participants", selectedParticipantId),
            {
                fullName,
                department
            }
        );

        participantModal.hidden = true;

        showMessage(
            dashboardMessage,
            "Participant information updated successfully.",
            "success"
        );

        await loadParticipants();

    } catch (error) {
        console.error("Update error:", error);
        alert("Unable to update participant information.");
    }
});


/* =========================================
   DELETE PARTICIPANT
========================================= */

async function deleteParticipant(studentId) {
    const person = participants.find(item => item.id === studentId);

    if (!person) return;

    const confirmed = confirm(
        `Are you sure you want to delete the registration of ${person.fullName} (${person.studentId})? This cannot be undone.`
    );

    if (!confirmed) return;

    try {
        await deleteDoc(doc(db, "participants", studentId));

        showMessage(
            dashboardMessage,
            "Participant registration deleted successfully.",
            "success"
        );

        await loadParticipants();

    } catch (error) {
        console.error("Delete error:", error);

        showMessage(
            dashboardMessage,
            "Unable to delete this registration.",
            "error"
        );
    }
}


/* =========================================
   TABLE ACTION BUTTONS
========================================= */

participantTableBody?.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const action = button.dataset.action;
    const studentId = button.dataset.id;

    const person = participants.find(item => item.id === studentId);

    if (!person) return;

    if (action === "view") {
        showParticipantDetails(person);
    }

    if (action === "edit") {
        openEditForm(person);
    }

    if (action === "delete") {
        deleteParticipant(studentId);
    }
});

document.getElementById("closeModal")?.addEventListener("click", () => {
    participantModal.hidden = true;
});

participantModal?.addEventListener("click", event => {
    if (event.target === participantModal) {
        participantModal.hidden = true;
    }
});


/* =========================================
   EXPORT PARTICIPANTS TO CSV
========================================= */

function exportParticipantsCSV() {
    const records = getFilteredParticipants();

    if (records.length === 0) {
        alert("There are no participant records to export.");
        return;
    }

    const headers = [
        "Student ID",
        "Full Name",
        "Institutional Email",
        "Course Program",
        "Registration Date"
    ];

    const rows = records.map(person => [
        person.studentId,
        person.fullName,
        person.email,
        person.department,
        formatDate(person.createdAt)
    ]);

    const csvContent = [headers, ...rows]
        .map(row =>
            row.map(value =>
                `"${String(value ?? "").replace(/"/g, '""')}"`
            ).join(",")
        )
        .join("\r\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    downloadFile(blob, "RTU_Campus_Concert_Participants.csv");
}


/* =========================================
   EXPORT PARTICIPANTS TO EXCEL
========================================= */

function exportParticipantsExcel() {
    const records = getFilteredParticipants();

    if (records.length === 0) {
        alert("There are no participant records to export.");
        return;
    }

    if (!window.XLSX) {
        alert("The Excel library could not load. Check your internet connection.");
        return;
    }

    const excelData = records.map(person => ({
        "Student ID": person.studentId,
        "Full Name": person.fullName,
        "Institutional Email": person.email,
        "Course Program": person.department,
        "Registration Date": formatDate(person.createdAt)
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        "Participants"
    );

    XLSX.writeFile(
        workbook,
        "RTU_Campus_Concert_Participants.xlsx"
    );
}


/* =========================================
   FILE DOWNLOAD HELPER
========================================= */

function downloadFile(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}

document.getElementById("exportCsvButton")?.addEventListener(
    "click",
    exportParticipantsCSV
);

document.getElementById("exportExcelButton")?.addEventListener(
    "click",
    exportParticipantsExcel
);
