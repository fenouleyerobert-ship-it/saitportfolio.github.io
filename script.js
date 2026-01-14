// ========== МОБИЛЬНАЯ КОНТАКТНАЯ ФОРМА ==========

function initMobileContactForm() {
    const contactForm = document.getElementById('contactForm');
    const messageTextarea = document.getElementById('message');
    const currentChars = document.getElementById('current-chars');
    const maxChars = document.getElementById('max-chars');
    const submitSpinner = document.getElementById('submitSpinner');
    const successMessage = document.getElementById('successMessage');
    const quickContactBtns = document.querySelectorAll('.quick-contact-btn');
    
    if (!contactForm) return;
    
    // Регулярные выражения для валидации
    const validationPatterns = {
        name: /^[а-яА-ЯёЁa-zA-Z\s-]{2,50}$/,
        email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        phone: /^(\+7|8)?[\s\-]?\(?[0-9]{3}\)?[\s\-]?[0-9]{3}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/,
        message: /^[\s\S]{10,500}$/
    };
    
    // Сообщения об ошибках
    const errorMessages = {
        name: {
            required: 'Пожалуйста, введите ваше имя',
            pattern: 'Имя должно содержать только буквы и быть от 2 до 50 символов'
        },
        email: {
            required: 'Пожалуйста, введите ваш email',
            pattern: 'Введите корректный email (например, example@mail.ru)'
        },
        phone: {
            pattern: 'Введите номер в формате +7 (999) 123-45-67'
        },
        message: {
            required: 'Пожалуйста, напишите ваше сообщение',
            pattern: 'Сообщение должно быть от 10 до 500 символов'
        },
        privacyPolicy: {
            required: 'Необходимо принять условия политики конфиденциальности'
        }
    };
    
    // Инициализация счетчика символов
    function initCharCounter() {
        if (!messageTextarea || !currentChars || !maxChars) return;
        
        maxChars.textContent = messageTextarea.maxLength || 500;
        
        messageTextarea.addEventListener('input', function() {
            const length = this.value.length;
            currentChars.textContent = length;
            
            // Визуальная индикация при приближении к лимиту
            const maxLength = parseInt(maxChars.textContent);
            const percentage = (length / maxLength) * 100;
            
            if (percentage > 90) {
                currentChars.style.color = '#dc3545';
                currentChars.style.fontWeight = 'bold';
            } else if (percentage > 75) {
                currentChars.style.color = '#ffc107';
                currentChars.style.fontWeight = 'bold';
            } else {
                currentChars.style.color = '';
                currentChars.style.fontWeight = '';
            }
        });
        
        // Инициализируем начальное значение
        currentChars.textContent = messageTextarea.value.length;
    }
    
    // Валидация в реальном времени
    function initRealTimeValidation() {
        const inputs = contactForm.querySelectorAll('[data-validation]');
        
        inputs.forEach(input => {
            // Валидация при потере фокуса
            input.addEventListener('blur', function() {
                validateField(this);
            });
            
            // Валидация при вводе (для некоторых полей)
            if (this.type !== 'email' && this.type !== 'tel') {
                input.addEventListener('input', function() {
                    // Не показываем ошибки при вводе, только при потере фокуса
                    // Но обновляем состояние валидности
                    if (this.value.length > 0) {
                        validateField(this);
                    }
                });
            }
            
            // Специальная обработка для email и телефона
            if (input.type === 'email' || input.type === 'tel') {
                input.addEventListener('input', debounce(function() {
                    if (this.value.length > 3) {
                        validateField(this);
                    }
                }, 500));
            }
        });
        
        // Валидация чекбокса
        const privacyCheckbox = document.getElementById('privacyPolicy');
        if (privacyCheckbox) {
            privacyCheckbox.addEventListener('change', function() {
                validateField(this);
            });
        }
    }
    
    // Валидация отдельного поля
    function validateField(field) {
        const fieldType = field.getAttribute('data-validation') || field.type;
        const isValid = checkValidity(field, fieldType);
        
        // Обновляем визуальное состояние
        updateFieldVisualState(field, isValid);
        
        return isValid;
    }
    
    // Проверка валидности поля
    function checkValidity(field, fieldType) {
        const value = field.value.trim();
        const isRequired = field.required;
        
        // Проверка на обязательность
        if (isRequired && !value) {
            return false;
        }
        
        // Если поле не обязательно и пустое - считаем валидным
        if (!isRequired && !value) {
            return true;
        }
        
        // Проверка по паттерну
        if (validationPatterns[fieldType]) {
            return validationPatterns[fieldType].test(value);
        }
        
        // Для чекбокса
        if (field.type === 'checkbox') {
            return field.checked;
        }
        
        // Для остальных полей - базовая проверка
        return true;
    }
    
    // Обновление визуального состояния поля
    function updateFieldVisualState(field, isValid) {
        // Убираем предыдущие состояния
        field.classList.remove('is-valid', 'is-invalid', 'shake');
        
        // Если поле пустое и не обязательно, ничего не делаем
        if (!field.required && !field.value.trim()) {
            return;
        }
        
        if (isValid) {
            field.classList.add('is-valid');
        } else {
            field.classList.add('is-invalid', 'shake');
            
            // Автоматически убираем анимацию тряски
            setTimeout(() => {
                field.classList.remove('shake');
            }, 500);
        }
        
        // Обновляем состояние формы
        updateFormSubmitState();
    }
    
    // Обновление состояния кнопки отправки
    function updateFormSubmitState() {
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const isValid = contactForm.checkValidity();
        
        if (submitBtn) {
            submitBtn.disabled = !isValid;
        }
    }
    
    // Быстрая заявка
    function initQuickContactButtons() {
        quickContactBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                const service = this.getAttribute('data-service');
                const serviceSelect = document.getElementById('service');
                const messageField = document.getElementById('message');
                
                if (serviceSelect) {
                    serviceSelect.value = service;
                }
                
                if (messageField) {
                    const defaultMessages = {
                        wedding: 'Здравствуйте! Хотел(а) бы заказать свадебную фотосессию. Пожалуйста, свяжитесь со мной для обсуждения деталей.',
                        family: 'Здравствуйте! Интересует семейная фотосессия. Хотел(а) бы обсудить варианты и стоимость.',
                        portrait: 'Здравствуйте! Нужна портретная фотосессия для личного использования. Готов(а) обсудить детали.',
                        corporate: 'Здравствуйте! Требуется корпоративная фотосъёмка для компании. Прошу связаться для обсуждения условий.'
                    };
                    
                    messageField.value = defaultMessages[service] || 'Здравствуйте! Хотел(а) бы обсудить детали фотосессии.';
                    messageField.dispatchEvent(new Event('input'));
                    validateField(messageField);
                }
                
                // Прокручиваем к форме
                contactForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
                
                // Фокусируемся на поле имени
                const nameField = document.getElementById('name');
                if (nameField) {
                    setTimeout(() => nameField.focus(), 500);
                }
            });
        });
    }
    
    // Обработка отправки формы
    function handleFormSubmit(event) {
        event.preventDefault();
        
        if (!contactForm.checkValidity()) {
            // Если форма не валидна, показываем все ошибки
            const invalidFields = contactForm.querySelectorAll(':invalid');
            invalidFields.forEach(field => {
                validateField(field);
            });
            
            // Прокручиваем к первой ошибке
            if (invalidFields.length > 0) {
                invalidFields[0].scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'center' 
                });
                invalidFields[0].focus();
            }
            
            return;
        }
        
        // Показываем спиннер
        if (submitSpinner) {
            submitSpinner.classList.remove('d-none');
        }
        
        // Отключаем кнопку отправки
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Отправка...';
        }
        
        // Имитация отправки на сервер
        setTimeout(() => {
            // Скрываем спиннер
            if (submitSpinner) {
                submitSpinner.classList.add('d-none');
            }
            
            // Показываем сообщение об успехе
            if (successMessage) {
                successMessage.classList.remove('d-none');
                successMessage.scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'center' 
                });
            }
            
            // Сбрасываем форму
            contactForm.reset();
            contactForm.classList.remove('was-validated');
            
            // Сбрасываем визуальное состояние полей
            const validatedFields = contactForm.querySelectorAll('.is-valid, .is-invalid');
            validatedFields.forEach(field => {
                field.classList.remove('is-valid', 'is-invalid');
            });
            
            // Сбрасываем счетчик символов
            if (currentChars) {
                currentChars.textContent = '0';
                currentChars.style.color = '';
                currentChars.style.fontWeight = '';
            }
            
            // Восстанавливаем кнопку отправки
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fas fa-paper-plane me-2"></i>Отправить сообщение';
            }
            
            // Скрываем сообщение об успехе через 5 секунд
            setTimeout(() => {
                if (successMessage) {
                    successMessage.classList.add('d-none');
                }
            }, 5000);
            
            // Логируем отправку
            const formData = new FormData(contactForm);
            const data = Object.fromEntries(formData);
            console.log('Форма отправлена:', data);
            
        }, 1500);
    }
    
    // Вспомогательная функция debounce
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    // Оптимизация для мобильных устройств
    function optimizeForMobile() {
        // Предотвращаем масштабирование при фокусе на полях ввода
        const inputs = contactForm.querySelectorAll('input, textarea, select');
        
        inputs.forEach(input => {
            input.addEventListener('focus', function() {
                // Для iOS - предотвращаем масштабирование
                this.style.fontSize = '16px';
            });
            
            input.addEventListener('blur', function() {
                // Возвращаем нормальный размер
                this.style.fontSize = '';
            });
        });
        
        // Улучшаем UX на мобильных
        if ('ontouchstart' in window) {
            // Добавляем паддинг для безопасной зоны в iOS
            const submitBtn = contactForm.querySelector('.contact-submit-btn');
            if (submitBtn) {
                submitBtn.style.paddingBottom = 'calc(1rem + env(safe-area-inset-bottom))';
            }
        }
    }
    
    // Инициализация
    function init() {
        initCharCounter();
        initRealTimeValidation();
        initQuickContactButtons();
        optimizeForMobile();
        
        // Обработчик отправки формы
        contactForm.addEventListener('submit', handleFormSubmit);
        
        // Инициализируем состояние кнопки отправки
        updateFormSubmitState();
        
        console.log('Мобильная контактная форма инициализирована');
    }
    
    // Запускаем инициализацию
    init();
}

