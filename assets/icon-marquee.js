/**
 * Icon Marquee Component
 * A customizable scrolling marquee with icon + text items
 */

class IconMarqueeComponent extends HTMLElement {
  constructor() {
    super();
    this.isHovered = false;
  }

  connectedCallback() {
    this.wrapper = this.querySelector('.icon-marquee__wrapper');
    this.content = this.querySelector('.icon-marquee__content');
    
    if (!this.content) return;

    this.speed = parseFloat(this.getAttribute('data-speed')) || 30;
    this.direction = this.getAttribute('data-direction') || 'left';
    this.pauseOnHover = this.getAttribute('data-pause-hover') === 'true';

    this.init();
    
    window.addEventListener('resize', this.handleResize.bind(this));
    
    if (this.pauseOnHover) {
      this.addEventListener('mouseenter', this.pause.bind(this));
      this.addEventListener('mouseleave', this.resume.bind(this));
    }
  }

  init() {
    // Clone content to create seamless loop
    this.duplicateContent();
    this.setAnimationSpeed();
  }

  duplicateContent() {
    // Remove existing clones
    const existingClones = this.wrapper.querySelectorAll('[data-clone="true"]');
    existingClones.forEach(clone => clone.remove());

    // Calculate how many clones we need
    const contentWidth = this.content.offsetWidth;
    const containerWidth = this.offsetWidth;
    const clonesNeeded = Math.ceil(containerWidth / contentWidth) + 1;

    // Create clones
    for (let i = 0; i < clonesNeeded; i++) {
      const clone = this.content.cloneNode(true);
      clone.setAttribute('data-clone', 'true');
      clone.setAttribute('aria-hidden', 'true');
      this.wrapper.appendChild(clone);
    }
  }

  setAnimationSpeed() {
    const contentWidth = this.content.offsetWidth;
    const duration = contentWidth / (this.speed * 2);
    this.style.setProperty('--marquee-duration', `${duration}s`);
    this.style.setProperty('--marquee-direction', this.direction === 'right' ? 'reverse' : 'normal');
  }

  handleResize() {
    this.duplicateContent();
    this.setAnimationSpeed();
  }

  pause() {
    this.isHovered = true;
    this.wrapper.style.animationPlayState = 'paused';
  }

  resume() {
    this.isHovered = false;
    this.wrapper.style.animationPlayState = 'running';
  }
}

if (!customElements.get('icon-marquee-component')) {
  customElements.define('icon-marquee-component', IconMarqueeComponent);
}
