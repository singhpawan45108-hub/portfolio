/* ==========================================================================
   MOBILE MENU TOGGLE
   ========================================================================== */
const navToggle = document.getElementById('nav-toggle');
const navMenu = document.getElementById('nav-menu');
const navLinks = document.querySelectorAll('.nav-link');

if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close mobile menu when clicking a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });
}

/* ==========================================================================
   HEADER SCROLL EFFECT
   ========================================================================== */
const header = document.getElementById('main-header');
const handleScroll = () => {
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
};
window.addEventListener('scroll', handleScroll);
// Run on load in case page starts scrolled
handleScroll();

/* ==========================================================================
   HERO TYPING ANIMATION
   ========================================================================== */
const typingTextElement = document.getElementById('typing-text');
const phrases = [
    "Computer Science Student",
    "Full Stack Developer",
    "Machine Learning Enthusiast"
];
let phraseIndex = 0;
let charIndex = 0;
let isDeleting = false;
let typeSpeed = 100;

const typeEffect = () => {
    const currentPhrase = phrases[phraseIndex];
    
    if (isDeleting) {
        // Deleting characters
        typingTextElement.textContent = currentPhrase.substring(0, charIndex - 1);
        charIndex--;
        typeSpeed = 50; // Delete faster
    } else {
        // Typing characters
        typingTextElement.textContent = currentPhrase.substring(0, charIndex + 1);
        charIndex++;
        typeSpeed = 120; // Normal typing speed
    }

    // Determine state changes
    if (!isDeleting && charIndex === currentPhrase.length) {
        // Phrase is fully typed, pause before deleting
        typeSpeed = 2000;
        isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
        // Phrase is fully deleted, move to the next
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        typeSpeed = 500; // Pause before typing next
    }

    setTimeout(typeEffect, typeSpeed);
};

if (typingTextElement) {
    // Start typing loop after a brief delay
    setTimeout(typeEffect, 1000);
}

/* ==========================================================================
   CANVAS PARTICLE BACKGROUND
   ========================================================================== */
const canvas = document.getElementById('particle-canvas');

if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animationId;
    let mouse = { x: null, y: null, radius: 100 };

    // Resize canvas to cover window
    const resizeCanvas = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        initParticles();
    };

    class Particle {
        constructor(x, y, size, color, speedX, speedY) {
            this.x = x;
            this.y = y;
            this.size = size;
            this.color = color;
            this.speedX = speedX;
            this.speedY = speedY;
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
            ctx.fillStyle = this.color;
            ctx.fill();
        }

        update() {
            // Boundary collisions (bounce off screen edges)
            if (this.x + this.size > canvas.width || this.x - this.size < 0) {
                this.speedX = -this.speedX;
            }
            if (this.y + this.size > canvas.height || this.y - this.size < 0) {
                this.speedY = -this.speedY;
            }

            // Move particle
            this.x += this.speedX;
            this.y += this.speedY;

            // Mouse interaction (gentle repulsion)
            if (mouse.x !== null && mouse.y !== null) {
                let dx = this.x - mouse.x;
                let dy = this.y - mouse.y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < mouse.radius + this.size) {
                    const force = (mouse.radius - distance) / mouse.radius;
                    const angle = Math.atan2(dy, dx);
                    this.x += Math.cos(angle) * force * 2;
                    this.y += Math.sin(angle) * force * 2;
                }
            }

            this.draw();
        }
    }

    const initParticles = () => {
        particles = [];
        // Adaptive particle count based on screen size (prevent mobile lagging)
        const density = window.innerWidth < 768 ? 40 : 80;
        
        for (let i = 0; i < density; i++) {
            const size = (Math.random() * 2) + 0.5; // Small, subtle particles
            const x = Math.random() * (canvas.width - size * 2) + size;
            const y = Math.random() * (canvas.height - size * 2) + size;
            const speedX = (Math.random() * 0.4) - 0.2; // Slow drifts
            const speedY = (Math.random() * 0.4) - 0.2;
            
            // Subtle blue/purple tint corresponding to the theme
            const color = Math.random() > 0.5 ? 'rgba(0, 242, 254, 0.15)' : 'rgba(155, 81, 224, 0.15)';
            
            particles.push(new Particle(x, y, size, color, speedX, speedY));
        }
    };

    // Draw connecting lines between close particles
    const connectParticles = () => {
        let opacityValue = 1;
        const maxDistance = 120;
        
        for (let a = 0; a < particles.length; a++) {
            for (let b = a; b < particles.length; b++) {
                let dx = particles[a].x - particles[b].x;
                let dy = particles[a].y - particles[b].y;
                let distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < maxDistance) {
                    opacityValue = 1 - (distance / maxDistance);
                    ctx.strokeStyle = `rgba(0, 242, 254, ${opacityValue * 0.05})`; // Highly transparent lines
                    ctx.lineWidth = 0.5;
                    ctx.beginPath();
                    ctx.moveTo(particles[a].x, particles[a].y);
                    ctx.lineTo(particles[b].x, particles[b].y);
                    ctx.stroke();
                }
            }
        }
    };

    const animate = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
        }
        
        // Connect lines on desktop view only to keep mobile performance perfect
        if (window.innerWidth >= 768) {
            connectParticles();
        }
        
        animationId = requestAnimationFrame(animate);
    };

    // Event listeners
    window.addEventListener('resize', resizeCanvas);
    
    // Mouse move tracking (for repulsion)
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.x;
        mouse.y = e.y;
    });

    // Reset mouse pos when leaves window
    window.addEventListener('mouseout', () => {
        mouse.x = null;
        mouse.y = null;
    });

    // Start
    resizeCanvas();
    animate();
}

