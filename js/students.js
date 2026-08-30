// =====================================
// SSMS Version 1.0 - Student Management System
// =====================================

console.log("✅ students.js Loaded");

// =====================================
// Global Variables
// =====================================

let students = [];
let editingIndex = null;
let importHistory = [];

let currentFilter = {
    searchTerm: "",
    class: "All Classes"
};

let currentStudentPhoto = "";

// =====================================
// Initialization
// =====================================

document.addEventListener("DOMContentLoaded", () => {
    loadStudentsFromStorage();
    loadImportHistory();
    initializeEventListeners();
    renderStudentTable();
    updateStats();
});

// =====================================
// Event Listeners
// =====================================

function initializeEventListeners() {
    console.log("🔄 Initializing Event Listeners...");

    initializePhotoModule();

    document.getElementById("saveStudentBtn")?.addEventListener("click", handleSaveStudent);
    document.getElementById("exportBtn")?.addEventListener("click", exportStudentsToExcel);

    const importBtn = document.getElementById("importBtn");
    const importFile = document.getElementById("importFile");
    if (importBtn && importFile) {
        importBtn.addEventListener("click", () => importFile.click());
        importFile.addEventListener("change", handleImportFile);
    }

    document.getElementById("studentSearch")?.addEventListener("input", (e) => {
        currentFilter.searchTerm = e.target.value.toLowerCase().trim();
        applyFilters();
    });

    document.getElementById("classFilter")?.addEventListener("change", (e) => {
        currentFilter.class = e.target.value;
        applyFilters();
    });

    console.log("✅ Event Listeners Initialized");
}

// =====================================
// Student Photo Module
// =====================================

function initializePhotoModule() {
    console.log("📸 Initializing Photo Module...");

    const browseBtn = document.getElementById("browsePhotoBtn");
    const photoInput = document.getElementById("studentPhoto");
    const removeBtn = document.getElementById("removePhotoBtn");

    if (!browseBtn || !photoInput) {
        console.warn("Photo module elements not found!");
        return;
    }

    browseBtn.addEventListener("click", () => photoInput.click());
    photoInput.addEventListener("change", handlePhotoSelection);
    if (removeBtn) removeBtn.addEventListener("click", removePhoto);

    console.log("✅ Photo Module initialized!");
}

function handlePhotoSelection(event) {
    const file = event.target.files[0];
    if (!file) return;

    console.log("📸 Selected:", file.name);

    const reader = new FileReader();
    reader.onload = function (e) {
        currentStudentPhoto = e.target.result;

        const preview = document.getElementById("photoPreview");
        if (preview) preview.src = currentStudentPhoto;

        const status = document.getElementById("photoStatus");
        if (status) {
            status.textContent = "Photo Selected";
            status.className = "badge bg-success";
        }

        const fileName = document.getElementById("photoFileName");
        if (fileName) fileName.textContent = file.name;

        const fileSize = document.getElementById("photoFileSize");
        if (fileSize) fileSize.textContent = (file.size / 1024).toFixed(2) + " KB";

        const format = document.getElementById("photoFormat");
        if (format) format.textContent = file.type.replace("image/", "").toUpperCase();

        const img = new Image();
        img.onload = function () {
            const resolution = document.getElementById("photoResolution");
            if (resolution) resolution.textContent = img.width + " × " + img.height;
        };
        img.src = currentStudentPhoto;
    };
    reader.readAsDataURL(file);
}

function removePhoto() {
    if (!confirm("Remove selected photo?")) return;

    currentStudentPhoto = "";
    resetPhotoPreview();

    if (editingIndex !== null) {
        students[editingIndex].studentPhoto = "";
    }

    console.log("🗑️ Photo removed");
}





// =======================================
// Export Photo Module Download in Zip File
// =======================================

document.addEventListener("DOMContentLoaded", function () {
    const exportBtn = document.getElementById("exportPhotosBtn");

    if (exportBtn) {
        exportBtn.addEventListener("click", exportStudentPhotos);
    }
});

