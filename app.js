// // DOM Content Loaded
// // import { Analytics } from "@vercel/analytics/react"
// document.addEventListener('DOMContentLoaded', function() {
//   // Initialize all functionality
//   initThemeToggle();
//   initSmoothScrolling();
//   initSkillsAnimation();
//   initContactForm();
//   setCurrentYear();
//   initIntersectionObserver();
//   initFloating3D();
// });

// // Theme Toggle Functionality
// function initThemeToggle() {
//   const themeToggle = document.getElementById('theme-toggle');
//   const html = document.documentElement;
//   const themeIcon = themeToggle.querySelector('i');
  
//   // Check for saved theme preference or default to light mode
//   const savedTheme = localStorage.getItem('theme') || 'light';
//   html.setAttribute('data-color-scheme', savedTheme);
//   updateThemeIcon(savedTheme, themeIcon);
  
//   themeToggle.addEventListener('click', function() {
//     const currentTheme = html.getAttribute('data-color-scheme');
//     const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
//     html.setAttribute('data-color-scheme', newTheme);
//     localStorage.setItem('theme', newTheme);
//     updateThemeIcon(newTheme, themeIcon);
//   });
// }

// function updateThemeIcon(theme, icon) {
//   if (theme === 'dark') {
//     icon.className = 'fa-solid fa-sun';
//   } else {
//     icon.className = 'fa-solid fa-moon';
//   }
// }

// // Smooth Scrolling for Navigation
// function initSmoothScrolling() {
//   const navLinks = document.querySelectorAll('.nav-link');
  
//   navLinks.forEach(link => {
//     link.addEventListener('click', function(e) {
//       e.preventDefault();
//       const targetId = this.getAttribute('href');
//       const targetSection = document.querySelector(targetId);
      
//       if (targetSection) {
//         const headerHeight = document.querySelector('.header').offsetHeight;
//         const targetPosition = targetSection.offsetTop - headerHeight;
        
//         window.scrollTo({
//           top: targetPosition,
//           behavior: 'smooth'
//         });
//       }
//       // Collapse menu on click (for mobile)
// if (window.innerWidth < 768) {
//   document.querySelector('.nav-links').classList.remove('active');
//   const toggle = document.querySelector('.mobile-menu-toggle');
//   if (toggle) toggle.classList.remove('active');
// }

//     });
//   });
// }

// // Skills Progress Bar Animation
// function initSkillsAnimation() {
//   const skillCategories = document.querySelectorAll('.skill-category');
  
//   const animateSkills = () => {
//     skillCategories.forEach(category => {
//       const rect = category.getBoundingClientRect();
//       const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
      
//       if (isVisible) {
//         const percentage = category.getAttribute('data-percentage');
//         const progressBar = category.querySelector('.progress-bar');
        
//         if (progressBar && !progressBar.classList.contains('animated')) {
//           progressBar.style.width = percentage + '%';
//           progressBar.classList.add('animated');
//         }
//       }
//     });
//   };
  
//   // Initial check
//   animateSkills();
  
//   // Check on scroll
//   window.addEventListener('scroll', animateSkills);
// }

// // Contact Form Functionality
// function initContactForm() {
//   const contactForm = document.getElementById('contact-form');
//   const formStatus = document.getElementById('form-status');
  
//   contactForm.addEventListener('submit', function(e) {
//     e.preventDefault();
    
//     const name = document.getElementById('name').value.trim();
//     const email = document.getElementById('email').value.trim();
//     const message = document.getElementById('message').value.trim();
    
//     // Basic validation
//     if (!name || !email || !message) {
//       showFormStatus('Please fill in all fields.', 'error');
//       return;
//     }
    
//     if (!isValidEmail(email)) {
//       showFormStatus('Please enter a valid email address.', 'error');
//       return;
//     }
    
//     // Simulate form submission
//     showFormStatus('Sending message...', 'info');
    
//     // Simulate API call delay
//     setTimeout(() => {
//       showFormStatus('Thank you for your message! I\'ll get back to you soon.', 'success');
//       contactForm.reset();
//     }, 1500);
//   });
// }

// function isValidEmail(email) {
//   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//   return emailRegex.test(email);
// }

// function showFormStatus(message, type) {
//   const formStatus = document.getElementById('form-status');
//   formStatus.textContent = message;
//   formStatus.className = `mt-8 ${type}`;
//   formStatus.classList.remove('hidden');
  
//   if (type === 'success') {
//     setTimeout(() => {
//       formStatus.classList.add('hidden');
//     }, 5000);
//   }
// }

// // Set Current Year in Footer
// function setCurrentYear() {
//   const yearElement = document.getElementById('year');
//   const currentYear = new Date().getFullYear();
//   yearElement.textContent = currentYear;
// }

// // Intersection Observer for Animations
// function initIntersectionObserver() {
//   const observerOptions = {
//     threshold: 0.1,
//     rootMargin: '0px 0px -50px 0px'
//   };
  
//   const observer = new IntersectionObserver((entries) => {
//     entries.forEach(entry => {
//       if (entry.isIntersecting) {
//         entry.target.classList.add('fade-in-up');
//       }
//     });
//   }, observerOptions);
  
//   // Observe elements for animation
//   const elementsToObserve = document.querySelectorAll('.card, .achievement-item, .section-title');
//   elementsToObserve.forEach(el => {
//     observer.observe(el);
//   });
// }

// // Header scroll effect
// window.addEventListener('scroll', function() {
//   const header = document.querySelector('.header');
//   if (window.scrollY > 50) {
//     // header.style.backgroundColor = 'rgba(67, 64, 64, 0.9)';
//     header.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
//   } else {
//     header.style.backgroundColor = 'var(--color-surface)';
//     header.style.boxShadow = 'none';
//   }
// });

// // Smooth reveal animations for project cards
// function initProjectCardAnimations() {
//   const projectCards = document.querySelectorAll('.project-card');
  
//   projectCards.forEach((card, index) => {
//     card.style.animationDelay = `${index * 0.1}s`;
//   });
// }

// // Active navigation link highlighting
// function updateActiveNavLink() {
//   const sections = document.querySelectorAll('section[id]');
//   const navLinks = document.querySelectorAll('.nav-link');
  
//   let currentSection = '';
  
//   sections.forEach(section => {
//     const sectionTop = section.offsetTop;
//     const sectionHeight = section.clientHeight;
//     const headerHeight = document.querySelector('.header').offsetHeight;
    
//     if (window.scrollY >= sectionTop - headerHeight - 50) {
//       currentSection = section.getAttribute('id');
//     }
//   });
  
//   navLinks.forEach(link => {
//     link.classList.remove('active');
//     if (link.getAttribute('href') === `#${currentSection}`) {
//       link.classList.add('active');
//     }
//   });
// }

// // Initialize active nav link tracking
// window.addEventListener('scroll', updateActiveNavLink);

// // Add click analytics (placeholder for future implementation)
// function trackClick(element, action) {
//   // This would integrate with analytics service
//   console.log(`Clicked: ${element} - ${action}`);
// }

// // Add event listeners for tracking clicks
// document.addEventListener('click', function(e) {
//   if (e.target.matches('.btn--primary')) {
//     trackClick('Primary Button', e.target.textContent);
//   }
//   if (e.target.matches('.project-card')) {
//     trackClick('Project Card', e.target.querySelector('h3').textContent);
//   }
//   if (e.target.matches('.social-links a')) {
//     trackClick('Social Link', e.target.getAttribute('href'));
//   }
// });

// // Performance optimization: Debounce scroll events
// function debounce(func, wait) {
//   let timeout;
//   return function executedFunction(...args) {
//     const later = () => {
//       clearTimeout(timeout);
//       func(...args);
//     };
//     clearTimeout(timeout);
//     timeout = setTimeout(later, wait);
//   };
// }

// // Apply debouncing to scroll events
// const debouncedScrollHandler = debounce(function() {
//   updateActiveNavLink();
// }, 10);

// window.addEventListener('scroll', debouncedScrollHandler);

// // Preload critical resources
// function preloadResources() {
//   const criticalResources = [
//     'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
//     'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css'
//   ];
  
//   criticalResources.forEach(url => {
//     const link = document.createElement('link');
//     link.rel = 'preload';
//     link.as = 'style';
//     link.href = url;
//     document.head.appendChild(link);
//   });
// }

// // Initialize preloading
// preloadResources();

// // Add loading state management
// function showLoading() {
//   document.body.classList.add('loading');
// }

// function hideLoading() {
//   document.body.classList.remove('loading');
// }

// // Initialize project card animations on load
// document.addEventListener('DOMContentLoaded', function() {
//   initProjectCardAnimations();
//   hideLoading();
// });

// // Error handling for failed resource loads
// window.addEventListener('error', function(e) {
//   console.error('Resource failed to load:', e.target.src || e.target.href);
// });

// // Add keyboard navigation support
// document.addEventListener('keydown', function(e) {
//   if (e.key === 'Tab') {
//     document.body.classList.add('using-keyboard');
//   }
// });

// document.addEventListener('mousedown', function() {
//   document.body.classList.remove('using-keyboard');
// });

// // Mobile menu toggle (for future mobile menu implementation)
// function initMobileMenu() {
//   const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
//   const navLinks = document.querySelector('.nav-links');
  
//   if (mobileMenuToggle) {
//     mobileMenuToggle.addEventListener('click', function() {
//       navLinks.classList.toggle('active');
//       this.classList.toggle('active');
//     });
//   }
// }

// // Fade-in on scroll
// const fadeEls = document.querySelectorAll('.fade-in');
// const observer = new IntersectionObserver(entries => {
//   entries.forEach(e => {
//     if (e.isIntersecting) e.target.classList.add('visible');
//   });
// }, { threshold: 0.1 });
// fadeEls.forEach(el => observer.observe(el));

// const backToTop = document.getElementById('backToTop');
// window.onscroll = function() {
//   backToTop.style.display = (window.scrollY > 300) ? 'block' : 'none';
// };
// backToTop.onclick = function() {
//   window.scrollTo({ top: 0, behavior: 'smooth' });
// };

// // Get the button:
// let mybutton = document.getElementById("myBtn");

// // When the user scrolls down 20px from the top of the document, show the button
// window.onscroll = function() {scrollFunction()};

// function scrollFunction() {
//   if (document.body.scrollTop > 20 || document.documentElement.scrollTop > 20) {
//     mybutton.style.display = "block";
//   } else {
//     mybutton.style.display = "none";
//   }
// }

// // When the user clicks on the button, scroll to the top of the document
// function topFunction() {
//   document.body.scrollTop = 0; // For Safari
//   document.documentElement.scrollTop = 0; // For Chrome, Firefox, IE and Opera
// }

