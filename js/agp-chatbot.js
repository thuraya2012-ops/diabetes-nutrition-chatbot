// ==========================================
// AGP-Based Personalized Diabetes Nutrition Chatbot
// Based on: Nutrition Conversation Starter (AGP Report)
// ==========================================

// ==========================================
// Patient Data Collection State
// ==========================================

let patientData = {
    name: '',
    age: '',
    diabetesType: '', // type1, type2, gestational
    glucosePattern: '', // morning, afternoon, evening, night, all-day
    peakTime: '', // specific time of glucose spike
    currentMeals: {
        breakfast: '',
        lunch: '',
        dinner: '',
        snacks: ''
    },
    mealtimes: {
        breakfast: '',
        lunch: '',
        dinner: ''
    },
    physicalActivity: '',
    medications: '',
    challenges: [],
    preferences: {
        cultural: '',
        foodAccess: '',
        willingnessToChange: ''
    },
    completed: false
};

// Conversation state
let conversationState = {
    stage: 'welcome', // welcome, data-collection, analysis, recommendations
    currentQuestion: 0,
    responses: []
};

// ==========================================
// Questionnaire Flow
// ==========================================

const questionnaire = [
    {
        id: 'welcome',
        type: 'intro',
        question: '🩺 **مرحباً بك في مساعد التغذية الشخصي لمرضى السكري!**\n\nأنا هنا لمساعدتك في تحسين Time in Range (TIR) من خلال نصائح غذائية مخصصة.\n\n📊 **سأحتاج منك الإجابة على بعض الأسئلة** لأفهم نمط الجلوكوز لديك وأعطيك توصيات دقيقة.\n\nهل أنت مستعد للبدء؟ 😊',
        options: ['نعم، ابدأ الآن', 'أخبرني المزيد عن TIR أولاً'],
        nextStage: 'patient-info'
    },
    
    {
        id: 'tir-education',
        type: 'education',
        question: '📚 **ما هو Time in Range (TIR)؟**\n\n🎯 هو نسبة الوقت الذي يكون فيه سكر الدم في المدى المستهدف:\n• **70-180 ملغ/ديسيلتر**\n\n✨ **الهدف**: أكثر من 70% من اليوم\n\n💡 **كل 5% تحسين له فائدة صحية كبيرة!**\n\n📈 سنعمل معاً على تحسين TIR من خلال التغذية المناسبة.\n\nجاهز للبدء؟',
        options: ['نعم، ابدأ الأسئلة'],
        nextStage: 'patient-info',
        image: 'tir-graph'
    },
    
    {
        id: 'name',
        type: 'input',
        question: '👤 ما اسمك؟ (اختياري)\n\n💡 يمكنك كتابة اسمك أو الضغط على "تخطي"',
        placeholder: 'مثال: أحمد',
        options: ['تخطي'],
        field: 'name'
    },
    
    {
        id: 'diabetes-type',
        type: 'choice',
        question: '🩺 ما نوع السكري لديك؟',
        options: [
            'النوع الأول (Type 1)',
            'النوع الثاني (Type 2)',
            'سكري الحمل',
            'لست متأكداً'
        ],
        field: 'diabetesType'
    },
    
    {
        id: 'glucose-pattern',
        type: 'choice-multiple',
        question: '📊 **متى يرتفع سكرك عادة؟** (يمكنك اختيار أكثر من خيار)\n\n💡 انظر إلى قراءاتك في الأيام الماضية',
        options: [
            '🌅 الصباح (6-9 صباحاً)',
            '☀️ بعد الفطور (9-12 ظهراً)',
            '🍽️ بعد الغداء (2-4 عصراً)',
            '🌙 المساء/بعد العشاء (7-10 مساءً)',
            '🌃 الليل (10 مساءً - 6 صباحاً)',
            '📈 طوال اليوم بدون نمط واضح'
        ],
        field: 'glucosePattern',
        required: true
    },
    
    {
        id: 'breakfast-habits',
        type: 'input-detailed',
        question: '🌅 **دعنا نتحدث عن الفطور**\n\n📝 ماذا تأكل عادة في الفطور؟\n\n💡 أمثلة: خبز، بيض، جبن، حليب، حبوب، عصير، إلخ',
        placeholder: 'مثال: خبز أبيض، مربى، عصير برتقال',
        field: 'currentMeals.breakfast',
        image: 'breakfast-options',
        educationalNote: 'الفطور الصحي يجب أن يحتوي على بروتين + ألياف + كربوهيدرات معقدة'
    },
    
    {
        id: 'breakfast-time',
        type: 'input',
        question: '⏰ في أي وقت تتناول الفطور عادة؟',
        placeholder: 'مثال: 7 صباحاً',
        field: 'mealtimes.breakfast'
    },
    
    {
        id: 'lunch-habits',
        type: 'input-detailed',
        question: '☀️ **ماذا عن الغداء؟**\n\n📝 ماذا تأكل عادة في الغداء؟',
        placeholder: 'مثال: أرز أبيض، دجاج، سلطة',
        field: 'currentMeals.lunch',
        image: 'lunch'
    },
    
    {
        id: 'lunch-time',
        type: 'input',
        question: '⏰ في أي وقت تتناول الغداء عادة؟',
        placeholder: 'مثال: 2 عصراً',
        field: 'mealtimes.lunch'
    },
    
    {
        id: 'dinner-habits',
        type: 'input-detailed',
        question: '🌙 **والعشاء؟**\n\n📝 ماذا تأكل عادة في العشاء؟',
        placeholder: 'مثال: سلطة، تونة، خبز',
        field: 'currentMeals.dinner',
        image: 'dinner'
    },
    
    {
        id: 'dinner-time',
        type: 'input',
        question: '⏰ في أي وقت تتناول العشاء عادة؟',
        placeholder: 'مثال: 8 مساءً',
        field: 'mealtimes.dinner'
    },
    
    {
        id: 'snacks',
        type: 'input',
        question: '🍿 هل تتناول وجبات خفيفة (سناك) بين الوجبات؟\n\n📝 إذا نعم، ماذا تأكل؟',
        placeholder: 'مثال: شيبس، بسكويت، فواكه، مكسرات',
        options: ['لا أتناول سناكات'],
        field: 'currentMeals.snacks'
    },
    
    {
        id: 'beverages',
        type: 'choice-multiple',
        question: '🥤 **ماذا تشرب عادة؟** (اختر كل ما ينطبق)',
        options: [
            'ماء',
            'قهوة أو شاي (بدون سكر)',
            'قهوة أو شاي (مع سكر)',
            'عصائر طبيعية',
            'عصائر معلبة',
            'مشروبات غازية عادية',
            'مشروبات غازية دايت',
            'حليب',
            'مشروبات طاقة'
        ],
        field: 'beverages'
    },
    
    {
        id: 'physical-activity',
        type: 'choice',
        question: '🏃 **ما مستوى نشاطك البدني؟**',
        options: [
            'قليل جداً (أقل من 30 دقيقة أسبوعياً)',
            'خفيف (30-60 دقيقة أسبوعياً)',
            'متوسط (2-3 ساعات أسبوعياً)',
            'عالي (أكثر من 3 ساعات أسبوعياً)'
        ],
        field: 'physicalActivity'
    },
    
    {
        id: 'challenges',
        type: 'choice-multiple',
        question: '⚠️ **ما التحديات التي تواجهها؟** (اختر كل ما ينطبق)',
        options: [
            'صعوبة التحكم بالسكر صباحاً',
            'جوع شديد بين الوجبات',
            'صعوبة ترك الحلويات',
            'لا أعرف ماذا آكل',
            'الأكل في المطاعم كثيراً',
            'عدم وجود وقت للطبخ',
            'أفراد العائلة لا يساعدون',
            'صعوبة الوصول لطعام صحي',
            'لا توجد تحديات كبيرة'
        ],
        field: 'challenges'
    },
    
    {
        id: 'willingness',
        type: 'choice',
        question: '💪 **ما مدى استعدادك لتغيير عاداتك الغذائية؟**',
        options: [
            'مستعد جداً - سأفعل أي شيء',
            'مستعد - لكن بخطوات تدريجية',
            'ربما - حسب سهولة التغيير',
            'غير متأكد - أحتاج مزيد من المعلومات'
        ],
        field: 'preferences.willingnessToChange'
    },
    
    {
        id: 'cultural-preferences',
        type: 'input',
        question: '🌍 **هل هناك أطعمة تقليدية أو ثقافية مهمة لك؟**\n\n💡 مثال: أطباق عمانية، خليجية، عربية',
        placeholder: 'مثال: الكبسة، المندي، الهريس',
        options: ['لا يوجد'],
        field: 'preferences.cultural'
    },
    
    {
        id: 'plate-method-education',
        type: 'education',
        question: '🍽️ **دعني أعلمك طريقة الطبق الصحي**\n\nهذه طريقة سهلة لتنظيم وجباتك:\n\n✅ **نصف الطبق (50%)**: خضروات غير نشوية\n• سلطة، بروكلي، فاصوليا، خيار، طماطم\n\n✅ **ربع الطبق (25%)**: بروتين صحي\n• دجاج مشوي، سمك، بيض، جبن قليل الدسم\n\n✅ **ربع الطبق (25%)**: كربوهيدرات معقدة\n• أرز بني، خبز أسمر، شعير\n\n💡 **هذه الطريقة تساعد في**:\n• التحكم بالسكر\n• الشبع لفترة أطول\n• الحصول على جميع العناصر الغذائية',
        image: 'plate-method',
        options: ['فهمت، أكمل'],
        nextStage: 'continue'
    },
    
    {
        id: 'carb-counting-education',
        type: 'education',
        question: '📐 **حساب الكربوهيدرات - مهارة أساسية**\n\nالكربوهيدرات هي التي ترفع سكر الدم أكثر من غيرها.\n\n📏 **كل حصة = 15 جرام كربوهيدرات**:\n• ⅓ كوب أرز مطبوخ\n• شريحة خبز واحدة\n• تفاحة صغيرة\n• 3 حبات تمر\n• ½ كوب معكرونة\n\n🎯 **التوصية اليومية**:\n• النساء: 3-4 حصص لكل وجبة (45-60g)\n• الرجال: 4-5 حصص لكل وجبة (60-75g)\n\n⚠️ **نصيحة مهمة**: وزع الكربوهيدرات على الوجبات، لا تأكلها كلها مرة واحدة!',
        image: 'carb-counting',
        options: ['رائع، أكمل'],
        nextStage: 'continue'
    }
];

