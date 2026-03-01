// ===================================
// Navigation Functionality
// ===================================
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('navMenu');
const navLinks = document.querySelectorAll('.nav-link');

// Navbar scroll effect
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Mobile menu toggle
hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
});

// Close mobile menu when clicking on a link
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
    });
});

// ===================================
// Theme Toggle Functionality
// ===================================
const themeToggle = document.getElementById('themeToggle');
const currentTheme = localStorage.getItem('theme');

// Check for saved theme
if (currentTheme) {
    document.documentElement.setAttribute('data-theme', currentTheme);
}

// Handle theme switch
themeToggle.addEventListener('click', () => {
    let theme = document.documentElement.getAttribute('data-theme');

    if (theme === 'light') {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('theme', 'dark');
    } else {
        document.documentElement.setAttribute('data-theme', 'light');
        localStorage.setItem('theme', 'light');
    }
});

// ===================================
// Active Navigation Link
// ===================================
const sections = document.querySelectorAll('section');

window.addEventListener('scroll', () => {
    let current = '';

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;

        if (window.scrollY >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').slice(1) === current) {
            link.classList.add('active');
        }
    });
});

// ===================================
// Smooth Scrolling
// ===================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));

        if (target) {
            const offsetTop = target.offsetTop - 80;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// ===================================
// Scroll Animations
// ===================================
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe all sections and cards
const animatedElements = document.querySelectorAll(
    '.about-content, .timeline-item, .project-card, .skill-category, .cert-card, .contact-content'
);

animatedElements.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
});

// ===================================
// Firebase & Contact Form Handling
// ===================================
const contactForm = document.getElementById('contactForm');
const successModal = document.getElementById('successModal');

contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const originalBtnContent = submitBtn.innerHTML;

    try {
        // UI Feedback
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span>Sending...</span>';

        // 1. Safety Check: Is Firebase loaded?
        if (!window.firebaseUtils || !window.firebaseDB) {
            throw new Error("Firebase is still initializing. Please wait 2 seconds and try again.");
        }

        // 2. Prepare Data
        const formData = {
            name: document.getElementById('name').value.trim(),
            email: document.getElementById('email').value.trim(),
            subject: document.getElementById('subject').value.trim(),
            message: document.getElementById('message').value.trim(),
            timestamp: window.firebaseUtils.serverTimestamp()
        };

        // 3. Validation
        if (!formData.name || !formData.email || !formData.message) {
            throw new Error("Please fill in all required fields.");
        }

        // 4. Save to Firebase (with a 10s timeout logic)
        await window.firebaseUtils.addDoc(
            window.firebaseUtils.collection(window.firebaseDB, "messages"),
            formData
        );

        // Success!
        successModal.classList.add('active');
        contactForm.reset();

    } catch (error) {
        console.error("Form Submission Error:", error);
        alert(error.message || "Oops! We couldn't send your message. Please check your internet or Firebase Firestore Rules.");
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnContent;
    }
});

function closeSuccessModal() {
    successModal.classList.remove('active');
}

// ===================================
// Secret Admin Panel Logic
// ===================================
const adminTrigger = document.getElementById('adminTrigger');
const adminLoginModal = document.getElementById('adminLoginModal');
const adminDashboardModal = document.getElementById('adminDashboardModal');
const loginAdminBtn = document.getElementById('loginAdminBtn');
const adminPasswordInput = document.getElementById('adminPassword');
const messagesList = document.getElementById('messagesList');
const refreshBtn = document.getElementById('refreshMessages');

// Secret click to open login
adminTrigger.addEventListener('click', () => {
    console.log("Admin Trigger Clicked!");
    adminLoginModal.classList.add('active');
    adminPasswordInput.focus();
});

// Flash the trigger for 2 seconds on load so you can find it
window.addEventListener('load', () => {
    if (adminTrigger) {
        adminTrigger.classList.add('hint');
        setTimeout(() => {
            adminTrigger.classList.remove('hint');
        }, 3000);
    }
});

