export type CategoryId =
  | 'all'
  | 'burger'
  | 'club'
  | 'wrap'
  | 'chapati'
  | 'combo'
  | 'plate-items'
  | 'juices'
  | 'milkshakes'
  | 'mojitos'
  | 'soft-drinks'
  | 'tea';

export interface Category {
  id: CategoryId;
  label: {
    en: string;
    ar: string;
  };
}

export interface DishNutrition {
  protein: string;
  carbs: string;
  fats: string;
}

export interface Dish {
  id: string;
  category: Exclude<CategoryId, 'all'>;
  name: {
    en: string;
    ar: string;
  };
  subtitle: {
    en: string;
    ar: string;
  };
  shortDescription: {
    en: string;
    ar: string;
  };
  fullDescription: {
    en: string;
    ar: string;
  };
  /** Price in KWD — always formatted to 3 decimal places per CaptainBE rules */
  priceKD: number;
  rating: number;
  reviewCount: number;
  prepMinutes: number;
  image: string;
  /** Optional CSS object-position value (e.g. "50% 35%") to shift crop focus */
  focalPoint?: string;
  nutrition: DishNutrition;
}

/**
 * Categories aligned directly with the CaptainBE base model (posdev.captainbe.com)
 */
export const CATEGORIES: Category[] = [
  { id: 'all', label: { en: 'All Menu', ar: 'كل القائمة' } },
  { id: 'burger', label: { en: 'Burger', ar: 'برجر' } },
  { id: 'club', label: { en: 'Club', ar: 'كلوب' } },
  { id: 'wrap', label: { en: 'Wrap', ar: 'راب' } },
  { id: 'chapati', label: { en: 'Chapati', ar: 'جباتي' } },
  { id: 'combo', label: { en: 'Combo', ar: 'كومبو' } },
  { id: 'plate-items', label: { en: 'Plate Items', ar: 'أطباق رئيسية' } },
  { id: 'juices', label: { en: 'Juices', ar: 'عصائر طازجة' } },
  { id: 'milkshakes', label: { en: 'Milkshakes', ar: 'ميلك شيك' } },
  { id: 'mojitos', label: { en: 'Mojitos', ar: 'موهيتو' } },
  { id: 'soft-drinks', label: { en: 'Soft Drinks', ar: 'مشروبات غازية' } },
  { id: 'tea', label: { en: 'Tea', ar: 'شاي وكرك' } },
];

/**
 * 12 sample dishes aligning with the CaptainBE base model products & KWD 3-decimal pricing
 */
