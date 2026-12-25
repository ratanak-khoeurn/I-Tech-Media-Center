(function () {
    'use strict';

    var LABELS = {
        en: {
            home: 'Home', courses: 'Courses', backToCourses: 'Back to Courses', certifications: 'Certifications', offered: 'Offered by I-Tech Media',
            courseFee: 'Course fee', enroll: 'Enroll now', duration: 'Duration', classSize: 'Class size',
            format: 'Learning format', inPerson: 'In person', provider: 'Provider', about: 'About this course',
            whatLearn: "What you'll learn", details: 'Course details', curriculum: 'Curriculum',
            skills: "Skills you'll gain", keySkills: 'Key skills', detailsToKnow: 'Details to know',
            certificate: 'Certificate', certificateText: 'Add it to your CV and LinkedIn profile',
            language: 'Language', languageText: 'Taught in Khmer and English', location: 'Location',
            locationText: 'I-Tech Media, Phnom Penh', ready: 'Ready to start?', ctaTitle: 'Enroll in this course today',
            beginner: 'Beginner friendly', flexible: 'Flexible schedule', learners: 'learners', course: 'Course',
            weeks: 'Course duration', projects: 'Portfolio projects', homework: 'Study time',
            tabLearn: "What you'll learn", tabContent: 'Course content', tabCertificate: 'Certificate',
            tabInstructor: 'Instructor', tabQuestions: 'Questions', comingSoon: 'Coming Soon',
            comingDescription: 'We are preparing the full course details. Please check back soon.',
            instructorLabel: 'Instructor:', instructorPending: 'Pending'
        },
        km: {
            home: 'ទំព័រដើម', courses: 'វគ្គសិក្សា', backToCourses: 'ត្រឡប់ទៅវគ្គសិក្សា', certifications: 'វិញ្ញាបនបត្រ', offered: 'ផ្តល់ដោយ I-Tech Media',
            courseFee: 'ថ្លៃវគ្គសិក្សា', enroll: 'ចុះឈ្មោះឥឡូវ', duration: 'រយៈពេល', classSize: 'ចំនួនសិស្ស',
            format: 'របៀបសិក្សា', inPerson: 'រៀនផ្ទាល់', provider: 'អ្នកផ្តល់', about: 'អំពីវគ្គនេះ',
            whatLearn: 'អ្វីដែលអ្នកនឹងរៀន', details: 'ព័ត៌មានវគ្គសិក្សា', curriculum: 'កម្មវិធីសិក្សា',
            skills: 'ជំនាញដែលអ្នកនឹងទទួលបាន', keySkills: 'ជំនាញសំខាន់', detailsToKnow: 'ព័ត៌មានដែលត្រូវដឹង',
            certificate: 'វិញ្ញាបនបត្រ', certificateText: 'បន្ថែមទៅ CV និង LinkedIn របស់អ្នក',
            language: 'ភាសា', languageText: 'បង្រៀនជាភាសាខ្មែរ និងអង់គ្លេស', location: 'ទីតាំង',
            locationText: 'I-Tech Media, ភ្នំពេញ', ready: 'ត្រៀមចាប់ផ្តើម?', ctaTitle: 'ចុះឈ្មោះវគ្គសិក្សានេះថ្ងៃនេះ',
            beginner: 'សមរម្យសម្រាប់អ្នកចាប់ផ្តើម', flexible: 'កាលវិភាគបត់បែន', learners: 'សិស្ស', course: 'វគ្គសិក្សា',
            weeks: 'រយៈពេលវគ្គ', projects: 'គម្រោងផលប័ត្រ', homework: 'ម៉ោងសិក្សា',
            tabLearn: 'អ្វីដែលអ្នកនឹងរៀន', tabContent: 'កម្មវិធីសិក្សា', tabCertificate: 'វិញ្ញាបនបត្រ',
            tabInstructor: 'គ្រូបង្គោល', tabQuestions: 'សំណួរ', comingSoon: 'នឹងមកដល់ឆាប់ៗនេះ',
            comingDescription: 'យើងកំពុងរៀបចំព័ត៌មានលម្អិតអំពីវគ្គសិក្សានេះ។ សូមពិនិត្យមើលម្តងទៀតនៅពេលក្រោយ។',
            instructorLabel: 'គ្រូបង្គោល៖', instructorPending: 'កំពុងរៀបចំ'
        }
    };

    function slug(value) {
        return String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    }

    function text(course, key) {
        var lang = document.documentElement.lang === 'km' ? 'km' : 'en';
        return course[key + '_' + lang] || course[key + '_en'] || '';
    }

    function setText(selector, value) {
        document.querySelectorAll(selector).forEach(function (element) {
            element.textContent = value;
        });
    }

    function renderLabels() {
        var lang = document.documentElement.lang === 'km' ? 'km' : 'en';
        var labels = LABELS[lang];
        document.querySelectorAll('[data-detail-label]').forEach(function (element) {
            var key = element.getAttribute('data-detail-label');
            if (labels[key]) element.textContent = labels[key];
        });

        var tabLabels = {
            learn: labels.tabLearn,
            content: labels.tabContent,
            certificate: labels.tabCertificate,
            instructor: labels.tabInstructor,
            questions: labels.tabQuestions
        };
        document.querySelectorAll('[data-course-tab]').forEach(function (tab) {
            var key = tab.getAttribute('data-course-tab');
            if (tabLabels[key]) tab.textContent = tabLabels[key];
        });
        document.querySelectorAll('[data-course-section-select] option').forEach(function (option) {
            if (tabLabels[option.value]) option.textContent = tabLabels[option.value];
        });
    }

    var courseData = null;

    function renderCourse() {
        if (!courseData) return;
        var lang = document.documentElement.lang === 'km' ? 'km' : 'en';
        var labels = LABELS[lang];
        var params = new URLSearchParams(window.location.search);
        var requestedCode = params.get('code') || '';
        var requested = params.get('course') || '';
        var course = courseData.find(function (item) {
            return requestedCode && item.code === requestedCode;
        }) || courseData.find(function (item) {
            return slug(item.title_en) === requested;
        }) || courseData[0];

        var isGenerativeAI = course.code === 'CCS-100';
        var isSoftwareDevelopment = course.code === 'PC305';
        var isPhotographyBeginner = course.code === 'PGbeg';
        var isAdvancedPhotography = course.code === 'PHO-201';
        var isGraphicDesign = course.code === 'GD';
        var hasDedicatedPage = isGenerativeAI || isSoftwareDevelopment || isPhotographyBeginner || isAdvancedPhotography || isGraphicDesign;
        var standardPage = document.querySelector('[data-standard-course-detail]');
        var aiPage = document.querySelector('[data-ai-course-page]');
        var softwarePage = document.querySelector('[data-software-course-page]');
        var photographyPage = document.querySelector('[data-photography-course-page]');
        var advancedPhotographyPage = document.querySelector('[data-advanced-photography-page]');
        var graphicDesignPage = document.querySelector('[data-graphic-design-page]');
        var comingSoonPage = document.querySelector('[data-course-coming-soon]');
        if (standardPage) standardPage.hidden = true;
        if (aiPage) aiPage.hidden = !isGenerativeAI;
        if (softwarePage) softwarePage.hidden = !isSoftwareDevelopment;
        if (photographyPage) photographyPage.hidden = !isPhotographyBeginner;
        if (advancedPhotographyPage) advancedPhotographyPage.hidden = !isAdvancedPhotography;
        if (graphicDesignPage) graphicDesignPage.hidden = !isGraphicDesign;
        if (comingSoonPage) comingSoonPage.hidden = hasDedicatedPage;

        var activePage = isGenerativeAI ? aiPage : isSoftwareDevelopment ? softwarePage : isPhotographyBeginner ? photographyPage : isAdvancedPhotography ? advancedPhotographyPage : isGraphicDesign ? graphicDesignPage : comingSoonPage;
        var backButton = document.querySelector('.course-detail-back-btn');
        var bannerContainer = activePage && activePage.querySelector('.course-detail-hero .container, .ai-course-hero > .container, .sd-course-hero > .container, .photo-course-hero > .container, .graphic-design-hero > .container, .course-coming-banner > .container');
        if (backButton && bannerContainer) {
            bannerContainer.appendChild(backButton);
            backButton.hidden = false;
        }

        var title = text(course, 'title');
        if (!hasDedicatedPage) {
            var comingTitle = document.querySelector('[data-coming-title]');
            var comingDescription = document.querySelector('[data-coming-description]');
            var comingStatus = document.querySelector('[data-coming-status]');
            var comingCode = document.querySelector('[data-coming-code]');
            var comingCategory = document.querySelector('[data-coming-category]');
            var comingInstructorLabel = document.querySelector('[data-coming-instructor-label]');
            var comingInstructor = document.querySelector('[data-coming-instructor]');
            var comingImage = document.querySelector('[data-coming-image]');
            var comingImages = {
                CO: 'img/training-1.jpg',
                RB: 'img/promo-robotics.jpg',
                GD: 'img/training-2.jpg',
                PGpro: 'img/promo-photography.jpg',
                VG: 'img/training-3.jpg',
                'INF-105': 'img/training-1.jpg'
            };
            if (comingTitle) comingTitle.textContent = title;
            if (comingDescription) {
                comingDescription.textContent = text(course, 'about') || text(course, 'curriculum') || labels.comingDescription;
            }
            if (comingStatus) comingStatus.textContent = labels.comingSoon;
            if (comingCode) comingCode.textContent = course.code + ' · ' + text(course, 'tag');
            if (comingCategory) comingCategory.textContent = course.group === 'international' ? labels.certifications : text(course, 'tag');
            if (comingInstructorLabel) comingInstructorLabel.textContent = labels.instructorLabel;
            if (comingInstructor) comingInstructor.textContent = labels.instructorPending;
            if (comingImage) {
                comingImage.src = comingImages[course.code] || 'img/training-1.jpg';
                comingImage.alt = title;
            }
        }
        var points = text(course, 'points').split(/\r?\n/).map(function (point) { return point.trim(); }).filter(Boolean);
        var duration = text(course, 'duration');
        var classSize = text(course, 'class_size');

        document.title = (isPhotographyBeginner ? 'Photography for Beginners' : title) + ' | I-Tech Media Center';
        setText('[data-detail-code]', course.code);
        setText('[data-detail-title]', title);
        setText('[data-detail-subtitle]', text(course, 'curriculum'));
        setText('[data-detail-price]', course.tuition || '—');
        setText('[data-detail-duration]', duration);
        setText('[data-detail-class]', classSize + ' ' + (lang === 'km' ? labels.learners : 'learners'));
        setText('[data-detail-duration-fact]', duration);
        setText('[data-detail-class-fact]', classSize + ' ' + (lang === 'km' ? labels.learners : 'learners'));
        setText('[data-detail-curriculum]', text(course, 'curriculum'));
        setText('[data-detail-weeks]', text(course, 'weeks') || (course.group === 'international' ? '60-hour course' : 'Flexible course duration'));
        setText('[data-detail-projects]', text(course, 'projects') || 'Practical projects for your portfolio');
        setText('[data-detail-level-card]', text(course, 'level') || labels.beginner);
        setText('[data-detail-homework]', text(course, 'homework') || duration);
        setText('[data-detail-level]', text(course, 'level') || labels.beginner);

        var pointsList = document.querySelector('[data-detail-points]');
        pointsList.innerHTML = '';
        points.forEach(function (point) {
            var item = document.createElement('li');
            item.innerHTML = '<i class="fa fa-check" aria-hidden="true"></i><span>' + point.replace(/[&<>"']/g, function (ch) {
                return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
            }) + '</span>';
            pointsList.appendChild(item);
        });

        var skills = document.querySelector('[data-detail-skills]');
        skills.innerHTML = '';
        var skillValues = points.map(function (point) {
            return point.split(':')[0].replace(/^(Learn|Understand|Prepare for|Build|Study|Study for|Discover|Practice)\s+/i, '').trim();
        }).slice(0, 8);
        skillValues.forEach(function (skill) {
            var chip = document.createElement('span');
            chip.textContent = skill;
            skills.appendChild(chip);
        });

        var about = text(course, 'about');
        if (about) {
            var subtitle = document.querySelector('[data-detail-subtitle]');
            if (subtitle) subtitle.textContent = about;
        }

        renderLabels();
    }

    function setupCourseNavigation() {
        var tabs = document.querySelectorAll('[data-course-tab]');
        var select = document.querySelector('[data-course-section-select]');
        var sections = document.querySelectorAll('[data-detail-section]');

        function activate(name) {
            tabs.forEach(function (tab) {
                tab.classList.toggle('active', tab.getAttribute('data-course-tab') === name);
            });
            if (select) select.value = name;

            var target = document.querySelector('[data-detail-section="' + name + '"]');
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        tabs.forEach(function (tab) {
            tab.addEventListener('click', function () {
                activate(tab.getAttribute('data-course-tab'));
            });
        });

        if (select) {
            select.addEventListener('change', function () {
                activate(select.value);
            });
        }
    }

    fetch('content/courses.json', { cache: 'no-store' })
        .then(function (response) { return response.ok ? response.json() : null; })
        .then(function (data) {
            courseData = data && data.courses ? data.courses : [];
            renderCourse();
        })
        .catch(function () { renderLabels(); });

    document.addEventListener('sitelangchange', function () {
        renderCourse();
    });

    setupCourseNavigation();
    renderLabels();
})();