// ========== ОСНОВНЫЕ ФУНКЦИИ ==========

// Скролл-эффект для навбара
window.addEventListener('scroll', function() {
    const navbar = document.getElementById('mainNavbar');
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Плавная прокрутка
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            // Закрываем мобильное меню при клике на ссылку
            const navbarCollapse = document.getElementById('navbarContent');
            if (navbarCollapse.classList.contains('show')) {
                new bootstrap.Collapse(navbarCollapse).toggle();
            }
            
            // Плавная прокрутка
            window.scrollTo({
                top: targetElement.offsetTop - 80,
                behavior: 'smooth'
            });
            
            // Обновляем активную ссылку
            updateActiveNavLink(targetId);
        }
    });
});

// Обновление активной ссылки
function updateActiveNavLink(targetId) {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === targetId) {
            link.classList.add('active');
            
            // Анимация для активной ссылки
            link.style.transform = 'translateY(-2px)';
            setTimeout(() => {
                link.style.transform = '';
            }, 300);
        }
    });
}

// Обновление активной ссылки при скролле
function handleScroll() {
    const sections = document.querySelectorAll('section[id]');
    const scrollPosition = window.scrollY + 100;
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = '#' + section.getAttribute('id');
        
        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            updateActiveNavLink(sectionId);
        }
    });
}

