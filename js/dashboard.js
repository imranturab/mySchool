// ==========================
// Dashboard JS
// ==========================


// ==========================
// Dashboard Initialization
// ==========================

const today = new Date();

document.getElementById("todayDate").innerHTML =
today.toLocaleDateString();




document.addEventListener("DOMContentLoaded", () => {

    // Date
    const today = document.getElementById("todayDate");
    if (today) {
        today.innerHTML = new Date().toDateString();
    }


// ==========================
// Counter Functions
// ==========================

    animateCounter("studentCount", 1250);
    animateCounter("teacherCount", 38);
    animateCounter("classCount", 16);
    animateCounter("subjectCount", 52);

    
    
    

// ==========================
// Charts
// ==========================

    loadCharts();

});

function animateCounter(id, endValue) {

    let count = 0;

    const counter = document.getElementById(id);

    if (!counter) return;

    const interval = setInterval(() => {

        count++;

        counter.innerHTML = count;

        if (count >= endValue) {
            clearInterval(interval);
        }

    }, 15);

}

function loadCharts() {

    // Student Chart
    const studentChart = document.getElementById("studentChart");

    if (studentChart) {

        new Chart(studentChart, {

            type: "bar",

            data: {

                labels: ["Class 6", "Class 7", "Class 8", "Class 9", "Class 10"],

                datasets: [{
                    label: "Students",
                    data: [220, 250, 235, 280, 265],
                    backgroundColor: "#1d4d3a",
                    borderRadius: 8
                }]

            },

            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }

        });

    }

    // Attendance Chart
    const attendanceChart = document.getElementById("attendanceChart");

    if (attendanceChart) {

        new Chart(attendanceChart, {

            type: "doughnut",

            data: {

                labels: ["Present", "Absent"],

                datasets: [{
                    data: [92, 8],
                    backgroundColor: [
                        "#1d4d3a",
                        "#d9534f"
                    ]
                }]

            }

        });

    }

}


// ==========================
// Calendar
// ==========================


createCalendar();

function createCalendar(){

    const calendar=document.getElementById("calendar");

    if(!calendar) return;

    calendar.innerHTML="";

    const today=new Date().getDate();

    for(let i=1;i<=31;i++){

        const day=document.createElement("div");

        day.classList.add("day");

        if(i===today){

            day.classList.add("today");

        }

        day.innerHTML=i;

        calendar.appendChild(day);

    }

}


// ==========================
// Future Firebase Functions
// ==========================