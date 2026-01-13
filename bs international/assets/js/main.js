/* Loader for HTML components (navbar/footer) + main UI script
   - Loads files referenced by elements with data-include (e.g. <div data-include="components/navbar.html"></div>)
   - Runs initUI() after includes and DOMContentLoaded
*/

async function includeHTML() {
  const includes = document.querySelectorAll('[data-include]');
  const promises = Array.from(includes).map(async el => {
    const url = el.getAttribute('data-include');
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch ' + url);
      const html = await res.text();
      el.innerHTML = html;
      // Allow scripts inside components to run if any
      el.querySelectorAll('script').forEach(oldScript => {
        const script = document.createElement('script');
        if (oldScript.src) script.src = oldScript.src;
        script.textContent = oldScript.textContent;
        document.body.appendChild(script);
        oldScript.remove();
      });
    } catch (err) {
      console.error(err);
      el.innerHTML = '';
    }
  });
  await Promise.all(promises);
}

// Main UI initialization (moved from inline)
function initUI() {
  // ===========================
  // Navbar Scroll Effect
  // ===========================
  const navbar = document.querySelector('.navbar');
  function onScrollNavbar() {
    if (!navbar) return;
    if (window.scrollY > 50) {
      navbar.style.backgroundColor = 'rgba(2, 6, 23, 0.98)';
      navbar.style.backdropFilter = 'blur(10px)';
    } else {
      navbar.style.backgroundColor = 'rgba(2, 6, 23, 1)';
      navbar.style.backdropFilter = 'none';
    }
  }
  window.addEventListener('scroll', onScrollNavbar);
  onScrollNavbar();

  // ===========================
  // Smooth Scroll for Anchor Links
  // ===========================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      // If the link is an in-page hash
      const href = this.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  // ===========================
  // Active Navigation Link
  // ===========================
  const currentLocation = location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.navbar-nav .nav-link');

  navLinks.forEach(link => {
    const linkHref = link.getAttribute('href');
    if (linkHref === currentLocation) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // ===========================
  // Mobile Menu Close on Link Click
  // ===========================
  const navbarCollapse = document.querySelector('.navbar-collapse');
  const navbarToggler = document.querySelector('.navbar-toggler');

  if (navbarCollapse && navbarToggler) {
    document.querySelectorAll('.navbar-nav .nav-link').forEach(link => {
      link.addEventListener('click', () => {
        if (navbarCollapse.classList.contains('show')) {
          navbarToggler.click();
        }
      });
    });
  }

  // ===========================
  // Back to Top Button
  // ===========================
  let backToTopBtn = document.querySelector('#bs-back-to-top');
  if (!backToTopBtn) {
    backToTopBtn = document.createElement('button');
    backToTopBtn.id = 'bs-back-to-top';
    backToTopBtn.innerHTML = '↑';
    backToTopBtn.className = 'btn btn-primary position-fixed bottom-0 end-0 m-4';
    backToTopBtn.style.cssText = 'display: none; z-index: 999; width: 50px; height: 50px; border-radius: 50%; font-size: 24px; box-shadow: 0 4px 12px rgba(0,0,0,0.2);';
    backToTopBtn.setAttribute('aria-label', 'Back to top');
    document.body.appendChild(backToTopBtn);
  }

  window.addEventListener('scroll', () => {
    if (window.pageYOffset > 300) {
      backToTopBtn.style.display = 'block';
    } else {
      backToTopBtn.style.display = 'none';
    }
  });

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ===========================
  // Form Validation and Submission
  // ===========================
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();
      
      // Get form data
      const formData = {
        name: (document.getElementById('name') || {}).value || '',
        email: (document.getElementById('email') || {}).value || '',
        phone: (document.getElementById('phone') || {}).value || '',
        subject: (document.getElementById('subject') || {}).value || '',
        message: (document.getElementById('message') || {}).value || ''
      };
      
      // Simple validation
      if (!formData.name || !formData.email || !formData.phone || !formData.message) {
        showNotification('Please fill in all required fields', 'error');
        return;
      }
      
      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        showNotification('Please enter a valid email address', 'error');
        return;
      }
      
      // Show loading state
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.innerHTML : 'Sending...';
      if (submitBtn) {
        submitBtn.innerHTML = '<span class="loading"></span> Sending...';
        submitBtn.disabled = true;
      }
      
      // Replace the following with your real endpoint (Formspree, Netlify, your API)
      // Example Formspree POST: fetch('https://formspree.io/f/{your-id}', { method: 'POST', body: JSON.stringify(formData), headers: { 'Content-Type': 'application/json' } })
      // For now we simulate submission and show success
      setTimeout(() => {
        contactForm.reset();
        if (submitBtn) {
          submitBtn.innerHTML = originalText;
          submitBtn.disabled = false;
        }
        showNotification('Message sent successfully! We will get back to you soon.', 'success');
      }, 1200);
    });
  }

  // ===========================
  // Notification System
  // ===========================
  function showNotification(message, type = 'info') {
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();
    
    const notification = document.createElement('div');
    notification.className = `notification alert alert-${type === 'error' ? 'danger' : 'success'} position-fixed top-0 start-50 translate-middle-x mt-3`;
    notification.style.zIndex = '9999';
    notification.style.minWidth = '300px';
    notification.style.animation = 'slideDown 0.3s ease';
    notification.innerHTML = `
      <div class="d-flex align-items-center justify-content-between">
        <span>${message}</span>
        <button type="button" class="btn-close ms-3" aria-label="Close"></button>
      </div>
    `;
    notification.querySelector('.btn-close').addEventListener('click', () => notification.remove());
    document.body.appendChild(notification);
    
    setTimeout(() => {
      if (notification.parentElement) {
        notification.style.animation = 'slideUp 0.3s ease';
        setTimeout(() => notification.remove(), 300);
      }
    }, 5000);
  }

  // Add CSS for notification animations (if not present)
  if (!document.getElementById('bs-notification-styles')) {
    const style = document.createElement('style');
    style.id = 'bs-notification-styles';
    style.textContent = `
      @keyframes slideDown {
        from { opacity: 0; transform: translate(-50%, -100%); }
        to { opacity: 1; transform: translate(-50%, 0); }
      }
      @keyframes slideUp {
        from { opacity: 1; transform: translate(-50%, 0); }
        to { opacity: 0; transform: translate(-50%, -100%); }
      }
    `;
    document.head.appendChild(style);
  }

  // ===========================
  // Scroll Reveal Animation
  // ===========================
  function revealOnScroll() {
    const reveals = document.querySelectorAll('.reveal');
    reveals.forEach(element => {
      const windowHeight = window.innerHeight;
      const elementTop = element.getBoundingClientRect().top;
      const elementVisible = 100;
      if (elementTop < windowHeight - elementVisible) {
        element.classList.add('active');
      }
    });
  }
  window.addEventListener('scroll', revealOnScroll);
  revealOnScroll();

  // ===========================
  // Image Lazy Loading (data-src)
  // ===========================
  if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          if (img.dataset && img.dataset.src) img.src = img.dataset.src;
          img.classList.add('loaded');
          observer.unobserve(img);
        }
      });
    });
    document.querySelectorAll('img[data-src]').forEach(img => imageObserver.observe(img));
  }

  // ===========================
  // Counter Animation
  // ===========================
  function animateCounter(element, target, duration = 2000) {
    let current = 0;
    const increment = target / (duration / 16);
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        element.textContent = target + (element.dataset.suffix || '');
        clearInterval(timer);
      } else {
        element.textContent = Math.floor(current) + (element.dataset.suffix || '');
      }
    }, 16);
  }

  const statsSection = document.querySelector('.stat-card');
  if (statsSection) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          document.querySelectorAll('.stat-card h2').forEach(counter => {
            const target = parseInt(counter.textContent);
            if (!isNaN(target)) {
              counter.dataset.suffix = counter.textContent.replace(/[0-9]/g, '');
              animateCounter(counter, target);
            }
          });
          observer.disconnect();
        }
      });
    }, { threshold: 0.5 });
    
    const statCards = document.querySelectorAll('.stat-card');
    statCards.forEach(card => observer.observe(card));
  }

  // ===========================
  // Console Message
  // ===========================
  console.log('%c BS International Pvt Ltd ', 'background: #2563eb; color: white; font-size: 20px; padding: 10px;');
  console.log('%c Professional Garment Manufacturer in Nepal ', 'color: #2563eb; font-size: 14px;');

  // ===========================
  // Performance Monitoring
  // ===========================
  window.addEventListener('load', () => {
    if ('performance' in window && performance.timing) {
      const perfData = window.performance.timing;
      const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
      if (!isNaN(pageLoadTime)) console.log(`Page loaded in ${pageLoadTime}ms`);
    }
  });
}

// Run loader then init
document.addEventListener('DOMContentLoaded', async () => {
  try {
    await includeHTML();
  } catch (e) {
    console.warn('Component includes failed or none found', e);
  } finally {
    initUI();
  }
});