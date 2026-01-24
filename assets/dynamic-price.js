/**
 * Dynamic Price Component
 * Updates product price and savings badge when bundle is selected
 */

class DynamicPriceComponent extends HTMLElement {
  constructor() {
    super();
    this.currentPriceEl = this.querySelector('[data-current-price]');
    this.comparePriceEl = this.querySelector('[data-compare-price]');
    this.badgeEl = this.querySelector('[data-badge]');
    
    this.originalPrice = parseInt(this.dataset.currentPrice);
    this.originalComparePrice = parseInt(this.dataset.comparePrice);
    
    // Store the original badge template from data attribute
    if (this.badgeEl) {
      this.badgeTemplate = this.badgeEl.dataset.badgeTemplate || this.badgeEl.textContent.trim();
    }
    
    this.init();
  }

  init() {
    // Listen for bundle selection changes
    document.addEventListener('bundle:selected', this.handleBundleChange.bind(this));
    
    // Listen for variant changes
    document.addEventListener('variant:update', this.handleVariantChange.bind(this));
    
    // Check for existing bundle selection on load (with delay to ensure bundle component is ready)
    setTimeout(() => this.checkInitialBundle(), 100);
    
    console.log('Dynamic Price: Initialized', {
      originalPrice: this.originalPrice,
      originalComparePrice: this.originalComparePrice,
      badgeTemplate: this.badgeTemplate
    });
  }

  checkInitialBundle() {
    console.log('Dynamic Price: Checking for initial bundle selection');
    
    const bundleComponent = document.querySelector('bundle-offers-component');
    if (bundleComponent) {
      const selectedRadio = bundleComponent.querySelector('input[type="radio"]:checked');
      console.log('Dynamic Price: Found bundle component, selected radio:', selectedRadio);
      
      if (selectedRadio) {
        const price = parseInt(selectedRadio.dataset.price);
        const comparePrice = parseInt(selectedRadio.dataset.comparePrice);
        
        console.log('Dynamic Price: Initial bundle prices', {
          price,
          comparePrice,
          savings: comparePrice - price
        });
        
        if (price && comparePrice) {
          this.updatePrice(price, comparePrice);
        }
      }
    } else {
      console.log('Dynamic Price: No bundle component found');
    }
  }

  handleBundleChange(event) {
    console.log('Dynamic Price: Bundle changed', event.detail);
    
    const { price, comparePrice, quantity } = event.detail;
    
    if (price && comparePrice) {
      this.updatePrice(price, comparePrice);
    }
  }

  handleVariantChange(event) {
    console.log('Dynamic Price: Variant changed', event.detail);
    
    // Reset to variant price if no bundle is selected
    const bundleComponent = document.querySelector('bundle-offers-component');
    const hasSelectedBundle = bundleComponent?.querySelector('input[type="radio"]:checked');
    
    if (!hasSelectedBundle && event.detail.variant) {
      const variantPrice = event.detail.variant.price;
      const variantComparePrice = event.detail.variant.compare_at_price || variantPrice;
      this.updatePrice(variantPrice, variantComparePrice);
    }
  }

  updatePrice(newPrice, newComparePrice = null) {
    console.log('Dynamic Price: Updating price', { 
      newPrice, 
      newComparePrice,
      hasBadgeEl: !!this.badgeEl,
      hasComparePriceEl: !!this.comparePriceEl 
    });
    
    // Format prices
    const formattedPrice = this.formatMoney(newPrice);
    const formattedComparePrice = newComparePrice ? this.formatMoney(newComparePrice) : null;
    
    // Calculate savings
    const comparePrice = newComparePrice || newPrice;
    const savings = comparePrice - newPrice;
    const savingsPercent = comparePrice > 0 ? Math.round((savings / comparePrice) * 100) : 0;
    
    console.log('Dynamic Price: Calculated values', {
      formattedPrice,
      formattedComparePrice,
      savings,
      savingsPercent,
      badgeTemplate: this.badgeTemplate
    });
    
    // Add update animation
    if (this.currentPriceEl) {
      this.currentPriceEl.setAttribute('data-updating', '');
      this.currentPriceEl.textContent = formattedPrice;
      setTimeout(() => this.currentPriceEl.removeAttribute('data-updating'), 300);
    }
    
    // Update compare price
    if (this.comparePriceEl && formattedComparePrice) {
      this.comparePriceEl.setAttribute('data-updating', '');
      this.comparePriceEl.textContent = formattedComparePrice;
      setTimeout(() => this.comparePriceEl.removeAttribute('data-updating'), 300);
      
      // Show/hide based on savings
      if (savings > 0) {
        this.comparePriceEl.style.display = '';
      } else {
        this.comparePriceEl.style.display = 'none';
      }
    }
    
    // Update badge
    if (this.badgeEl && savings > 0) {
      this.badgeEl.setAttribute('data-updating', '');
      
      // Format savings amount
      const formattedSavings = this.formatMoney(savings);
      
      // Update badge text with template
      if (this.badgeTemplate) {
        let updatedBadge = this.badgeTemplate.replace('{amount}', formattedSavings);
        updatedBadge = updatedBadge.replace('{percent}', savingsPercent + '%');
        this.badgeEl.textContent = updatedBadge;
      } else {
        // Fallback if no template
        this.badgeEl.textContent = `Save ${formattedSavings}`;
      }
      
      // Update data attributes
      this.badgeEl.dataset.savingsCents = savings;
      this.badgeEl.dataset.savingsPercent = savingsPercent;
      
      this.badgeEl.style.display = '';
      setTimeout(() => this.badgeEl.removeAttribute('data-updating'), 300);
    } else if (this.badgeEl) {
      this.badgeEl.style.display = 'none';
    }
  }

  formatMoney(cents) {
    // Try to use Shopify's money formatting
    if (typeof Shopify !== 'undefined' && typeof Shopify.formatMoney === 'function') {
      // Get the money format from theme settings
      let moneyFormat = window.theme?.moneyFormat || 
                        window.Shopify?.money_format || 
                        document.querySelector('[data-money-format]')?.dataset.moneyFormat ||
                        '${{amount}}';
      
      // Force dollar sign to be before the amount
      if (moneyFormat.includes('$') && !moneyFormat.startsWith('$')) {
        moneyFormat = moneyFormat.replace('$', '');
        moneyFormat = '$' + moneyFormat;
      }
      
      return Shopify.formatMoney(cents, moneyFormat);
    }
    
    // Fallback: Format with 2 decimal places
    const amount = (cents / 100).toFixed(2);
    
    // Try to detect currency symbol and position from existing price element
    const priceElement = this.currentPriceEl || document.querySelector('[data-current-price]');
    if (priceElement) {
      const currentText = priceElement.textContent.trim();
      // Extract just the numeric part and symbol
      const numericPart = currentText.match(/[\d.,]+/);
      const currencySymbol = currentText.replace(/[\d.,\s]+/g, '').trim();
      
      if (currencySymbol && numericPart) {
        const numericIndex = currentText.indexOf(numericPart[0]);
        const symbolIndex = currentText.indexOf(currencySymbol);
        
        // Determine if symbol comes before or after
        if (symbolIndex < numericIndex) {
          // Symbol before number
          return `${currencySymbol}${amount}`;
        } else {
          // Symbol after number - but we want to force it before for consistency
          return `${currencySymbol}${amount}`;
        }
      }
    }
    
    // Final fallback: dollar sign before amount
    return `$${amount}`;
  }
}

if (!customElements.get('dynamic-price-component')) {
  customElements.define('dynamic-price-component', DynamicPriceComponent);
}