// function initFloating3D() {
//   const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
//   const floatingEl = document.createElement('div');
//   floatingEl.id = 'floating-3d';
//   floatingEl.className = 'floating-3d';
//   floatingEl.innerHTML = '<div class="orb"></div>';
//   document.body.appendChild(floatingEl);

//   if (prefersReducedMotion) {
//     return;
//   }

//   let frameId = null;

//   window.addEventListener('mousemove', (event) => {
//     if (frameId) {
//       cancelAnimationFrame(frameId);
//     }

//     frameId = requestAnimationFrame(() => {
//       const x = (event.clientX / window.innerWidth - 0.5) * 24;
//       const y = (event.clientY / window.innerHeight - 0.5) * 18;
//       floatingEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
//     });
//   });
// }


//  // Example JSON data (replace this with your actual JSON import or fetch)
// const certifications = [
//   {
//     "title": "R Programming - R Programming Language Beginners to Pro",
//     "issuer": "Udemy",
//     "issued": "Jun 2025",
//     "credential_id": "UC-96714476-5206-430e-b69e-dd1c8da8caa9",
//     "skills": [
//       "R (Programming Language)",
//       "Data Analysis",
//       "Data Visualization",
//       "Statistical Programming"
//     ]
//   },
//   {
//     "title": "Blockchain and its Applications",
//     "issuer": "NPTEL",
//     "issued": "May 2025",
//     "credential_id": "NPTEL25CS08S553703455",
//     "skills": [
//       "Blockchain"
//     ]
//   },
//   {
//     "title": "Building LLM Applications With Prompt Engineering",
//     "issuer": "NVIDIA",
//     "issued": "May 2025",
//     "credential_id": "v4rq1bLWQO-q2Ymc5WeYfw"
//   },
//   {
//     "title": "DLA Piper - Global Cyber with Data Privacy Job Simulation",
//     "issuer": "Forage",
//     "issued": "May 2025",
//     "credential_id": "jPdQR9hkxZi2xnByu"
//   },
//   {
//     "title": "Foundations of AI and Machine Learning",
//     "issuer": "Coursera",
//     "issued": "May 2025",
//     "credential_id": "6UGSKTVUYF21"
//   },
//   {
//     "title": "Fundamentals of digital marketing",
//     "issuer": "Google Digital Garage",
//     "issued": "May 2025",
//     "credential_id": "385511428"
//   },
//   {
//     "title": "Google AI Essentials",
//     "issuer": "Coursera",
//     "issued": "May 2025",
//     "skills": [
//       "Artificial Intelligence (AI)",
//       "Machine Learning",
//       "Prompt Engineering",
//       "Emerging Technologies",
//       "Generative AI",
//       "Data Ethics",
//       "Critical Thinking",
//       "Strategic Thinking"
//     ]
//   },
//   {
//     "title": "Google IT Support",
//     "issuer": "Google",
//     "issued": "May 2025",
//     "credential_id": "L6N954SVI6KW"
//   },
//   {
//     "title": "Introducing Generative AI with AWS",
//     "issuer": "Udacity",
//     "issued": "May 2025",
//     "credential_id": "e443737a-3c52-11f0-b3a3-e7d3d7b94855",
//     "skills": [
//       "Machine Learning",
//       "Prompt Engineering"
//     ]
//   },
//   {
//     "title": "MLOps | Machine Learning Operations",
//     "issuer": "Duke University",
//     "issued": "May 2025",
//     "credential_id": "JUBMWZWC9X30",
//     "skills": [
//       "Microsoft Azure"
//     ]
//   },
//   {
//     "title": "Practical Quantum Computing with IBM Qiskit for Beginners",
//     "issuer": "Packt",
//     "issued": "May 2025",
//     "credential_id": "TMC5KZ0ILM1T",
//     "skills": [
//       "Theoretical Computer Science",
//       "Jupyter",
//       "Physics",
//       "Computer Science",
//       "Cryptography"
//     ]
//   },
//   {
//     "title": "Prompt Engineering for Everyone (Tool-Agnostic)",
//     "issuer": "Udemy",
//     "issued": "May 2025",
//     "credential_id": "UC-11de9d0e-6396-4463-ad2e-949a4a06d5a9",
//     "skills": [
//       "Prompt Engineering"
//     ]
//   },
//   {
//     "title": "Quantum Algorithms and Cryptography",
//     "issuer": "NPTEL",
//     "issued": "May 2025",
//     "credential_id": "NPTEL25CS61S653704198",
//     "skills": [
//       "Quantum Computing",
//       "Quantum Mechanics",
//       "Cryptography",
//       "Quantum Algorithms"
//     ]
//   },
//   {
//     "title": "Quantum Computing",
//     "issuer": "IBM",
//     "issued": "May 2025",
//     "credential_id": "PLAN-034A5530450D",
//     "skills": [
//       "Quantum Computing",
//       "Quantum Algorithms"
//     ]
//   },
//   {
//     "title": "Quantum Computing Fundamentals with Microsoft Azure Quantum",
//     "issuer": "Udemy",
//     "issued": "May 2025",
//     "credential_id": "UC-50225f5e-4aba-4f10-8c57-8ef05a49645e",
//     "skills": [
//       "Quantum Computing",
//       "Microsoft Azure"
//     ]
//   },
//   {
//     "title": "TCS iON Career Edge \u2013 Young Professional",
//     "issuer": "TCS iON",
//     "issued": "May 2025",
//     "credential_id": "240640-28283315-1016",
//     "skills": [
//       "Communication",
//       "Presentation Skills",
//       "Soft Skills",
//       "Resume Writing",
//       "Accounting",
//       "Artificial Intelligence (AI)",
//       "Time Management"
//     ]
//   },
//   {
//     "title": "The Complete Quantum Computing Course for Beginners",
//     "issuer": "Packt",
//     "issued": "May 2025",
//     "credential_id": "X75D12MNCYJ1",
//     "skills": [
//       "Algorithms"
//     ]
//   },
//   {
//     "title": "AWS Academy Graduate - AWS Academy Cloud Foundation",
//     "issuer": "Amazon Web Services (AWS)",
//     "issued": "Apr 2025",
//     "credential_id": "https://www.credly.com/badges/dc780f93-7435-46e3-abd1-0d8e554deb9c/print",
//     "skills": [
//       "AWS Pricing",
//       "AWS Architecture",
//       "AWS Cloud"
//     ]
//   },
//   {
//     "title": "Emotional Intelligence",
//     "issuer": "NPTEL",
//     "issued": "Apr 2025",
//     "skills": [
//       "Emotional Intelligence",
//       "Self-awareness",
//       "Leadership",
//       "Decision-Making",
//       "Interpersonal Skills"
//     ]
//   },
//   {
//     "title": "Introduction to Psychology",
//     "issuer": "NPTEL",
//     "issued": "Apr 2025",
//     "skills": [
//       "Cognitive Psychology",
//       "Emotional Intelligence",
//       "Behavioral Sciences"
//     ]
//   },
//   {
//     "title": "BCG - Data Science Job Simulation",
//     "issuer": "Forage",
//     "issued": "Mar 2025",
//     "credential_id": "PbsngJhxSy54qcKnw",
//     "skills": [
//       "Object-Oriented Programming (OOP)"
//     ]
//   },
//   {
//     "title": "City of Moreton Bay - Entrepreneurship and Innovation Job Simulation",
//     "issuer": "Forage",
//     "issued": "Mar 2025",
//     "credential_id": "vJTkXhuaCxqxvrem8"
//   },
//   {
//     "title": "Electronic Arts - Software Engineering Job Simulation",
//     "issuer": "Forage",
//     "issued": "Mar 2025",
//     "credential_id": "FygqshTwePyXZ2LXs"
//   },
//   {
//     "title": "Postman API Fundamentals Student Expert",
//     "issuer": "Canvas Credentials (Badgr)",
//     "issued": "Mar 2025",
//     "credential_id": "67cebd99193b202b45e8ad73"
//   },
//   {
//     "title": "Hewlett Packard Enterprise - Software Engineering Job Simulation",
//     "issuer": "Forage",
//     "issued": "Dec 2024",
//     "credential_id": "Z9oxTFYocRxyg7rtk",
//     "skills": [
//       "Spring Framework",
//       "Java"
//     ]
//   },
//   {
//     "title": "Cloud Computing",
//     "issuer": "Google Developer Groups",
//     "issued": "Dec 2024",
//     "skills": [
//       "Google Cloud Platform (GCP)",
//       "Cloud Computing"
//     ]
//   },
//   {
//     "title": "AI/ML for Geodata Analysis",
//     "issuer": "Indian Space Research Organisation (ISRO)",
//     "issued": "Aug 2024",
//     "credential_id": "4UTnw3WaNu",
//     "skills": [
//       "Machine Learning"
//     ]
//   },
//   {
//     "title": "Data Visualisation: Empowering Business with Effective Insights",
//     "issuer": "Forage",
//     "issued": "Aug 2024",
//     "credential_id": "QL5QPegaNqcH6y7Ke"
//   },
//   {
//     "title": "GenAI Job Simulation",
//     "issuer": "Forage",
//     "issued": "Aug 2024",
//     "credential_id": "QL5QPegaNqcH6y7Ke"
//   },
//   {
//     "title": "Getting Started with Artificial Intelligence",
//     "issuer": "IBM SkillsBuild",
//     "issued": "Aug 2024",
//     "credential_id": "https://www.credly.com/badges/8cb38686-2628-46b6-afd2-a579741ccbeb/public_url"
//   },
//   {
//     "title": "Google Cloud Computing Foundations & Generative AI",
//     "issuer": "GDSC",
//     "issued": "Feb 2024",
//     "skills": [
//       "Machine Learning"
//     ]
//   },
//   {
//     "title": "Software Engineering Virtual Experience Program",
//     "issuer": "Forage",
//     "issued": "Aug 2023",
//     "credential_id": "QL5QPegaNqcH6y7Ke"
//   }
// ];

// // Function to render certifications
// function renderCertifications() {
//   const container = document.querySelector('.certifications-grid');
//   if (!container) return;

//   certifications.forEach(cert => {
//     const card = document.createElement('div');
//     card.classList.add('cert-card');

//     const title = document.createElement('h3');
//     title.className = 'cert-title';
//     title.textContent = cert.title || 'No Title';

//     const issuer = document.createElement('p');
//     issuer.className = 'cert-issuer';
//     issuer.textContent = `Issued by: ${cert.issuer || 'Unknown Issuer'}`;

//     const issued = document.createElement('p');
//     issued.className = 'cert-issued';
//     issued.textContent = `Issued: ${cert.issued || 'Unknown Date'}`;

//     card.appendChild(title);
//     card.appendChild(issuer);
//     card.appendChild(issued);