async function exportStudentPhotos() {
    const exportBtn = document.getElementById("exportPhotosBtn");

    // Select all images inside tables or cards
    const imageElements = document.querySelectorAll("table img, .student-card img");

    if (imageElements.length === 0) {
        alert("No student photos found on the page to export.");
        return;
    }

    try {
        exportBtn.disabled = true;
        exportBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Exporting...`;

        const zip = new JSZip();
        const folder = zip.folder("Student_Photos");
        let exportedCount = 0;
        
        // Track used filenames to prevent JSZip from overwriting duplicate names
        const usedFilenames = new Set();

        for (let i = 0; i < imageElements.length; i++) {
            const imgEl = imageElements[i];
            const imageUrl = imgEl.src;

            // Skip empty or invalid URLs
            if (!imageUrl || imageUrl.endsWith("#") || imageUrl.trim() === "") {
                continue;
            }

            // Default avatar check
            const defaultAvatarPatterns = [
                "avatar",
                "default",
                "placeholder",
                "no-image",
                "profile-default",
                "empty-profile"
            ];

            let isDefaultAvatar = false;
            for (let pattern of defaultAvatarPatterns) {
                if (imageUrl.toLowerCase().includes(pattern.toLowerCase())) {
                    isDefaultAvatar = true;
                    break;
                }
            }

            if (isDefaultAvatar) {
                console.log(`⏭️ Skipping default avatar: ${imageUrl}`);
                continue;
            }

            // Base64 image check
            if (imageUrl.startsWith("data:image")) {
                if (imageUrl.includes("avatar") || imageUrl.includes("default")) {
                    console.log(`⏭️ Skipping default avatar (data URI)`);
                    continue;
                }
            }

            // Extract student name or fallback
            const rawName = imgEl.getAttribute("alt") || 
                            imgEl.getAttribute("data-name") || 
                            imgEl.getAttribute("data-student") || 
                            `student_${i + 1}`;
            
            // Format valid string name
            let baseFileName = rawName.trim().replace(/[^a-z0-9]/gi, '_').toLowerCase();
            if (!baseFileName) baseFileName = `student_${i + 1}`;

            // Create unique filename to stop overwrite issues
            let sanitizedFileName = `${baseFileName}.jpg`;
            let counter = 1;
            while (usedFilenames.has(sanitizedFileName)) {
                sanitizedFileName = `${baseFileName}_${counter}.jpg`;
                counter++;
            }
            usedFilenames.add(sanitizedFileName);

            try {
                // Fetch image stream
                const response = await fetch(imageUrl, {
                    mode: 'cors',
                    credentials: 'omit'
                });
                
                if (!response.ok) {
                    console.warn(`❌ Failed to fetch: ${imageUrl}`);
                    continue;
                }

                const blob = await response.blob();

                // Skip unreadable tiny zero-byte responses (reduced threshold to 500 bytes)
                if (blob.size < 500) { 
                    console.log(`⏭️ Skipping empty or broken file: ${blob.size} bytes`);
                    continue;
                }

                // Append image to ZIP folder
                folder.file(sanitizedFileName, blob);
                exportedCount++;
                console.log(`✅ Exported: ${sanitizedFileName} (${blob.size} bytes)`);

            } catch (fetchError) {
                console.warn(`⚠️ Error fetching ${imageUrl}:`, fetchError);
                continue;
            }
        }

        if (exportedCount === 0) {
            alert("❌ No valid student photos found. All images were skipped or empty.");
            return;
        }

        // Generate download archive
        const content = await zip.generateAsync({ type: "blob" });
        saveAs(content, "student_photos.zip");
        
        alert(`✅ Successfully exported ${exportedCount} student photos!`);

    } catch (error) {
        console.error("Error exporting photos:", error);
        alert("An error occurred while building the ZIP file.");
    } finally {
        exportBtn.disabled = false;
        exportBtn.innerHTML = `<i class="fa-solid fa-images"></i> Export Photos`;
    }
}


// =====================================
// Handle Save / Update
// =====================================

function handleSaveStudent(e) {
    e.preventDefault();
    editingIndex === null ? saveStudent() : updateStudent();
}

// =====================================
// Get Student Form Data
// =====================================

function getStudentFormData() {
    return {
        studentName: document.getElementById("studentName").value.trim(),
        fatherName: document.getElementById("fatherName").value.trim(),
        studentRoll: document.getElementById("studentRoll").value.trim(),
        studentClass: document.getElementById("studentClass").value,
        studentSection: document.getElementById("studentSection").value,
        studentPhone: document.getElementById("studentPhone").value.trim(),
        studentGender: document.getElementById("studentGender").value,
        studentDOB: document.getElementById("studentDOB").value,
        studentAddress: document.getElementById("studentAddress").value.trim(),
        studentPhoto: currentStudentPhoto || "../images/avatar.png",
        status: "Active"
    };
}

// =====================================
// Save Student
// =====================================

function saveStudent() {
    const student = getStudentFormData();
    const error = validateStudent(student);
    if (error) {
        showAlert(error, "error");
        return;
    }
    students.push(student);
    saveAndRefresh();
    showAlert("✅ Student saved successfully!", "success");
    closeStudentModal();
    resetFormAndPhoto();
    resetSaveButton();
}

// =====================================
// Update Student
// =====================================

function updateStudent() {
    const student = getStudentFormData();
    console.log("📝 Form Data:", student);

    const error = validateStudent(student);
    console.log("🔍 Validation Result:", error);

    if (error) {
        showAlert(error, "error");
        return;
    }

    console.log("📸 Current Photo:", currentStudentPhoto);

    // Preserve / Update Student Photo
    student.studentPhoto = currentStudentPhoto || students[editingIndex].studentPhoto || "../images/avatar.png";

    // Update Existing Student
    students[editingIndex] = student;
    console.log("✅ Student updated:", students[editingIndex]);

    // Reset Editing Mode
    editingIndex = null;

    // Save & Refresh
    saveAndRefresh();
    showAlert("✅ Student updated successfully!", "success");
    closeStudentModal();
    resetFormAndPhoto();
    resetSaveButton();
}

// =====================================
// Delete Student
// =====================================

function deleteStudent(index) {
    if (!confirm("⚠️ Are you sure you want to delete this student?")) return;
    students.splice(index, 1);
    saveAndRefresh();
    showAlert("🗑️ Student deleted successfully!", "success");
}

// =====================================
// Edit Student
// =====================================

function editStudent(index) {
    console.log("✏️ Edit clicked. Index:", index);
    console.log("👤 Student:", students[index]);

    const student = students[index];
    if (!student) return console.error("❌ Student not found");

    const fields = ["studentName", "fatherName", "studentRoll", "studentClass", 
                    "studentSection", "studentPhone", "studentGender", "studentDOB", "studentAddress"];
    fields.forEach(f => document.getElementById(f).value = student[f] || "");

    // Load existing photo
    if (student.studentPhoto && student.studentPhoto !== "../images/avatar.png") {
        const preview = document.getElementById("photoPreview");
        if (preview) preview.src = student.studentPhoto;
        
        const status = document.getElementById("photoStatus");
        if (status) {
            status.textContent = "Photo Loaded";
            status.className = "badge bg-success";
        }
        currentStudentPhoto = student.studentPhoto;
    } else {
        resetPhotoPreview();
        currentStudentPhoto = "";
    }

    editingIndex = index;
    const saveBtn = document.getElementById("saveStudentBtn");
    saveBtn.textContent = "✏️ Update Student";
    saveBtn.className = "btn btn-primary";

    new bootstrap.Modal(document.getElementById("addStudentModal")).show();
}

// =====================================
// Reset Functions
// =====================================

function resetPhotoPreview() {
    const preview = document.getElementById("photoPreview");
    if (preview) preview.src = "../images/avatar.png";
    
    const status = document.getElementById("photoStatus");
    if (status) {
        status.textContent = "No Photo";
        status.className = "badge bg-secondary";
    }
    
    ["photoFileName", "photoFileSize", "photoResolution", "photoFormat"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = "-";
    });
    
    const photoInput = document.getElementById("studentPhoto");
    if (photoInput) photoInput.value = "";
}

function resetFormAndPhoto() {
    document.getElementById("studentForm").reset();
    resetPhotoPreview();
    currentStudentPhoto = "";
}

function resetSaveButton() {
    const btn = document.getElementById("saveStudentBtn");
    if (btn) {
        btn.textContent = "💾 Save Student";
        btn.className = "btn btn-success";
    }
}

// =====================================
// Import Function
// =====================================

function handleImportFile(event) {
    const file = event.target.files[0];
    if (!file) return;

    const overwrite = document.getElementById("overwriteDuplicates").checked;

    if (overwrite && !confirm("⚠️ OVERWRITE mode is enabled.\n\nExisting students having the same Roll Number will be UPDATED.\nNew students will be ADDED.\n\nDo you want to continue?")) {
        event.target.value = "";
        return;
    }

    const startTime = performance.now();
    const reader = new FileReader();

    reader.onload = function (e) {
        try {
            const lines = e.target.result.trim().split("\n");
            if (lines.length < 2) {
                showAlert("CSV file is empty.", "error");
                event.target.value = "";
                return;
            }

            let imported = 0, updated = 0, duplicates = 0, errors = 0;

            for (let i = 1; i < lines.length; i++) {
                try {
                    const values = parseCSVLine(lines[i]);
                    if (values.length < 9) continue;

                    const student = {
                        studentRoll: values[0].trim(),
                        studentName: values[1].trim(),
                        fatherName: values[2].trim(),
                        studentClass: values[3].trim(),
                        studentSection: values[4].trim(),
                        studentPhone: values[5].trim(),
                        studentGender: values[6].trim(),
                        studentDOB: values[7].trim(),
                        studentAddress: values[8].trim(),
                        studentPhoto: "../images/avatar.png",
                        status: "Active"
                    };

                    if (!student.studentRoll || !student.studentName) {
                        errors++;
                        continue;
                    }

                    const index = students.findIndex(s => s.studentRoll === student.studentRoll);

                    if (index >= 0) {
                        if (overwrite) {
                            student.studentPhoto = students[index].studentPhoto || "../images/avatar.png";
                            students[index] = student;
                            updated++;
                        } else {
                            duplicates++;
                        }
                    } else {
                        students.push(student);
                        imported++;
                    }
                } catch {
                    errors++;
                }
            }

            saveStudentsToStorage();
            applyFilters();
            updateStats();

            const totalTime = ((performance.now() - startTime) / 1000).toFixed(2);

            importHistory.unshift({
                date: new Date().toLocaleString(),
                fileName: file.name,
                imported,
                updated,
                duplicates,
                errors,
                mode: overwrite ? "Overwrite" : "Skip"
            });

            saveImportHistory();
            showImportSummary({ imported, updated, duplicates, errors, fileName: file.name, time: totalTime });
            event.target.value = "";
        } catch (err) {
            showAlert(err.message, "error");
            event.target.value = "";
        }
    };

    reader.onerror = function () {
        showAlert("Unable to read file.", "error");
    };

    reader.readAsText(file);
}

// =====================================
// Export Function
// =====================================

function exportStudentsToExcel() {
    const studentsToExport = getFilteredStudents();
    if (studentsToExport.length === 0) {
        return showAlert("⚠️ No students to export!", "warning");
    }

    let csv = "\uFEFF";
    csv += "Roll No,Student Name,Father Name,Class,Section,Phone,Gender,Date of Birth,Address\n";

    studentsToExport.forEach(s => {
        const row = [s.studentRoll, s.studentName, s.fatherName, s.studentClass,
            s.studentSection, s.studentPhone, s.studentGender, s.studentDOB, s.studentAddress]
            .map(v => v || "");

        const escaped = row.map(f => {
            if (typeof f === 'string' && (f.includes(',') || f.includes('"') || f.includes('\n'))) {
                return `"${f.replace(/"/g, '""')}"`;
            }
            return f;
        });
        csv += escaped.join(",") + "\n";
    });

    try {
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        const date = new Date().toISOString().split('T')[0];
        link.href = url;
        link.download = `SSMS_Students_${date}.csv`;
        link.click();
        URL.revokeObjectURL(url);
        showAlert(`✅ Exported ${studentsToExport.length} student(s)!`, "success");
    } catch (error) {
        showAlert("❌ Export error: " + error.message, "error");
    }
}

