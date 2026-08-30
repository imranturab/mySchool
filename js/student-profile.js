// =====================================
// SSMS Version 1.0
// Student Profile Module
// =====================================

console.log("✅ student-profile.js Loaded");

// =====================================
// Global Variables
// =====================================

let students = [];
let currentStudent = null;
let editingIndex = null;

// =====================================
// Initialization
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    console.log("🔄 Loading Student Profile...");

    loadStudentsFromStorage();

    loadStudentProfile();

    initializeProfileButtons();

});

// =====================================
// Initialize Event Listeners
// =====================================

function initializeEventListeners() {
    console.log("🔄 Initializing Event Listeners...");

    // Edit Button
    const editBtn = document.getElementById("editProfileBtn");
    if (editBtn) {
        editBtn.addEventListener("click", function(e) {
            e.preventDefault();
            console.log("✏️ Edit button clicked!");
            enableEditMode();
        });
    } else {
        console.warn("⚠️ Edit button not found!");
    }

    // Save Button
    const saveBtn = document.getElementById("saveProfileBtn");
    if (saveBtn) {
        saveBtn.addEventListener("click", function(e) {
            e.preventDefault();
            console.log("💾 Save button clicked!");
            saveStudentProfile();
        });
    } else {
        console.warn("⚠️ Save button not found!");
    }

    // Cancel Button
    const cancelBtn = document.getElementById("cancelEditBtn");
    if (cancelBtn) {
        cancelBtn.addEventListener("click", function(e) {
            e.preventDefault();
            console.log("❌ Cancel button clicked!");
            cancelEditMode();
        });
    } else {
        console.warn("⚠️ Cancel button not found!");
    }

    // Back Button
    const backBtn = document.getElementById("backToStudentsBtn");
    if (backBtn) {
        backBtn.addEventListener("click", function(e) {
            e.preventDefault();
            goBackToStudents();
        });
    }

    // Photo Upload
    const uploadBtn = document.getElementById("uploadPhotoBtn");
    const photoInput = document.getElementById("profilePhotoInput");
    if (uploadBtn && photoInput) {
        uploadBtn.addEventListener("click", function() {
            photoInput.click();
        });
        photoInput.addEventListener("change", handleProfilePhotoUpload);
    }

    console.log("✅ Event Listeners initialized!");
}

// =====================================
// Load Students From Local Storage
// =====================================

function loadStudentsFromStorage() {
    try {
        const data = localStorage.getItem("ssmsStudents");
        students = data ? JSON.parse(data) : [];
        console.log(`📂 Loaded ${students.length} student(s)`);
    } catch (error) {
        console.error("❌ Error loading students:", error);
        students = [];
    }
}

// =====================================
// Load Selected Student Profile
// =====================================

function loadStudentProfile() {
    console.log("🔎 Loading selected student profile...");

    try {
        const selectedData = localStorage.getItem("selectedStudent");
        
        if (!selectedData) {
            showProfileMessage(
                "No Student Selected",
                "Please return to Student Management and select a student."
            );
            return;
        }

        currentStudent = JSON.parse(selectedData);
        console.log("👤 Selected Student:", currentStudent);

        if (!currentStudent) {
            showProfileMessage(
                "Student Not Found",
                "The selected student record could not be loaded."
            );
            return;
        }

        renderStudentProfile(currentStudent);

    } catch (error) {
        console.error("❌ Error loading selected student:", error);
        showProfileMessage(
            "Profile Loading Error",
            "Unable to load the selected student profile."
        );
    }
}

// =====================================
// Render Student Profile
// =====================================