//     if (cert.credential_id && cert.credential_id.startsWith('http')) {
//       const link = document.createElement('a');
//       link.href = cert.credential_id;
//       link.target = '_blank';
//       link.rel = 'noopener';
//       link.className = 'cert-link';
//       link.textContent = 'View Credential';
//       card.appendChild(link);
//     }

//     if (cert.skills && cert.skills.length > 0) {
//       const skills = document.createElement('p');
//       skills.className = 'cert-skills';
//       skills.textContent = 'Skills: ' + cert.skills.join(', ');
//       card.appendChild(skills);
//     }

//     container.appendChild(card);
//   });
// }

// // Call the function after DOM is ready
// document.addEventListener('DOMContentLoaded', renderCertifications);

// // Initialize mobile menu
// initMobileMenu();

// // =========================================
// // FEATURED COURSES CAROUSEL CONTROLLER
// // =========================================
// function initFeaturedCoursesCarousel() {
//   const track = document.getElementById('udemyTrack');
//   const slides = document.querySelectorAll('.udemy-slide');
//   const prevBtn = document.getElementById('udemyPrev');
//   const nextBtn = document.getElementById('udemyNext');

//   if (!track || slides.length === 0) return;

//   let currentIndex = 0;
//   const totalSlides = slides.length;

//   function updateCarousel() {
//     track.style.transform = `translateX(-${currentIndex * 100}%)`;
//   }

//   nextBtn?.addEventListener('click', () => {
//     currentIndex = (currentIndex + 1) % totalSlides;
//     updateCarousel();
//   });

//   prevBtn?.addEventListener('click', () => {
//     currentIndex = (currentIndex - 1 + totalSlides) % totalSlides;
//     updateCarousel();
//   });

//   // Mobile Touch / Swipe Gesture Support
//   let touchStartX = 0;
//   let touchEndX = 0;

//   track.addEventListener('touchstart', (e) => {
//     touchStartX = e.touches[0].clientX;
//   }, { passive: true });

//   track.addEventListener('touchend', (e) => {
//     touchEndX = e.changedTouches[0].clientX;
//     const swipeThreshold = 50;

//     if (touchStartX - touchEndX > swipeThreshold) {
//       currentIndex = (currentIndex + 1) % totalSlides;
//       updateCarousel();
//     } else if (touchEndX - touchStartX > swipeThreshold) {
//       currentIndex = (currentIndex - 1 + totalSlides) % totalSlides;
//       updateCarousel();
//     }
//   }, { passive: true });
// }

// // Initialize on DOM load
// document.addEventListener('DOMContentLoaded', initFeaturedCoursesCarousel);
/*
 * Mohd Saqib Portfolio — app.js (Phase 3)
 * Centralized UI behavior and interaction layer.
 *
 * Responsibilities:
 * - Theme switching
 * - Navigation / mobile menu
 * - Scroll UI / active navigation / back-to-top
 * - Skill and reveal animations
 * - Contact form submission
 * - Featured course carousel
 * - Certifications rendering
 * - Floating 3D enhancement
 * - Lightweight click tracking hooks
 */

