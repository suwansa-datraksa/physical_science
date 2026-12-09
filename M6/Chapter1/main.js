// Mobile Menu Toggle
const mobileMenu = document.getElementById('mobile-menu');
const navLinks = document.querySelector('.nav-links');

mobileMenu.addEventListener('click', () => {
    navLinks.classList.toggle('active');
});

// Close mobile menu on link click
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active');
    });
});

// Set current year in footer
document.getElementById('year').textContent = new Date().getFullYear();

// Simple Starfield Background for Hero
const starsContainer = document.getElementById('stars-container');

function createStars() {
    const starCount = 150;
    for (let i = 0; i < starCount; i++) {
        const star = document.createElement('div');
        
        // Random properties
        const size = Math.random() * 3 + 1; // 1px to 4px
        const posX = Math.random() * 100; // 0% to 100%
        const posY = Math.random() * 100;
        const opacity = Math.random();
        const animDuration = Math.random() * 3 + 1; // 1s to 4s
        const animDelay = Math.random() * 2;
        
        // Styles
        star.style.position = 'absolute';
        star.style.width = `${size}px`;
        star.style.height = `${size}px`;
        star.style.backgroundColor = '#4f46e5'; // Indigo color for visibility
        star.style.borderRadius = '50%';
        star.style.left = `${posX}%`;
        star.style.top = `${posY}%`;
        star.style.opacity = opacity;
        star.style.boxShadow = `0 0 ${size * 2}px rgba(79, 70, 229, 0.4)`;
        
        // Twinkle Animation via JS setting CSS
        star.style.animation = `twinkle ${animDuration}s infinite ease-in-out alternate ${animDelay}s`;
        
        starsContainer.appendChild(star);
    }
    
    // Add keyframes dynamically
    if (!document.getElementById('star-style')) {
        const style = document.createElement('style');
        style.id = 'star-style';
        style.innerHTML = `
            @keyframes twinkle {
                0% { opacity: 0.2; transform: scale(0.8); }
                100% { opacity: 1; transform: scale(1.2); }
            }
        `;
        document.head.appendChild(style);
    }
}
createStars();