function renderStudentProfile(student) {
    if (!student) return;

    console.log("🎨 Rendering profile...");

    // Profile Photo
    const profilePhoto = document.getElementById("profilePhoto");
    if (profilePhoto) {
        profilePhoto.src = student.studentPhoto || "../images/avatar.png";
        profilePhoto.alt = student.studentName || "Student Photo";
    }

    // Profile Header
    setText("profileStudentName", student.studentName);
    setText("profileRollNo", student.studentRoll);
    setText("profileRegistration", student.registrationNo || student.registration || student.studentRegistration);
    setText("profileClass", student.studentClass);
    setText("profileSection", student.studentSection);
    setText("profileSession", student.session || student.academicSession);
    setText("profileStatus", student.status || "Active");

    // Basic Information
    setText("basicStudentName", student.studentName);
    setText("profileFatherName", student.fatherName);
    setText("profileGender", student.studentGender);
    setText("profileDOB", student.studentDOB);
    setText("basicRollNo", student.studentRoll);
    setText("basicClass", student.studentClass);

    // Academic Information
    setText("academicClass", student.studentClass);
    setText("academicSection", student.studentSection);
    setText("academicSession", student.session || student.academicSession);
    setText("academicRollNo", student.studentRoll);
    setText("academicStatus", student.status || "Active");

    // Personal Information
    setText("personalStudentName", student.studentName);
    setText("personalFatherName", student.fatherName);
    setText("personalGender", student.studentGender);
    setText("personalDOB", student.studentDOB);
    setText("profileMotherName", student.motherName || "Not Provided");
    setText("profileBloodGroup", student.bloodGroup || "Not Provided");

    // Contact Information
    setText("profilePhone", student.studentPhone);
    setText("profileAddress", student.studentAddress);

    // Medical Information
    setText("medicalBloodGroup", student.bloodGroup || "Not Provided");
    setText("medicalNotes", student.medicalNotes || "Not Provided");
    setText("emergencyContact", student.emergencyContact || "Not Provided");

    // Library Information
    setText("libraryMember", student.libraryMember || "Not Available");
    setText("libraryCardNo", student.libraryCardNo || "Not Provided");
    setText("booksIssued", student.booksIssued ?? 0);

    // Transport Information
    setText("transportRequired", student.transportRequired || "Not Provided");
    setText("transportRoute", student.transportRoute || "Not Provided");
    setText("transportVehicle", student.transportVehicle || "Not Provided");

    // Documents
    setText("bForm", student.bForm || student.formB || "Not Provided");
    setText("birthCertificate", student.birthCertificate || "Not Provided");
    setText("otherDocuments", student.otherDocuments || "Not Provided");

    // System Information
    setText("systemRecordStatus", student.status || "Active");

    console.log("✅ Student profile rendered successfully.");
}

// =====================================
// Helper: Set Text Content
// =====================================

function setText(id, value, fallback = "N/A") {
    const element = document.getElementById(id);
    if (!element) return;

    element.textContent = (value !== undefined && value !== null && String(value).trim() !== "")
        ? value
        : fallback;
}

// =====================================
// Helper: Set Input Value
// =====================================

function setInputValue(id, value, fallback = "") {
    const element = document.getElementById(id);
    if (!element) return;
    element.value = (value !== undefined && value !== null) ? value : fallback;
}

// =====================================
// Enable Edit Mode - FIXED
// =====================================

function enableEditMode() {
    console.log("✏️ Enabling edit mode...");

    if (!currentStudent) {
        showAlert("No student loaded to edit!", "error");
        return;
    }

    // Hide view sections
    document.querySelectorAll(".view-section").forEach(el => {
        el.style.display = "none";
    });

    // Show edit sections
    document.querySelectorAll(".edit-section").forEach(el => {
        el.style.display = "block";
    });

    // Populate edit fields
    setInputValue("editStudentName", currentStudent.studentName);
    setInputValue("editFatherName", currentStudent.fatherName);
    setInputValue("editRollNo", currentStudent.studentRoll);
    setInputValue("editClass", currentStudent.studentClass);
    setInputValue("editSection", currentStudent.studentSection);
    setInputValue("editPhone", currentStudent.studentPhone);
    setInputValue("editGender", currentStudent.studentGender);
    setInputValue("editDOB", currentStudent.studentDOB);
    setInputValue("editAddress", currentStudent.studentAddress);
    setInputValue("editMotherName", currentStudent.motherName || "");
    setInputValue("editBloodGroup", currentStudent.bloodGroup || "");
    setInputValue("editEmergencyContact", currentStudent.emergencyContact || "");
    setInputValue("editMedicalNotes", currentStudent.medicalNotes || "");
    setInputValue("editLibraryMember", currentStudent.libraryMember || "No");
    setInputValue("editLibraryCardNo", currentStudent.libraryCardNo || "");
    setInputValue("editBooksIssued", currentStudent.booksIssued || 0);
    setInputValue("editTransportRequired", currentStudent.transportRequired || "No");
    setInputValue("editTransportRoute", currentStudent.transportRoute || "");
    setInputValue("editTransportVehicle", currentStudent.transportVehicle || "");
    setInputValue("editBForm", currentStudent.bForm || currentStudent.formB || "");
    setInputValue("editBirthCertificate", currentStudent.birthCertificate || "");
    setInputValue("editOtherDocuments", currentStudent.otherDocuments || "");

    // Show/Hide Buttons
    document.getElementById("editProfileBtn").style.display = "none";
    document.getElementById("saveProfileBtn").style.display = "inline-block";
    document.getElementById("cancelEditBtn").style.display = "inline-block";

    console.log("✅ Edit mode enabled!");
}