// =====================================
// Helper Functions
// =====================================

function parseCSVLine(line) {
    const result = [];
    let current = "", inQuotes = false;
    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') inQuotes = !inQuotes;
        else if (char === ',' && !inQuotes) {
            result.push(current.trim());
            current = "";
        } else current += char;
    }
    result.push(current.trim());
    return result;
}

function getFilteredStudents() {
    let filtered = [...students];
    if (currentFilter.class !== "All Classes") {
        filtered = filtered.filter(s => s.studentClass === currentFilter.class);
    }
    if (currentFilter.searchTerm) {
        const term = currentFilter.searchTerm;
        filtered = filtered.filter(s =>
            s.studentName?.toLowerCase().includes(term) ||
            s.fatherName?.toLowerCase().includes(term) ||
            s.studentRoll?.toLowerCase().includes(term) ||
            s.studentClass?.toLowerCase().includes(term) ||
            s.studentPhone?.includes(term)
        );
    }
    return filtered;
}

function applyFilters() {
    renderStudentTable(getFilteredStudents());
    updateStats();
}

function saveAndRefresh() {
    saveStudentsToStorage();
    applyFilters();
    updateStats();
}

// =====================================
// Validation Functions
// =====================================

function validateStudent(student) {
    if (!student.studentName.trim()) return "Please enter Student Name.";
    if (!student.fatherName.trim()) return "Please enter Father Name.";
    if (!student.studentRoll.trim()) return "Please enter Roll Number.";
    if (!student.studentClass) return "Please select Class.";
    if (!student.studentSection) return "Please select Section.";
    if (!student.studentPhone.trim()) return "Please enter Phone Number.";
    if (!/^03\d{9}$/.test(student.studentPhone)) return "Please enter a valid Pakistani Mobile Number.";
    if (!student.studentGender) return "Please select Gender.";
    if (!student.studentDOB) return "Please select Date of Birth.";
    if (!student.studentAddress.trim()) return "Please enter Address.";
    return null;
}