// ==========================================
// AGP Pattern Analysis & Recommendations
// ==========================================

const agpRecommendations = {
    // Morning glucose spike (6-9 AM)
    morning: {
        title: '🌅 **ارتفاع السكر الصباحي**',
        description: 'لاحظت أن سكرك يرتفع في الصباح (6-9 صباحاً)',
        
        analysis: [
            '📊 **الأسباب المحتملة**:',
            '• ظاهرة الفجر (Dawn Phenomenon) - ارتفاع طبيعي في الهرمونات',
            '• فطور غني بالكربوهيدرات السريعة',
            '• توقيت أو جرعة الأنسولين/الدواء',
            '• تناول وجبة دسمة في الليل'
        ],
        
        questions: [
            'هل ترتفع قراءتك قبل الفطور أم بعده؟',
            'ماذا تأكل في الفطور عادة؟',
            'هل تتناول دواء أو أنسولين قبل النوم؟'
        ],
        
        recommendations: {
            immediate: [
                '✅ **استبدل المشروبات المحلاة** (عصائر، حليب محلى) بماء أو شاي بدون سكر',
                '✅ **قلل الكربوهيدرات في الفطور**:',
                '   • بدلاً من: خبز أبيض + مربى + عصير',
                '   • جرب: بيض + خضار + نصف خبز قمح',
                '✅ **أضف بروتين** في كل فطور (بيض، جبن قليل الدسم، لبنة)',
                '✅ **أضف ألياف**: خضار، شوفان، خبز قمح كامل'
            ],
            
            dietary: [
                '🥗 **خيارات فطور مثالية**:',
                '',
                '**الخيار 1**: بيضتين مسلوقتين + خيار وطماطم + ربع رغيف خبز قمح',
                '',
                '**الخيار 2**: شوفان بالحليب قليل الدسم + قرفة + 5 حبات لوز',
                '',
                '**الخيار 3**: لبنة + زيت زيتون + زعتر + خضار',
                '',
                '**الخيار 4**: أومليت بالخضار + سلطة صغيرة'
            ],
            
            timing: [
                '⏰ **توقيت مهم**:',
                '• تناول الفطور في نفس الوقت يومياً (± 30 دقيقة)',
                '• لا تفوت وجبة الفطور أبداً',
                '• انتظر 2-3 ساعات قبل الوجبة التالية'
            ]
        },
        
        avoidFoods: [
            '❌ **تجنب في الفطور**:',
            '• العصائر (حتى الطبيعية)',
            '• الحبوب المحلاة (كورن فليكس)',
            '• الخبز الأبيض مع مربى أو عسل',
            '• المعجنات والكرواسون',
            '• الحليب المحلى أو المنكّه'
        ]
    },
    
    // Post-breakfast spike (9-12 PM)
    postBreakfast: {
        title: '☀️ **ارتفاع بعد الفطور**',
        description: 'لاحظت ارتفاع السكر بعد الفطور (9-12 ظهراً)',
        
        recommendations: {
            immediate: [
                '✅ **طبق الفطور المثالي**:',
                '   • ½ الطبق: خضار (خيار، طماطم، خس)',
                '   • ¼ الطبق: بروتين (بيض، جبن)',
                '   • ¼ الطبق: نشويات (خبز قمح كامل)',
                '',
                '✅ **ترتيب الأكل مهم**:',
                '   1️⃣ ابدأ بالخضار',
                '   2️⃣ ثم البروتين',
                '   3️⃣ أخيراً الخبز/النشويات',
                '',
                '✅ **تناول الطعام ببطء** (20-30 دقيقة)',
                '✅ **امشِ 10-15 دقيقة** بعد الفطور'
            ]
        }
    },
    
    // Afternoon spike (2-4 PM)
    afternoon: {
        title: '🍽️ **ارتفاع بعد الغداء**',
        description: 'لاحظت ارتفاع السكر بعد الغداء (2-4 عصراً)',
        
        recommendations: {
            immediate: [
                '✅ **قلل كمية الأرز/المعكرونة** إلى 3-4 ملاعق فقط',
                '✅ **اختر أرز بني أو بسمتي** بدلاً من الأبيض',
                '✅ **املأ نصف الطبق بالسلطة والخضار**',
                '✅ **أضف بروتين** (دجاج، سمك، لحم قليل الدهن)',
                '✅ **تجنب الخبز الإضافي** مع الأرز'
            ],
            
            dietary: [
                '🍽️ **غداء مثالي**:',
                '',
                '**طبقك يجب أن يحتوي على**:',
                '• ½ سلطة كبيرة + خضار مطبوخة',
                '• ¼ صدر دجاج مشوي (بحجم كف اليد)',
                '• ¼ أرز بني (3-4 ملاعق)',
                '• شوربة خضار بدون كريمة'
            ]
        },
        
        avoidFoods: [
            '❌ **تجنب في الغداء**:',
            '• الأرز الأبيض بكميات كبيرة',
            '• المعكرونة البيضاء',
            '• البطاطس المقلية',
            '• الخبز مع الأرز معاً',
            '• الصلصات الدسمة والكريمات'
        ]
    },
    
    // Evening spike (7-10 PM)
    evening: {
        title: '🌙 **ارتفاع المساء/العشاء**',
        description: 'لاحظت ارتفاع السكر في المساء (7-10 مساءً)',
        
        recommendations: {
            immediate: [
                '✅ **عشاء خفيف** - تجنب النشويات كلياً',
                '✅ **خيارات مثالية**:',
                '   • سلطة كبيرة + تونة أو دجاج',
                '   • شوربة خضار',
                '   • بيض أومليت + خضار',
                '   • زبادي + خيار',
                '',
                '✅ **تناول العشاء قبل النوم بـ 3 ساعات على الأقل**',
                '✅ **امشِ 15-20 دقيقة** بعد العشاء'
            ]
        }
    },
    
    // Night spike (10 PM - 6 AM)
    night: {
        title: '🌃 **ارتفاع ليلي**',
        description: 'لاحظت ارتفاع السكر في الليل',
        
        recommendations: {
            immediate: [
                '✅ **تناول عشاء خفيفاً مبكراً** (قبل 8 مساءً)',
                '✅ **تجنب السناك قبل النوم**',
                '✅ **إذا احتجت سناك**: حفنة صغيرة من المكسرات فقط',
                '⚠️ **استشر طبيبك** عن توقيت الأنسولين/الدواء'
            ]
        }
    },
    
    // All-day high
    allDay: {
        title: '📈 **ارتفاع طوال اليوم**',
        description: 'سكرك مرتفع معظم اليوم بدون نمط واضح',
        
        recommendations: {
            immediate: [
                '⚠️ **هذا يتطلب تدخل شامل**:',
                '',
                '1️⃣ **استشر طبيبك فوراً** - قد تحتاج تعديل دواء',
                '',
                '2️⃣ **قلل الكربوهيدرات بشكل عام**:',
                '   • الفطور: 30-45 جرام',
                '   • الغداء: 45-60 جرام',
                '   • العشاء: 30-45 جرام',
                '',
                '3️⃣ **اتبع طريقة الطبق** في كل وجبة',
                '',
                '4️⃣ **مارس الرياضة** 30 دقيقة يومياً',
                '',
                '5️⃣ **راقب سكرك** قبل وبعد كل وجبة'
            ]
        }
    }
};

