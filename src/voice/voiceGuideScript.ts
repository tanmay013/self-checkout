import type { AppLocale } from '../store/useLocaleStore';

type Line = { en: string; hi: string };

const STEPS: Array<{ test: (pathname: string) => boolean; line: Line }> = [
  {
    test: (p) => p === '/login',
    line: {
      en: 'Store login. Enter your store I D and passcode, then start the session.',
      hi: 'स्टोर लॉगिन। अपना स्टोर आईडी और पासकोड दर्ज करें, फिर सत्र शुरू करें।',
    },
  },
  {
    test: (p) => p === '/offers',
    line: {
      en: 'Welcome. Tap anywhere on the screen to open the main menu and begin.',
      hi: 'स्वागत है। मुख्य मेनू खोलने के लिए स्क्रीन पर कहीं भी टैप करें।',
    },
  },
  {
    test: (p) => p === '/home',
    line: {
      en: 'Main menu. You can scan a frame tag, browse in-store frames, open your cart, or ask staff for help.',
      hi: 'मुख्य मेनू। आप फ्रेम टैग स्कैन कर सकते हैं, स्टोर के फ्रेम देख सकते हैं, कार्ट खोल सकते हैं, या स्टाफ से मदद ले सकते हैं।',
    },
  },
  {
    test: (p) => p === '/scan',
    line: {
      en: 'Scan step. Point the camera at the barcode on the price tag, or type the product I D below.',
      hi: 'स्कैन चरण। कैमरा कीमत टैग के बारकोड पर रखें, या नीचे उत्पाद आईडी टाइप करें।',
    },
  },
  {
    test: (p) => p === '/enter-id',
    line: {
      en: 'Enter the product code from the tag, then continue.',
      hi: 'टैग से उत्पाद कोड दर्ज करें, फिर आगे बढ़ें।',
    },
  },
  {
    test: (p) => p === '/frames',
    line: {
      en: 'Live inventory. Scroll and tap a frame to see details.',
      hi: 'लाइव इन्वेंटरी। स्क्रॉल करें और विवरण के लिए फ्रेम पर टैप करें।',
    },
  },
  {
    test: (p) => p === '/recommendations',
    line: {
      en: 'Recommendations. Choose face shape, gender, and budget, then browse matching frames.',
      hi: 'सुझाव। चेहरे का आकार, लिंग और बजट चुनें, फिर मेल खाते फ्रेम देखें।',
    },
  },
  {
    test: (p) => p.startsWith('/product/'),
    line: {
      en: 'Product details. Review price and options, then add to cart or choose lenses.',
      hi: 'उत्पाद विवरण। कीमत और विकल्प देखें, फिर कार्ट में जोड़ें या लेंस चुनें।',
    },
  },
  {
    test: (p) => p.startsWith('/lens/'),
    line: {
      en: 'Lens selection. Pick vision type and add-ons, then save to your cart.',
      hi: 'लेंस चयन। विज़न प्रकार और ऐड-ऑन चुनें, फिर कार्ट में सहेजें।',
    },
  },
  {
    test: (p) => p === '/cart',
    line: {
      en: 'Your cart. Review items, delivery, and total, then proceed to sign in or checkout.',
      hi: 'आपकी कार्ट। आइटम, डिलीवरी और कुल देखें, फिर साइन इन या चेकआउट पर जाएँ।',
    },
  },
  {
    test: (p) => p === '/address',
    line: {
      en: 'Delivery address. Fill in name, phone, and address, then save to continue.',
      hi: 'डिलीवरी पता। नाम, फ़ोन और पता भरें, फिर सहेजकर आगे बढ़ें।',
    },
  },
  {
    test: (p) => p === '/sign-in',
    line: {
      en: 'Sign in with your mobile number and one-time code, then confirm pickup.',
      hi: 'मोबाइल नंबर और ओटीपी से साइन इन करें, फिर पिकअप पुष्ट करें।',
    },
  },
  {
    test: (p) => p === '/checkout',
    line: {
      en: 'Checkout. Confirm pickup, choose payment, then pay to complete your order.',
      hi: 'चेकआउट। पिकअप पुष्ट करें, भुगतान चुनें, फिर ऑर्डर पूरा करने के लिए भुगतान करें।',
    },
  },
  {
    test: (p) => p === '/success',
    line: {
      en: 'Order placed. Show your receipt or WhatsApp message at counter three to collect.',
      hi: 'ऑर्डर दर्ज हो गया। लेने के लिए काउंटर तीन पर रसीद या व्हाट्सऐप संदेश दिखाएँ।',
    },
  },
  {
    test: (p) => p.startsWith('/track/'),
    line: {
      en: 'Order tracking. Here you can see the status of your order.',
      hi: 'ऑर्डर ट्रैकिंग। यहाँ आप अपने ऑर्डर की स्थिति देख सकते हैं।',
    },
  },
];

/** Short spoken line for the current kiosk step (Web Speech API). */
export function getVoiceGuideMessage(pathname: string, locale: AppLocale): string | null {
  const path = pathname.split('?')[0] ?? pathname;
  for (const step of STEPS) {
    if (step.test(path)) {
      return locale === 'hi' ? step.line.hi : step.line.en;
    }
  }
  return null;
}