/* ==========================================================================
   SCROLL REVEAL ANIMATIONS
   ========================================================================== */
const revealElements = document.querySelectorAll('.scroll-reveal');

if (revealElements.length > 0) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                // Once revealed, no need to monitor it again
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px' // Trigger slightly before element enters view
    });

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });
}

/* ==========================================================================
   SCROLL SPY (ACTIVE NAVIGATION SYNC)
   ========================================================================== */
const sections = document.querySelectorAll('section');
const headerNavLinks = document.querySelectorAll('.nav-link');

const spyScroll = () => {
    let scrollPos = window.scrollY || document.documentElement.scrollTop;
    
    sections.forEach(section => {
        // Adjust activation offset to align with viewport middle
        if (scrollPos >= (section.offsetTop - 150) && scrollPos < (section.offsetTop + section.offsetHeight - 150)) {
            const sectionId = section.getAttribute('id');
            
            headerNavLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });

    // Fallback for top of page
    if (scrollPos < 100) {
        headerNavLinks.forEach(link => link.classList.remove('active'));
        if (headerNavLinks.length > 0) {
            headerNavLinks[0].classList.add('active');
        }
    }
};

window.addEventListener('scroll', spyScroll);
spyScroll(); // Trigger initial check

/* ==========================================================================
   CONTACT FORM VALIDATION & HANDLING
   ========================================================================== */
const contactForm = document.getElementById('portfolio-contact-form');
const formFeedback = document.getElementById('form-feedback');

if (contactForm && formFeedback) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Extract inputs
        const nameInput = document.getElementById('contact-name');
        const emailInput = document.getElementById('contact-email');
        const subjectInput = document.getElementById('contact-subject');
        const messageInput = document.getElementById('contact-message');
        const submitBtn = document.getElementById('contact-submit-btn');

        // Simple validation check
        if (!nameInput.value.trim() || !emailInput.value.trim() || !subjectInput.value.trim() || !messageInput.value.trim()) {
            showFeedback('Please fill out all fields.', 'error');
            return;
        }

        // Email regex check
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailInput.value.trim())) {
            showFeedback('Please enter a valid email address.', 'error');
            return;
        }

        // Change button state
        const originalBtnText = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Sending... <i class="fa-solid fa-spinner fa-spin"></i>';

        // Simulate API post request delay (1.5 seconds)
        setTimeout(() => {
            // Reset button
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText;

            // Show success feedback
            showFeedback('Thank you, Pawan has received your message!', 'success');

            // Reset form inputs and floating labels state
            contactForm.reset();
        }, 1500);
    });

    const showFeedback = (message, type) => {
        formFeedback.textContent = message;
        formFeedback.className = 'form-feedback'; // Reset classes
        
        if (type === 'success') {
            formFeedback.classList.add('success');
        } else {
            formFeedback.classList.add('error');
        }
        
        formFeedback.classList.remove('hidden');

        // Automatically hide notification after 5 seconds
        setTimeout(() => {
            formFeedback.classList.add('hidden');
        }, 5000);
    };
}
