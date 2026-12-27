import { beforeEach, describe, expect, it } from 'vitest';
import { usePublishingStore } from '../store/usePublishingStore';
import type { CartItem } from '../types/search';

const SAMPLE_CART_ITEM: CartItem = {
  bookSlug: 'foundations-verifiable-machine-intelligence',
  title: 'Foundations of Verifiable Machine Intelligence',
  authorsLabel: 'Dr. Clara Linwood, Dr. Mei-Ling Choy',
  sampleIsbn: '978-1-964821-01-4',
  format: 'Hardcover',
  samplePriceUsd: 84,
  quantity: 1,
};

describe('usePublishingStore', () => {
  beforeEach(() => {
    window.localStorage.clear();
    usePublishingStore.setState({
      savedArticles: [],
      cart: [],
      promoCode: '',
      checkoutKey: null,
      searchHistory: [],
      recentlyViewed: [],
    });
  });

  it('saves and unsaves publication items cleanly', () => {
    const store = usePublishingStore.getState();

    const added = store.toggleSaved({
      entityType: 'article',
      slug: 'sparse-autoencoder-auditing',
      title: 'Sparse Autoencoder Auditing',
      url: '/articles/sparse-autoencoder-auditing',
      authorsLabel: 'Dr. Clara Linwood',
      year: 2026,
      sampleDoi: '10.1000/xlv.demo.2026.001',
    });

    expect(added).toBe(true);
    expect(usePublishingStore.getState().isSaved('article', 'sparse-autoencoder-auditing')).toBe(
      true,
    );
    expect(usePublishingStore.getState().savedArticles).toHaveLength(1);

    const removed = usePublishingStore.getState().toggleSaved({
      entityType: 'article',
      slug: 'sparse-autoencoder-auditing',
      title: 'Sparse Autoencoder Auditing',
      url: '/articles/sparse-autoencoder-auditing',
      authorsLabel: 'Dr. Clara Linwood',
      year: 2026,
      sampleDoi: '10.1000/xlv.demo.2026.001',
    });

    expect(removed).toBe(false);
    expect(usePublishingStore.getState().isSaved('article', 'sparse-autoencoder-auditing')).toBe(
      false,
    );
    expect(usePublishingStore.getState().savedArticles).toHaveLength(0);
  });

  it('adds cart items, updates quantity, and changes item format (including merging existing target formats)', () => {
    const store = usePublishingStore.getState();

    store.addToCart(SAMPLE_CART_ITEM);
    expect(usePublishingStore.getState().cart).toHaveLength(1);
    expect(usePublishingStore.getState().cart[0]?.quantity).toBe(1);

    // Adding the same bookSlug + format increments quantity
    store.addToCart({ ...SAMPLE_CART_ITEM, quantity: 2 });
    expect(usePublishingStore.getState().cart).toHaveLength(1);
    expect(usePublishingStore.getState().cart[0]?.quantity).toBe(3);

    // Update quantity directly
    store.updateCartQty(SAMPLE_CART_ITEM.bookSlug, 'Hardcover', 2);
    expect(usePublishingStore.getState().cart[0]?.quantity).toBe(2);

    // Change format to Paperback
    store.changeCartFormat(
      SAMPLE_CART_ITEM.bookSlug,
      'Hardcover',
      'Paperback',
      48,
      '978-1-964821-02-1',
    );
    const afterFormatChange = usePublishingStore.getState().cart;
    expect(afterFormatChange).toHaveLength(1);
    expect(afterFormatChange[0]?.format).toBe('Paperback');
    expect(afterFormatChange[0]?.samplePriceUsd).toBe(48);
    expect(afterFormatChange[0]?.sampleIsbn).toBe('978-1-964821-02-1');
    expect(afterFormatChange[0]?.quantity).toBe(2);

    // Add eBook format too, then change Paperback -> eBook to verify quantity merge
    store.addToCart({
      ...SAMPLE_CART_ITEM,
      format: 'eBook (PDF/ePub)',
      samplePriceUsd: 36,
      sampleIsbn: '978-1-964821-03-8',
      quantity: 1,
    });
    expect(usePublishingStore.getState().cart).toHaveLength(2);

    store.changeCartFormat(
      SAMPLE_CART_ITEM.bookSlug,
      'Paperback',
      'eBook (PDF/ePub)',
      36,
      '978-1-964821-03-8',
    );
    const mergedCart = usePublishingStore.getState().cart;
    expect(mergedCart).toHaveLength(1);
    expect(mergedCart[0]?.format).toBe('eBook (PDF/ePub)');
    expect(mergedCart[0]?.quantity).toBe(3);

    // Quantity <= 0 removes item
    store.updateCartQty(SAMPLE_CART_ITEM.bookSlug, 'eBook (PDF/ePub)', 0);
    expect(usePublishingStore.getState().cart).toHaveLength(0);
  });

  it('keeps one checkout key until the order is confirmed, then removes only what was ordered', () => {
    const store = usePublishingStore.getState();
    store.addToCart({ ...SAMPLE_CART_ITEM, quantity: 3 });
    store.addToCart({ ...SAMPLE_CART_ITEM, format: 'Paperback' });
    store.setPromoCode(' scholar15 ');
    expect(usePublishingStore.getState().promoCode).toBe('SCHOLAR15');
    const key = store.beginCheckout();
    expect(store.beginCheckout()).toBe(key);

    store.completeCheckout('another key', [{ bookSlug: SAMPLE_CART_ITEM.bookSlug, format: 'Hardcover', quantity: 2 }]);
    store.abandonCheckout('another key');
    expect(usePublishingStore.getState()).toMatchObject({ checkoutKey: key, promoCode: 'SCHOLAR15' });

    store.completeCheckout(key, [
      { bookSlug: SAMPLE_CART_ITEM.bookSlug, format: 'Hardcover', quantity: 2 },
      { bookSlug: 'removed-meanwhile', format: 'Hardcover', quantity: 1 },
    ]);
    const after = usePublishingStore.getState();
    expect(after.cart.map((item) => [item.format, item.quantity])).toEqual([
      ['Hardcover', 1],
      ['Paperback', 1],
    ]);
    expect(after).toMatchObject({ checkoutKey: null, promoCode: '' });
    expect(after.beginCheckout()).not.toBe(key);
  });
});
