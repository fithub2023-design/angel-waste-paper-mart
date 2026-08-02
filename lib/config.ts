export const COMPANY_CONFIG = {
  name: 'Angel Waste Paper Mart',
  tagline: 'Scrap Dealers & Recyclers',
  address: '4/3, Thazhambur Main Road, Mullai Nagar, Chennai - 600130',
  phone: '+91 88257 83169',
  whatsapp: '918825783169',
  email: 'angelwastepapermart@gmail.com',
  bookingUrl: 'https://www.angelwastepapermart.in/book',
  bookingQRCaption: 'Scan to Book a Pickup',
  gstin: '',


 branches: [
    {
      name: 'Branch 1 — Main',
      address: '4/3, Mullai Nagar, Thazhambur, Chennai - 600130',
      phone: '+91 8825783169',
      mapsUrl: '',
    },
    {
      name: 'Branch 2',
      address: 'DLF Main Road, Opp to Awho, Chennai, Chennai - 600130',
      phone: '+91 98402 07833',
      mapsUrl: '',
    },
  ],

  social: {
    facebook:  '',
    instagram: '',
    youtube:   '',
    twitter:   '',
  },

  aboutText: 'Angel Waste Paper Mart has been serving Chennai since 2002, providing the best scrap prices with free doorstep pickup. We are committed to eco-friendly recycling and responsible waste management.',



};

export const PINCODE_CONFIG = {
  enabled: true,
  allowedPincodes: [
    { code: '600130', area: 'Thalambur' },
    { code: '603103', area: 'Navalur' },

  ],
  errorMessage: 'Sorry, we do not currently service this pincode.',
};