function closeAdminLogin() {
    adminLoginModal.classList.remove('active');
    adminPasswordInput.value = '';
}

function closeAdminDashboard() {
    adminDashboardModal.classList.remove('active');
}

// Admin Password Check
loginAdminBtn.addEventListener('click', () => {
    if (adminPasswordInput.value === 'sakthi@207') {
        adminLoginModal.classList.remove('active');
        adminDashboardModal.classList.add('active');
        loadMessages();
    } else {
        alert('Invalid Admin Password!');
        adminPasswordInput.value = '';
    }
});

async function loadMessages() {
    messagesList.innerHTML = '<div class="loading-messages"><i class="fas fa-spinner fa-spin"></i><p>Fetching messages...</p></div>';

    try {
        const q = window.firebaseUtils.query(
            window.firebaseUtils.collection(window.firebaseDB, "messages"),
            window.firebaseUtils.orderBy("timestamp", "desc")
        );

        const querySnapshot = await window.firebaseUtils.getDocs(q);

        if (querySnapshot.empty) {
            messagesList.innerHTML = '<div class="loading-messages"><p>No messages found.</p></div>';
            return;
        }

        let html = '';
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            const date = data.timestamp ? data.timestamp.toDate().toLocaleString() : 'Just now';

            html += `
                <div class="message-card">
                    <div class="msg-header">
                        <span class="msg-name">${data.name}</span>
                        <span class="msg-date">${date}</span>
                    </div>
                    <a href="mailto:${data.email}" class="msg-email">${data.email}</a>
                    <div class="msg-subject">Sub: ${data.subject}</div>
                    <div class="msg-content">${data.message}</div>
                </div>
            `;
        });
        messagesList.innerHTML = html;
    } catch (error) {
        console.error("Error loading messages: ", error);
        messagesList.innerHTML = '<p style="color:red;text-align:center;padding:20px;">Error loading messages. Check console.</p>';
    }
}

if (refreshBtn) {
    refreshBtn.addEventListener('click', loadMessages);
}


// ===================================
// Typing Effect for Hero Subtitle
// ===================================
const heroSubtitle = document.querySelector('.hero-subtitle');
const subtitleText = 'Full Stack Developer';
let charIndex = 0;

function typeEffect() {
    if (charIndex < subtitleText.length) {
        heroSubtitle.textContent = subtitleText.slice(0, charIndex + 1);
        charIndex++;
        setTimeout(typeEffect, 100);
    }
}

// Start typing effect after page load
window.addEventListener('load', () => {
    heroSubtitle.textContent = '';
    setTimeout(typeEffect, 500);
});

// ===================================
// Parallax Effect for Hero Background
// ===================================
const heroBackground = document.querySelector('.hero-background');

window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    if (heroBackground) {
        heroBackground.style.transform = `translateY(${scrolled * 0.5}px)`;
    }
});

// ===================================
// Dynamic Year in Footer
// ===================================
const currentYear = new Date().getFullYear();
const footerYear = document.querySelector('.footer-bottom p');
if (footerYear) {
    footerYear.textContent = `© ${currentYear} Sakthivel S. All rights reserved.`;
}



// ===================================
// Project Card Tilt Effect
// ===================================
const projectCards = document.querySelectorAll('.project-card');

projectCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = (y - centerY) / 10;
        const rotateY = (centerX - x) / 10;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
    });

    card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
    });
});

// ===================================
// Skill Items Hover Effect
// ===================================
const skillItems = document.querySelectorAll('.skill-item');

skillItems.forEach(item => {
    item.addEventListener('mouseenter', () => {
        const icon = item.querySelector('.skill-icon');
        icon.style.transform = 'rotateY(360deg)';
        icon.style.transition = 'transform 0.6s ease';
    });

    item.addEventListener('mouseleave', () => {
        const icon = item.querySelector('.skill-icon');
        icon.style.transform = 'rotateY(0deg)';
    });
});

// ===================================
// Stats Counter Animation
// ===================================
const statNumbers = document.querySelectorAll('.stat-number');