// =====================================
// Cancel Edit Mode
// =====================================

function cancelEditMode() {
    console.log("🔙 Cancelling edit mode...");

    // Show view sections
    document.querySelectorAll(".view-section").forEach(el => {
        el.style.display = "block";
    });

    // Hide edit sections
    document.querySelectorAll(".edit-section").forEach(el => {
        el.style.display = "none";
    });

    // Show/Hide Buttons
    document.getElementById("editProfileBtn").style.display = "inline-block";
    document.getElementById("saveProfileBtn").style.display = "none";
    document.getElementById("cancelEditBtn").style.display = "none";

    // Reload original data
    if (currentStudent) {
        renderStudentProfile(currentStudent);
    }

    console.log("✅ Edit mode cancelled!");
}

// =====================================
// Save Student Profile - FIXED
// =====================================

function saveStudentProfile() {
    console.log("💾 Saving student profile...");

    if (!currentStudent) {
        showAlert("No student selected to update!", "error");
        return;
    }

    // Get updated data from edit fields
    const updatedStudent = {
        ...currentStudent,
        studentName: document.getElementById("editStudentName")?.value?.trim() || currentStudent.studentName,
        fatherName: document.getElementById("editFatherName")?.value?.trim() || currentStudent.fatherName,
        studentRoll: document.getElementById("editRollNo")?.value?.trim() || currentStudent.studentRoll,
        studentClass: document.getElementById("editClass")?.value || currentStudent.studentClass,
        studentSection: document.getElementById("editSection")?.value || currentStudent.studentSection,
        studentPhone: document.getElementById("editPhone")?.value?.trim() || currentStudent.studentPhone,
        studentGender: document.getElementById("editGender")?.value || currentStudent.studentGender,
        studentDOB: document.getElementById("editDOB")?.value || currentStudent.studentDOB,
        studentAddress: document.getElementById("editAddress")?.value?.trim() || currentStudent.studentAddress,
        motherName: document.getElementById("editMotherName")?.value?.trim() || currentStudent.motherName,
        bloodGroup: document.getElementById("editBloodGroup")?.value || currentStudent.bloodGroup,
        emergencyContact: document.getElementById("editEmergencyContact")?.value?.trim() || currentStudent.emergencyContact,
        medicalNotes: document.getElementById("editMedicalNotes")?.value?.trim() || currentStudent.medicalNotes,
        libraryMember: document.getElementById("editLibraryMember")?.value || currentStudent.libraryMember,
        libraryCardNo: document.getElementById("editLibraryCardNo")?.value?.trim() || currentStudent.libraryCardNo,
        booksIssued: parseInt(document.getElementById("editBooksIssued")?.value) || currentStudent.booksIssued || 0,
        transportRequired: document.getElementById("editTransportRequired")?.value || currentStudent.transportRequired,
        transportRoute: document.getElementById("editTransportRoute")?.value?.trim() || currentStudent.transportRoute,
        transportVehicle: document.getElementById("editTransportVehicle")?.value?.trim() || currentStudent.transportVehicle,
        bForm: document.getElementById("editBForm")?.value?.trim() || currentStudent.bForm || currentStudent.formB,
        birthCertificate: document.getElementById("editBirthCertificate")?.value?.trim() || currentStudent.birthCertificate,
        otherDocuments: document.getElementById("editOtherDocuments")?.value?.trim() || currentStudent.otherDocuments,
        status: currentStudent.status || "Active",
        studentPhoto: currentStudent.studentPhoto || "../images/avatar.png"
    };

    // Find and update student in main array
    const index = students.findIndex(s => s.studentRoll === currentStudent.studentRoll);
    
    if (index !== -1) {
        students[index] = updatedStudent;
        saveStudentsToStorage();
        
        // Update current student
        currentStudent = updatedStudent;
        
        // Update localStorage selection
        localStorage.setItem("selectedStudent", JSON.stringify(updatedStudent));
        
        console.log("✅ Student updated successfully:", updatedStudent);
        
        // Exit edit mode and refresh view
        cancelEditMode();
        renderStudentProfile(updatedStudent);
        
        showAlert("✅ Student profile updated successfully!", "success");
    } else {
        console.error("❌ Student not found in main array!");
        showAlert("❌ Error: Student not found in database!", "error");
    }
}