(function () {
  'use strict';

  const SELECTORS = {
    html: document.documentElement,
    header: '.header',
    navLinks: '.nav-link',
    navMenu: '.nav-links',
    mobileToggle: '.mobile-menu-toggle',
    themeToggle: '#theme-toggle',
    contactForm: '#contact-form',
    formStatus: '#form-status',
    backToTop: '#backToTop',
    legacyBackToTop: '#myBtn',
    scrollProgress: '#myScrollBar',
    carouselTrack: '#udemyTrack',
    carouselSlides: '.udemy-slide',
    carouselPrev: '#udemyPrev',
    carouselNext: '#udemyNext',
    certifications: '.certifications-grid'
  };

  const $ = (selector, root = document) =>
    root.querySelector(selector);

  const $$ = (selector, root = document) =>
    Array.from(root.querySelectorAll(selector));

  function onReady(callback) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', callback, {
        once: true
      });
    } else {
      callback();
    }
  }

  /* =========================================
     THEME
     ========================================= */

  function initThemeToggle() {
    const toggle = $(SELECTORS.themeToggle);

    if (!toggle) return;

    const icon = toggle.querySelector('i');
    const html = SELECTORS.html;

    const storedTheme = localStorage.getItem('theme');

    const initialTheme =
      storedTheme === 'dark' ? 'dark' : 'light';

    html.setAttribute(
      'data-color-scheme',
      initialTheme
    );

    updateThemeIcon(initialTheme, icon);

    toggle.setAttribute(
      'aria-pressed',
      String(initialTheme === 'dark')
    );

    toggle.addEventListener('click', () => {
      const current =
        html.getAttribute('data-color-scheme') === 'dark'
          ? 'dark'
          : 'light';

      const next =
        current === 'dark'
          ? 'light'
          : 'dark';

      html.setAttribute(
        'data-color-scheme',
        next
      );

      localStorage.setItem(
        'theme',
        next
      );

      updateThemeIcon(
        next,
        icon
      );

      toggle.setAttribute(
        'aria-pressed',
        String(next === 'dark')
      );
    });
  }

  function updateThemeIcon(theme, icon) {
    if (!icon) return;

    icon.className =
      theme === 'dark'
        ? 'fa-solid fa-sun'
        : 'fa-solid fa-moon';
  }

  /* =========================================
     MOBILE NAVIGATION
     ========================================= */

  function initMobileMenu() {
    const toggle = $(SELECTORS.mobileToggle);
    const menu = $(SELECTORS.navMenu);

    if (!toggle || !menu) return;

    const setMenuState = (open) => {
      menu.classList.toggle(
        'active',
        open
      );

      toggle.classList.toggle(
        'active',
        open
      );

      toggle.setAttribute(
        'aria-expanded',
        String(open)
      );
    };

    toggle.setAttribute(
      'aria-expanded',
      'false'
    );

    toggle.addEventListener('click', () => {
      setMenuState(
        !menu.classList.contains('active')
      );
    });

    $$(SELECTORS.navLinks).forEach(link => {
      link.addEventListener('click', () => {
        setMenuState(false);
      });
    });

    document.addEventListener('click', event => {
      if (!menu.classList.contains('active')) {
        return;
      }

      if (
        !menu.contains(event.target) &&
        !toggle.contains(event.target)
      ) {
        setMenuState(false);
      }
    });

    window.addEventListener(
      'resize',
      () => {
        if (window.innerWidth > 768) {
          setMenuState(false);
        }
      },
      { passive: true }
    );
  }

  /* =========================================
     SMOOTH NAVIGATION
     ========================================= */

  function initSmoothScrolling() {
    $$(SELECTORS.navLinks).forEach(link => {
      link.addEventListener('click', event => {
        const href =
          link.getAttribute('href');

        if (
          !href ||
          !href.startsWith('#') ||
          href.length === 1
        ) {
          return;
        }

        const target =
          document.querySelector(href);

        if (!target) return;

        event.preventDefault();

        const header =
          $(SELECTORS.header);

        const offset =
          header
            ? header.getBoundingClientRect().height
            : 0;

        const top =
          window.scrollY +
          target.getBoundingClientRect().top -
          offset -
          8;

        window.scrollTo({
          top: Math.max(0, top),
          behavior: 'smooth'
        });

        history.replaceState(
          null,
          '',
          href
        );
      });
    });
  }

  /* =========================================
     SCROLL UI
     One scroll listener instead of multiple
     window.onscroll handlers.
     ========================================= */

  function initScrollUI() {
    const header =
      $(SELECTORS.header);

    const backToTop =
      $(SELECTORS.backToTop);

    const legacyBackToTop =
      $(SELECTORS.legacyBackToTop);

    const progress =
      $(SELECTORS.scrollProgress);

    const sections =
      $$('section[id]');

    const navLinks =
      $$(SELECTORS.navLinks);

    let ticking = false;

    const update = () => {
      const scrollY =
        window.scrollY;

      const headerHeight =
        header
          ? header.getBoundingClientRect().height
          : 0;

      if (header) {
        header.classList.toggle(
          'scrolled',
          scrollY > 50
        );

        header.style.boxShadow =
          scrollY > 50
            ? '0 2px 20px rgba(0, 0, 0, 0.1)'
            : 'none';
      }

      const shouldShowTop =
        scrollY > 300;

      if (backToTop) {
        backToTop.style.display =
          shouldShowTop
            ? 'block'
            : 'none';
      }

      if (legacyBackToTop) {
        legacyBackToTop.style.display =
          shouldShowTop
            ? 'block'
            : 'none';
      }

      if (progress) {
        const max =
          document.documentElement.scrollHeight -
          window.innerHeight;

        const percent =
          max > 0
            ? Math.min(
                100,
                Math.max(
                  0,
                  (scrollY / max) * 100
                )
              )
            : 0;

        progress.style.width =
          `${percent}%`;
      }

      let current = '';

      for (const section of sections) {
        const top =
          section.getBoundingClientRect().top +
          scrollY;

        if (
          scrollY >=
          top -
          headerHeight -
          80
        ) {
          current =
            section.id;
        }
      }

      navLinks.forEach(link => {
        link.classList.toggle(
          'active',
          link.getAttribute('href') ===
            `#${current}`
        );
      });

      ticking = false;
    };

    const requestUpdate = () => {
      if (!ticking) {
        window.requestAnimationFrame(
          update
        );

        ticking = true;
      }
    };

    window.addEventListener(
      'scroll',
      requestUpdate,
      { passive: true }
    );

    window.addEventListener(
      'resize',
      requestUpdate,
      { passive: true }
    );

    if (backToTop) {
      backToTop.addEventListener(
        'click',
        scrollToTop
      );
    }

    if (legacyBackToTop) {
      legacyBackToTop.addEventListener(
        'click',
        scrollToTop
      );
    }

    update();
  }

  function scrollToTop(event) {
    if (event) {
      event.preventDefault();
    }

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  // Compatibility with existing HTML:
  // onclick="topFunction()"
  window.topFunction = scrollToTop;

  /* =========================================
     SKILLS + REVEAL ANIMATIONS
     ========================================= */

  function initAnimations() {
    const reducedMotion =
      window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

    if (reducedMotion) {
      $$('.progress-bar').forEach(bar => {
        const category =
          bar.closest(
            '.skill-category'
          );

        const percentage =
          category?.getAttribute(
            'data-percentage'
          );

        if (percentage) {
          bar.style.width =
            `${percentage}%`;
        }
      });

      return;
    }

    if (
      !(
        'IntersectionObserver' in
        window
      )
    ) {
      $$('.progress-bar').forEach(bar => {
        const percentage =
          bar.closest(
            '.skill-category'
          )?.getAttribute(
            'data-percentage'
          );

        if (percentage) {
          bar.style.width =
            `${percentage}%`;
        }
      });

      return;
    }

    const revealObserver =
      new IntersectionObserver(
        (entries, observer) => {
          entries.forEach(entry => {
            if (!entry.isIntersecting) {
              return;
            }

            entry.target.classList.add(
              'fade-in-up',
              'visible'
            );

            observer.unobserve(
              entry.target
            );
          });
        },
        {
          threshold: 0.1,
          rootMargin:
            '0px 0px -50px 0px'
        }
      );

    $$(
      '.card, .achievement-item, .section-title, .fade-in'
    ).forEach(element => {
      revealObserver.observe(
        element
      );
    });

    const skillObserver =
      new IntersectionObserver(
        (entries, observer) => {
          entries.forEach(entry => {
            if (!entry.isIntersecting) {
              return;
            }

            const category =
              entry.target;

            const percentage =
              category.getAttribute(
                'data-percentage'
              );

            const bar =
              category.querySelector(
                '.progress-bar'
              );

            if (
              bar &&
              percentage !== null
            ) {
              const value =
                Math.max(
                  0,
                  Math.min(
                    100,
                    Number(percentage)
                  )
                );

              bar.style.width =
                `${value}%`;

              bar.classList.add(
                'animated'
              );
            }

            observer.unobserve(
              category
            );
          });
        },
        {
          threshold: 0.2
        }
      );

    $$('.skill-category').forEach(
      category =>
        skillObserver.observe(category)
    );
  }

  /* =========================================
     CONTACT FORM
     Uses the existing /api/contact endpoint
     from the HTML.
     ========================================= */

  function initContactForm() {
    const form =
      $(SELECTORS.contactForm);

    const status =
      $(SELECTORS.formStatus);

    if (!form || !status) {
      return;
    }

    let submitting = false;

    form.addEventListener(
      'submit',
      async event => {
        event.preventDefault();

        if (submitting) {
          return;
        }

        const name =
          form.name?.value.trim() || '';

        const email =
          form.email?.value.trim() || '';

        const message =
          form.message?.value.trim() || '';

        if (
          !name ||
          !email ||
          !message
        ) {
          showFormStatus(
            status,
            'Please fill in all fields.',
            'error'
          );

          return;
        }

        if (!isValidEmail(email)) {
          showFormStatus(
            status,
            'Please enter a valid email address.',
            'error'
          );

          return;
        }

        const endpoint =
          form.getAttribute('action') ||
          '/api/contact';

        const submitButton =
          form.querySelector(
            'button[type="submit"]'
          );

        submitting = true;

        if (submitButton) {
          submitButton.disabled =
            true;

          submitButton.dataset.originalText =
            submitButton.textContent;

          submitButton.textContent =
            'Sending...';
        }

        showFormStatus(
          status,
          'Sending message...',
          'info'
        );

        try {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 8000);
          const response =
            await fetch(
              endpoint,
              {
                method: 'POST',
                headers: {
                  'Accept':
                    'application/json',
                  'Content-Type':
                    'application/json'
                },
                signal: controller.signal,
                body: JSON.stringify({
                  name,
                  email,
                  message,
                  subject:
                    'Portfolio contact form'
                })
              }
            );
          clearTimeout(timeout);

          if (!response.ok) {
            throw new Error(
              `Contact request failed: ${response.status}`
            );
          }

          form.reset();

          showFormStatus(
            status,
            '✅ Message sent successfully!',
            'success'
          );
        } catch (error) {
          console.error(
            'Contact form error:',
            error
          );

          showFormStatus(
            status,
            '❌ Unable to send the message right now. Please try again later.',
            'error'
          );
        } finally {
          submitting = false;

          if (submitButton) {
            submitButton.disabled =
              false;

            submitButton.textContent =
              submitButton.dataset
                .originalText ||
              'Send Message';
          }
        }
      }
    );
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      email
    );
  }

  function showFormStatus(
    element,
    message,
    type
  ) {
    if (!element) {
      return;
    }

    element.textContent =
      message;

    element.className =
      `mt-8 ${type}`;

    element.classList.remove(
      'hidden'
    );

    if (type === 'success') {
      window.setTimeout(
        () =>
          element.classList.add(
            'hidden'
          ),
        5000
      );
    }
  }

  /* =========================================
     PROJECT CARD ANIMATION DELAYS
     ========================================= */

  function initProjectCardAnimations() {
    $$('.project-card').forEach(
      (card, index) => {
        card.style.animationDelay =
          `${Math.min(
            index * 0.1,
            0.8
          )}s`;
      }
    );
  }

  /* =========================================
     CURRENT YEAR
     ========================================= */

  function setCurrentYear() {
    const year =
      $('#year');

    if (year) {
      year.textContent =
        String(
          new Date().getFullYear()
        );
    }
  }

  /* =========================================
     KEYBOARD ACCESSIBILITY
     ========================================= */

  function initKeyboardAccessibility() {
    document.addEventListener(
      'keydown',
      event => {
        if (event.key === 'Tab') {
          document.body.classList.add(
            'using-keyboard'
          );
        }
      }
    );

    document.addEventListener(
      'mousedown',
      () => {
        document.body.classList.remove(
          'using-keyboard'
        );
      }
    );
  }

  /* =========================================
     FLOATING 3D ORB (DISABLED FOR CLEAN SCROLL)
     ========================================= */

  function initFloating3D() {
    // Intentionally disabled to keep page scrolling smooth and uncluttered.
  }

  /* =========================================
     CERTIFICATIONS
     ========================================= */

  const certifications = [
    {
      title: 'BSc in Programming and Data Science (Course Completion)',
      issuer: 'IIT Madras',
      issued: 'Sep 2026',
      category: 'IIT Madras',
      credential_id: '24F1001940',
      image: 'images/certificates/iitm-bsc-2026.jpg',
      skills: ['Data Science', 'Machine Learning', 'Full-Stack Development', 'Statistical Computing']
    },
    {
      title: 'B.Tech in Computer Engineering — Provisional Certificate (First Division, CPI 8.39)',
      issuer: 'Jamia Millia Islamia, New Delhi',
      issued: 'Jun 2026',
      category: 'JMI B.Tech',
      credential_id: '22BCS059 | Enrol 22-03650 | CPI 8.39/10',
      image: 'images/certificates/jmi-btech-provisional-2026.jpg',
      skills: ['Computer Engineering', 'First Division', '193 Credits', '0 Backlogs']
    },
    {
      title: 'B.Tech Computer Engineering — Consolidated Marksheet (Sem I–VIII SPIs)',
      issuer: 'Jamia Millia Islamia, New Delhi',
      issued: 'Jun 2026',
      category: 'JMI B.Tech',
      credential_id: '22BCS059 | Sem VIII SPI 8.58 | CPI 8.39/10',
      image: 'images/certificates/jmi-btech-marksheet-2026.jpg',
      skills: ['Sem I: 8.32', 'Sem II: 8.73', 'Sem III: 8.48', 'Sem IV: 8.54', 'Sem V: 8.30', 'Sem VI: 8.00', 'Sem VII: 8.36', 'Sem VIII: 8.58', 'Major Project: A+', 'NLP Lab: O']
    },
    {
      title: 'Foundation: Introduction to LangChain - Python',
      issuer: 'LangChain Academy',
      issued: 'Aug 2026',
      category: 'AI & Cloud',
      credential_id: 'e1af5flwcy',
      image: 'images/certificates/langchain-python-2026.jpg',
      skills: ['LangChain', 'LangGraph', 'Agentic AI', 'Python']
    },
    {
      title: 'IBM RAG and Agentic AI (Professional Certificate Specialization)',
      issuer: 'IBM (Coursera)',
      issued: 'Apr 2026',
      category: 'AI & Cloud',
      credential_id: 'N6CZPR0B9KE6',
      verify_url: 'https://www.coursera.org/account/accomplishments/specialization/N6CZPR0B9KE6',
      image: 'images/certificates/ibm-rag-agentic-ai-2026.jpg',
      skills: ['RAG', 'LangChain', 'LangGraph', 'CrewAI', 'AutoGen', 'MCP', 'Vector Databases']
    },
    {
      title: 'AI Agent Developer Specialization',
      issuer: 'Vanderbilt University (Coursera)',
      issued: 'Apr 2026',
      category: 'AI & Cloud',
      credential_id: 'OUT1KCEPOE5L',
      verify_url: 'https://www.coursera.org/account/accomplishments/specialization/OUT1KCEPOE5L',
      image: 'images/certificates/vanderbilt-ai-agent-2026.jpg',
      skills: ['Agentic AI Development', 'Prompt Engineering', 'Python', 'Autonomous Agents']
    },
    {
      title: 'Programming with Google Go Specialization',
      issuer: 'UC Irvine (Coursera)',
      issued: 'Apr 2026',
      category: 'Dev & Simulations',
      credential_id: 'K27IPPVVQB0O',
      verify_url: 'https://www.coursera.org/account/accomplishments/specialization/K27IPPVVQB0O',
      image: 'images/certificates/uci-google-go-2026.jpg',
      skills: ['Go (Programming Language)', 'Go Concurrency', 'Systems Programming']
    },
    {
      title: 'Advanced Network Security Specialization',
      issuer: 'LearnQuest (Coursera)',
      issued: 'Apr 2026',
      category: 'AI & Cloud',
      credential_id: 'DIOK6I59M377',
      verify_url: 'https://www.coursera.org/account/accomplishments/specialization/DIOK6I59M377',
      image: 'images/certificates/learnquest-network-security-2026.jpg',
      skills: ['Network Security', 'Zero Trust', 'Cloud & Hybrid Security', 'Threat Mitigation']
    },
    {
      title: 'GATE 2026 — Data Science and Artificial Intelligence (DA)',
      issuer: 'IIT Guwahati (GATE / NCB)',
      issued: 'Mar 2026',
      category: 'GATE',
      credential_id: 'DA26S83040095 | AIR 4412 | Score 442',
      image: 'images/certificates/gate-2026-da.jpg',
      skills: ['Machine Learning', 'Probability & Statistics', 'Linear Algebra', 'AI']
    },
    {
      title: 'GATE 2026 — Computer Science and Information Technology (CS)',
      issuer: 'IIT Guwahati (GATE / NCB)',
      issued: 'Mar 2026',
      category: 'GATE',
      credential_id: 'CS26S33040107 | AIR 5633 | Score 533',
      image: 'images/certificates/gate-2026-cs.jpg',
      skills: ['Algorithms', 'Operating Systems', 'DBMS', 'Computer Networks']
    },
    {
      title: 'Certificate of Enrollment — Islamic Studies (2-Year Program)',
      issuer: 'Zad Academy',
      issued: 'Jan 2026',
      category: 'Experience & Edu',
      credential_id: 'Batch 2026-2028',
      image: 'images/certificates/zad-academy-enrollment-2026.jpg',
      skills: ['Research Skills', 'Critical Thinking', 'Classical Studies']
    },
    {
      title: 'Introduction to Large Language Models (LLMs) (Elite Silver - 75%)',
      issuer: 'NPTEL (IIT Madras)',
      issued: 'Nov 2025',
      category: 'NPTEL',
      credential_id: 'NPTEL25CS161S1165400699',
      verify_url: 'https://internalapp.nptel.ac.in/NOC/NOC25/SEM2/Ecertificates/106/noc25-cs161/Course/NPTEL25CS161S116540069910651231.pdf',
      image: 'images/certificates/nptel-llm-2025.jpg',
      skills: ['Large Language Models (LLM)', 'Deep Learning', 'Transformers']
    },
    {
      title: 'Hardware Modeling using Verilog (NPTEL - 55%)',
      issuer: 'NPTEL (IIT Kharagpur / IITM BS Credit Transfer)',
      issued: 'Sep 2025',
      category: 'NPTEL',
      credential_id: 'NPTEL25CS155S643901872',
      image: 'images/certificates/nptel-verilog-2025.jpg',
      skills: ['Verilog', 'Digital Hardware Design', 'RTL Modeling']
    },
    {
      title: 'Artificial Intelligence for Economics (NPTEL - 52%)',
      issuer: 'NPTEL (IIT Kharagpur / IITM BS Credit Transfer)',
      issued: 'Sep 2025',
      category: 'NPTEL',
      credential_id: 'NPTEL25CS152S543901801',
      image: 'images/certificates/nptel-ai-economics-2025.jpg',
      skills: ['Artificial Intelligence', 'Applied Economics', 'Data Modeling']
    },
    {
      title: 'Reinforcement Learning (12-Week Proctored Course)',
      issuer: 'NPTEL (IIT Madras)',
      issued: 'Nov 2025',
      category: 'NPTEL',
      credential_id: 'NPTEL25CS92S365400585',
      image: 'images/certificates/nptel-rl-2025.jpg',
      skills: ['Reinforcement Learning', 'MDPs', 'Policy Optimization']
    },
    {
      title: 'Diploma in Data Science (Provisional Certificate)',
      issuer: 'IIT Madras',
      issued: 'Sep 2025',
      category: 'IIT Madras',
      credential_id: '24F1001940',
      image: 'images/certificates/iitm-diploma-ds-2025.jpg',
      skills: ['Machine Learning Foundations', 'ML Techniques', 'ML Practice', 'BDM']
    },
    {
      title: 'Diploma in Programming (Provisional Certificate)',
      issuer: 'IIT Madras',
      issued: 'Sep 2025',
      category: 'IIT Madras',
      credential_id: '24F1001940',
      image: 'images/certificates/iitm-diploma-prog-2025.jpg',
      skills: ['MAD I & II', 'DBMS', 'PDSA', 'System Commands', 'Java']
    },
    {
      title: 'R Programming - R Programming Language Beginners to Pro',
      issuer: 'Udemy',
      issued: 'Jun 2025',
      category: 'Dev & Simulations',
      credential_id: 'UC-96714476-5206-430e-b69e-dd1c8da8caa9',
      verify_url: 'https://udemy-certificate.s3.amazonaws.com/image/UC-96714476-5206-430e-b69e-dd1c8da8caa9.jpg',
      image: 'images/certificates/udemy-r-programming-2025.jpg',
      skills: ['R (Programming Language)', 'Data Analysis', 'Data Visualization']
    },
    {
      title: '2025 R Programming Bootcamp for Absolute Beginners',
      issuer: 'Udemy',
      issued: 'Jun 2025',
      category: 'Dev & Simulations',
      credential_id: 'UC-a9096d27-adeb-4de9-ba39-bc1c99dd695a',
      verify_url: 'https://ude.my/UC-a9096d27-adeb-4de9-ba39-bc1c99dd695a',
      image: 'images/certificates/udemy-r-bootcamp-2025.jpg',
      skills: ['R (Programming Language)', 'Statistical Computing']
    },
    {
      title: 'Complete Data Science, Machine Learning, DL, NLP Bootcamp',
      issuer: 'Udemy',
      issued: 'May 2025',
      category: 'AI & Cloud',
      credential_id: 'UC-051a5a67-df3d-47d3-9e2b-a92a00e541f4',
      verify_url: 'https://ude.my/UC-051a5a67-df3d-47d3-9e2b-a92a00e541f4',
      image: 'images/certificates/udemy-complete-ds-bootcamp-2025.jpg',
      skills: ['Data Science', 'Machine Learning', 'Deep Learning', 'NLP']
    },
    {
      title: 'SQL (Intermediate)',
      issuer: 'HackerRank',
      issued: 'May 2025',
      category: 'Dev & Simulations',
      credential_id: '82F37102B2B3',
      verify_url: 'https://www.hackerrank.com/certificates/82f37102b2b3',
      image: 'images/certificates/hackerrank-sql-intermediate-2025.jpg',
      skills: ['SQL', 'Joins & Subqueries', 'Aggregations']
    },
    {
      title: 'Building LLM Applications With Prompt Engineering',
      issuer: 'NVIDIA',
      issued: 'May 2025',
      category: 'AI & Cloud',
      credential_id: 'Ab-gYy8sTUOGKS6sGPpn6w',
      verify_url: 'https://learn.nvidia.com/certificates?id=Ab-gYy8sTUOGKS6sGPpn6w',
      image: 'images/certificates/nvidia-llm-prompt-2025.jpg',
      skills: ['Large Language Models', 'Prompt Engineering', 'Generative AI']
    },
    {
      title: 'MLOps Tools: MLflow and Hugging Face',
      issuer: 'Duke University (Coursera)',
      issued: 'May 2025',
      category: 'AI & Cloud',
      credential_id: '0ZHYY4CD861B',
      verify_url: 'https://coursera.org/verify/0ZHYY4CD861B',
      image: 'images/certificates/duke-mlops-tools-2025.jpg',
      skills: ['MLflow', 'Hugging Face', 'MLOps']
    },
    {
      title: 'MLOps | Machine Learning Operations',
      issuer: 'Duke University (Coursera)',
      issued: 'May 2025',
      category: 'AI & Cloud',
      credential_id: 'JUBMWZWC9X30',
      verify_url: 'https://www.coursera.org/account/accomplishments/specialization/certificate/JUBMWZWC9X30',
      image: 'images/certificates/duke-mlops-2025.jpg',
      skills: ['MLOps', 'Microsoft Azure']
    },
    {
      title: 'Introducing Generative AI with AWS',
      issuer: 'Udacity',
      issued: 'May 2025',
      category: 'AI & Cloud',
      credential_id: 'e443737a-3c52-11f0-b3a3-e7d3d7b94855',
      verify_url: 'https://www.udacity.com/certificate/e/e443737a-3c52-11f0-b3a3-e7d3d7b94855',
      image: 'images/certificates/udacity-genai-aws-2025.jpg',
      skills: ['Generative AI', 'AWS', 'Prompt Engineering']
    },
    {
      title: 'Google AI Essentials',
      issuer: 'Google (Coursera)',
      issued: 'May 2025',
      category: 'AI & Cloud',
      credential_id: 'TFB2BUAGEOGZ',
      verify_url: 'https://www.coursera.org/account/accomplishments/specialization/TFB2BUAGEOGZ',
      image: 'images/certificates/google-ai-essentials-2025.jpg',
      skills: ['Artificial Intelligence (AI)', 'Prompt Engineering', 'Generative AI', 'Data Ethics']
    },
    {
      title: 'Accelerate Your Job Search with AI',
      issuer: 'Google (Coursera)',
      issued: 'May 2025',
      category: 'AI & Cloud',
      credential_id: 'P0Y1J8V51J3P',
      verify_url: 'https://coursera.org/verify/P0Y1J8V51J3P',
      image: 'images/certificates/google-job-ai-2025.jpg',
      skills: ['Applied AI', 'Productivity']
    },
    {
      title: 'Foundations of AI and Machine Learning',
      issuer: 'Coursera',
      issued: 'May 2025',
      category: 'AI & Cloud',
      credential_id: '6UGSKTVUYF21',
      verify_url: 'https://coursera.org/verify/6UGSKTVUYF21',
      image: 'images/certificates/coursera-foundations-ai-2025.jpg',
      skills: ['Machine Learning', 'Artificial Intelligence']
    },
    {
      title: 'Google IT Support',
      issuer: 'Google (Coursera)',
      issued: 'May 2025',
      category: 'Dev & Simulations',
      credential_id: 'L6N954SVI6KW',
      verify_url: 'https://www.coursera.org/account/accomplishments/professional-cert/certificate/L6N954SVI6KW',
      image: 'images/certificates/google-it-support-2025.jpg',
      skills: ['Networking', 'System Administration', 'Security']
    },
    {
      title: 'Quantum Algorithms and Cryptography',
      issuer: 'NPTEL (IIT Madras)',
      issued: 'May 2025',
      category: 'NPTEL',
      credential_id: 'NPTEL25CS61S653704198',
      image: 'images/certificates/nptel-quantum-crypto-2025.jpg',
      skills: ['Quantum Computing', 'Quantum Mechanics', 'Cryptography', 'Quantum Algorithms']
    },
    {
      title: 'Blockchain and its Applications',
      issuer: 'NPTEL (IIT Kharagpur)',
      issued: 'May 2025',
      category: 'NPTEL',
      credential_id: 'NPTEL25CS08S553703455',
      verify_url: 'https://internalapp.nptel.ac.in/NOC/NOC25/SEM1/Ecertificates/106/noc25-cs08/Course/NPTEL25CS08S55370345504212853.pdf',
      image: 'images/certificates/nptel-blockchain-2025.jpg',
      skills: ['Blockchain', 'Distributed Systems']
    },
    {
      title: 'Quantum Enigmas (Quantum Computing)',
      issuer: 'IBM SkillsBuild',
      issued: 'May 2025',
      category: 'AI & Cloud',
      credential_id: 'PLAN-034A5530450D',
      verify_url: 'https://skills.yourlearning.ibm.com/certificate/share/d27518ce15ewogICJsZWFybmVyQ05VTSIgOiAiMjUyMjc1NVJFRyIsCiAgIm9iamVjdFR5cGUiIDogIkFDVElWSVRZIiwKICAib2JqZWN0SWQiIDogIlBMQU4tMDM0QTU1MzA0NTBEIgp9be940750ca-10',
      image: 'images/certificates/ibm-quantum-2025.jpg',
      skills: ['Quantum Computing', 'Quantum Algorithms']
    },
    {
      title: 'Practical Quantum Computing with IBM Qiskit for Beginners',
      issuer: 'Packt (Coursera)',
      issued: 'May 2025',
      category: 'AI & Cloud',
      credential_id: 'TMC5KZ0ILM1T',
      verify_url: 'https://coursera.org/verify/TMC5KZ0ILM1T',
      image: 'images/certificates/packt-qiskit-2025.jpg',
      skills: ['Qiskit', 'Quantum Computing', 'Cryptography']
    },
    {
      title: 'The Complete Quantum Computing Course for Beginners',
      issuer: 'Packt (Coursera)',
      issued: 'May 2025',
      category: 'AI & Cloud',
      credential_id: 'X75D12MNCYJ1',
      verify_url: 'https://www.coursera.org/account/accomplishments/specialization/certificate/X75D12MNCYJ1',
      image: 'images/certificates/packt-quantum-2025.jpg',
      skills: ['Quantum Algorithms']
    },
    {
      title: 'Quantum Kitchen: Cooking Up Concepts in Quantum Computing',
      issuer: 'Udemy',
      issued: 'May 2025',
      category: 'AI & Cloud',
      credential_id: 'UC-e7e6c3e9-60c9-46f0-960b-420f54349acf',
      verify_url: 'https://ude.my/UC-e7e6c3e9-60c9-46f0-960b-420f54349acf',
      image: 'images/certificates/udemy-quantum-kitchen-2025.jpg',
      skills: ['Quantum Computing']
    },
    {
      title: 'Quantum Computing Fundamentals with Microsoft Azure Quantum',
      issuer: 'Udemy',
      issued: 'May 2025',
      category: 'AI & Cloud',
      credential_id: 'UC-50225f5e-4aba-4f10-8c57-8ef05a49645e',
      verify_url: 'https://udemy-certificate.s3.amazonaws.com/pdf/UC-50225f5e-4aba-4f10-8c57-8ef05a49645e.pdf',
      image: 'images/certificates/udemy-azure-quantum-2025.jpg',
      skills: ['Quantum Computing', 'Microsoft Azure']
    },
    {
      title: 'Prompt Engineering for Everyone (Tool-Agnostic)',
      issuer: 'Udemy',
      issued: 'May 2025',
      category: 'AI & Cloud',
      credential_id: 'UC-11de9d0e-6396-4463-ad2e-949a4a06d5a9',
      verify_url: 'https://www.udemy.com/certificate/UC-11de9d0e-6396-4463-ad2e-949a4a06d5a9/',
      image: 'images/certificates/udemy-prompt-engineering-2025.jpg',
      skills: ['Prompt Engineering']
    },
    {
      title: 'TCS iON Career Edge – Young Professional',
      issuer: 'TCS iON',
      issued: 'May 2025',
      category: 'Dev & Simulations',
      credential_id: '240640-28283315-1016',
      image: 'images/certificates/tcs-ion-career-edge-2025.jpg',
      skills: ['Communication', 'Presentation Skills', 'Artificial Intelligence (AI)', 'Time Management']
    },
    {
      title: 'DLA Piper - Global Cyber with Data Privacy Job Simulation',
      issuer: 'Forage',
      issued: 'May 2025',
      category: 'Dev & Simulations',
      credential_id: 'jPdQR9hkxZi2xnByu',
      verify_url: 'https://forage-uploads-prod.s3.amazonaws.com/completion-certificates/uxGH3sjkNN8brpyKQ/BF9cCduWYEyMJiLea_uxGH3sjkNN8brpyKQ_QL5QPegaNqcH6y7Ke_1748503344476_completion_certificate.pdf',
      image: 'images/certificates/forage-dlapiper-cyber-2025.jpg',
      skills: ['Cybersecurity', 'Data Privacy']
    },
    {
      title: 'Fundamentals of Digital Marketing',
      issuer: 'Google Digital Garage',
      issued: 'May 2025',
      category: 'Dev & Simulations',
      credential_id: '385511428',
      verify_url: 'https://skillshop.exceedlms.com/student/award/V2GmUuD6RtpnGasYK8epRja8',
      image: 'images/certificates/google-digital-marketing-2025.jpg',
      skills: ['Digital Marketing', 'Analytics']
    },
    {
      title: 'AWS Academy Graduate - AWS Academy Cloud Foundations',
      issuer: 'Amazon Web Services (AWS)',
      issued: 'Apr 2025',
      category: 'AI & Cloud',
      credential_id: 'AWS-CF-2025',
      verify_url: 'https://www.credly.com/badges/dc780f93-7435-46e3-abd1-0d8e554deb9c/public_url',
      image: 'images/certificates/aws-cloud-foundations-cert.jpg',
      skills: ['AWS Pricing', 'AWS Architecture', 'AWS Cloud']
    },
    {
      title: 'Introduction to Psychology (Elite - 64%)',
      issuer: 'NPTEL (IIT Kanpur)',
      issued: 'Apr 2025',
      category: 'NPTEL',
      credential_id: 'NPTEL25HS47S634100740',
      verify_url: 'https://internalapp.nptel.ac.in/NOC/NOC25/SEM1/Ecertificates/109/noc25-hs47/Course/NPTEL25HS47S63410074001217955.pdf',
      image: 'images/certificates/nptel-psychology-2025.jpg',
      skills: ['Cognitive Psychology', 'Behavioral Sciences']
    },
    {
      title: 'Emotional Intelligence',
      issuer: 'NPTEL (IIT Kharagpur)',
      issued: 'Apr 2025',
      category: 'NPTEL',
      credential_id: 'NPTEL25HS16S534100010',
      verify_url: 'https://internalapp.nptel.ac.in/NOC/NOC25/SEM1/Ecertificates/109/noc25-hs16/Course/NPTEL25HS16S53410001001217955.pdf',
      image: 'images/certificates/nptel-emotional-intelligence-2025.jpg',
      skills: ['Emotional Intelligence', 'Leadership', 'Decision-Making']
    },
    {
      title: 'GATE 2025 — Computer Science and Information Technology (CS)',
      issuer: 'IIT Roorkee (GATE / NCB)',
      issued: 'Mar 2025',
      category: 'GATE',
      credential_id: 'CS25S23047349 | AIR 19312 | Score 364',
      image: 'images/certificates/gate-2025-cs.jpg',
      skills: ['Algorithms', 'Data Structures', 'Computer Systems']
    },
    {
      title: 'Postman API Fundamentals Student Expert',
      issuer: 'Postman / Canvas Credentials',
      issued: 'Mar 2025',
      category: 'Dev & Simulations',
      credential_id: '67cebd99193b202b45e8ad73',
      verify_url: 'https://api.badgr.io/public/assertions/dL6z79vTQmW6r-AV72Hipg',
      image: 'images/certificates/postman-api-expert-2025.jpg',
      skills: ['REST APIs', 'API Testing', 'Postman']
    },
    {
      title: 'BCG - Data Science Job Simulation',
      issuer: 'Forage',
      issued: 'Mar 2025',
      category: 'Dev & Simulations',
      credential_id: 'PbsngJhxSy54qcKnw',
      verify_url: 'https://forage-uploads-prod.s3.amazonaws.com/completion-certificates/SKZxezskWgmFjRvj9/Tcz8gTtprzAS4xSoK_SKZxezskWgmFjRvj9_QL5QPegaNqcH6y7Ke_1741410189581_completion_certificate.pdf',
      image: 'images/certificates/forage-bcg-ds-2025.jpg',
      skills: ['Python', 'Data Science', 'Predictive Modeling']
    },
    {
      title: 'Electronic Arts - Software Engineering Job Simulation',
      issuer: 'Forage',
      issued: 'Mar 2025',
      category: 'Dev & Simulations',
      credential_id: 'FygqshTwePyXZ2LXs',
      verify_url: 'https://forage-uploads-prod.s3.amazonaws.com/completion-certificates/j43dGscQHtJJ57N54/a77WE3de8qrxWferQ_j43dGscQHtJJ57N54_QL5QPegaNqcH6y7Ke_1741415236349_completion_certificate.pdf',
      image: 'images/certificates/forage-ea-se-2025.jpg',
      skills: ['C++', 'Object-Oriented Design']
    },
    {
      title: 'City of Moreton Bay - Entrepreneurship and Innovation Job Simulation',
      issuer: 'Forage',
      issued: 'Mar 2025',
      category: 'Dev & Simulations',
      credential_id: 'vJTkXhuaCxqxvrem8',
      verify_url: 'https://forage-uploads-prod.s3.amazonaws.com/completion-certificates/2t4QruSmKkrN8jr7G/EKaCv98yuzCpMzj2X_2t4QruSmKkrN8jr7G_QL5QPegaNqcH6y7Ke_1741701288810_completion_certificate.pdf',
      image: 'images/certificates/forage-moretonbay-2025.jpg',
      skills: ['Product Strategy', 'Innovation']
    },
    {
      title: 'Hewlett Packard Enterprise - Software Engineering Job Simulation',
      issuer: 'Forage',
      issued: 'Dec 2024',
      category: 'Dev & Simulations',
      credential_id: 'Z9oxTFYocRxyg7rtk',
      verify_url: 'https://forage-uploads-prod.s3.amazonaws.com/completion-certificates/fgHAi6dLhpRsGKyyN/da2T3WZCbMAJD7bNB_fgHAi6dLhpRsGKyyN_QL5QPegaNqcH6y7Ke_1735295049309_completion_certificate.pdf',
      image: 'images/certificates/forage-hpe-se-2024.jpg',
      skills: ['Spring Framework', 'Java']
    },
    {
      title: 'Cloud Computing — GDG on Campus Jamia Millia Islamia',
      issuer: 'Google Developer Groups',
      issued: 'Dec 2024',
      category: 'AI & Cloud',
      verify_url: 'https://www.cloudskillsboost.google/public_profiles/d99255f7-79e1-4b23-b61d-c6ba9a323bbd',
      skills: ['Google Cloud Platform (GCP)', 'Cloud Computing']
    },
    {
      title: 'Foundational Level in Programming and Data Science',
      issuer: 'IIT Madras',
      issued: 'Sep 2024',
      category: 'IIT Madras',
      credential_id: '24F1001940',
      image: 'images/certificates/iitm-foundation-2024.jpg',
      skills: ['Python', 'Statistics', 'Mathematics', 'Computational Thinking']
    },
    {
      title: 'AI/ML for Geodata Analysis',
      issuer: 'Indian Space Research Organisation (ISRO / IIRS)',
      issued: 'Aug 2024',
      category: 'AI & Cloud',
      credential_id: '4UTnw3WaNu',
      verify_url: 'https://isrolms.iirs.gov.in/mod/customcert/verify_certificate.php?contextid=1049408',
      image: 'images/certificates/isro-aiml-geodata-2024.jpg',
      skills: ['Machine Learning', 'Geodata Analysis']
    },
    {
      title: 'National Space Day Quiz — Certificate of Participation',
      issuer: 'ISRO & MyGov',
      issued: 'Aug 2024',
      category: 'Dev & Simulations',
      image: 'images/certificates/isro-national-space-quiz.jpg',
      skills: ['Space Science', 'Aerospace Awareness']
    },
    {
      title: 'GenAI Job Simulation (BCG)',
      issuer: 'Forage',
      issued: 'Aug 2024',
      category: 'AI & Cloud',
      credential_id: 'QL5QPegaNqcH6y7Ke',
      verify_url: 'https://forage-uploads-prod.s3.amazonaws.com/completion-certificates/BCG%20/gabev3vXhuACr48eb_BCG_QL5QPegaNqcH6y7Ke_1723656970517_completion_certificate.pdf',
      image: 'images/certificates/forage-bcg-genai-2024.jpg',
      skills: ['Financial Analysis', 'Generative AI']
    },
    {
      title: 'Getting Started with Artificial Intelligence',
      issuer: 'IBM SkillsBuild',
      issued: 'Aug 2024',
      category: 'AI & Cloud',
      credential_id: 'Credly-IBM-AI',
      verify_url: 'https://www.credly.com/go/gWh4MfzM',
      image: 'images/certificates/ibm-ai-2024.png',
      skills: ['Artificial Intelligence']
    },
    {
      title: 'Data Visualisation: Empowering Business with Effective Insights (Tata Group)',
      issuer: 'Forage',
      issued: 'Aug 2024',
      category: 'Dev & Simulations',
      credential_id: 'QL5QPegaNqcH6y7Ke',
      verify_url: 'https://forage-uploads-prod.s3.amazonaws.com/completion-certificates/Tata/MyXvBcppsW2FkNYCX_Tata%20Group_QL5QPegaNqcH6y7Ke_1723359834817_completion_certificate.pdf',
      image: 'images/certificates/forage-tata-dataviz-2024.jpg',
      skills: ['Data Visualization', 'Business Intelligence']
    },
    {
      title: 'The Agnirva Space Internship Program (8 Weeks / 80 Hrs)',
      issuer: 'Agnirva Space Community (ISRO Tutor)',
      issued: 'Jul 2024',
      category: 'Experience & Edu',
      credential_id: 'Agnirva-2024',
      image: 'images/certificates/agnirva-space-internship-2024.jpg',
      skills: ['Satellite Communications', 'Spacecraft Systems', 'Mission Design']
    },
    {
      title: 'AI/ML for Geodata Analysis',
      issuer: 'ISRO / Indian Institute of Remote Sensing (IIRS), Dehradun',
      issued: 'Aug 2024',
      category: 'AI & Cloud',
      credential_id: 'Enrol 2024234329949 | UID 4UTnw3WaNu',
      verify_url: 'https://isrolms.iirs.gov.in/mod/customcert/verify_certificate.php?contextid=1049408',
      image: 'images/certificates/isro-iirs-aiml-geodata-2024.jpg',
      skills: ['AI/ML', 'Geodata Analysis', 'Remote Sensing', 'ISRO IIRS']
    },
    {
      title: 'Google Cloud Computing Foundations & Generative AI',
      issuer: 'GDSC',
      issued: 'Feb 2024',
      category: 'AI & Cloud',
      verify_url: 'https://www.cloudskillsboost.google/public_profiles/cfc6b1fe-c7aa-4dc0-96ac-baac764b5644',
      skills: ['Machine Learning', 'GCP']
    },
    {
      title: 'Software Engineering Virtual Experience Program (Wells Fargo)',
      issuer: 'Forage',
      issued: 'Aug 2023',
      category: 'Dev & Simulations',
      credential_id: 'QL5QPegaNqcH6y7Ke',
      verify_url: 'https://forage-uploads-prod.s3.amazonaws.com/completion-certificates/Wells%20Fargo/9Wvq4L2WCFQDyyPp3_Wells%20Fargo_QL5QPegaNqcH6y7Ke_1691249011488_completion_certificate.pdf',
      image: 'images/certificates/forage-wellsfargo-se-2023.jpg',
      skills: ['Data Modeling', 'Software Engineering']
    }
  ];

  /* =========================================
     RENDER CERTIFICATIONS & LIGHTBOX MODAL
     ========================================= */

  const CERT_CATEGORIES = [
    'All',
    'JMI B.Tech',
    'IIT Madras',
    'GATE',
    'AI & Cloud',
    'NPTEL',
    'Dev & Simulations',
    'Experience & Edu'
  ];

  const DEFAULT_ALL_VISIBLE = 12;

  function ensureCertLightbox() {
    let modal = document.getElementById('cert-lightbox-modal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'cert-lightbox-modal';
    modal.className = 'cert-modal';
    modal.hidden = true;
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'cert-modal-title');

    const dialog = document.createElement('div');
    dialog.className = 'cert-modal-dialog';

    const header = document.createElement('div');
    header.className = 'cert-modal-header';

    const title = document.createElement('h3');
    title.id = 'cert-modal-title';
    title.className = 'cert-modal-title';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'cert-modal-close';
    closeBtn.setAttribute('aria-label', 'Close certificate preview');
    closeBtn.textContent = '×';

    header.append(title, closeBtn);

    const imgWrap = document.createElement('div');
    imgWrap.className = 'cert-modal-img-wrap';

    const img = document.createElement('img');
    img.className = 'cert-modal-img';
    img.alt = '';
    imgWrap.appendChild(img);

    const issuerMeta = document.createElement('p');
    issuerMeta.className = 'cert-modal-meta';
    issuerMeta.id = 'cert-modal-issuer';

    const credMeta = document.createElement('p');
    credMeta.className = 'cert-modal-meta';
    credMeta.id = 'cert-modal-credential';

    dialog.append(header, imgWrap, issuerMeta, credMeta);
    modal.appendChild(dialog);
    document.body.appendChild(modal);

    const closeModal = () => {
      modal.hidden = true;
      document.body.style.overflow = '';
    };

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', event => {
      if (event.target === modal) closeModal();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !modal.hidden) closeModal();
    });

    return modal;
  }

  function openCertLightbox(cert) {
    if (!cert || !cert.image) return;
    const modal = ensureCertLightbox();
    const titleEl = modal.querySelector('#cert-modal-title');
    const imgEl = modal.querySelector('.cert-modal-img');
    const issuerEl = modal.querySelector('#cert-modal-issuer');
    const credEl = modal.querySelector('#cert-modal-credential');

    titleEl.textContent = cert.title || 'Certificate Preview';
    imgEl.src = cert.image;
    imgEl.alt = `${cert.title || 'Certificate'} — ${cert.issuer || ''}`;
    issuerEl.textContent = `Issued by: ${cert.issuer || 'Unknown Issuer'} • ${cert.issued || ''}`;
    credEl.textContent = cert.credential_id ? `Credential ID: ${cert.credential_id}` : '';

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    const closeBtn = modal.querySelector('.cert-modal-close');
    if (closeBtn) closeBtn.focus();
  }

  window.openCertLightbox = openCertLightbox;

  function createCertCard(cert) {
    const card = document.createElement('article');
    card.className = 'cert-card';

    const topRow = document.createElement('div');
    topRow.className = 'cert-card-top';

    const badge = document.createElement('span');
    badge.className = 'cert-category-badge';
    badge.textContent = cert.category || 'Certification';

    const issued = document.createElement('span');
    issued.className = 'cert-issued';
    issued.textContent = cert.issued || '';

    topRow.append(badge, issued);
    card.appendChild(topRow);

    if (cert.image) {
      const thumbBtn = document.createElement('button');
      thumbBtn.type = 'button';
      thumbBtn.className = 'cert-thumb-wrap';
      thumbBtn.setAttribute('aria-label', `Preview ${cert.title || 'certificate'}`);

      const img = document.createElement('img');
      img.className = 'cert-thumb';
      img.src = cert.image;
      img.alt = `${cert.title || 'Certificate'} by ${cert.issuer || 'Issuer'}`;
      img.loading = 'lazy';

      const hint = document.createElement('span');
      hint.className = 'cert-thumb-hint';
      hint.textContent = 'Click to enlarge';

      thumbBtn.append(img, hint);
      thumbBtn.addEventListener('click', () => openCertLightbox(cert));
      card.appendChild(thumbBtn);
    }

    const title = document.createElement('h3');
    title.className = 'cert-title';
    title.textContent = cert.title || 'No Title';

    const issuer = document.createElement('p');
    issuer.className = 'cert-issuer';
    issuer.textContent = `Issued by: ${cert.issuer || 'Unknown Issuer'}`;

    card.append(title, issuer);

    if (cert.credential_id && !/^https?:\/\//i.test(String(cert.credential_id))) {
      const idLine = document.createElement('p');
      idLine.className = 'cert-issued';
      idLine.textContent = `ID: ${cert.credential_id}`;
      card.appendChild(idLine);
    }

    if (Array.isArray(cert.skills) && cert.skills.length) {
      const skills = document.createElement('p');
      skills.className = 'cert-skills';
      skills.textContent = `Skills: ${cert.skills.join(', ')}`;
      card.appendChild(skills);
    }

    const actions = document.createElement('div');
    actions.className = 'cert-actions';

    if (cert.image) {
      const previewBtn = document.createElement('button');
      previewBtn.type = 'button';
      previewBtn.className = 'cert-preview-btn';
      previewBtn.textContent = 'Preview Document';
      previewBtn.addEventListener('click', () => openCertLightbox(cert));
      actions.appendChild(previewBtn);
    }

    const verifyHref =
      cert.verify_url ||
      (cert.credential_id && /^https?:\/\//i.test(String(cert.credential_id)) ? String(cert.credential_id) : '');

    if (verifyHref) {
      const link = document.createElement('a');
      link.href = verifyHref;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.className = 'cert-link';
      link.textContent = 'Verify Online';
      actions.appendChild(link);
    }

    if (actions.childNodes.length) {
      card.appendChild(actions);
    }

    return card;
  }

  function renderCertifications() {
    const container = $(SELECTORS.certifications);
    if (!container || container.dataset.rendered === 'true') {
      return;
    }

    container.dataset.rendered = 'true';

    let activeCategory = 'All';
    let searchQuery = '';
    let showAllMode = false;

    const controls = document.createElement('div');
    controls.className = 'cert-controls';

    const searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.className = 'cert-search-input';
    searchInput.placeholder = 'Search certifications by title, issuer, skill, or ID...';
    searchInput.setAttribute('aria-label', 'Search certifications');

    const filterBar = document.createElement('div');
    filterBar.className = 'cert-filters';
    filterBar.setAttribute('role', 'tablist');
    filterBar.setAttribute('aria-label', 'Filter certifications by category');

    controls.append(searchInput, filterBar);

    const loadMoreWrap = document.createElement('div');
    loadMoreWrap.className = 'cert-load-more-wrap';

    const loadMoreBtn = document.createElement('button');
    loadMoreBtn.type = 'button';
    loadMoreBtn.className = 'cert-load-more-btn';
    loadMoreWrap.appendChild(loadMoreBtn);

    const renderGrid = () => {
      container.replaceChildren();
      const q = searchQuery.trim().toLowerCase();

      const filtered = certifications.filter(cert => {
        if (activeCategory !== 'All' && cert.category !== activeCategory) {
          return false;
        }
        if (!q) return true;
        const haystack = [
          cert.title,
          cert.issuer,
          cert.issued,
          cert.credential_id,
          ...(Array.isArray(cert.skills) ? cert.skills : [])
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      });

      const isDefaultCompact = activeCategory === 'All' && !q && !showAllMode;
      const itemsToRender = isDefaultCompact
        ? filtered.slice(0, DEFAULT_ALL_VISIBLE)
        : filtered;

      if (!itemsToRender.length) {
        const empty = document.createElement('p');
        empty.className = 'cert-empty-state';
        empty.textContent = 'No certifications match your search. Try clearing the search filter.';
        container.appendChild(empty);
      } else {
        const fragment = document.createDocumentFragment();
        itemsToRender.forEach(cert => fragment.appendChild(createCertCard(cert)));
        container.appendChild(fragment);
      }

      if (activeCategory === 'All' && !q && filtered.length > DEFAULT_ALL_VISIBLE) {
        loadMoreWrap.hidden = false;
        loadMoreBtn.textContent = showAllMode
          ? `Show Fewer (${DEFAULT_ALL_VISIBLE})`
          : `Show All ${filtered.length} Certifications (+${filtered.length - DEFAULT_ALL_VISIBLE} More)`;
      } else {
        loadMoreWrap.hidden = true;
      }
    };

    CERT_CATEGORIES.forEach(category => {
      const count =
        category === 'All'
          ? certifications.length
          : certifications.filter(cert => cert.category === category).length;

      if (count === 0) return;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cert-filter-btn${category === activeCategory ? ' is-active' : ''}`;
      btn.textContent = `${category} (${count})`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(category === activeCategory));

      btn.addEventListener('click', () => {
        activeCategory = category;
        Array.from(filterBar.querySelectorAll('.cert-filter-btn')).forEach(other => {
          const isMatch = other === btn;
          other.classList.toggle('is-active', isMatch);
          other.setAttribute('aria-selected', String(isMatch));
        });
        renderGrid();
      });

      filterBar.appendChild(btn);
    });

    searchInput.addEventListener('input', event => {
      searchQuery = event.target.value || '';
      renderGrid();
    });

    loadMoreBtn.addEventListener('click', () => {
      showAllMode = !showAllMode;
      renderGrid();
    });

    if (container.parentNode) {
      container.parentNode.insertBefore(controls, container);
      if (container.nextSibling) {
        container.parentNode.insertBefore(loadMoreWrap, container.nextSibling);
      } else {
        container.parentNode.appendChild(loadMoreWrap);
      }
    }

    renderGrid();
  }

  /* =========================================
     FEATURED COURSES CAROUSEL
     One controller with keyboard + swipe.
     ========================================= */

  function initFeaturedCoursesCarousel() {
    const track =
      $(SELECTORS.carouselTrack);

    const slides =
      $$(SELECTORS.carouselSlides);

    const prevBtn =
      $(SELECTORS.carouselPrev);

    const nextBtn =
      $(SELECTORS.carouselNext);

    if (
      !track ||
      slides.length === 0
    ) {
      return;
    }

    let currentIndex = 0;

    let touchStartX = 0;
    let touchStartY = 0;
    let isDragging = false;

    const total =
      slides.length;

    const viewport =
      track.parentElement;

    track.style.willChange =
      'transform';

    const update = ({
      animate = true
    } = {}) => {
      track.style.transition =
        animate
          ? 'transform 0.5s ease'
          : 'none';

      track.style.transform =
        `translate3d(-${
          currentIndex * 100
        }%, 0, 0)`;

      slides.forEach(
        (slide, index) => {
          slide.setAttribute(
            'aria-hidden',
            String(
              index !==
              currentIndex
            )
          );
        }
      );

      if (prevBtn) {
        prevBtn.disabled =
          total <= 1;
      }

      if (nextBtn) {
        nextBtn.disabled =
          total <= 1;
      }
    };

    const goTo = index => {
      currentIndex =
        (index + total) %
        total;

      update();
    };

    const next = () =>
      goTo(
        currentIndex + 1
      );

    const prev = () =>
      goTo(
        currentIndex - 1
      );

    if (nextBtn) {
      nextBtn.addEventListener(
        'click',
        next
      );
    }

    if (prevBtn) {
      prevBtn.addEventListener(
        'click',
        prev
      );
    }

    if (viewport) {
      viewport.addEventListener(
        'touchstart',
        event => {
          const touch =
            event.changedTouches[0];

          touchStartX =
            touch.clientX;

          touchStartY =
            touch.clientY;

          isDragging = true;
        },
        {
          passive: true
        }
      );

      viewport.addEventListener(
        'touchend',
        event => {
          if (!isDragging) {
            return;
          }

          isDragging = false;

          const touch =
            event.changedTouches[0];

          const dx =
            touch.clientX -
            touchStartX;

          const dy =
            touch.clientY -
            touchStartY;

          // Ignore mostly vertical
          // gestures so normal page
          // scrolling remains natural.
          if (
            Math.abs(dx) < 50 ||
            Math.abs(dx) <
              Math.abs(dy)
          ) {
            return;
          }

          if (dx < 0) {
            next();
          } else {
            prev();
          }
        },
        {
          passive: true
        }
      );
    }

    document.addEventListener(
      'keydown',
      event => {
        const rect =
          viewport?.getBoundingClientRect();

        if (
          !rect ||
          rect.bottom < 0 ||
          rect.top >
            window.innerHeight
        ) {
          return;
        }

        if (
          event.key ===
          'ArrowRight'
        ) {
          next();
        }

        if (
          event.key ===
          'ArrowLeft'
        ) {
          prev();
        }
      }
    );

    update({
      animate: false
    });
  }

  /* =========================================
     CLICK TRACKING
     ========================================= */

  function trackClick(
    element,
    action
  ) {
    // Google Analytics is loaded
    // separately by index.html.
    if (
      typeof window.gtag ===
      'function'
    ) {
      window.gtag(
        'event',
        'portfolio_click',
        {
          element,
          action
        }
      );
    }
  }

  function initClickTracking() {
    document.addEventListener(
      'click',
      event => {
        const primaryButton =
          event.target.closest(
            '.btn--primary'
          );

        if (primaryButton) {
          trackClick(
            'Primary Button',
            primaryButton.textContent.trim()
          );

          return;
        }

        const projectCard =
          event.target.closest(
            '.project-card'
          );

        if (projectCard) {
          trackClick(
            'Project Card',
            projectCard
              .querySelector('h3')
              ?.textContent
              ?.trim() ||
              'Project'
          );

          return;
        }

        const socialLink =
          event.target.closest(
            '.social-links a'
          );

        if (socialLink) {
          trackClick(
            'Social Link',
            socialLink.href
          );
        }
      }
    );
  }

  /* =========================================
     RESOURCE / ERROR HANDLING
     ========================================= */

  function initResourceErrorLogging() {
    window.addEventListener(
      'error',
      event => {
        const target =
          event.target;

        if (
          target &&
          (
            target.src ||
            target.href
          )
        ) {
          console.warn(
            'Portfolio resource failed to load:',
            target.src ||
            target.href
          );
        }
      },
      true
    );
  }

  /* =========================================
     LOADING STATE
     ========================================= */

  function hideLoading() {
    document.body.classList.remove(
      'loading'
    );

    const preloader =
      document.getElementById(
        'global-preloader'
      );

    if (preloader) {
      window.setTimeout(
        () =>
          preloader.classList.add(
            'hide-preloader'
          ),
        100
      );

      window.setTimeout(
        () =>
          preloader.remove(),
        800
      );
    }
  }

  /* =========================================
     INITIALIZATION
     ========================================= */

  function initApp() {
    initThemeToggle();

    initMobileMenu();

    initSmoothScrolling();

    initScrollUI();

    initAnimations();

    initContactForm();

    initProjectCardAnimations();

    initKeyboardAccessibility();

    initFloating3D();

    renderCertifications();

    initFeaturedCoursesCarousel();

    initClickTracking();

    initResourceErrorLogging();

    setCurrentYear();

    hideLoading();
  }

  onReady(
    initApp
  );

// Replace 'YOUR_YOUTUBE_CHANNEL_ID' with your actual YouTube Channel ID (e.g., 'UCxxxxxxxxxxxxxx')
const YOUTUBE_CHANNEL_ID = 'UCbxEfgKTCsqz6g0eMNph_Hg'; 

// Ensure this is set to your actual channel ID (e.g., UCxxxxxxxxxxxxxx)
// const YOUTUBE_CHANNEL_ID = 'UCxxxxxxxxxxxxxx'; 

async function loadYouTubeData() {
  try {
    console.log('Fetching YouTube stats for channel:', YOUTUBE_CHANNEL_ID);

    // 1. Fetch channel stats
    const statsRes = await fetch(`/api/youtube/stats?channel=${YOUTUBE_CHANNEL_ID}`);
    const stats = await statsRes.json();
    console.log('YouTube API Response:', stats);

    if (statsRes.ok && stats.viewCount) {
      // Find elements by class OR ID, or any element currently showing "Loading..."
      const targets = document.querySelectorAll('.yt-views-badge-large, #youtube-views, .yt-views-count');
      
      console.log(`Found ${targets.length} target element(s) to update.`);

      targets.forEach((el) => {
        const countSpan = el.querySelector('.yt-count') || el;
        countSpan.textContent = `${stats.viewCount} Views`;
      });
    } else {
      console.error('API Error or missing viewCount:', stats);
    }

    // 2. Fetch latest videos
    const videosRes = await fetch(`/api/youtube/videos?channel=${YOUTUBE_CHANNEL_ID}&limit=6`);
    if (videosRes.ok) {
      const { videos } = await videosRes.json();
      console.log('Fetched videos:', videos);
    }
  } catch (err) {
    console.error('Error fetching YouTube data:', err);
  }
}

  /* =========================================
     PUBLIC COMPATIBILITY HELPERS
     ========================================= */

  window.showFormStatus =
    (
      message,
      type
    ) => {
      showFormStatus(
        $(SELECTORS.formStatus),
        message,
        type
      );
    };

  window.isValidEmail =
    isValidEmail;

  window.scrollToTop =
    scrollToTop;

})();