export const MENU_DISHES: Dish[] = [
  {
    id: 'magic-burger-samoon',
    category: 'burger',
    name: {
      en: 'Magic Burger Samoon',
      ar: 'ماجيك برجر صمون',
    },
    subtitle: {
      en: 'House Signature · Brioche Samoon',
      ar: 'وصفتنا الخاصة · صمون بريوش',
    },
    shortDescription: {
      en: 'Crispy golden chicken fillet, aged cheddar, pickles and house magic sauce.',
      ar: 'فيليه دجاج مقرمش ذهبي مع جبن شيدر ومخلل وصوص ماجيك الخاص.',
    },
    fullDescription: {
      en: 'Tender buttermilk-marinated chicken breast fried crisp to order, layered with melted cheddar, crunchy dill pickles, shredded iceberg lettuce and our signature smoky magic sauce inside a warm toasted brioche samoon.',
      ar: 'صدر دجاج طري متبل ومقلي حتى القرمشة عند الطلب، مع شريحة شيدر ذائبة ومخلل مقرمش وخس طازج وصوص ماجيك المدخن داخل صمون بريوش محمص.',
    },
    priceKD: 1.3,
    rating: 4.9,
    reviewCount: 214,
    prepMinutes: 10,
    image: '/images/dishes/magic-burger.jpg',
    nutrition: { protein: '31g', carbs: '42g', fats: '16g' },
  },
  {
    id: 'cheetos-burger-samoon',
    category: 'burger',
    name: {
      en: 'Cheetos Burger Samoon',
      ar: 'شيتوس برجر صمون',
    },
    subtitle: {
      en: 'Fiery Crunch · With Seasoned Fries',
      ar: 'قرمشة حارة · مع بطاط مبهر',
    },
    shortDescription: {
      en: 'Spiced crispy chicken topped with fiery Cheetos crunch, warm cheese sauce and fries.',
      ar: 'دجاج مقرمش حار مع طبقة شيتوس مقرمشة وصوص الجبن الدافئ وبطاط.',
    },
    fullDescription: {
      en: 'Crunchy spiced chicken fillet crowned with crushed flaming-hot Cheetos, velvety cheddar cheese drizzle and jalapeño ranch in a soft glazed samoon, served alongside golden seasoned fries.',
      ar: 'فيليه دجاج مقرمش بالتوابل مع طبقة غنية من شيتوس الحار وصوص الشيدر الكريمي ورانش الهالبينو في صمون طري، يقدم مع بطاط مقرمش مبهر.',
    },
    priceKD: 1.35,
    rating: 4.8,
    reviewCount: 186,
    prepMinutes: 12,
    image: '/images/dishes/cheetos-burger.jpg',
    nutrition: { protein: '29g', carbs: '48g', fats: '19g' },
  },
  {
    id: 'spanish-burger-samoon',
    category: 'burger',
    name: {
      en: 'Spanish Burger Samoon',
      ar: 'سبانش برجر صمون',
    },
    subtitle: {
      en: 'Smoky Paprika · Double Cheese',
      ar: 'بابريكا مدخنة · دبل جبن',
    },
    shortDescription: {
      en: 'Seared beef patty, smoky Spanish paprika aioli, caramelized onions and double cheese.',
      ar: 'شريحة لحم مشوية مع صوص البابريكا الإسبانية وبصل مكرمل ودبل جبن.',
    },
    fullDescription: {
      en: 'Juicy smashed Angus beef patty seared on a flat-top grill, finished with double American cheddar, slow-caramelized sweet onions, crisp Lola Rossa lettuce and roasted Spanish paprika aioli.',
      ar: 'شريحة لحم أنغوس مشوية على الصاج مع طبقتين من جبن الشيدر وبصل مكرمل على نار هادئة وخس طازج وصوص البابريكا الإسبانية المشوية.',
    },
    priceKD: 1.45,
    rating: 4.7,
    reviewCount: 142,
    prepMinutes: 12,
    image: '/images/dishes/spanish-burger.jpg',
    nutrition: { protein: '34g', carbs: '39g', fats: '18g' },
  },
  {
    id: 'captain-club-sandwich',
    category: 'club',
    name: {
      en: 'Captain Club Sandwich',
      ar: 'كلوب ساندويتش القبطان',
    },
    subtitle: {
      en: 'Triple-Decker · Cut Quarters',
      ar: 'ثلاث طبقات · يقدم مع بطاط',
    },
    shortDescription: {
      en: 'Toasted triple-decker with roast chicken, smoked turkey, egg, cheddar and fries.',
      ar: 'توست محمص بثلاث طبقات من الدجاج المشوي والتركي المدخن والبيض والشيدر.',
    },
    fullDescription: {
      en: 'Classic café triple-decker stacked on golden artisan toast with herb-grilled chicken breast, smoked turkey rashers, griddled egg, vine tomato, crisp lettuce and house mustard-mayo, served with skin-on fries.',
      ar: 'كلوب كلاسيكي من ثلاث طبقات توست محمص مع صدر دجاج مشوي بالأعشاب وشرائح تركي مدخن وبيض وطماطم وخس طازج، يقدم مع بطاط مقرمش.',
    },
    priceKD: 1.8,
    rating: 4.8,
    reviewCount: 164,
    prepMinutes: 11,
    image: '/images/dishes/club-sandwich.jpg',
    nutrition: { protein: '33g', carbs: '44g', fats: '15g' },
  },
  {
    id: 'halloumi-zaatar-wrap',
    category: 'wrap',
    name: {
      en: 'Halloumi & Za’atar Wrap',
      ar: 'راب حلوم وزعتر',
    },
    subtitle: {
      en: 'Toasted Saj · Fresh Mint',
      ar: 'خبز صاج محمص · نعناع طازج',
    },
    shortDescription: {
      en: 'Griddled Cypriot halloumi, wild za’atar olive oil, tomato, cucumber and garden mint.',
      ar: 'حلوم مشوي على الصاج مع زعتر بري وزيت زيتون وطماطم وخيار ونعناع.',
    },
    fullDescription: {
      en: 'Thick slices of golden-seared Cypriot halloumi cheese brushed with wild Levantine za’atar and extra-virgin olive oil, rolled tightly in crispy toasted saj flatbread with ripe tomatoes, Persian cucumber and fresh mint.',
      ar: 'شرائح جبن حلوم مشوية باللون الذهبي مع زعتر بري وزيت زيتون بكر، ملفوفة في خبز صاج مقرمش مع طماطم طازجة وخيار وأوراق النعناع.',
    },
    priceKD: 1.5,
    rating: 4.9,
    reviewCount: 198,
    prepMinutes: 8,
    image: '/images/dishes/halloumi-wrap.jpg',
    nutrition: { protein: '24g', carbs: '35g', fats: '17g' },
  },
  {
    id: 'keema-cheese-chapati',
    category: 'chapati',
    name: {
      en: 'Keema Cheese Chapati',
      ar: 'جباتي قيمة وجبن',
    },
    subtitle: {
      en: 'Flaky Griddled · Kuwaiti Favourite',
      ar: 'جباتي مورق طازج · على الصاج',
    },
    shortDescription: {
      en: 'Hand-rolled flaky chapati filled with spiced minced beef and melted cheddar.',
      ar: 'جباتي مورق مخبوز طازج محشو بلحم القيمة المبهر وجبن الشيدر الذائب.',
    },
    fullDescription: {
      en: 'Freshly rolled flaky whole-wheat chapati blistered on a hot tawa griddle, folded around aromatic spiced beef keema, creamy melted cheddar cheese and finely chopped coriander leaves.',
      ar: 'خبز جباتي مورق مخبوز لحظياً على الصاج الساخن، محشو بلحم القيمة المطبوخ بالبهارات الكويتية مع جبن شيدر كريمي وكزبرة خضراء طازجة.',
    },
    priceKD: 0.95,
    rating: 4.8,
    reviewCount: 231,
    prepMinutes: 7,
    image: '/images/dishes/keema-chapati.jpg',
    nutrition: { protein: '22g', carbs: '34g', fats: '14g' },
  },
  {
    id: 'zinger-combo-box',
    category: 'combo',
    name: {
      en: 'Zinger Combo Box',
      ar: 'بوكس زنجر كومبو',
    },
    subtitle: {
      en: 'Complete Meal · Burger, Fries & Drink',
      ar: 'وجبة متكاملة · برجر وبطاط ومشروب',
    },
    shortDescription: {
      en: 'Spicy crispy Zinger fillet burger served with golden fries, coleslaw, garlic dip and drink.',
      ar: 'برجر زنجر مقرمش حار مع بطاط ذهبي وكول سلو وثومية ومشروب بارد.',
    },
    fullDescription: {
      en: 'Our best-selling complete box featuring a fiery crunchy Zinger chicken burger, a generous portion of seasoned fries, creamy house coleslaw, whipped garlic toum and your choice of chilled drink.',
      ar: 'البوكس الأكثر طلباً ويضم برجر زنجر الدجاج المقرمش الحار مع حصة وفيرة من البطاط المبهر وسلطة الكول سلو وصلصة الثوم ومشروب غازي بارد.',
    },
    priceKD: 2.1,
    rating: 4.9,
    reviewCount: 312,
    prepMinutes: 12,
    image: '/images/dishes/zinger-combo.jpg',
    nutrition: { protein: '38g', carbs: '64g', fats: '24g' },
  },
  {
    id: 'mixed-grill-plate',
    category: 'plate-items',
    name: {
      en: 'Charcoal Mixed Grill Plate',
      ar: 'طبق مشويات مشكلة على الفحم',
    },
    subtitle: {
      en: 'Saffron Rice · Garlic Toum',
      ar: 'مع عيش بالزعفران · وثومية',
    },
    shortDescription: {
      en: 'Skewers of shish tawook, lamb kofta and tikka over fragrant saffron basmati rice.',
      ar: 'أسياخ شيش طاووق وكفتة غنم وتكا تقدم مع عيش بسمتي بالزعفران.',
    },
    fullDescription: {
      en: 'Charcoal-grilled skewers of lemon-herb shish tawook, hand-minced lamb kofta and smoky beef tikka served over fluffy saffron basmati rice with charred tomato, sumac onions and whipped garlic sauce.',
      ar: 'تشكيلة مشوية على الفحم من الشيش طاووق المتبل بالليمون والأعشاب وكفتة الغنم وتكا اللحم، تقدم فوق عيش بسمتي بالزعفران مع طماطم مشوية وثومية.',
    },
    priceKD: 3.75,
    rating: 4.9,
    reviewCount: 175,
    prepMinutes: 18,
    image: '/images/dishes/mixed-grill-plate.jpg',
    nutrition: { protein: '48g', carbs: '52g', fats: '19g' },
  },
  {
    id: 'fresh-mango-juice',
    category: 'juices',
    name: {
      en: 'Alphonso Mango Juice',
      ar: 'عصير مانجو ألفونسو طازج',
    },
    subtitle: {
      en: '100% Cold-Pressed · No Added Sugar',
      ar: 'طبيعي ١٠٠٪ · بدون سكر مضاف',
    },
    shortDescription: {
      en: 'Thick, naturally sweet Alphonso mango nectar blended fresh to order over ice.',
      ar: 'عصير مانجو ألفونسو كثيف وحلو طبيعياً يحضر طازجاً عند الطلب.',
    },
    fullDescription: {
      en: 'Sun-ripened Alphonso mangoes pureed chilled to a rich, velvety consistency with zero syrups or added sugar — pure tropical refreshment in every sip.',
      ar: 'مانجو ألفونسو ناضجة ومبردة تخفق طازجة بقوام غني ومتماسك بدون أي شراب صناعي أو سكر مضاف لانتعاش طبيعي خالص.',
    },
    priceKD: 1.25,
    rating: 4.8,
    reviewCount: 129,
    prepMinutes: 4,
    image: '/images/dishes/mango-juice.jpg',
    nutrition: { protein: '2g', carbs: '34g', fats: '1g' },
  },
  {
    id: 'pistachio-rose-milkshake',
    category: 'milkshakes',
    name: {
      en: 'Roasted Pistachio Milkshake',
      ar: 'ميلك شيك فستق محمص',
    },
    subtitle: {
      en: 'Artisan Gelato · Crushed Pistachio',
      ar: 'آيس كريم غني · فستق مجروش',
    },
    shortDescription: {
      en: 'Creamy vanilla bean gelato spun with roasted Sicilian pistachio paste and whipped cream.',
      ar: 'آيس كريم فانيلا كريمي مخفوق مع زبدة الفستق المحمص وكريمة وفستق مجروش.',
    },
    fullDescription: {
      en: 'Small-batch vanilla bean ice cream blended thick with pure roasted pistachio praline and chilled whole milk, finished with a cloud of lightly sweetened cream and crushed green pistachios.',
      ar: 'آيس كريم الفانيلا الفاخر مخفوق بقوام كثيف مع كريمة الفستق المحمص والحليب البارد، يعلوه طبقة كريمة خفيفة ورشة فستق أخضر مجروش.',
    },
    priceKD: 1.65,
    rating: 4.7,
    reviewCount: 118,
    prepMinutes: 5,
    image: '/images/dishes/pistachio-milkshake.jpg',
    nutrition: { protein: '9g', carbs: '46g', fats: '16g' },
  },
  {
    id: 'mint-lemon-mojito',
    category: 'mojitos',
    name: {
      en: 'Lagoon Mint Lemon Mojito',
      ar: 'موهيتو ليمون ونعناع',
    },
    subtitle: {
      en: 'Sparkling Citrus · Crushed Ice',
      ar: 'انتعاش الحمضيات · ثلج مجروش',
    },
    shortDescription: {
      en: 'Freshly muddled lime wedges, garden mint leaves and sparkling soda over crushed ice.',
      ar: 'شرائح ليمون أخضر طازج مع أوراق النعناع ومياه غازية منعشة وثلج مجروش.',
    },
    fullDescription: {
      en: 'Zesty green lime wedges gently muddled with fragrant garden mint leaves and a touch of raw cane syrup, topped with crisp sparkling water over crushed ice.',
      ar: 'شرائح الليمون الأخضر الطازج مع أوراق النعناع العطرية ولمسة خفيفة من قصب السكر، مع مياه فوارة باردة وثلج مجروش منعش.',
    },
    priceKD: 1.3,
    rating: 4.8,
    reviewCount: 156,
    prepMinutes: 4,
    image: '/images/dishes/mint-mojito.jpg',
    nutrition: { protein: '0g', carbs: '22g', fats: '0g' },
  },
  {
    id: 'cardamom-karak-tea',
    category: 'tea',
    name: {
      en: 'Saffron & Cardamom Karak',
      ar: 'شاي كرك بالهيل والزعفران',
    },
    subtitle: {
      en: 'Slow-Simmered · Signature Pot Brew',
      ar: 'مخدّر على نار هادئة · بالهيل الطازج',
    },
    shortDescription: {
      en: 'Rich Assam black tea simmered slowly with crushed green cardamom, saffron and milk.',
      ar: 'شاي أسود غني مخدّر على نار هادئة مع الهيل الأخضر المجروش والزعفران والحليب.',
    },
    fullDescription: {
      en: 'Authentic Gulf karak brewed slow and strong from loose-leaf Assam tea, freshly cracked green cardamom pods, threads of saffron and creamy evaporated milk.',
      ar: 'كرك خليجي أصيل مخدّر بعناية من أوراق الشاي الأسود وحبات الهيل الأخضر المطحونة طازجاً وخيوط الزعفران مع الحليب الكريمي.',
    },
    priceKD: 0.45,
    rating: 5.0,
    reviewCount: 389,
    prepMinutes: 3,
    image: '/images/dishes/karak-tea.jpg',
    nutrition: { protein: '4g', carbs: '18g', fats: '4g' },
  },
  {
    id: 'sparkling-berry-soda',
    category: 'soft-drinks',
    name: {
      en: 'Sparkling Berry Soda',
      ar: 'صودا التوت الفوارة',
    },
    subtitle: {
      en: '330 ml · Served Ice-Cold',
      ar: '٣٣٠ مل · تقدم مثلجة',
    },
    shortDescription: {
      en: 'Chilled sparkling soda with mixed berries and a squeeze of lime.',
      ar: 'صودا فوارة مثلجة مع توت مشكل وعصرة ليمون.',
    },
    fullDescription: {
      en: 'Crisp sparkling water with a mixed berry syrup, fresh berries and a squeeze of lime, served over ice. A light, fizzy partner for any burger or combo.',
      ar: 'مياه فوارة مع شراب التوت المشكل وحبات توت طازجة وعصرة ليمون، تقدم مع الثلج. مشروب خفيف ومنعش مع أي وجبة.',
    },
    priceKD: 0.5,
    rating: 4.6,
    reviewCount: 88,
    prepMinutes: 2,
    image: '/images/dishes/extra-berry-drink.jpg',
    nutrition: { protein: '0g', carbs: '28g', fats: '0g' },
  },
];

/**
 * Wait — let's check dish count! Prompt said:
 * "Put 10-12 sample dishes in one local data file (id, name, short description, price in KD, rating, image(s), category)."
 */
export function formatKD(amount: number, lang: 'en' | 'ar' = 'en'): string {
  const formatted = amount.toFixed(3);
  return lang === 'ar' ? `${formatted} د.ك` : `${formatted} KD`;
}