const animateCounter = (element) => {
    const target = element.textContent;
    const isPercentage = target.includes('%');
    const isPlus = target.includes('+');
    const numericValue = parseInt(target.replace(/\D/g, ''));

    let current = 0;
    const increment = numericValue / 50;
    const duration = 2000;
    const stepTime = duration / 50;

    const timer = setInterval(() => {
        current += increment;
        if (current >= numericValue) {
            current = numericValue;
            clearInterval(timer);
        }

        let displayValue = Math.floor(current);
        if (isPlus) displayValue += '+';
        if (isPercentage) displayValue += '%';

        element.textContent = displayValue;
    }, stepTime);
};

const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateCounter(entry.target);
            statsObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

statNumbers.forEach(stat => {
    statsObserver.observe(stat);
});

// ===================================
// Loading Animation
// ===================================
window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease';
        document.body.style.opacity = '1';
    }, 100);
});

// ===================================
// Console Message
// ===================================
console.log('%c👋 Welcome to Sakthivel\'s Portfolio!', 'color: #6D28D9; font-size: 20px; font-weight: bold;');
console.log('%cInterested in working together? Let\'s connect!', 'color: #EC4899; font-size: 14px;');
console.log('%c📧 sakthivel21a34@gmail.com', 'color: #00D9FF; font-size: 12px;');

// ===================================
// Certificate Protection & Viewer
// ===================================
const certModal = document.getElementById('certModal');
const closeModalBtn = document.getElementById('closeModal');
const modalBody = document.getElementById('modalBody');
const modalTitle = document.getElementById('modalTitle');
const viewCertLinks = document.querySelectorAll('.view-cert');

viewCertLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const certUrl = link.getAttribute('href');
        const certName = link.closest('.cert-content').querySelector('.cert-title').textContent;

        openCertificate(certUrl, certName);
    });
});

function openCertificate(url, title) {
    modalTitle.textContent = title;

    // Clear previous content but keep protection overlay
    modalBody.innerHTML = '<div class="protection-overlay"></div>';

    const isPdf = url.toLowerCase().endsWith('.pdf');

    if (isPdf) {
        const iframe = document.createElement('iframe');
        // Add #toolbar=0 to discourage download/print from default UI
        iframe.src = `${url}#toolbar=0&navpanes=0&scrollbar=0`;
        iframe.className = 'cert-iframe';
        modalBody.appendChild(iframe);
    } else {
        const img = document.createElement('img');
        img.src = url;
        img.className = 'cert-image-view';
        modalBody.appendChild(img);
    }

    certModal.classList.add('active');
    document.body.style.overflow = 'hidden'; // Prevent background scroll
}

function closeCertModal() {
    certModal.classList.remove('active');
    modalBody.innerHTML = '';
    document.body.style.overflow = 'auto';
}

if (closeModalBtn) {
    closeModalBtn.addEventListener('click', closeCertModal);
}

const modalOverlay = document.querySelector('.modal-overlay');
if (modalOverlay) {
    modalOverlay.addEventListener('click', closeCertModal);
}

// Close on Escape key
window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && certModal.classList.contains('active')) {
        closeCertModal();
    }
});

// ===================================
// Protection Mechanisms (Read-Only)
// ===================================

// Disable right-click globally when modal is open
window.addEventListener('contextmenu', (e) => {
    if (certModal && certModal.classList.contains('active')) {
        e.preventDefault();
        return false;
    }
}, false);

// Disable specific keyboard shortcuts
window.addEventListener('keydown', (e) => {
    if (certModal && certModal.classList.contains('active')) {
        // Ctrl+S (Save), Ctrl+P (Print), Ctrl+Shift+I (Inspect), Ctrl+U (View Source)
        const isControl = e.ctrlKey || e.metaKey;
        if (isControl && (e.key === 's' || e.key === 'p' || e.key === 'u' || (e.shiftKey && e.key === 'I'))) {
            e.preventDefault();
            // Optional: alert('This document is protected. Download and printing are disabled.');
            return false;
        }
    }
});