// Interactive Timeline (2D Big Bang Animation)
const timelineData = [
    {
        time: "0 วินาที",
        title: "เกิดบิกแบง (Big Bang)",
        desc: "จุดเริ่มต้นของเวลาและสสาร เอกภพมีอุณหภูมิและความหนาแน่นเป็นอนันต์ (จุด Singularity)",
        coreSize: "10px",
        coreColor: "#ffffff",
        coreShadow: "0 0 50px #fff",
        bgColor: "#000000",
        particlesOpacity: 0
    },
    {
        time: "10^-43 วินาที",
        title: "ยุคแพลงก์ (Planck Epoch)",
        desc: "เอกภพเริ่มขยายตัวอย่างรวดเร็ว (Inflation) อุณหภูมิลดลงเล็กน้อย พลังงานแยกตัวออก",
        coreSize: "40px",
        coreColor: "#fde047", // Yellow
        coreShadow: "0 0 80px #fde047",
        bgColor: "#1a0b0b",
        particlesOpacity: 0.1
    },
    {
        time: "3 นาที",
        title: "การสังเคราะห์นิวเคลียส (Nucleosynthesis)",
        desc: "โปรตอนและนิวตรอนเกิดปฏิกิริยานิวเคลียร์ฟิวชัน:<br><span style='color:#fb923c; font-size: 0.85em; display:block; margin: 8px 0; background:rgba(0,0,0,0.3); padding:8px; border-radius:4px; line-height: 1.4;'>1. p + n &rarr; <sup>2</sup>H (ดิวเทอเรียม)<br>2. <sup>2</sup>H + <sup>2</sup>H &rarr; <sup>3</sup>He (ฮีเลียม-3)<br>3. <sup>2</sup>H + <sup>3</sup>He &rarr; <sup>4</sup>He (ฮีเลียม-4)</span>สิ้นสุดกระบวนการที่ 20 นาที เหลือสัดส่วนมวลไฮโดรเจน 75% และฮีเลียม 25%",
        coreSize: "100px",
        coreColor: "#fb923c", // Orange
        coreShadow: "0 0 100px #fb923c",
        bgColor: "#1a100b",
        particlesOpacity: 0.3
    },
    {
        time: "380,000 ปี",
        title: "การเกิดอะตอมและรังสี CMB (Recombination)",
        desc: "เอกภพเย็นลงเหลือ 3,000 K อิเล็กตรอนถูกดึงเข้าสู่วงโคจรนิวเคลียส ก่อตัวเป็นอะตอมไฮโดรเจนและฮีเลียม เกิดการแผ่รังสีไมโครเวฟพื้นหลังของจักรวาล (CMB)",
        coreSize: "180px",
        coreColor: "#ec4899", // Pink
        coreShadow: "0 0 120px rgba(236, 72, 153, 0.5)",
        bgColor: "#140c1e",
        particlesOpacity: 0.6
    },
    {
        time: "1 พันล้านปี",
        title: "กำเนิดกาแล็กซีแรก",
        desc: "กลุ่มก๊าซ (Nebula) รวมตัวกันด้วยแรงโน้มถ่วง ก่อตัวเป็นดาวฤกษ์และกาแล็กซีรุ่นแรก",
        coreSize: "100%", // Expands past view
        coreColor: "transparent",
        coreShadow: "none",
        bgColor: "#090916", // Dark blue space
        particlesOpacity: 0.9
    },
    {
        time: "13.8 พันล้านปี (ปัจจุบัน)",
        title: "สภาวะปัจจุบัน",
        desc: "เอกภพยังคงขยายตัวอย่างต่อเนื่องและเร่งความเร็วขึ้น เต็มไปด้วยกาแล็กซี ดาวฤกษ์ และดาวเคราะห์",
        coreSize: "100%",
        coreColor: "transparent",
        coreShadow: "none",
        bgColor: "#02040a",
        particlesOpacity: 1
    }
];

const timeSlider = document.getElementById('time-slider');
const stopBtns = document.querySelectorAll('.stop-btn');
const infoTime = document.getElementById('info-time');
const infoTitle = document.getElementById('info-title');
const infoDesc = document.getElementById('info-desc');
const universeCore = document.getElementById('universe-core');
const timelineView = document.getElementById('timeline-view');
const universeParticles = document.getElementById('universe-particles');

// Setup particles for universe representation
function setupUniverseParticles() {
    universeParticles.innerHTML = '';
    universeParticles.style.position = 'absolute';
    universeParticles.style.width = '100%';
    universeParticles.style.height = '100%';
    universeParticles.style.top = '0';
    universeParticles.style.left = '0';
    universeParticles.style.transition = 'opacity 1s ease';
    
    // Create tiny stars/galaxies
    for(let i = 0; i < 80; i++) {
        const p = document.createElement('div');
        const size = Math.random() * 4 + 1;
        p.style.position = 'absolute';
        p.style.width = `${size}px`;
        p.style.height = `${size}px`;
        p.style.borderRadius = '50%';
        p.style.left = `${Math.random() * 100}%`;
        p.style.top = `${Math.random() * 100}%`;
        
        // Some are bluish, some are reddish, most are white
        const colors = ['#fff', '#93c5fd', '#fca5a5', '#fde047'];
        p.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        p.style.boxShadow = `0 0 ${size}px ${p.style.backgroundColor}`;
        
        // Add random animation for floating
        p.style.transition = 'all 2s ease-out';
        
        universeParticles.appendChild(p);
    }
}
setupUniverseParticles();

