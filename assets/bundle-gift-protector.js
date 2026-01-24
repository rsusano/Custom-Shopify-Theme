/**
 * Bundle Gift Protector
 * Automatically removes free gift items when their associated main bundle product is removed from cart
 */

class BundleGiftProtector {
  constructor() {
    this.init();
  }

  init() {
    // Listen for cart updates
    document.addEventListener('cart:update', this.handleCartUpdate.bind(this));
    
    // Also check on page load
    if (window.location.pathname === '/cart') {
      this.checkCartIntegrity();
    }
  }

  handleCartUpdate(event) {
    console.log('Bundle Protector: Cart updated, checking for orphaned gifts...');
    this.checkCartIntegrity();
  }

  async checkCartIntegrity() {
    try {
      // Fetch current cart
      const response = await fetch('/cart.js');
      const cart = await response.json();
      
      console.log('Bundle Protector: Current cart:', cart);

      // Find all bundle main products and free gifts
      const bundleMainItems = [];
      const freeGiftItems = [];
      
      cart.items.forEach((item, index) => {
        const properties = item.properties || {};
        
        if (properties._bundle_main === 'true') {
          bundleMainItems.push({
            index: index + 1, // Cart line numbers are 1-based
            bundleId: properties._bundle_id,
            variantId: item.variant_id,
            quantity: item.quantity,
            key: item.key
          });
        } else if (properties._bundle_gift === 'true') {
          freeGiftItems.push({
            index: index + 1,
            bundleId: properties._bundle_id,
            linkedToVariant: properties._linked_to_variant,
            key: item.key
          });
        }
      });

      console.log('Bundle Protector: Main items:', bundleMainItems);
      console.log('Bundle Protector: Free gifts:', freeGiftItems);

      // Find orphaned free gifts (gifts without their main product)
      const orphanedGifts = freeGiftItems.filter(gift => {
        // Check if there's a main product with the same bundle ID
        const hasMainProduct = bundleMainItems.some(main => 
          main.bundleId === gift.bundleId
        );
        return !hasMainProduct;
      });

      if (orphanedGifts.length > 0) {
        console.log('Bundle Protector: Found orphaned gifts, removing...', orphanedGifts);
        await this.removeOrphanedGifts(orphanedGifts);
      } else {
        console.log('Bundle Protector: No orphaned gifts found, cart is clean');
      }

    } catch (error) {
      console.error('Bundle Protector: Error checking cart integrity:', error);
    }
  }

  async removeOrphanedGifts(orphanedGifts) {
    try {
      // Remove each orphaned gift
      const updates = {};
      
      orphanedGifts.forEach(gift => {
        updates[gift.key] = 0; // Set quantity to 0 to remove
      });

      console.log('Bundle Protector: Removing items:', updates);

      const response = await fetch('/cart/update.js', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ updates })
      });

      const result = await response.json();
      console.log('Bundle Protector: Items removed, new cart:', result);

      // Trigger cart refresh
      document.dispatchEvent(new CustomEvent('cart:update', {
        bubbles: true,
        detail: {
          resource: result,
          sourceId: 'bundle-protector',
          data: {
            source: 'bundle-gift-protector',
            itemCount: result.item_count
          }
        }
      }));

      // Refresh the page if on cart page to show updated cart
      if (window.location.pathname === '/cart') {
        setTimeout(() => {
          window.location.reload();
        }, 300);
      }

    } catch (error) {
      console.error('Bundle Protector: Error removing orphaned gifts:', error);
    }
  }
}

// Initialize the protector when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new BundleGiftProtector();
  });
} else {
  new BundleGiftProtector();
}