// =====================================
// Render Student Table
// =====================================

function renderStudentTable(list = students) {
    const tbody = document.getElementById("studentTableBody");
    if (!tbody) return;

    tbody.innerHTML = "";

    if (list.length === 0) {
        tbody.innerHTML = `
        <tr>
            <td colspan="8" class="text-center py-5">
                <i class="fa-solid fa-user-graduate fa-3x text-secondary mb-3"></i>
                <h5>No Student Records Found</h5>
                <p class="text-muted">Click <strong>Add Student</strong> to create your first student.</p>
            </td>
        </tr>`;
        return;
    }

    list.forEach(student => {
        const index = students.indexOf(student);
        tbody.innerHTML += `
        <tr>
            <td><strong>${student.studentRoll}</strong></td>
            <td>
                <img src="${student.studentPhoto || '../images/avatar.png'}" 
                     width="45" height="45" 
                     class="rounded-circle border" 
                     style="object-fit:cover;" 
                     onerror="this.src='../images/avatar.png'">
            </td>
            <td>${student.studentName}</td>
            <td><span class="badge bg-info">${student.studentClass}</span></td>
            <td>${student.studentSection}</td>
            <td>${student.studentPhone}</td>
            <td><span class="badge bg-success">${student.status || "Active"}</span></td>
            <td>
                <button class="btn btn-sm btn-info me-1" onclick="viewStudentProfile(${index})" title="View Student Profile">
                    <i class="fa-solid fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-primary me-1" onclick="editStudent(${index})" title="Edit Student">
                    <i class="fa-solid fa-pen"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteStudent(${index})" title="Delete Student">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        </tr>`;
    });
}

