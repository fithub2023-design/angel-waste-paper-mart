export const COMPANY_CONFIG = {
  name: 'Angel Waste Paper Mart',
  tagline: 'Scrap Dealers & Recyclers',
  address: '4/3, Thazhambur Main Road, Mullai Nagar, Chennai - 600130',
  phone: '+91 8825783169',
  whatsapp: '918825783169',
  email: 'info@angelwaste.com',
  bookingUrl: 'https://angel-waste-paper-mart.vercel.app/book',
  bookingQRCaption: 'Scan to Book a Pickup',
  gstin: '',
};

export const PINCODE_CONFIG = {
  enabled: true,
  allowedPincodes: [
    { code: '600130', area: 'Thalambur' },
    { code: '603103', area: 'Navalur' },

  ],
  errorMessage: 'Sorry, we do not currently service this pincode.',
};