function updateTimeline(index) {
    const data = timelineData[index];
    
    // Update text
    infoTime.innerHTML = data.time;
    infoTitle.innerHTML = data.title;
    infoDesc.innerHTML = data.desc;
    
    // Update core animation
    universeCore.style.width = data.coreSize;
    universeCore.style.height = data.coreSize;
    universeCore.style.backgroundColor = data.coreColor;
    universeCore.style.boxShadow = data.coreShadow;
    
    // Update background color
    timelineView.style.backgroundColor = data.bgColor;
    
    // Update particles visibility
    universeParticles.style.opacity = data.particlesOpacity;
    
    // Expand particles slowly if index > 3
    if(index >= 4) {
        Array.from(universeParticles.children).forEach(p => {
             // slight random push outwards
             p.style.transform = `scale(${1 + index*0.2})`;
        });
    } else {
        Array.from(universeParticles.children).forEach(p => {
            p.style.transform = `scale(1)`;
       });
    }

    // Update controls
    timeSlider.value = index;
    stopBtns.forEach((btn, i) => {
        if (i == index) btn.classList.add('active');
        else btn.classList.remove('active');
    });
}

// Event Listeners for Timeline
timeSlider.addEventListener('input', (e) => {
    updateTimeline(parseInt(e.target.value));
});

stopBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
        const step = parseInt(e.target.getAttribute('data-step'));
        updateTimeline(step);
    });
});

// Initialize timeline
updateTimeline(0);


// Navbar scroll effect
window.addEventListener('scroll', () => {
    const nav = document.getElementById('navbar');
    if (window.scrollY > 50) {
        nav.style.background = 'rgba(255, 255, 255, 0.95)';
        nav.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1)';
    } else {
        nav.style.background = 'rgba(255, 255, 255, 0.8)';
        nav.style.boxShadow = 'none';
    }
});


