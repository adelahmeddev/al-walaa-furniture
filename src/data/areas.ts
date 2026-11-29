export interface AreaFaqItem {
  question: string;
  answer: string;
}

export interface AreaLocaleData {
  name: string;
  governorate: string;
  seoTitle: string;
  seoDescription: string;
  heroHeadline: string;
  heroSubheadline: string;
  arrivalTime: string;
  winchNote: string;
  neighborhoods: string[];
  highlights: string[];
  faqs: AreaFaqItem[];
}

export interface AreaProfile {
  slug: string;
  ar: AreaLocaleData;
  en: AreaLocaleData;
}

export const AREA_PROFILES: AreaProfile[] = [
  {
    slug: 'nasr-city',
    ar: {
      name: 'مدينة نصر',
      governorate: 'القاهرة',
      seoTitle: 'شركة نقل عفش في مدينة نصر | ونش رفع حتى الدور 20 وضمان مكتوب — شركة الولاء',
      seoDescription: 'أفضل شركة نقل عفش بمدينة نصر (عباس العقاد، مكرم عبيد، الحي السابع والعاشر). فك وتركيب، تغليف 5 طبقات، ونش رفع هيدروليكي للأدوار المرتفعة بسعر ثابت.',
      heroHeadline: 'شركة نقل عفش في مدينة نصر',
      heroSubheadline: 'فريق متخصص يومياً في أحياء مدينة نصر مع ونش رفع هيدروليكي للأبراج المرتفعة وتغليف 5 طبقات يحمي أثاثك من أي خدش.',
      arrivalTime: '30 – 45 دقيقة',
      winchNote: 'أوناشنا الهيدروليكية تصل حتى الدور 20 لتجاوز السلالم الضيقة وأسانسيرات أبراج مدينة نصر بأمان تام.',
      neighborhoods: [
        'عباس العقاد',
        'مكرم عبيد',
        'مصطفى النحاس',
        'الحي السابع',
        'الحي الثامن والعاشر',
        'زهراء مدينة نصر',
        'الوفاء والأمل',
        'امتداد رمسيس',
      ],
      highlights: [
        'تغطية يومية بسيارات صندوقية مغلقة ومبطنة في جميع شوارع مدينة نصر',
        'نجارون محترفون لفك وتركيب غرف النوم والمطابخ الأيكيا والمودرن',
        'تغليف كامل بالبابلز والاسترتش والكراتين المزدوجة',
        'سعر ثابت متفق عليه قبل التحرك وضمان مكتوب ضد الكسر',
      ],
      faqs: [
        {
          question: 'كم سعر نقل العفش في مدينة نصر؟',
          answer: 'تبدأ تكلفة النقل داخل مدينة نصر حسب عدد الغرف والدور والحاجة إلى ونش هيدروليكي. نقدم لك عرض سعر ثابت ومجاني خلال دقائق عبر الواتساب مع خصم 20% للحجز المباشر.',
        },
        {
          question: 'هل يتوفر ونش رفع أثاث في شوارع مدينة نصر الضيقة؟',
          answer: 'نعم، لدينا أوناش هيدروليكية مدمجة تناسب الشوارع الفرعية في عباس العقاد ومكرم عبيد وزهراء مدينة نصر وترفع حتى الدور العشرين.',
        },
        {
          question: 'كم تستغرق عملية نقل شقة 3 غرف داخل مدينة نصر؟',
          answer: 'تستغرق العملية عادة من 4 إلى 6 ساعات شاملة الفك والتغليف والرفع بالونش وإعادة التركيب في الشقة الجديدة.',
        },
      ],
    },
    en: {
      name: 'Nasr City',
      governorate: 'Cairo',
      seoTitle: 'Furniture Moving in Nasr City | Hydraulic Hoist & Written Guarantee — Al Walaa',
      seoDescription: 'Trusted furniture moving company in Nasr City, Cairo (Abbas El Akkad, Makram Ebeid, Zahraa Nasr City). 5-layer packing, carpentry, and hydraulic hoists up to floor 20.',
      heroHeadline: 'Furniture Moving Company in Nasr City',
      heroSubheadline: 'Daily moving crews across Nasr City with hydraulic hoists for high-rise towers and 5-layer protective packing.',
      arrivalTime: '30 – 45 mins',
      winchNote: 'Our hydraulic hoists reach up to the 20th floor, bypassing narrow staircases and small elevators in Nasr City towers.',
      neighborhoods: [
        'Abbas El Akkad',
        'Makram Ebeid',
        'Mostafa El Nahas',
        '7th District',
        '8th & 10th District',
        'Zahraa Nasr City',
        'El Wafaa Wal Amal',
        'Ramses Extension',
      ],
      highlights: [
        'Daily enclosed padded box trucks serving all Nasr City districts',
        'Experienced carpenters for IKEA, modern bedrooms, and kitchens',
        '5-layer bubble wrap, stretch film, and heavy-duty cartons',
        'Fixed upfront pricing and written damage guarantee',
      ],
      faqs: [
        {
          question: 'How much does furniture moving cost in Nasr City?',
          answer: 'Pricing depends on room count, floor level, and whether a hydraulic hoist is needed. Request an instant fixed quote via WhatsApp with a 20% direct-booking discount.',
        },
        {
          question: 'Can your hydraulic hoist operate in side streets in Nasr City?',
          answer: 'Yes, we operate compact hydraulic hoists designed for Nasr City side streets, reaching up to floor 20 safely.',
        },
      ],
    },
  },
  {
    slug: 'new-cairo',
    ar: {
      name: 'التجمع الخامس والقاهرة الجديدة',
      governorate: 'القاهرة',
      seoTitle: 'شركة نقل عفش بالتجمع الخامس والقاهرة الجديدة | التزام بتصاريح الكومباوندات — شركة الولاء',
      seoDescription: 'نقل عفش في التجمع الخامس والأول والثالث والرحاب ومدينتي. التزام تام بمواعيد وتصاريح الكومباوندات، تغليف 5 طبقات، ونش هيدروليكي وضمان مكتوب.',
      heroHeadline: 'شركة نقل عفش في التجمع الخامس والقاهرة الجديدة',
      heroSubheadline: 'خبرة كاملة في إجراءات وتصاريح كومباوندات التجمع والرحاب ومدينتي مع تغليف فاخر للأثاث المودرن والأجهزة الحساسة.',
      arrivalTime: '35 – 50 دقيقة',
      winchNote: 'ننسق مواعيد الدخول والتصاريح مع أمن الكومباوندات ونوفر ونش هيدروليكي بقاعدة مطاطية تحافظ على اللاندسكيب والانترلوك.',
      neighborhoods: [
        'التجمع الخامس (النرجس والياسمين والبنفسج)',
        'شارع التسعين الشمالي والجنوبي',
        'التجمع الأول والثالث',
        'مدينتي والرحاب',
        'ميفيدا وهايد بارك',
        'ماونتن فيو أي سيتي',
        'قطامية هايتس وأرابيلا',
        'بيت الوطن',
      ],
      highlights: [
        'التزام صارم بمواعيد دخول الكومباوندات وإجراءات الأمن',
        'تغليف خاص للرخام والنجف والشاشات الكبيرة وقطع الأثاث الفاخرة',
        'فك وتركيب المطابخ الحديثة والغرف الذكية بواسطة فنيين متخصصين',
        'نقل داخلي في القاهرة الجديدة أو إلى أي محافظة أخرى',
      ],
      faqs: [
        {
          question: 'هل تتعاملون مع شروط وتصاريح الكومباوندات في التجمع الخامس؟',
          answer: 'نعم، فريقنا معتاد على العمل داخل مدينتي والرحاب وميفيدا وماونتن فيو وغيرها، ونلتزم بالمواعيد المحددة من إدارة الكومباوند.',
        },
        {
          question: 'هل يؤثر الونش الهيدروليكي على أرضيات الكومباوند أو الحدائق؟',
          answer: 'نوفر قواعد حماية مطاطية تحت ركائز الونش لضمان عدم خدش الانترلوك أو إتلاف المساحات الخضراء.',
        },
        {
          question: 'هل تشمل الخدمة فك وتركيب التكييفات والستائر والنجف؟',
          answer: 'نعم، تتوفر خدمة فك وتركيب النجف والستائر والمطابخ والأجهزة عند الطلب ضمن باقة النقل الشاملة.',
        },
      ],
    },
    en: {
      name: 'New Cairo & 5th Settlement',
      governorate: 'Cairo',
      seoTitle: 'Furniture Moving in New Cairo & 5th Settlement | Compound-Ready — Al Walaa',
      seoDescription: 'Premium furniture moving in New Cairo, 5th Settlement, Rehab, and Madinaty. Compound gate compliance, 5-layer packing, hydraulic hoist, and written guarantee.',
      heroHeadline: 'Furniture Moving in New Cairo & 5th Settlement',
      heroSubheadline: 'Smooth compound gate coordination in 5th Settlement, Rehab, and Madinaty with white-glove 5-layer packing.',
      arrivalTime: '35 – 50 mins',
      winchNote: 'We coordinate compound entry schedules and use rubber-padded hoist stabilizers to protect interlock paving and landscaping.',
      neighborhoods: [
        '5th Settlement (El Narges, El Yasmeen)',
        '90th Street North & South',
        '1st & 3rd Settlement',
        'Madinaty & El Rehab',
        'Mivida & Hyde Park',
        'Mountain View iCity',
        'Katameya Heights & Arabella',
        'Beit El Watan',
      ],
      highlights: [
        'Full compliance with gated compound entry rules and timings',
        'Specialized wrapping for marble, chandeliers, and large smart TVs',
        'Expert carpentry for modern kitchens and custom wardrobes',
        'Local New Cairo moves and intercity relocations across Egypt',
      ],
      faqs: [
        {
          question: 'Do you handle gated compound rules in New Cairo?',
          answer: 'Yes, our crews regularly operate in Madinaty, Rehab, Mivida, and Mountain View and strictly follow compound security schedules.',
        },
        {
          question: 'Will the hydraulic hoist damage compound paving?',
          answer: 'No, we use protective rubber pads under all hoist outriggers to keep interlock tiles and lawns intact.',
        },
      ],
    },
  },
  {
    slug: 'maadi',
    ar: {
      name: 'المعادي',
      governorate: 'القاهرة',
      seoTitle: 'شركة نقل عفش في المعادي | دجلة، سرايات المعادي، زهراء المعادي — شركة الولاء',
      seoDescription: 'شركة نقل أثاث بالمعادي ودجلة والمعادي الجديدة وزهراء المعادي. فك وتركيب احترافي، تغليف 5 طبقات، ونش هيدروليكي وضمان مكتوب.',
      heroHeadline: 'شركة نقل عفش في المعادي',
      heroSubheadline: 'خدمة دقيقة تناسب شوارع المعادي ودجلة الهادئة وأبراج كورنيش وزهراء المعادي مع حماية كاملة للأثاث الكلاسيكي والمودرن.',
      arrivalTime: '30 – 45 دقيقة',
      winchNote: 'نتعامل بعناية مع شوارع المعادي المشجرة ونوفر أوناش رفع للأدوار العليا في أبراج الكورنيش وزهراء المعادي.',
      neighborhoods: [
        'سرايات المعادي',
        'دجلة المعادي',
        'المعادي الجديدة',
        'زهراء المعادي',
        'كورنيش المعادي',
        'حدائق المعادي',
        'ميدان الحرية والجزائر',
      ],
      highlights: [
        'عناية فائقة بالأثاث الكلاسيكي والأنتيكات والزجاج',
        'فريق هادئ ومنظم يحترم خصوصية العقارات السكنية في دجلة والسرايات',
        'أوناش رفع للأبراج المرتفعة على الكورنيش وزهراء المعادي',
        'تغطية كاملة بالبابلز والكرتون المموج والبطاطين المبطنة',
      ],
      faqs: [
        {
          question: 'هل لديكم خبرة في نقل الفيلات والشقق الكبيرة في دجلة وسرايات المعادي؟',
          answer: 'نعم، نوفر طاقماً متكاملاً من النجارين وعمال التغليف وسيارات صندوقية متعددة لنقل الفيلات في نفس اليوم بأمان.',
        },
        {
          question: 'هل يمكن حجز ونش رفع فقط في زهراء المعادي؟',
          answer: 'نعم، يمكنك طلب خدمة الونش الهيدروليكي منفردة لرفع أو إنزال القطع الثقيلة والأجهزة والرخام.',
        },
      ],
    },
    en: {
      name: 'Maadi',
      governorate: 'Cairo',
      seoTitle: 'Furniture Moving in Maadi & Degla | White-Glove Packing — Al Walaa',
      seoDescription: 'Professional furniture moving in Maadi, Degla, Sarayat, and Zahraa El Maadi. Careful antique & modern furniture packing, carpentry, and hydraulic hoists.',
      heroHeadline: 'Furniture Moving Company in Maadi',
      heroSubheadline: 'Discreet, organized moving teams tailored for Maadi, Degla, and Zahraa El Maadi high-rises.',
      arrivalTime: '30 – 45 mins',
      winchNote: 'We navigate tree-lined Maadi streets carefully and deploy hydraulic hoists for Corniche and Zahraa El Maadi towers.',
      neighborhoods: [
        'Sarayat El Maadi',
        'Degla Maadi',
        'New Maadi',
        'Zahraa El Maadi',
        'Maadi Corniche',
        'Hadayek El Maadi',
      ],
      highlights: [
        'Extra care for antiques, classic wood, and fragile glassware',
        'Quiet, disciplined crews respecting residential buildings in Degla',
        'Hydraulic hoists available for Corniche and Zahraa El Maadi towers',
        '5-layer protective wrapping and padded truck bracing',
      ],
      faqs: [
        {
          question: 'Do you handle full villa moves in Degla and Sarayat El Maadi?',
          answer: 'Yes, we assign dedicated multi-truck crews, carpenters, and packing specialists to complete villa moves smoothly in one day.',
        },
      ],
    },
  },
  {
    slug: 'heliopolis',
    ar: {
      name: 'مصر الجديدة',
      governorate: 'القاهرة',
      seoTitle: 'شركة نقل عفش في مصر الجديدة | الكوربة، النزهة، شيراتون — شركة الولاء',
      seoDescription: 'أفضل شركة نقل عفش بمصر الجديدة (الكوربة، روكسي، النزهة الجديدة، مساكن شيراتون، الميرغني). تغليف 5 طبقات ونش هيدروليكي وضمان مكتوب.',
      heroHeadline: 'شركة نقل عفش في مصر الجديدة',
      heroSubheadline: 'خبرة في التعامل مع العقارات الكلاسيكية ذات الأسقف العالية والسلالم الضيقة في الكوربة وروكسي وأبراج شيراتون والنزهة.',
      arrivalTime: '30 – 45 دقيقة',
      winchNote: 'الونش الهيدروليكي هو الحل الأمثل في عمارات مصر الجديدة القديمة لحماية الأثاث والسلالم الرخامية.',
      neighborhoods: [
        'الكوربة وروكسي',
        'شارع الميرغني والثورة',
        'مساكن شيراتون',
        'النزهة الجديدة',
        'أرض الجولف',
        'تريومف وسانت فاتيما',
        'ميدان هليوبوليس والحجاز',
      ],
      highlights: [
        'حماية خاصة للسلالم والمداخل الكلاسيكية في عمارات مصر الجديدة',
        'فك وتركيب النيش والمكتبات والغرف الكلاسيكية والمودرن',
        'سرعة الوصول لمساكن شيراتون والنزهة وأرض الجولف',
        'ضمان مكتوب وسعر نهائي بدون أي مصاريف مخفية',
      ],
      faqs: [
        {
          question: 'هل تنقلون الأثاث من عمارات بدون أسانسير في مصر الجديدة؟',
          answer: 'نعم، نعتمد على الونش الهيدروليكي الخارجي لإنزال ورفع العفش من البلكونة أو الشباك دون تعريضه للاحتكاك في السلم.',
        },
        {
          question: 'كم يستغرق وصول السيارة إلى مساكن شيراتون أو النزهة؟',
          answer: 'نصل عادة خلال 30 إلى 45 دقيقة من الموعد المحدد بفضل تمركز سياراتنا في شرق القاهرة.',
        },
      ],
    },
    en: {
      name: 'Heliopolis',
      governorate: 'Cairo',
      seoTitle: 'Furniture Moving in Heliopolis & Sheraton | Al Walaa Moving',
      seoDescription: 'Reliable furniture moving in Heliopolis (Korba, Roxy, Sheraton, Nozha, Ard El Golf). Hydraulic hoist, 5-layer packing, and written guarantee.',
      heroHeadline: 'Furniture Moving Company in Heliopolis',
      heroSubheadline: 'Experienced with classic Heliopolis buildings and modern Sheraton & Nozha apartments.',
      arrivalTime: '30 – 45 mins',
      winchNote: 'Our external hydraulic hoist protects marble staircases and bulky furniture in older Heliopolis buildings.',
      neighborhoods: [
        'Korba & Roxy',
        'El Merghany & El Thawra',
        'Sheraton Heliopolis',
        'New Nozha',
        'Ard El Golf',
        'Triumph & Saint Fatima',
      ],
      highlights: [
        'Protection for classic building entrances and staircases',
        'Skilled disassembly for classic and modern cabinetry',
        'Fast dispatch to Sheraton, Nozha, and Ard El Golf',
        'Written damage guarantee and fixed pricing',
      ],
      faqs: [
        {
          question: 'Can you move furniture from walk-up buildings in Korba?',
          answer: 'Yes, we use our external hydraulic hoist through balconies or wide windows so heavy pieces never scrape narrow stairs.',
        },
      ],
    },
  },
  {
    slug: 'sheikh-zayed',
    ar: {
      name: 'الشيخ زايد',
      governorate: 'الجيزة',
      seoTitle: 'شركة نقل عفش في الشيخ زايد | بيفرلي هيلز، أركان، زايد الجديدة — شركة الولاء',
      seoDescription: 'شركة نقل أثاث بالشيخ زايد ونيو زايد وجميع الكومباوندات. تغليف 5 طبقات، فك وتركيب شامل، سيارات مغلقة مبطنة وضمان مكتوب.',
      heroHeadline: 'شركة نقل عفش في الشيخ زايد',
      heroSubheadline: 'خدمة نقل فاخرة لفيلات وشقق الشيخ زايد ونيو زايد مع التزام كامل بأنظمة الكومباوندات وتغليف احترافي.',
      arrivalTime: '40 – 55 دقيقة',
      winchNote: 'متاح أوناش هيدروليكية حديثة وسيارات كبيرة مغلقة تكفي نقل فيلا كاملة بأمان.',
      neighborhoods: [
        'بيفرلي هيلز وأليجريا',
        'الربوة والياسمين',
        'الحي الأول حتى السادس عشر',
        'زايد الجديدة (New Zayed)',
        'سوديك ويست وويست تاون',
        'بالم هيلز الشيخ زايد',
        'دار مصر وجنة زايد',
      ],
      highlights: [
        'تغليف فاخر متعدد الطبقات للأثاث المستورد والأنتيكات',
        'التزام تام بمواعيد وتصاريح دخول الكومباوندات في زايد',
        'فنيون متخصصون في فك وتركيب المطابخ والغرف الكبيرة',
        'نقل بين الشيخ زايد والتجمع والساحل الشمالي وجميع المحافظات',
      ],
      faqs: [
        {
          question: 'هل تنقلون العفش من الشيخ زايد إلى الساحل الشمالي أو التجمع؟',
          answer: 'نعم، لدينا خطوط يومية منتظمة بين الشيخ زايد والقاهرة الجديدة والإسكندرية والساحل الشمالي بسيارات مغلقة ومبطنة.',
        },
        {
          question: 'هل يوجد فريق مخصص لفك وتركيب غرف الملابس (Dressing Room)؟',
          answer: 'نعم، نجارونا متخصصون في فك وإعادة تركيب غرف الدريسنج والمطابخ بدقة عالية.',
        },
      ],
    },
    en: {
      name: 'Sheikh Zayed',
      governorate: 'Giza',
      seoTitle: 'Furniture Moving in Sheikh Zayed & New Zayed | Villa Specialists — Al Walaa',
      seoDescription: 'Premium villa and apartment moving in Sheikh Zayed, Beverly Hills, SODIC West, and New Zayed. 5-layer packing and written guarantee.',
      heroHeadline: 'Furniture Moving Company in Sheikh Zayed',
      heroSubheadline: 'Tailored villa and apartment moving across Sheikh Zayed and New Zayed compounds.',
      arrivalTime: '40 – 55 mins',
      winchNote: 'Large enclosed padded trucks and hydraulic hoists available for complete villa relocations.',
      neighborhoods: [
        'Beverly Hills & Allegria',
        'El Rabwa & El Yasmeen',
        'Districts 1 to 16',
        'New Zayed',
        'SODIC West & Westown',
        'Palm Hills Sheikh Zayed',
      ],
      highlights: [
        'Multi-layer protective packing for imported and custom furniture',
        'Full compliance with Sheikh Zayed compound security rules',
        'Dedicated carpenters for dressing rooms and kitchens',
        'Direct routes between Sheikh Zayed, New Cairo, and North Coast',
      ],
      faqs: [
        {
          question: 'Do you offer moves from Sheikh Zayed to the North Coast or New Cairo?',
          answer: 'Yes, we run scheduled enclosed-truck moves between Sheikh Zayed, New Cairo, Alexandria, and the North Coast.',
        },
      ],
    },
  },
  {
    slug: '6th-of-october',
    ar: {
      name: '6 أكتوبر',
      governorate: 'الجيزة',
      seoTitle: 'شركة نقل عفش في 6 أكتوبر | حدائق أكتوبر، الحي المتميز، التوسعات الشمالية — شركة الولاء',
      seoDescription: 'شركة نقل عفش بـ 6 أكتوبر وحدائق أكتوبر والشيخ زايد. ونش رفع هيدروليكي، تغليف 5 طبقات، فك وتركيب بسعر ثابت وضمان مكتوب.',
      heroHeadline: 'شركة نقل عفش في 6 أكتوبر',
      heroSubheadline: 'تغطية شاملة لأحياء 6 أكتوبر وحدائق أكتوبر والتوسعات الشمالية بأسرع استجابة وأفضل سعر ثابت.',
      arrivalTime: '35 – 50 دقيقة',
      winchNote: 'نوفر ونش رفع هيدروليكي لعمارات حدائق أكتوبر ودار مصر وسكن مصر لحماية العفش من السلالم.',
      neighborhoods: [
        'الحي المتميز وغرب سوميد',
        'الأحياء من الأول إلى الثاني عشر',
        'حدائق أكتوبر',
        'التوسعات الشمالية',
        'بالم هيلز أكتوبر وماونتن فيو تشيل أوت',
        'دريم لاند وحي الأشجار',
        'دار مصر وسكن مصر وجنة أكتوبر',
      ],
      highlights: [
        'أسطول سيارات مبطنة ومغلقة لحماية الأثاث على طريق المحور والدائري',
        'تغليف كامل يمنع الأتربة والخدوش أثناء النقل',
        'فك وتركيب جميع أنواع الغرف والمطابخ والأجهزة',
        'خصم 20% للحجز المباشر عبر الموقع أو الواتساب',
      ],
      faqs: [
        {
          question: 'هل تغطون حدائق أكتوبر وكمبوندات طريق الواحات؟',
          answer: 'نعم، نغطي جميع مناطق حدائق أكتوبر وطريق الواحات والحي المتميز يومياً بدون أي رسوم إضافية للمعاينة الهاتفية.',
        },
      ],
    },
    en: {
      name: '6th of October',
      governorate: 'Giza',
      seoTitle: 'Furniture Moving in 6th of October & Hadayek October | Al Walaa',
      seoDescription: 'Affordable, guaranteed furniture moving in 6th of October, Hadayek October, and West Somid. Hydraulic hoist, packing, and carpentry.',
      heroHeadline: 'Furniture Moving Company in 6th of October',
      heroSubheadline: 'Complete coverage across 6th of October, Hadayek October, and Northern Expansions.',
      arrivalTime: '35 – 50 mins',
      winchNote: 'Hydraulic hoists available for Dar Misr, Sakan Misr, and Hadayek October apartment buildings.',
      neighborhoods: [
        'Motamayez District & West Somid',
        'Districts 1 to 12',
        'Hadayek October',
        'Northern Expansions',
        'Palm Hills & Dreamland',
      ],
      highlights: [
        'Enclosed padded trucks built for Mehwar and Ring Road transit',
        'Dust-proof 5-layer wrapping',
        'Full carpentry disassembly and reassembly',
        '20% direct-booking discount',
      ],
      faqs: [
        {
          question: 'Do you cover Hadayek October and Wahat Road compounds?',
          answer: 'Yes, we serve all of Hadayek October, Wahat Road, and Motamayez District daily.',
        },
      ],
    },
  },
  {
    slug: 'haram-faisal',
    ar: {
      name: 'الهرم وفيصل',
      governorate: 'الجيزة',
      seoTitle: 'شركة نقل عفش في الهرم وفيصل | حدائق الأهرام، المريوطية، اللبيني — شركة الولاء',
      seoDescription: 'أرخص وأفضل شركة نقل عفش بالهرم وفيصل وحدائق الأهرام مع ونش رفع هيدروليكي حتى الدور 20، تغليف 5 طبقات وفك وتركيب بضمان مكتوب.',
      heroHeadline: 'شركة نقل عفش في الهرم وفيصل وحدائق الأهرام',
      heroSubheadline: 'أوناش رفع هيدروليكية متخصصة لأبراج فيصل والهرم وشوارع حدائق الأهرام مع تغليف يحمي الأثاث من الأتربة والصدمات.',
      arrivalTime: '25 – 40 دقيقة',
      winchNote: 'الونش الهيدروليكي ضروري في أبراج الهرم وفيصل العالية؛ نرفع وننزل عفشك حتى الدور 20 في دقائق.',
      neighborhoods: [
        'شارع الهرم الرئيسي والجانبية',
        'شارع فيصل (الطالبية، المريوطية، التعاون)',
        'حدائق الأهرام (جميع البوابات)',
        'اللبيني والرماية',
        'العمرانية والطوابق',
      ],
      highlights: [
        'تواجد سريع جداً في الهرم وفيصل وحدائق الأهرام خلال 30 دقيقة',
        'أوناش هيدروليكية حديثة للأدوار المرتفعة والشوارع الجانبية',
        'تغليف محكم بالاسترتش والبابلز لحماية الخشب والأقمشة',
        'سعر اقتصادي ثابت يناسب الجميع مع ضمان مكتوب',
      ],
      faqs: [
        {
          question: 'هل يدخل الونش الهيدروليكي شوارع فيصل والهرم الجانبية؟',
          answer: 'نعم، لدينا أوناش بمقاسات متعددة تناسب الشوارع الضيقة في فيصل والهرم وبوابات حدائق الأهرام.',
        },
      ],
    },
    en: {
      name: 'Haram & Faisal',
      governorate: 'Giza',
      seoTitle: 'Furniture Moving in Haram, Faisal & Hadayek Al Ahram | Al Walaa',
      seoDescription: 'Fast furniture moving in Haram, Faisal, and Hadayek Al Ahram with hydraulic hoists up to floor 20, 5-layer packing, and fixed pricing.',
      heroHeadline: 'Furniture Moving in Haram, Faisal & Hadayek Al Ahram',
      heroSubheadline: 'Rapid dispatch and hydraulic hoists built for high-rise towers in Haram, Faisal, and Hadayek Al Ahram.',
      arrivalTime: '25 – 40 mins',
      winchNote: 'Essential for high-rise towers in Faisal and Haram — our hoists reach floor 20 safely.',
      neighborhoods: [
        'Haram Street & Side Streets',
        'Faisal (Talbia, Mariouteya, Taawon)',
        'Hadayek Al Ahram (All Gates)',
        'Lebini & Remaya',
      ],
      highlights: [
        'Fast 25–40 minute dispatch across Giza',
        'Compact hydraulic hoists for side streets and high floors',
        'Dust-proof stretch and bubble wrapping',
        'Affordable fixed pricing with written guarantee',
      ],
      faqs: [
        {
          question: 'Can your hoist fit in narrow Faisal side streets?',
          answer: 'Yes, we operate compact hoist units tailored for Faisal and Haram side streets.',
        },
      ],
    },
  },
  {
    slug: 'mohandessin-dokki',
    ar: {
      name: 'المهندسين والدقي',
      governorate: 'الجيزة',
      seoTitle: 'شركة نقل عفش في المهندسين والدقي | العجوزة، الزمالك — شركة الولاء',
      seoDescription: 'شركة نقل عفش بالمهندسين والدقي والعجوزة والزمالك. ونش رفع هيدروليكي للأدوار المرتفعة، تغليف 5 طبقات، فك وتركيب مكاتب وشقق بضمان مكتوب.',
      heroHeadline: 'شركة نقل عفش في المهندسين والدقي',
      heroSubheadline: 'خدمة سريعة ومنظمة لنقل الشقق والمكاتب والعيادات في المهندسين والدقي والعجوزة والزمالك بأحدث أوناش الرفع.',
      arrivalTime: '25 – 40 دقيقة',
      winchNote: 'ننسق أوقات العمل والونش لتفادي أوقات الذروة في شوارع جامعة الدول والبطل أحمد عبد العزيز.',
      neighborhoods: [
        'شارع جامعة الدول العربية',
        'شارع شهاب ولبنان وسوريا',
        'البطل أحمد عبد العزيز',
        'الدقي وميدان المساحة',
        'العجوزة والكورنيش',
        'الزمالك',
      ],
      highlights: [
        'نقل شقق سكنية ومكاتب وعيادات وشركات في قلب الجيزة',
        'الالتزام بالمواعيد الصباحية أو الليلية حسب رغبة العميل',
        'أوناش هيدروليكية للأبراج المرتفعة في المهندسين والدقي',
        'تغليف كامل للأجهزة المكتبية والشاشات والأثاث الفاخر',
      ],
      faqs: [
        {
          question: 'هل تنقلون العيادات والمكاتب في المهندسين والدقي؟',
          answer: 'نعم، نوفر خدمة نقل المكاتب والعيادات مع ترقيم الملفات والأجهزة وتنفيذ النقل ليلاً أو في العطلات لعدم تعطيل العمل.',
        },
      ],
    },
    en: {
      name: 'Mohandessin & Dokki',
      governorate: 'Giza',
      seoTitle: 'Furniture Moving in Mohandessin, Dokki & Zamalek | Al Walaa',
      seoDescription: 'Professional apartment and office moving in Mohandessin, Dokki, Agouza, and Zamalek with hydraulic hoists and 5-layer packing.',
      heroHeadline: 'Furniture Moving in Mohandessin & Dokki',
      heroSubheadline: 'Organized residential and office moving across Mohandessin, Dokki, Agouza, and Zamalek.',
      arrivalTime: '25 – 40 mins',
      winchNote: 'We schedule hoists and trucks around peak traffic hours in Mohandessin and Dokki.',
      neighborhoods: [
        'Gameat El Dewal El Arabia',
        'Shehab, Lebanon & Syria St.',
        'Dokki & El Messaha',
        'Agouza',
        'Zamalek',
      ],
      highlights: [
        'Residential, office, and clinic relocations',
        'Flexible morning or evening scheduling',
        'Hydraulic hoists for high-rise buildings',
        'Protective packing for office IT and luxury furniture',
      ],
      faqs: [
        {
          question: 'Do you relocate clinics and offices in Mohandessin?',
          answer: 'Yes, we offer evening and weekend office/clinic moves with labeled packing to avoid business downtime.',
        },
      ],
    },
  },
];

export function getAreaBySlug(slug: string): AreaProfile | undefined {
  return AREA_PROFILES.find((a) => a.slug === slug);
}