// =====================================
// Handle Profile Photo Upload
// =====================================

function handleProfilePhotoUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        const photoData = e.target.result;
        
        const profilePhoto = document.getElementById("profilePhoto");
        if (profilePhoto) {
            profilePhoto.src = photoData;
        }
        
        if (currentStudent) {
            currentStudent.studentPhoto = photoData;
        }
        
        console.log("📸 Profile photo updated!");
        showAlert("✅ Photo uploaded successfully!", "success");
    };
    reader.readAsDataURL(file);
}

// =====================================
// Save Students to Local Storage
// =====================================

function saveStudentsToStorage() {
    try {
        localStorage.setItem("ssmsStudents", JSON.stringify(students));
        console.log("💾 Students saved to localStorage");
    } catch (error) {
        console.error("❌ Error saving students:", error);
    }
}

// =====================================
// Profile Error / Information Message
// =====================================

function showProfileMessage(title, message) {
    const container = document.querySelector(".container-fluid");
    if (!container) return;

    container.innerHTML = `
        <div class="container py-5">
            <div class="card shadow-sm border-0">
                <div class="card-body text-center py-5">
                    <i class="fa-solid fa-circle-exclamation fa-3x text-warning mb-3"></i>
                    <h3 class="fw-bold">${title}</h3>
                    <p class="text-muted">${message}</p>
                    <button class="btn btn-success" onclick="goBackToStudents()">
                        <i class="fa-solid fa-arrow-left"></i> Back to Students
                    </button>
                </div>
            </div>
        </div>
    `;
}

// =====================================
// Alert System
// =====================================

function showAlert(message, type = "info") {
    const container = document.getElementById("alertContainer");
    if (!container) {
        alert(message);
        return;
    }

    const colors = {
        success: "alert-success",
        error: "alert-danger",
        warning: "alert-warning",
        info: "alert-info"
    };

    container.innerHTML = `
        <div class="alert ${colors[type] || colors.info} alert-dismissible fade show" role="alert">
            ${message.replace(/\n/g, '<br>')}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;

    setTimeout(() => {
        const alert = container.querySelector(".alert");
        if (alert) {
            alert.classList.remove("show");
            setTimeout(() => alert.remove(), 300);
        }
    }, 5000);
}

// =====================================
// Back to Student Management
// =====================================

function goBackToStudents() {
    window.location.href = "students.html";
}


// =====================================
// Profile Buttons
// =====================================

function initializeProfileButtons() {

    const printBtn =
        document.getElementById("printProfileBtn");

    if (printBtn) {

        printBtn.addEventListener("click", () => {

            console.log("🖨️ Print Profile clicked.");

            window.print();

        });

    }

}

// =====================================
// Global Exports
// =====================================

window.goBackToStudents = goBackToStudents;
window.enableEditMode = enableEditMode;
window.saveStudentProfile = saveStudentProfile;
window.cancelEditMode = cancelEditMode;