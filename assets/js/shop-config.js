/**
 * BECOMING MORE — Shop backend config
 * Edit shipping rates, free-shipping threshold, and payment links here.
 * No other files need changing for price/shipping updates.
 */
window.SHOP_CONFIG = {
  product: {
    id: "bm-corduroy-cap",
    name: "BECOMING MORE CORDUROY CAP",
    price: 35,
    currency: "GBP",
    currencySymbol: "£",
    dropLabel: "DROP 001 — Limited Release",
  },

  /**
   * Shipping (charged separately from the £35 product price).
   * Set freeThreshold to a number (e.g. 50) to unlock free UK shipping above that subtotal,
   * or null / 0 to disable free shipping for now.
   */
  shipping: {
    uk: 4.95,
    international: 12.95,
    freeThreshold: null,
    labels: {
      uk: "UK shipping",
      international: "International shipping",
      free: "Free shipping",
    },
  },

  /**
   * Colour variants — one product, four colours.
   * Product photography: assets/images/shop/hate-01…04.jpeg
   */
  colours: [
    {
      id: "black",
      label: "Black",
      swatch: "#1a1a1a",
      image: "assets/images/shop/hate-01.jpeg",
      paymentLink: "",
    },
    {
      id: "navy",
      label: "Navy",
      swatch: "#1e2a44",
      image: "assets/images/shop/hate-02.jpeg",
      paymentLink: "",
    },
    {
      id: "olive",
      label: "Olive",
      swatch: "#4a5c3a",
      image: "assets/images/shop/hate-04.jpeg",
      paymentLink: "",
    },
    {
      id: "brown",
      label: "Brown",
      swatch: "#5c4030",
      image: "assets/images/shop/hate-03.jpeg",
      paymentLink: "",
    },
  ],

  defaultColour: "black",
};
