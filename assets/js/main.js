(function () {
  "use strict";

  /**
   * SELECTION FLUIDE
   */
  const select = (el, all = false) => {
    el = el.trim()
    if (all) {
      return [...document.querySelectorAll(el)]
    } else {
      return document.querySelector(el)
    }
  }

  /**
   * Preloader
   */
  let preloader = select('#preloader');
  if (preloader) {
    window.addEventListener('load', () => {
      preloader.remove()
    });
  }

  /**
   * FLUIDITE GENERALE
   */
  const on = (type, el, listener, all = false) => {
    let selectEl = select(el, all)
    if (selectEl) {
      if (all) {
        selectEl.forEach(e => e.addEventListener(type, listener))
      } else {
        selectEl.addEventListener(type, listener)
      }
    }
  }

  /**
   * DEFILE FLUIDE
   */
  const onscroll = (el, listener) => {
    el.addEventListener('scroll', listener)
  }

  /**
   * MOBILITE DES ELEMENTS DE LA BARRE DE NAVIGATION
   */
  let navbarlinks = select('#navbar .scrollto', true)
  const navbarlinksActive = () => {
    let position = window.scrollY + 200
    navbarlinks.forEach(navbarlink => {
      if (!navbarlink.hash) return
      let section = select(navbarlink.hash)
      if (!section) return
      if (position >= section.offsetTop && position <= (section.offsetTop + section.offsetHeight)) {
        navbarlink.classList.add('active')
      } else {
        navbarlink.classList.remove('active')
      }
    })
  }
  window.addEventListener('load', navbarlinksActive)
  onscroll(document, navbarlinksActive)

  /**
   * SCROLL DYNAMIQUE
   */
  const scrollto = (el) => {
    let header = select('#header')
    let offset = header.offsetHeight

    if (!header.classList.contains('header-scrolled')) {
      offset -= 16
    }

    let elementPos = select(el).offsetTop
    window.scrollTo({
      top: elementPos - offset,
      behavior: 'smooth'
    })
  }

  /**
   * SCROLL DE LA BARRE DE NAVIGATION
   */
  let selectHeader = select('#header')
  if (selectHeader) {
    const headerScrolled = () => {
      if (window.scrollY > 100) {
        selectHeader.classList.add('header-scrolled')
      } else {
        selectHeader.classList.remove('header-scrolled')
      }
    }
    window.addEventListener('load', headerScrolled)
    onscroll(document, headerScrolled)
  }

  /**
   * RETOUR A L'ACCUEIL
   */
  let backtotop = select('.back-to-top')
  if (backtotop) {
    const toggleBacktotop = () => {
      if (window.scrollY > 100) {
        backtotop.classList.add('active')
      } else {
        backtotop.classList.remove('active')
      }
    }
    window.addEventListener('load', toggleBacktotop)
    onscroll(document, toggleBacktotop)
  }


  /**
   * BARRE DE NAVIGATION MOBILE
   */
  on('click', '.mobile-nav-toggle', function (e) {
    select('#navbar').classList.toggle('navbar-mobile')
    this.classList.toggle('bi-list')
    this.classList.toggle('bi-x')
  })

  /**
   * MENU DEROULANT
   */
  on('click', '.navbar .dropdown > a', function (e) {
    if (select('#navbar').classList.contains('navbar-mobile')) {
      e.preventDefault()
      this.nextElementSibling.classList.toggle('dropdown-active')
    }
  }, true)

  /**
   * SCROLL DYNAMIQUE
   */
  on('click', '.scrollto', function (e) {
    if (select(this.hash)) {
      e.preventDefault()

      let navbar = select('#navbar')
      if (navbar.classList.contains('navbar-mobile')) {
        navbar.classList.remove('navbar-mobile')
        let navbarToggle = select('.mobile-nav-toggle')
        navbarToggle.classList.toggle('bi-list')
        navbarToggle.classList.toggle('bi-x')
      }
      scrollto(this.hash)
    }
  }, true)

  /**
   * SCROLL DYNAMIQUE
   */
  window.addEventListener('load', () => {
    if (window.location.hash) {
      if (select(window.location.hash)) {
        scrollto(window.location.hash)
      }
    }
  });
  /**
   * SLIDER DES CONTACTS
   */
  new Swiper('.clients-slider', {
    speed: 400,
    loop: true,
    autoplay: {
      delay: 2000,
      disableOnInteraction: false
    },
    slidesPerView: 'auto',
    pagination: {
      el: '.swiper-pagination',
      type: 'bullets',
      clickable: true
    },
    breakpoints: {
      320: {
        slidesPerView: 2,
        spaceBetween: 40
      },
      480: {
        slidesPerView: 3,
        spaceBetween: 60
      },
      640: {
        slidesPerView: 4,
        spaceBetween: 80
      },
      992: {
        slidesPerView: 6,
        spaceBetween: 120
      }
    }
  });


  /**
   * SAISIE DU TEXTE A L'ACCUEIL
   */
  const typed = select('.typed')
  if (typed) {
    let typed_strings = typed.getAttribute('data-typed-items')
    typed_strings = typed_strings.split(',')
    new Typed('.typed', {
      strings: typed_strings,
      loop: true,
      typeSpeed: 50,
      backSpeed: 50,
      backDelay: 2000
    });
  }


  /**
   * FILTRE PORTFOLIO
   */
  window.addEventListener('load', () => {
    let portfolioContainer = select('.portfolio-container');
    if (portfolioContainer) {
      let portfolioIsotope = new Isotope(portfolioContainer, {
        itemSelector: '.portfolio-item',
        layoutMode: 'fitRows'
      });

      let portfolioFilters = select('#portfolio-flters li', true);

      on('click', '#portfolio-flters li', function (e) {
        e.preventDefault();
        portfolioFilters.forEach(function (el) {
          el.classList.remove('filter-active');
        });
        this.classList.add('filter-active');

        portfolioIsotope.arrange({
          filter: this.getAttribute('data-filter')
        });
        portfolioIsotope.on('arrangeComplete', function () {
          AOS.refresh()
        });
      }, true);
    }

  });

  /**
   * INITIATION DU PORTFOLIO LIGHTBOX 
   */
  const portfolioLightbox = GLightbox({
    selector: '.portfolio-lightbox'
  });

  /**
   * SLIDER AU NIVEAU DU PORTFOLIO
   */
  new Swiper('.portfolio-details-slider', {
    speed: 400,
    loop: true,
    autoplay: {
      delay: 5000,
      disableOnInteraction: false
    },
    pagination: {
      el: '.swiper-pagination',
      type: 'bullets',
      clickable: true
    }
  });

  /**
   * SLIDER DES TEMOIGNAGES
   */
  new Swiper('.testimonials-slider', {
    speed: 600,
    loop: true,
    autoplay: {
      delay: 5000,
      disableOnInteraction: false
    },
    slidesPerView: 'auto',
    pagination: {
      el: '.swiper-pagination',
      type: 'bullets',
      clickable: true
    },
    breakpoints: {
      320: {
        slidesPerView: 1,
        spaceBetween: 40
      },

      1200: {
        slidesPerView: 3,
      }
    }
  });

  /**
   * AOS
   */
  window.addEventListener('load', () => {
    AOS.init({
      duration: 500,
      easing: 'ease-out',
      once: true,
      mirror: false,
      offset: 60
    })
  });

  /**
   * DECOMPTAGE
   */
  new PureCounter();



  var tl = gsap.timeline({ paused: true });

  var menuToggle = document.getElementById("menuToggle");
  var menuBar = gsap.timeline();

  menuBar.to('.bar-1', 0.5, {
    attr: { d: "M8,2 L2,8" },
    x: 1,
    ease: Power2.easeInOut
  }, 'start')

  menuBar.to('.bar-2', 0.5, {
    autoAlpha: 0
  }, 'start')

  menuBar.to('.bar-3', 0.5, {
    attr: { d: "M8,8 L2,2" },
    x: 1,
    ease: Power2.easeInOut
  }, 'start')

  menuToggle.addEventListener('click', function () {
    menuBar.reversed(!menuBar.reversed());
    tl.reversed(!tl.reversed());
  });

  menuBar.reverse(); //1
  tl.reverse();

  tl.to('.fullpage-menu', {
    duration: 0,
    display: "block",
    ease: 'Expo.easeInOut',
  });

  tl.from('.menu-bg span', {
    duration: 0.4,
    x: "100%",
    stagger: 0.06,
    ease: 'Expo.easeInOut'
  });

  tl.from('.main-menu li a', {
    duration: 0.5,
    y: "100%",
    stagger: 0.07,
    ease: 'Expo.easeInOut'
  }, "-=0.3");

  tl.from('.social-links li', {
    duration: 0.4,
    y: "-100%",
    opacity: 0,
    stagger: 0.05,
    ease: 'Expo.easeInOut'
  }, "-=0.3");




  var menuToggle = document.getElementById('menuToggle');

  // Initialisation d'un compteur de clics en dehors de la fonction d'événement
  var clickCount = 0;

  // Ajout d'un gestionnaire d'événements de clic au bouton
  menuToggle.addEventListener('click', function () {
    if (clickCount % 2 === 0) {
      menuToggle.style.backgroundColor = 'transparent';
      menuToggle.style.color = '#007BFF';
      menuToggle.style.borderColor = '#007BFF';
      menuToggle.textContent = 'FERMER';
    } else {
      menuToggle.style.backgroundColor = 'transparent';
      menuToggle.style.color = '#fff';
      menuToggle.style.borderColor = '#007BFF';
      menuToggle.textContent = 'MENU';
    }
    clickCount++;
    if (clickCount === 2) clickCount = 0;
  });

  /* ===== THEME TOGGLE ===== */
  const themeToggle = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');
  const savedTheme = localStorage.getItem('theme') || 'dark';

  function applyTheme(theme) {
    if (theme === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
      themeIcon.className = 'bi bi-sun-fill';
    } else {
      document.documentElement.removeAttribute('data-theme');
      themeIcon.className = 'bi bi-moon-stars-fill';
    }
    localStorage.setItem('theme', theme);
  }

  applyTheme(savedTheme);

  themeToggle.addEventListener('click', function () {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'light' ? 'dark' : 'light');
  });
  /* ======================== */

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }


  function handleOkkkClick() {
    menuBar.reversed(!menuBar.reversed());
    tl.reversed(!tl.reversed());
  }
  document.querySelector('.okkk').addEventListener('click', handleOkkkClick);

  function handleOkkkClick() {
    menuBar.reversed(!menuBar.reversed());
    tl.reversed(!tl.reversed());
  }
  document.querySelector('.okkk').addEventListener('click', handleOkkkClick);



  function handleOkkkkClick() {
    menuBar.reversed(!menuBar.reversed());
    tl.reversed(!tl.reversed());
  }
  document.querySelector('.okkkk').addEventListener('click', handleOkkkkClick);

  function handleOkkkkClick() {
    menuBar.reversed(!menuBar.reversed());
    tl.reversed(!tl.reversed());
  }
  document.querySelector('.okkkk').addEventListener('click', handleOkkkkClick);



  function handleOkkkkkClick() {
    menuBar.reversed(!menuBar.reversed());
    tl.reversed(!tl.reversed());
  }
  document.querySelector('.okkkkk').addEventListener('click', handleOkkkkkClick);

  function handleOkkkkkClick() {
    menuBar.reversed(!menuBar.reversed());
    tl.reversed(!tl.reversed());
  }
  document.querySelector('.okkkkk').addEventListener('click', handleOkkkkkClick);



  function handleOkkkkkkClick() {
    menuBar.reversed(!menuBar.reversed());
    tl.reversed(!tl.reversed());
  }
  document.querySelector('.okkkkkk').addEventListener('click', handleOkkkkkkClick);

  function handleOkkkkkkClick() {
    menuBar.reversed(!menuBar.reversed());
    tl.reversed(!tl.reversed());
  }
  document.querySelector('.okkkkkk').addEventListener('click', handleOkkkkkkClick);



  function handleOkkkkkkkClick() {
    menuBar.reversed(!menuBar.reversed());
    tl.reversed(!tl.reversed());
  }
  document.querySelector('.okkkkkkk').addEventListener('click', handleOkkkkkkkClick);

  function handleOkkkkkkkClick() {
    menuBar.reversed(!menuBar.reversed());
    tl.reversed(!tl.reversed());
  }
  document.querySelector('.okkkkkkk').addEventListener('click', handleOkkkkkkkClick);



  function handleOkkkkkkkkClick() {
    menuBar.reversed(!menuBar.reversed());
    tl.reversed(!tl.reversed());
  }
  document.querySelector('.okkkkkkkk').addEventListener('click', handleOkkkkkkkkClick);

  function handleOkkkkkkkkClick() {
    menuBar.reversed(!menuBar.reversed());
    tl.reversed(!tl.reversed());
  }
  document.querySelector('.okkkkkkkk').addEventListener('click', handleOkkkkkkkkClick);


  /**
     * Swiper Fullscreen
     */
  var swiper = new Swiper(".swipers", {
    modules: [SwiperGL],
    effect: "gl",
    speed: 1200,
    navigation: {
      prevEl: ".swiper-button-prev",
      nextEl: ".swiper-button-next",
    },
    autoplay: { enabled: true },
  });


  /**
     * Swiper Portfolio
     */
  var swiper = new Swiper(".swipe", {
    modules: [EffectSlicer],
    effect: "slicer",
    speed: 1000,
    autoplay: { enabled: true },
  });


  /**
     * Ecran dynamique
     */
  VanillaTilt.init(document.querySelectorAll(".cards"), {
    glare: true,
    reverse: true,
    "max-glare": 0.2
  });

  document.getElementById("toggleButton").addEventListener("click", function () {
    const moreText = document.getElementById("moreText");
    const text = document.getElementById("text");
  
    if (moreText.classList.contains("hidden")) {
      moreText.classList.remove("hidden");
      text.classList.remove("collapsed");
      this.textContent = "Lire moins";
    } else {
      moreText.classList.add("hidden");
      text.classList.add("collapsed");
      this.textContent = "Lire la suite";
    }
  });
  

})()