// Quiz Logic
const quizData = [
    {
        q: "ตามทฤษฎีบิกแบง เอกภพเมื่อเริ่มต้นมีลักษณะอย่างไร?",
        options: ["กว้างขวางและเย็นเยือก", "มีขนาดเล็กมาก หนาแน่นและอุณหภูมิสูงมาก", "ประกอบด้วยกาแล็กซีจำนวนมาก", "เป็นสุญญากาศที่ไม่มีสสารใดๆ"],
        answer: 1,
        expl: "ถูกต้อง! ตามทฤษฎีบิกแบง เอกภพกำเนิดจากจุดเล็กๆ ที่มีความหนาแน่นและอุณหภูมิสูงมากเป็นอนันต์"
    },
    {
        q: "ใครเป็นผู้ตั้งกฎและค้นพบว่าเอกภพกำลังขยายตัว?",
        options: ["อัลเบิร์ต ไอน์สไตน์", "ไอแซก นิวตัน", "เอ็ดวิน ฮับเบิล", "สตีเฟน ฮอว์คิง"],
        answer: 2,
        expl: "เอ็ดวิน ฮับเบิล ค้นพบว่ากาแล็กซีต่างๆ กำลังเคลื่อนที่ออกห่างจากเรา ซึ่งมีความเร็วแปรผันตรงกับระยะทาง"
    },
    {
        q: "คลื่นไมโครเวฟพื้นหลัง (CMB) มีความสำคัญอย่างไร?",
        options: ["เป็นคลื่นที่ใช้ส่งสัญญาณวิทยุ", "ช่วยให้กาแล็กซีโคจรรอบกัน", "เป็นรังสีที่ทำให้เกิดหลุมดำ", "เป็นรังสีที่หลงเหลือ ยืนยันว่าเอกภพเคยมีอุณหภูมิสูงมาก"],
        answer: 3,
        expl: "CMB คือรังสีความร้อนที่หลงเหลือจากยุคแรกเริ่มของเอกภพ เป็นหนึ่งในหลักฐานชิ้นสำคัญที่สนับสนุนทฤษฎีบิกแบง"
    },
    {
        q: "ระบบการจำแนกประเภทกาแล็กซีของฮับเบิล (Hubble sequence) แบ่งเป็นกี่กลุ่มหลัก?",
        options: ["2 กลุ่ม", "3 กลุ่ม", "4 กลุ่ม", "5 กลุ่ม"],
        answer: 2,
        expl: "แบ่งเป็น 4 กลุ่มหลัก ได้แก่ กาแล็กซีรูปวงรี (Elliptical), รูปเลนส์ (Lenticular), กังหัน (Spiral), และไร้รูปทรง (Irregular)"
    },
    {
        q: "กาแล็กซีที่มีลักษณะคล้ายจานแบน ตรงกลางป่อง และมีแขนหมุนวน คือกาแล็กซีชนิดใด?",
        options: ["กาแล็กซีกังหัน (Spiral)", "กาแล็กซีวงรี (Elliptical)", "กาแล็กซีรูปเลนส์ (Lenticular)", "กาแล็กซีไร้รูปทรง (Irregular)"],
        answer: 0,
        expl: "กาแล็กซีกังหัน (Spiral) จะมีโครงสร้างเป็นจาน และมีแขนกังหันยื่นออกมาอย่างชัดเจน"
    },
    {
        q: "กาแล็กซีทางช้างเผือก ที่ระบบสุริยะของเราอาศัยอยู่ จัดเป็นกาแล็กซีประเภทใด?",
        options: ["กาแล็กซีรี", "กาแล็กซีกังหันแบบมีคาน", "กาแล็กซีรูปเลนส์", "กาแล็กซีไร้รูปทรง"],
        answer: 1,
        expl: "ทางช้างเผือก (Milky Way) เป็นกาแล็กซีกังหัน แต่มีโครงสร้างแกนกลางที่ยืดออกคล้ายคาน จึงเรียกว่ากังหันแบบมีคาน (Barred Spiral Galaxy)"
    },
    {
        q: "ระบบสุริยะของเราอยู่ตำแหน่งใดในกาแล็กซีทางช้างเผือก?",
        options: ["อยู่ตรงใจกลางพอดี", "อยู่บริเวณขอบนอกสุดของเฮโล", "อยู่บนแขนกังหัน ห่างจางศูนย์กลางประมาณ 30,000 ปีแสง", "อยู่บริเวณเมฆแมเจลแลน"],
        answer: 2,
        expl: "ระบบสุริยะอยู่บนแขนโอไรออน (Orion Arm) ซึ่งอยู่ห่างจากใจกลางกาแล็กซีประมาณ 30,000 ปีแสง"
    },
    {
        q: "กาแล็กซีชนิดใดที่เรามักพบดาวฤกษ์เกิดใหม่และสสารระหว่างดาวมากที่สุด?",
        options: ["กาแล็กซีวงรี", "กาแล็กซีกังหัน และ กาแล็กซีไร้รูปทรง", "กาแล็กซีรูปเลนส์", "ทุกข้อมีปริมาณเท่ากัน"],
        answer: 1,
        expl: "กาแล็กซีกังหันและกาแล็กซีไร้รูปทรงมีฝุ่นและก๊าซ(Nebula)มาก ทำให้มีอัตราการกำเนิดดาวฤกษ์ใหม่ที่สูงกว่ากาแล็กซีกลุ่มอื่นๆ"
    },
    {
        q: "บริเวณ 'เฮโล (Halo)' ของกาแล็กซีทางช้างเผือก มักจะประกอบด้วยวัตถุใด?",
        options: ["ดาวฤกษ์อายุน้อยสีน้ำเงิน", "เนบิวลาสะท้อนแสงจำนวนมาก", "กระจุกดาวทรงกลมที่เก่าแก่", "หลุมดำมวลยิ่งยวด"],
        answer: 2,
        expl: "เฮโล (Halo) เป็นโครงสร้างทรงกลมล้อมรอบกาแล็กซี มักพบกระจุกดาวทรงกลม (Globular clusters) ซึ่งประกอบด้วยดาวฤกษ์ที่มีอายุมาก"
    },
    {
        q: "อนุภาคมูลฐานชนิดใดที่รวมตัวกันเป็นนิวเคลียสของธาตุแรกในจักรวาล?",
        options: ["อิเล็กตรอนละนิวตริโน", "โปรตอนและนิวตรอน", "ควาร์กและกลูออน", "โฟตอนและโพซิตรอน"],
        answer: 1,
        expl: "หลังบิกแบงเมื่ออุณหภูมิลดลง โปรตอนและนิวตรอนได้รวมตัวกันกลายเป็นนิวเคลียสของธาตุไฮโดรเจนและฮีเลียม"
    }
];