// =====================================
// Update Dashboard Statistics
// =====================================

function updateStats() {
    const stats = document.querySelectorAll(".stat-card .stat-number");
    if (stats.length < 3) return;

    stats[0].textContent = students.length;
    stats[1].textContent = new Set(students.map(student => student.studentClass)).size;
    stats[2].textContent = students.filter(student => student.status === "Active").length;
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

    const alertType = { success: "alert-success", error: "alert-danger", warning: "alert-warning", info: "alert-info" };

    container.innerHTML = `
        <div class="alert ${alertType[type] || alertType.info} alert-dismissible fade show">
            ${message.replace(/\n/g, "<br>")}
            <button class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;

    setTimeout(() => {
        const alertBox = container.querySelector(".alert");
        if (!alertBox) return;
        alertBox.classList.remove("show");
        setTimeout(() => alertBox.remove(), 300);
    }, 5000);
}

// =====================================
// Close Student Modal
// =====================================

function closeStudentModal() {
    const modal = bootstrap.Modal.getInstance(document.getElementById("addStudentModal"));
    if (modal) modal.hide();
}

// =====================================
// Local Storage
// =====================================

function saveStudentsToStorage() {
    localStorage.setItem("ssmsStudents", JSON.stringify(students));
}

function loadStudentsFromStorage() {
    const data = localStorage.getItem("ssmsStudents");
    students = data ? JSON.parse(data) : [];
}

// =====================================
// Import History
// =====================================

function saveImportHistory() {
    localStorage.setItem("ssmsImportHistory", JSON.stringify(importHistory));
}

function loadImportHistory() {
    const data = localStorage.getItem("ssmsImportHistory");
    importHistory = data ? JSON.parse(data) : [];
}

// =====================================
// Import Summary
// =====================================

function showImportSummary(data) {
    const modal = document.getElementById("importSummaryModal");
    if (!modal) return;

    document.getElementById("summaryImported").textContent = data.imported;
    document.getElementById("summaryUpdated").textContent = data.updated;
    document.getElementById("summaryDuplicates").textContent = data.duplicates;
    document.getElementById("summaryErrors").textContent = data.errors;
    document.getElementById("summaryFile").textContent = data.fileName;
    document.getElementById("summaryTime").textContent = data.time + " sec";

    const header = modal.querySelector(".modal-header");
    header.className = "modal-header";
    if (data.imported || data.updated) {
        header.classList.add("bg-success", "text-white");
    } else if (data.duplicates) {
        header.classList.add("bg-warning");
    } else {
        header.classList.add("bg-danger", "text-white");
    }

    new bootstrap.Modal(modal).show();
}

// =====================================
// View Student Profile
// =====================================

function viewStudentProfile(index) {
    if (index < 0 || index >= students.length || !students[index]) {
        console.error("❌ Invalid Student Index:", index);
        return;
    }

    const selectedStudent = students[index];
    console.log("👤 Opening Student Profile:", selectedStudent);

    localStorage.setItem("selectedStudent", JSON.stringify(selectedStudent));
    window.location.href = `student-profile.html?index=${index}`;
}

// =====================================
// Global Functions
// =====================================

window.exportStudentsToExcel = exportStudentsToExcel;
window.editStudent = editStudent;
window.deleteStudent = deleteStudent;
window.applyFilters = applyFilters;
window.viewStudentProfile = viewStudentProfile;