// ==========================================
// Personalized Recommendation Engine
// ==========================================

function generatePersonalizedPlan(data) {
    let plan = {
        greeting: '',
        patterns: [],
        recommendations: {
            breakfast: [],
            lunch: [],
            dinner: [],
            snacks: [],
            beverages: [],
            lifestyle: []
        },
        educationalTips: [],
        actionPlan: [],
        followUp: []
    };
    
    // Personal greeting
    if (data.name) {
        plan.greeting = `💚 **مرحباً ${data.name}!**\n\n`;
    } else {
        plan.greeting = `💚 **مرحباً!**\n\n`;
    }
    
    plan.greeting += 'شكراً على إكمال الأسئلة! 🎉\n\n';
    plan.greeting += 'بناءً على إجاباتك، قمت بتحليل نمط الجلوكوز لديك وأعددت خطة تغذية شخصية.\n\n';
    plan.greeting += '📊 **النتائج والتوصيات**:\n\n';
    
    // Analyze glucose patterns
    if (data.glucosePattern) {
        const patterns = Array.isArray(data.glucosePattern) ? data.glucosePattern : [data.glucosePattern];
        
        patterns.forEach(pattern => {
            if (pattern.includes('الصباح')) {
                plan.patterns.push(agpRecommendations.morning);
            }
            if (pattern.includes('بعد الفطور')) {
                plan.patterns.push(agpRecommendations.postBreakfast);
            }
            if (pattern.includes('بعد الغداء')) {
                plan.patterns.push(agpRecommendations.afternoon);
            }
            if (pattern.includes('المساء') || pattern.includes('العشاء')) {
                plan.patterns.push(agpRecommendations.evening);
            }
            if (pattern.includes('الليل')) {
                plan.patterns.push(agpRecommendations.night);
            }
            if (pattern.includes('طوال اليوم')) {
                plan.patterns.push(agpRecommendations.allDay);
            }
        });
    }
    
    // Analyze breakfast
    if (data.currentMeals.breakfast) {
        const breakfast = data.currentMeals.breakfast.toLowerCase();
        
        if (breakfast.includes('عصير') || breakfast.includes('عصائر')) {
            plan.recommendations.breakfast.push('⚠️ **العصائر ترفع السكر بسرعة** - استبدلها بالماء أو شاي بدون سكر');
        }
        
        if (breakfast.includes('مربى') || breakfast.includes('عسل') || breakfast.includes('نوتيلا')) {
            plan.recommendations.breakfast.push('⚠️ **السكريات المضافة ضارة** - استبدلها بجبن قليل الدسم أو لبنة');
        }
        
        if (breakfast.includes('خبز أبيض') || (breakfast.includes('خبز') && !breakfast.includes('قمح'))) {
            plan.recommendations.breakfast.push('⚠️ **الخبز الأبيض يرفع السكر** - استخدم خبز قمح كامل 100%');
        }
        
        if (breakfast.includes('كورن فليكس') || breakfast.includes('حبوب')) {
            plan.recommendations.breakfast.push('⚠️ **حبوب الإفطار المحلاة مضرة** - استبدلها بالشوفان الطبيعي');
        }
        
        if (!breakfast.includes('بيض') && !breakfast.includes('جبن') && !breakfast.includes('لبنة')) {
            plan.recommendations.breakfast.push('💡 **أضف بروتين لفطورك** - بيض، جبن قليل الدسم، أو لبنة');
        }
    }
    
    // Analyze beverages
    if (data.beverages) {
        const beverages = Array.isArray(data.beverages) ? data.beverages : [data.beverages];
        
        if (beverages.some(b => b.includes('عصائر') || b.includes('غازية عادية'))) {
            plan.recommendations.beverages.push('❌ **توقف فوراً عن**:');
            plan.recommendations.beverages.push('   • جميع العصائر (حتى الطبيعية)');
            plan.recommendations.beverages.push('   • المشروبات الغازية العادية');
            plan.recommendations.beverages.push('');
            plan.recommendations.beverages.push('✅ **استبدلها بـ**: ماء، شاي أخضر، قهوة سادة');
        }
        
        if (beverages.some(b => b.includes('مع سكر'))) {
            plan.recommendations.beverages.push('⚠️ **السكر في المشروبات يرفع الجلوكوز بسرعة**');
            plan.recommendations.beverages.push('   • استخدم ستيفيا كبديل');
            plan.recommendations.beverages.push('   • أو تعود على الطعم الطبيعي تدريجياً');
        }
    }
    
    // Lifestyle recommendations
    if (data.physicalActivity && data.physicalActivity.includes('قليل')) {
        plan.recommendations.lifestyle.push('🏃 **النشاط البدني ضروري**:');
        plan.recommendations.lifestyle.push('   • ابدأ بالمشي 10 دقائق بعد كل وجبة');
        plan.recommendations.lifestyle.push('   • زد تدريجياً إلى 30 دقيقة يومياً');
        plan.recommendations.lifestyle.push('   • هذا سيحسن TIR بشكل كبير!');
    }
    
    // Address challenges
    if (data.challenges && data.challenges.length > 0) {
        plan.recommendations.lifestyle.push('');
        plan.recommendations.lifestyle.push('💪 **حلول للتحديات التي ذكرتها**:');
        
        data.challenges.forEach(challenge => {
            if (challenge.includes('الحلويات')) {
                plan.recommendations.lifestyle.push('   • للحلويات: جرب فواكه طازجة + قليل من المكسرات');
            }
            if (challenge.includes('لا أعرف ماذا آكل')) {
                plan.recommendations.lifestyle.push('   • ستجد خطة وجبات أسبوعية في نهاية هذا التقرير');
            }
            if (challenge.includes('وقت للطبخ')) {
                plan.recommendations.lifestyle.push('   • جهز وجبات بسيطة: بيض مسلوق، سلطة، دجاج مشوي جاهز');
            }
        });
    }
    
    // Action plan
    plan.actionPlan = [
        '📋 **خطتك للأسبوع القادم**:',
        '',
        '**الأسبوع 1 - تغييرات أساسية**:',
        '✅ استبدل جميع المشروبات المحلاة بالماء',
        '✅ أضف بروتين وخضار لكل وجبة',
        '✅ قلل النشويات إلى النصف',
        '✅ امشِ 10 دقائق بعد كل وجبة',
        '✅ قس سكرك قبل وبعد الوجبات (بساعتين)',
        '',
        '**الأسبوع 2-4 - تحسينات متقدمة**:',
        '✅ طبق طريقة الطبق في كل وجبة',
        '✅ تناول الطعام ببطء (20 دقيقة)',
        '✅ ابدأ بالخضار ثم البروتين ثم النشويات',
        '✅ زد المشي إلى 20-30 دقيقة',
        '',
        '🎯 **هدفك**: تحسين TIR بنسبة 5-10% خلال شهر!'
    ];
    
    // Follow-up
    plan.followUp = [
        '📊 **المتابعة والتقييم**:',
        '',
        '1️⃣ **سجل يومياً**:',
        '   • وجباتك',
        '   • قراءات السكر',
        '   • كيف تشعر',
        '',
        '2️⃣ **راجع بعد أسبوع**:',
        '   • احسب متوسط TIR',
        '   • حدد التحسينات',
        '   • عدل الخطة حسب الحاجة',
        '',
        '3️⃣ **استشر فريقك الطبي**:',
        '   • شارك هذه الخطة مع طبيبك',
        '   • راجع أخصائي تغذية كل شهر',
        '   • عدل الأدوية إن لزم'
    ];
    
    // Educational tips
    plan.educationalTips = [
        '📚 **تعلم المزيد**:',
        '',
        '🎓 **عد الكربوهيدرات**:',
        '   • الفطور: 30-45 جرام',
        '   • الغداء: 45-60 جرام',
        '   • العشاء: 30-45 جرام',
        '',
        '🍽️ **طريقة الطبق**:',
        '   • ½ خضار',
        '   • ¼ بروتين',
        '   • ¼ نشويات',
        '',
        '⏰ **التوقيت**:',
        '   • 3 وجبات منتظمة',
        '   • فاصل 5-6 ساعات',
        '   • لا تفوت وجبات'
    ];
    
    return plan;
}

// ==========================================
// Chat State Management
// Note: UI functions are in tabs-controller.js
// ==========================================

// State variables (moved to global scope)
let currentQuestionIndex = 0;
let isCollectingData = false;

// Save response function (still needed)
function saveResponse(field, value) {
    const fields = field.split('.');
    let obj = patientData;
    
    for (let i = 0; i < fields.length - 1; i++) {
        obj = obj[fields[i]];
    }
    
    const lastField = fields[fields.length - 1];
    
    // Handle multiple choice
    if (Array.isArray(obj[lastField])) {
        obj[lastField].push(value);
    } else if (obj[lastField] && typeof obj[lastField] === 'string') {
        obj[lastField] = [obj[lastField], value];
    } else {
        obj[lastField] = value;
    }
}

// Note: All UI functions (addBotMessage, showOptions, etc.) are now in tabs-controller.js