window.addEventListener('scroll', handleScroll);

// Обработка skip link
document.getElementById('skip-link').addEventListener('click', function() {
    const mainContent = document.getElementById('main-content');
    mainContent.setAttribute('tabindex', '-1');
    mainContent.focus();
});

// Обработка кнопок "В корзину"
document.querySelectorAll('.btn-primary.btn-sm').forEach(button => {
    button.addEventListener('click', function() {
        const productName = this.closest('.portfolio-card').querySelector('.h5').textContent;
        const productPrice = this.closest('.portfolio-card').querySelector('.current-price').textContent;
        
        // Анимация кнопки
        const originalText = this.innerHTML;
        this.innerHTML = '<i class="fas fa-check me-1"></i>Добавлено';
        this.classList.remove('btn-primary');
        this.classList.add('btn-success');
        
        setTimeout(() => {
            this.innerHTML = originalText;
            this.classList.remove('btn-success');
            this.classList.add('btn-primary');
        }, 2000);
        
        console.log(`"${productName}" добавлена в корзину за ${productPrice}`);
    });
});

// ========== УПРАВЛЕНИЕ HOVER-ЭФФЕКТАМИ ДЛЯ СЕКЦИИ ПРЕИМУЩЕСТВ ==========
function initAdvantagesSection() {
    const advantageCards = document.querySelectorAll('.advantage-card');
    let isTouchDevice = false;
    
    // Определяем тип устройства
    function detectTouchDevice() {
        try {
            document.createEvent('TouchEvent');
            isTouchDevice = true;
            return true;
        } catch (e) {
            isTouchDevice = false;
            return false;
        }
    }
    
    // Альтернативный способ определения тач-устройства
    function checkTouchDevice() {
        if ('ontouchstart' in window || 
            navigator.maxTouchPoints > 0 || 
            navigator.msMaxTouchPoints > 0) {
            isTouchDevice = true;
            return true;
        }
        isTouchDevice = false;
        return false;
    }
    
    // Обновляем атрибут для CSS медиа-запросов
    function updateTouchDeviceAttribute() {
        const isTouch = checkTouchDevice();
        advantageCards.forEach(card => {
            card.setAttribute('data-touch-device', isTouch);
        });
    }
    
    // Управление активным состоянием для тач-устройств
    function handleTouchInteractions() {
        if (!isTouchDevice) return;
        
        advantageCards.forEach(card => {
            // Обработка тапа/клика
            card.addEventListener('click', function(e) {
                // Убираем активный класс у всех карточек
                advantageCards.forEach(c => c.classList.remove('active'));
                
                // Добавляем активный класс текущей карточке
                this.classList.add('active');
                
                // Убираем активный класс через 1 секунду
                setTimeout(() => {
                    this.classList.remove('active');
                }, 1000);
                
                // Логирование для отладки
                const title = this.querySelector('.advantage-title').textContent;
                console.log(`Активирована карточка: ${title}`);
            });
            
            // Обработка touchstart для immediate feedback
            card.addEventListener('touchstart', function() {
                this.style.transform = 'scale(0.98)';
                this.style.transition = 'transform 0.1s ease';
            });
            
            card.addEventListener('touchend', function() {
                this.style.transform = '';
                this.style.transition = 'transform 0.2s ease';
            });
        });
    }
    
    // Добавляем слушатель для изменения ориентации экрана
    window.addEventListener('orientationchange', function() {
        setTimeout(updateTouchDeviceAttribute, 100);
    });
    
    // Анимация при появлении в области видимости
    function initIntersectionObserver() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.animationPlayState = 'running';
                }
            });
        }, observerOptions);
        
        advantageCards.forEach(card => {
            observer.observe(card);
        });
    }
    
    // Инициализация
    function init() {
        detectTouchDevice();
        updateTouchDeviceAttribute();
        handleTouchInteractions();
        initIntersectionObserver();
        
        // Добавляем стили для активного состояния
        const style = document.createElement('style');
        style.textContent = `
            @media (hover: none) and (pointer: coarse) {
                .advantage-card.active {
                    background-color: rgba(0, 180, 216, 0.05) !important;
                    box-shadow: 0 8px 25px rgba(0, 180, 216, 0.15) !important;
                }
            }
        `;
        document.head.appendChild(style);
        
        console.log('Секция преимуществ инициализирована');
        console.log('Тип устройства:', isTouchDevice ? 'Тач-устройство' : 'Десктоп/ноутбук');
    }
    
    // Запускаем инициализацию
    init();
}