let currentQuestion = 0;
let userScore = 0;

const questionEl = document.getElementById('quiz-question');
const optionsEl = document.getElementById('quiz-options');
const explEl = document.getElementById('quiz-explanation');
const nextBtn = document.getElementById('next-question-btn');
const progressEl = document.getElementById('quiz-progress');
const scoreEl = document.getElementById('quiz-score');
const quizUI = document.getElementById('quiz-ui');
const quizResult = document.getElementById('quiz-result');
const finalScoreEl = document.getElementById('final-score');
const passingStatusEl = document.getElementById('passing-status');

function loadQuestion() {
    const qData = quizData[currentQuestion];
    questionEl.textContent = `${currentQuestion + 1}. ${qData.q}`;
    progressEl.textContent = `ข้อ ${currentQuestion + 1} / ${quizData.length}`;
    
    optionsEl.innerHTML = '';
    explEl.classList.add('hidden');
    explEl.className = 'quiz-explanation hidden';
    nextBtn.classList.add('hidden');

    qData.options.forEach((opt, index) => {
        const btn = document.createElement('button');
        btn.className = 'quiz-option';
        btn.textContent = opt;
        btn.onclick = () => selectAnswer(index);
        optionsEl.appendChild(btn);
    });
}

function selectAnswer(selectedIndex) {
    const qData = quizData[currentQuestion];
    const buttons = optionsEl.querySelectorAll('.quiz-option');
    
    // Disable all options
    buttons.forEach((btn, idx) => {
        btn.disabled = true;
        if (idx === qData.answer) {
            btn.classList.add('correct');
        } else if (idx === selectedIndex) {
            btn.classList.add('wrong');
        }
    });

    // Determine correctness
    if (selectedIndex === qData.answer) {
        userScore++;
        scoreEl.textContent = userScore;
        explEl.classList.remove('incorrect-expl');
    } else {
        explEl.classList.add('incorrect-expl');
    }

    // Show explanation
    explEl.innerHTML = `<strong>${selectedIndex === qData.answer ? 'ถูกต้อง!' : 'ผิดครับ!'}</strong> ${qData.expl}`;
    explEl.classList.remove('hidden');
    nextBtn.classList.remove('hidden');
}

nextBtn.addEventListener('click', () => {
    currentQuestion++;
    if (currentQuestion < quizData.length) {
        loadQuestion();
    } else {
        showResults();
    }
});

function showResults() {
    quizUI.classList.add('hidden');
    quizResult.classList.remove('hidden');
    finalScoreEl.textContent = `${userScore} / ${quizData.length}`;
    
    if (userScore >= 8) {
        passingStatusEl.textContent = "เยี่ยมมาก! แสดงว่าคุณเข้าใจบทเรียนนี้เป็นอย่างดี 🌟";
    } else if (userScore >= 5) {
        passingStatusEl.textContent = "เก่งมาก แต่อาจจะต้องทบทวนเนื้อหาบางส่วนอีกนิดหน่อยนะ 👍";
    } else {
        passingStatusEl.textContent = "ไม่เป็นไร ลองกลับไปอ่านเนื้อหาข้างต้นและทำแบบทดสอบใหม่อีกครั้งนะ 📚";
    }
}

document.getElementById('restart-quiz-btn').addEventListener('click', () => {
    currentQuestion = 0;
    userScore = 0;
    scoreEl.textContent = "0";
    quizResult.classList.add('hidden');
    quizUI.classList.remove('hidden');
    loadQuestion();
});

// Init quiz
if(questionEl) {
    loadQuestion();
}
