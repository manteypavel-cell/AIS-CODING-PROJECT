/**
 * app.js — Akosombo International School (AIS) Core Interactive System
 * Features:
 * 1. Dark/Light Mode Theme Toggle Engine with LocalStorage Persistence
 * 2. Mobile Drawer Navigation & Animated Hamburger Toggle
 * 3. Universal Full-Screen Lightbox Modal for Photos & Social Moments
 * 4. Social Media Platform Feed Filter System
 * 5. Interactive Snapchat/Instagram Story Viewer
 * 6. Smooth Scroll Reveal & Active Nav Highlight
 */

document.addEventListener('DOMContentLoaded', () => {

    /* ════════════════════════════════════════════════
       1. THEME ENGINE (Dark / Light Mode)
       ════════════════════════════════════════════════ */
    const initTheme = () => {
        const savedTheme = localStorage.getItem('ais-theme');
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const currentTheme = savedTheme || (systemPrefersDark ? 'dark' : 'light');
        
        document.documentElement.setAttribute('data-theme', currentTheme);
        updateThemeToggleIcons(currentTheme);
    };

    const toggleTheme = () => {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
        const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', nextTheme);
        localStorage.setItem('ais-theme', nextTheme);
        updateThemeToggleIcons(nextTheme);
    };

    const updateThemeToggleIcons = (theme) => {
        const toggleButtons = document.querySelectorAll('.theme-toggle-btn');
        toggleButtons.forEach(btn => {
            btn.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
        });
    };

    // Attach listeners to all theme toggle buttons
    document.querySelectorAll('.theme-toggle-btn').forEach(btn => {
        btn.addEventListener('click', toggleTheme);
    });

    initTheme();

    /* ════════════════════════════════════════════════
       2. MOBILE HAMBURGER & DRAWER NAVIGATION
       ════════════════════════════════════════════════ */
    const hamburgerBtn = document.querySelector('.hamburger-btn');
    const mobileDrawer = document.querySelector('.mobile-drawer');

    if (hamburgerBtn && mobileDrawer) {
        hamburgerBtn.addEventListener('click', () => {
            const isOpen = mobileDrawer.classList.toggle('open');
            hamburgerBtn.classList.toggle('active', isOpen);
            hamburgerBtn.setAttribute('aria-expanded', isOpen);
        });

        // Close when clicking outside
        document.addEventListener('click', (e) => {
            if (!mobileDrawer.contains(e.target) && !hamburgerBtn.contains(e.target) && mobileDrawer.classList.contains('open')) {
                mobileDrawer.classList.remove('open');
                hamburgerBtn.classList.remove('active');
            }
        });

        // Close on link click
        mobileDrawer.querySelectorAll('.link').forEach(link => {
            link.addEventListener('click', () => {
                mobileDrawer.classList.remove('open');
                hamburgerBtn.classList.remove('active');
            });
        });
    }

    /* ════════════════════════════════════════════════
       3. ACTIVE NAV LINK HIGHLIGHT
       ════════════════════════════════════════════════ */
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.link').forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPath || (currentPath === '' && href === 'index.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });

    /* ════════════════════════════════════════════════
       4. UNIVERSAL LIGHTBOX MODAL
       ════════════════════════════════════════════════ */
    const lightbox = document.getElementById('lightboxModal');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxTitle = document.getElementById('lightboxTitle');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxClose = document.getElementById('lightboxClose');

    const openLightbox = (imgSrc, title = 'AIS Spotlight', caption = '') => {
        if (!lightbox || !lightboxImg) return;
        lightboxImg.src = imgSrc;
        if (lightboxTitle) lightboxTitle.textContent = title;
        if (lightboxCaption) lightboxCaption.textContent = caption;
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    const closeLightbox = () => {
        if (!lightbox) return;
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
    };

    if (lightboxClose) {
        lightboxClose.addEventListener('click', closeLightbox);
    }
    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox && lightbox.classList.contains('active')) {
            closeLightbox();
        }
    });

    // Make triggerable elements open the lightbox
    document.querySelectorAll('.lightbox-trigger').forEach(el => {
        el.addEventListener('click', (e) => {
            e.preventDefault();
            const img = el.querySelector('img') || el;
            const imgSrc = el.getAttribute('data-full-img') || img.src;
            const title = el.getAttribute('data-title') || img.alt || 'Akosombo International School';
            const caption = el.getAttribute('data-caption') || '';
            openLightbox(imgSrc, title, caption);
        });
    });

    /* ════════════════════════════════════════════════
       5. SOCIAL FEED PLATFORM FILTER PILLS
       ════════════════════════════════════════════════ */
    const socialFilterPills = document.querySelectorAll('.social-filter-pill');
    const socialCards = document.querySelectorAll('.social-card');

    if (socialFilterPills.length > 0 && socialCards.length > 0) {
        socialFilterPills.forEach(pill => {
            pill.addEventListener('click', () => {
                socialFilterPills.forEach(p => p.classList.remove('active'));
                pill.classList.add('active');

                const filter = pill.getAttribute('data-platform');
                socialCards.forEach(card => {
                    const platform = card.getAttribute('data-platform');
                    if (filter === 'all' || platform === filter) {
                        card.style.display = 'flex';
                        card.style.animation = 'fadeIn 0.4s ease';
                    } else {
                        card.style.display = 'none';
                    }
                });
            });
        });
    }

    /* ════════════════════════════════════════════════
       6. INTERSECTION OBSERVER FOR FADE-IN
       ════════════════════════════════════════════════ */
    const fadeEls = document.querySelectorAll('.fade-in');
    if (fadeEls.length > 0 && 'IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        fadeEls.forEach(el => observer.observe(el));
    } else {
        fadeEls.forEach(el => el.classList.add('visible'));
    }

    /* ════════════════════════════════════════════════
       7. NUMERICAL COUNT-UP ANIMATION
       ════════════════════════════════════════════════ */
    const initCountUp = () => {
        const counterElements = document.querySelectorAll('.stat-number, [data-count]');
        if (counterElements.length === 0) return;

        const animate = (el) => {
            if (el.classList.contains('counted')) return;
            el.classList.add('counted');

            const rawText = el.getAttribute('data-count') || el.textContent.trim();
            const targetNumber = parseInt(rawText.replace(/[^0-9]/g, ''), 10);
            if (isNaN(targetNumber)) return;

            const suffix = rawText.replace(/[0-9]/g, '');
            const duration = 2000;
            const startTime = performance.now();

            const updateCounter = (currentTime) => {
                const elapsedTime = currentTime - startTime;
                const progress = Math.min(elapsedTime / duration, 1);
                const easeOutProgress = 1 - Math.pow(1 - progress, 3);
                const currentVal = Math.floor(easeOutProgress * targetNumber);

                el.textContent = currentVal + suffix;

                if (progress < 1) {
                    requestAnimationFrame(updateCounter);
                } else {
                    el.textContent = targetNumber + suffix;
                }
            };

            requestAnimationFrame(updateCounter);
        };

        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        animate(entry.target);
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.2 });

            counterElements.forEach(el => observer.observe(el));
        } else {
            counterElements.forEach(el => animate(el));
        }
    };

    /* ════════════════════════════════════════════════
       8. DYNAMIC SITE SETTINGS FETCH & POPULATE
       ════════════════════════════════════════════════ */
    const loadPublicSiteSettings = async () => {
        try {
            const apiBase = (window.location.protocol === 'file:' || (window.location.port && window.location.port !== '3000'))
                ? 'http://localhost:3000/api'
                : '/api';
            const res = await fetch(`${apiBase}/settings`);
            const data = await res.json();
            if (data.success && data.data) {
                const s = data.data;

                const settingMap = {
                    yearsOfExcellence: (s.yearsOfExcellence || 65) + '+',
                    totalStudents:     (s.totalStudents || 1200) + '+',
                    passRate:          (s.passRate || 90) + '%',
                    facultyCount:      (s.facultyCount || 50) + '+'
                };

                // Update elements that declare data-setting (e.g. on index.html counters)
                Object.entries(settingMap).forEach(([key, val]) => {
                    document.querySelectorAll(`[data-setting="${key}"]`).forEach(el => {
                        el.setAttribute('data-count', val);
                        el.textContent = val; // show immediately until count-up fires
                    });
                });

                const hmMsg = document.querySelector('[data-setting="headmasterMessage"]');
                if (hmMsg && s.headmasterMessage) hmMsg.textContent = s.headmasterMessage;
            }
        } catch (e) {
            // Offline fallback — use whatever is already in the HTML
        }
        initCountUp();
    };


    /* ════════════════════════════════════════════════
       9. ALUMNI & HALL OF FAME DYNAMIC RENDERER
       ════════════════════════════════════════════════ */
    const loadAlumniAndHallOfFame = async () => {
        const alumniContainer = document.getElementById('alumniCardsContainer');
        const hofContainer = document.getElementById('hallOfFameContainer');

        const apiBase = (window.location.protocol === 'file:' || (window.location.port && window.location.port !== '3000'))
            ? 'http://localhost:3000/api'
            : '/api';

        const escapeHtml = (str) => {
            if (!str) return '';
            return String(str)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        };

        const formatAlumniImg = (url) => {
            if (!url || url === 'placeholder.png') return 'placeholder.png';
            if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
            const isLocalOrFile = window.location.protocol === 'file:' || (window.location.port && window.location.port !== '3000');
            const cleanPath = url.startsWith('/') ? url : '/' + url;
            if (cleanPath.startsWith('/uploads/')) {
                return isLocalOrFile ? 'http://localhost:3000' + cleanPath : cleanPath;
            }
            return url;
        };

        if (alumniContainer) {
            try {
                const res = await fetch(`${apiBase}/alumni`);
                const data = await res.json();
                if (data.success && data.data && data.data.length > 0) {
                    alumniContainer.innerHTML = data.data.map(a => `
                        <div class="alumni-person">
                            <img src="${formatAlumniImg(a.imageUrl)}" alt="${escapeHtml(a.name)}">
                            <div class="person-info">
                                <div class="icon-badge-squircle" style="width:40px; height:40px; font-size:1.1rem; margin-bottom:4px;">
                                    <i class="fas fa-user-graduate"></i>
                                </div>
                                <h3>${escapeHtml(a.name)}</h3>
                                <p>Class of ${escapeHtml(a.gradYear || 'N/A')} · ${escapeHtml(a.profession)}</p>
                                <p style="font-size:0.8rem; color:var(--text-light); margin-top:4px;">${escapeHtml(a.bio || '')}</p>
                            </div>
                        </div>
                    `).join('');
                }
            } catch (e) {
                console.error('Offline or error loading alumni:', e);
            }
        }

        if (hofContainer) {
            try {
                const res = await fetch(`${apiBase}/hall-of-fame`);
                const data = await res.json();
                if (data.success && data.data && data.data.length > 0) {
                    hofContainer.innerHTML = data.data.map(h => `
                        <div class="hall-of-fame-card">
                            <span class="hall-of-fame-badge"><i class="fas fa-award"></i> ${escapeHtml(h.category || 'Hall of Fame')}</span>
                            <div style="display:flex; align-items:center; gap:14px; margin-top:6px;">
                                <img src="${formatAlumniImg(h.imageUrl)}" alt="${escapeHtml(h.name)}" style="width:58px; height:58px; border-radius:50%; object-fit:cover; border:2.5px solid #FFC107; background:#FFFBEB;">
                                <div>
                                    <h3 style="margin:0; font-size:1.15rem; color:var(--blue-navy);">${escapeHtml(h.name)}</h3>
                                    <span style="font-size:0.82rem; color:var(--yellow-dark); font-weight:700;">${escapeHtml(h.gradYear || '')}</span>
                                </div>
                            </div>
                            <h4 style="margin:6px 0 0; font-size:0.95rem; color:var(--blue-primary); font-weight:700;">${escapeHtml(h.achievement)}</h4>
                            <p style="font-size:0.85rem; color:var(--text-light); margin:4px 0 0;">${escapeHtml(h.bio || '')}</p>
                        </div>
                    `).join('');
                }
            } catch (e) {
                console.error('Offline or error loading Hall of Fame:', e);
            }
        }
    };

    loadPublicSiteSettings();
    loadAlumniAndHallOfFame();
});
