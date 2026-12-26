import { beforeEach, describe, expect, it } from 'vitest';
import { usePublishingStore } from '../store/usePublishingStore';
import type { DemoCartItem } from '../types/search';

const SAMPLE_CART_ITEM: DemoCartItem = {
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
      demoCart: [],
      promoCode: '',
      orders: [],
      demoAccount: null,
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
    expect(usePublishingStore.getState().demoCart).toHaveLength(1);
    expect(usePublishingStore.getState().demoCart[0]?.quantity).toBe(1);

    // Adding the same bookSlug + format increments quantity
    store.addToCart({ ...SAMPLE_CART_ITEM, quantity: 2 });
    expect(usePublishingStore.getState().demoCart).toHaveLength(1);
    expect(usePublishingStore.getState().demoCart[0]?.quantity).toBe(3);

    // Update quantity directly
    store.updateCartQty(SAMPLE_CART_ITEM.bookSlug, 'Hardcover', 2);
    expect(usePublishingStore.getState().demoCart[0]?.quantity).toBe(2);

    // Change format to Paperback
    store.changeCartFormat(
      SAMPLE_CART_ITEM.bookSlug,
      'Hardcover',
      'Paperback',
      48,
      '978-1-964821-02-1',
    );
    const afterFormatChange = usePublishingStore.getState().demoCart;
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
    expect(usePublishingStore.getState().demoCart).toHaveLength(2);

    store.changeCartFormat(
      SAMPLE_CART_ITEM.bookSlug,
      'Paperback',
      'eBook (PDF/ePub)',
      36,
      '978-1-964821-03-8',
    );
    const mergedCart = usePublishingStore.getState().demoCart;
    expect(mergedCart).toHaveLength(1);
    expect(mergedCart[0]?.format).toBe('eBook (PDF/ePub)');
    expect(mergedCart[0]?.quantity).toBe(3);

    // Quantity <= 0 removes item
    store.updateCartQty(SAMPLE_CART_ITEM.bookSlug, 'eBook (PDF/ePub)', 0);
    expect(usePublishingStore.getState().demoCart).toHaveLength(0);
  });

  it('applies promo codes SCHOLAR15 (15%), LIBRARY20 (20%), and handles invalid or empty codes', () => {
    const store = usePublishingStore.getState();

    const scholarRes = store.applyPromoCode('  scholar15 ');
    expect(scholarRes.valid).toBe(true);
    expect(scholarRes.discountRate).toBe(0.15);
    expect(usePublishingStore.getState().promoCode).toBe('SCHOLAR15');

    const libraryRes = store.applyPromoCode('LIBRARY20');
    expect(libraryRes.valid).toBe(true);
    expect(libraryRes.discountRate).toBe(0.2);
    expect(usePublishingStore.getState().promoCode).toBe('LIBRARY20');

    const invalidRes = store.applyPromoCode('BOGUS50');
    expect(invalidRes.valid).toBe(false);
    expect(invalidRes.discountRate).toBe(0);
    // Unrecognized code returns error notice without mutating active promo to BOGUS50
    expect(usePublishingStore.getState().promoCode).toBe('LIBRARY20');

    const clearedRes = store.applyPromoCode('   ');
    expect(clearedRes.valid).toBe(false);
    expect(clearedRes.discountRate).toBe(0);
    expect(usePublishingStore.getState().promoCode).toBe('');
  });
});