// ========== ИНИЦИАЛИЗАЦИЯ ПРИ ЗАГРУЗКЕ ==========
document.addEventListener('DOMContentLoaded', function() {
    // Устанавливаем текущий год в футере
    document.getElementById('current-year').textContent = new Date().getFullYear();
    
    // Добавляем анимации при скролле для остальных секций
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-fade-in-up');
            }
        });
    }, observerOptions);
    
    // Наблюдаем за элементами для анимации
    document.querySelectorAll('.portfolio-card, .gallery-item, .review-card, .advantage-card').forEach(el => {
        observer.observe(el);
    });
    
    // Ленивая загрузка для фонового изображения Hero
    const heroSection = document.querySelector('.hero-section');
    if (heroSection) {
        // Уже установлено в CSS, но можно добавить дополнительную оптимизацию
        heroSection.style.backgroundImage = `linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.7)), 
            url('https://images.unsplash.com/photo-1493863641943-9b68992a8d07?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80')`;
    }
    
    // Инициализируем секцию преимуществ
    initAdvantagesSection();
    
    // Инициализация мобильной контактной формы
    initMobileContactForm();
});

// ========== ОПТИМИЗАЦИЯ ДЛЯ МОБИЛЬНЫХ УСТРОЙСТВ ==========
document.addEventListener('touchstart', function() {}, {passive: true});

// Предотвращение масштабирования при двойном тапе (если нужно)
let lastTouchEnd = 0;
document.addEventListener('touchend', function(event) {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) {
        event.preventDefault();
    }
    lastTouchEnd = now;
}, false);

// Оптимизация скролла для мобильных
if ('scrollBehavior' in document.documentElement.style) {
    // Браузер поддерживает плавный скролл
} else {
    // Полифилл для плавного скролла
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}

// Обновляем атрибут при изменении размера окна
window.addEventListener('resize', function() {
    setTimeout(initAdvantagesSection, 100);
});

// Обнаружение мобильного устройства
function isMobileDevice() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

// Применяем дополнительные оптимизации для мобильных
if (isMobileDevice()) {
    // Добавляем класс для стилизации под мобильные
    document.body.classList.add('is-mobile');
    
    // Улучшаем производительность
    window.addEventListener('load', function() {
        // Убираем фокус с полей после загрузки
        document.activeElement.blur();
    });
}