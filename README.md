    # AquaFlow - تطبيق مشاركة القوارب للهواتف المحمولة

    ## 📋 جدول المحتويات
    - [نظرة عامة](#نظرة-عامة)
    - [المميزات](#المميزات)
    - [التقنيات المستخدمة](#التقنيات-المستخدمة)
    - [التفاصيل التقنية والتنفيذ](#التفاصيل-التقنية-والتنفيذ)
    - [هيكل المشروع](#هيكل-المشروع)
    - [تعليمات الإعداد](#تعليمات-الإعداد)
    - [توثيق API](#توثيق-api)
    - [الهندسة المعمارية](#الهندسة-المعمارية)
    - [الشاشات والتنقل](#الشاشات-والتنقل)
    - [إرشادات التطوير](#إرشادات-التطوير)

    ## 🚢 نظرة عامة

    AquaFlow هو تطبيق شامل لمشاركة القوارب مبني بـ React Native (Expo) و Node.js. يتيح التطبيق للكباتن تقديم رحلات وللمسافرين حجز الرحلات البحرية. يتميز بالدردشة المباشرة، تتبع الموقع، إدارة الرحلات، ونظام التقييم.

    ### المميزات الرئيسية:
    - **نوعان من المستخدمين**: واجهات منفصلة للكباتن والمسافرين
    - **التواصل المباشر**: دردشة مباشرة وتتبع الموقع
    - **إدارة الرحلات**: إنشاء وحجز وإدارة رحلات القوارب
    - **نظام التقييم**: تقييمات ومراجعات المستخدمين
    - **رفع الملفات**: إدارة صور القارب والملف الشخصي
    - **تصميم متجاوب**: واجهة حديثة بتصميم متناسق

    ## ✨ المميزات

    ### للكباتن (السائقين):
    - **لوحة التحكم**: نظرة عامة على الرحلات والأرباح والتقييمات
    - **إنشاء الرحلات**: إنشاء رحلات عامة وخاصة
    - **إدارة الرحلات**: بدء وإكمال وإغلاق الرحلات
    - **إدارة الحجوزات**: التعامل مع طلبات المسافرين
    - **التتبع المباشر**: مشاركة الموقع مع المسافرين
    - **نظام الدردشة**: التواصل مع المسافرين
    - **إدارة الملف الشخصي**: تحديث معلومات القارب والشخصية

    ### للمسافرين:
    - **اكتشاف الرحلات**: تصفح الرحلات المتاحة
    - **نظام الحجز**: طلب الانضمام للرحلات
    - **التتبع المباشر**: متابعة موقع الكابتن
    - **نظام الدردشة**: التواصل مع الكباتن
    - **تاريخ الرحلات**: عرض الرحلات السابقة والقادمة
    - **نظام التقييم**: تقييم الرحلات المكتملة

    ## 🛠 التقنيات المستخدمة

    ### الواجهة الأمامية (تطبيق الهاتف):
    - **React Native** (v0.79.1) مع Expo (v53.0.19)
    - **TypeScript** للأمان النوعي
    - **Expo Router** للتنقل
    - **Lucide React Native** للأيقونات
    - **React Native Maps** لميزات الموقع
    - **Socket.IO Client** للتواصل المباشر
    - **Axios** للتواصل مع API
    - **AsyncStorage** لتخزين البيانات المحلية

    ### الخادم الخلفي (Backend):
    - **Node.js** مع Express.js
    - **MongoDB** مع Mongoose ODM
    - **Socket.IO** للميزات المباشرة
    - **JWT** للمصادقة
    - **Multer** لرفع الملفات
    - **CORS** لطلبات المصادر المتقاطعة
    - **Compression** لتحسين الاستجابة

    ### أدوات التطوير:
    - **TypeScript** للتحقق من الأنواع
    - **Prettier** لتنسيق الكود
    - **Expo CLI** للتطوير والبناء

    ## 🔧 التفاصيل التقنية والتنفيذ

    ### 1. **التواصل المباشر (Real-time Communication)**

    #### كيف يعمل:
    - **Socket.IO**: يستخدم WebSocket للاتصال المباشر بين الخادم والعملاء
    - **غرف الرحلات**: كل رحلة لها غرفة خاصة في Socket.IO
    - **مشاركة الموقع**: الكابتن يرسل إحداثيات GPS كل 10 ثوانٍ
    - **الدردشة المباشرة**: الرسائل تُرسل وتُستقبل فوراً

    #### التنفيذ التقني:
    ```javascript
    // انضمام لغرفة رحلة
    socket.emit('joinTrip', tripId);

    // إرسال موقع الكابتن
    socket.emit('captainLocation', { tripId, lat, lng });

    // استقبال تحديثات الموقع
    socket.on('captainLocationUpdate', ({ lat, lng }) => {
      // تحديث الخريطة
    });
    ```

    #### لماذا Socket.IO؟
    - **دعم متعدد المنصات**: يعمل على WebSocket و Long Polling
    - **إعادة الاتصال التلقائي**: يتعامل مع انقطاع الإنترنت
    - **غرف متعددة**: يمكن للمستخدم الانضمام لعدة غرف
    - **سهولة الاستخدام**: API بسيط ومفهوم

    ### 2. **إدارة الحالة (State Management)**

    #### Context API:
    - **AuthContext**: إدارة حالة تسجيل الدخول والمستخدم
    - **الحالة العامة**: مشاركة بيانات المستخدم عبر التطبيق
    - **التحديث التلقائي**: إعادة عرض المكونات عند تغيير الحالة

    #### التنفيذ:
    ```typescript
    // إنشاء Context
    const AuthContext = createContext<AuthContextType | null>(null);

    // Provider مع الحالة
    const AuthProvider = ({ children }) => {
      const [user, setUser] = useState<User | null>(null);
      const [loading, setLoading] = useState(true);
      
      // دوال تسجيل الدخول والخروج
      const login = async (credentials) => { /* ... */ };
      const logout = async () => { /* ... */ };
      
      return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
          {children}
        </AuthContext.Provider>
      );
    };
    ```

    ### 3. **التنقل (Navigation)**

    #### Expo Router:
    - **ملف-محور**: كل ملف = شاشة
    - **تنقل متداخل**: تبويبات داخل مكدسات
    - **روابط عميقة**: الوصول المباشر للشاشات
    - **نوع آمن**: TypeScript للتنقل

    #### هيكل التنقل:
    ```
    app/
    ├── (driver)/          # مجموعة السائق
    │   ├── _layout.tsx    # تبويبات السائق
    │   ├── dashboard.tsx  # لوحة التحكم
    │   └── create.tsx     # إنشاء رحلة
    ├── (passenger)/       # مجموعة المسافر
    │   ├── _layout.tsx    # تبويبات المسافر
    │   └── discover.tsx   # اكتشاف الرحلات
    └── auth/              # شاشات المصادقة
        ├── login.tsx
        └── register.tsx
    ```

    ### 4. **قاعدة البيانات (Database Design)**

    #### MongoDB Schema:

    **User Model:**
    ```javascript
    {
      name: String,
      email: String,
      password: String (hashed),
      role: 'captain' | 'passenger',
      // حقول خاصة بالكابتن
      boatType: String,
      seats: Number,
      boatImage: String,
      // حقول خاصة بالمسافر
      preferences: Object
    }
    ```

    **Trip Model:**
    ```javascript
    {
      from: String,
      to: String,
      date: Date,
      time: String,
      seats: Number,
      price: Number,
      captain: ObjectId,
      passengers: [ObjectId],
      status: 'Not Started' | 'Started' | 'Completed' | 'Closed',
      type: 'public' | 'private'
    }
    ```

    #### لماذا MongoDB؟
    - **مرونة المخطط**: سهولة إضافة حقول جديدة
    - **أداء عالي**: للقراءة والكتابة
    - **دعم JSON**: طبيعي للبيانات المتداخلة
    - **Scalability**: يمكن التوسع أفقياً

    ### 5. **المصادقة والأمان (Authentication & Security)**

    #### JWT (JSON Web Tokens):
    - **Stateless**: لا يحتاج تخزين في الخادم
    - **آمن**: مشفر ومُوقّع
    - **قابل للتوسع**: يعمل مع عدة خوادم

    #### التنفيذ:
    ```javascript
    // إنشاء Token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // التحقق من Token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    ```

    #### Middleware للمصادقة:
    ```javascript
    const authMiddleware = async (req, res, next) => {
      try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) throw new Error('No token provided');
        
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = await User.findById(decoded.userId);
        next();
      } catch (error) {
        res.status(401).json({ message: 'Unauthorized' });
      }
    };
    ```

    ### 6. **رفع الملفات (File Upload)**

    #### Multer + Express:
    - **معالجة multipart/form-data**
    - **تخزين محلي** مع إمكانية التوسع للسحابة
    - **تحقق من نوع الملف** والحجم
    - **تسمية فريدة** للملفات

    #### التنفيذ:
    ```javascript
    const upload = multer({
      storage: multer.diskStorage({
        destination: 'uploads/',
        filename: (req, file, cb) => {
          const uniqueName = Date.now() + '-' + file.originalname;
          cb(null, uniqueName);
        }
      }),
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
      fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
          cb(null, true);
        } else {
          cb(new Error('Only images allowed'));
        }
      }
    });
    ```

    ### 7. **إدارة الأخطاء (Error Handling)**

    #### Frontend:
    ```typescript
    // Custom Hook للتعامل مع API
    const useApi = () => {
      const [loading, setLoading] = useState(false);
      const [error, setError] = useState<string | null>(null);
      
      const callApi = async (apiFunction: () => Promise<any>) => {
        try {
          setLoading(true);
          setError(null);
          const result = await apiFunction();
          return result;
        } catch (err) {
          setError(err.message);
          throw err;
        } finally {
          setLoading(false);
        }
      };
      
      return { loading, error, callApi };
    };
    ```

    #### Backend:
    ```javascript
    // Global Error Handler
    app.use((error, req, res, next) => {
      console.error(error);
      
      if (error.name === 'ValidationError') {
        return res.status(400).json({
          message: 'Validation Error',
          errors: Object.values(error.errors).map(e => e.message)
        });
      }
      
      if (error.name === 'CastError') {
        return res.status(400).json({
          message: 'Invalid ID format'
        });
      }
      
      res.status(500).json({
        message: 'Internal Server Error'
      });
    });
    ```

    ### 8. **تحسين الأداء (Performance Optimization)**

    #### Frontend:
    - **React.memo**: لمنع إعادة العرض غير الضرورية
    - **useMemo & useCallback**: لحفظ القيم والدوال
    - **Lazy Loading**: تحميل المكونات عند الحاجة
    - **Image Optimization**: ضغط الصور وتخزين مؤقت

    #### Backend:
    - **Compression**: ضغط الاستجابات
    - **Caching**: تخزين مؤقت للبيانات المتكررة
    - **Database Indexing**: فهرسة الحقول المستخدمة بكثرة
    - **Pagination**: تقسيم النتائج الكبيرة

    ### 9. **التنقل والخرائط (Navigation & Maps)**

    #### React Native Maps:
    - **Native Performance**: أداء عالي
    - **Custom Markers**: علامات مخصصة للكباتن والمسافرين
    - **Real-time Updates**: تحديث الموقع المباشر
    - **Route Display**: عرض مسار الرحلة

    #### التنفيذ:
    ```typescript
    // تحديث موقع الكابتن
    const updateCaptainLocation = (lat: number, lng: number) => {
      socket.emit('captainLocation', { tripId, lat, lng });
    };

    // استقبال تحديثات الموقع
    useEffect(() => {
      socket.on('captainLocationUpdate', ({ lat, lng }) => {
        setCaptainLocation({ latitude: lat, longitude: lng });
      });
    }, []);
    ```

    ### 10. **التخزين المحلي (Local Storage)**

    #### AsyncStorage:
    - **User Preferences**: تفضيلات المستخدم
    - **Cached Data**: بيانات مخزنة مؤقتاً
    - **Offline Support**: دعم العمل بدون إنترنت
    - **Session Management**: إدارة الجلسة

    #### التنفيذ:
    ```typescript
    // حفظ بيانات المستخدم
    const saveUserData = async (userData: User) => {
      try {
        await AsyncStorage.setItem('user', JSON.stringify(userData));
      } catch (error) {
        console.error('Error saving user data:', error);
      }
    };

    // استرجاع بيانات المستخدم
    const getUserData = async (): Promise<User | null> => {
      try {
        const userData = await AsyncStorage.getItem('user');
        return userData ? JSON.parse(userData) : null;
      } catch (error) {
        console.error('Error getting user data:', error);
        return null;
      }
    };
    ```

    ### 11. **نظام التقييمات (Rating System)**

    #### التصميم:
    - **Star Rating**: تقييم من 1-5 نجوم
    - **Text Reviews**: مراجعات نصية
    - **Trip-specific**: تقييم لكل رحلة
    - **Captain/Passenger**: تقييم متبادل

    #### التنفيذ:
    ```javascript
    // نموذج التقييم
    const RatingSchema = new mongoose.Schema({
      trip: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip' },
      captain: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      passenger: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      rating: { type: Number, min: 1, max: 5, required: true },
      comment: { type: String, maxlength: 500 },
      createdAt: { type: Date, default: Date.now }
    });
    ```

    ### 12. **نظام العروض (Offer System)**

    #### للرحلات الخاصة:
    - **Price Negotiation**: مفاوضات السعر
    - **Counter Offers**: عروض مضادة
    - **Accept/Reject**: قبول أو رفض العروض
    - **Status Tracking**: تتبع حالة العروض

    #### التنفيذ:
    ```javascript
    // نموذج العرض
    const OfferSchema = new mongoose.Schema({
      trip: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip' },
      captain: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      price: { type: Number, required: true },
      status: { 
        type: String, 
        enum: ['pending', 'accepted', 'rejected', 'counter'],
        default: 'pending'
      },
      counterPrice: { type: Number },
      createdAt: { type: Date, default: Date.now }
    });
    ```

    ### 13. **الأمان والحماية (Security Measures)**

    #### Frontend:
    - **Input Validation**: التحقق من المدخلات
    - **XSS Prevention**: منع هجمات XSS
    - **Secure Storage**: تخزين آمن للبيانات الحساسة
    - **Network Security**: تشفير الاتصالات

    #### Backend:
    - **Password Hashing**: تشفير كلمات المرور بـ bcrypt
    - **Rate Limiting**: تحديد معدل الطلبات
    - **Input Sanitization**: تنظيف المدخلات
    - **CORS Configuration**: إعداد CORS المناسب

    ### 14. **التطوير والاختبار (Development & Testing)**

    #### Development Workflow:
    - **TypeScript**: للكشف المبكر عن الأخطاء
    - **ESLint**: لضمان جودة الكود
    - **Prettier**: لتنسيق الكود
    - **Git Flow**: لإدارة الإصدارات

    #### Testing Strategy:
    - **Unit Tests**: اختبارات الوحدات
    - **Integration Tests**: اختبارات التكامل
    - **E2E Tests**: اختبارات النهاية للنهاية
    - **Performance Tests**: اختبارات الأداء

    ### 15. **النشر والتوسع (Deployment & Scaling)**

    #### Mobile App:
    - **Expo Build**: بناء التطبيق
    - **App Store**: نشر على متاجر التطبيقات
    - **OTA Updates**: تحديثات عبر الهواء
    - **Analytics**: تحليلات الاستخدام

    #### Backend:
    - **Docker**: حاويات للتطبيق
    - **Load Balancing**: موازنة الأحمال
    - **Database Clustering**: تجميع قاعدة البيانات
    - **CDN**: شبكة توصيل المحتوى

    ## 📁 هيكل المشروع

    ```
    project/
    ├── app/                          # الشاشات الرئيسية للتطبيق
    │   ├── (driver)/                 # شاشات خاصة بالسائق
    │   │   ├── driver-dashboard.tsx  # لوحة تحكم السائق الرئيسية
    │   │   ├── create.tsx           # رحلاتي والعروض
    │   │   ├── create-trip.tsx      # إنشاء رحلة جديدة
    │   │   ├── profile-driver.tsx   # ملف السائق الشخصي
    │   │   └── _layout.tsx          # تنقل تبويبات السائق
    │   ├── (passenger)/             # شاشات خاصة بالمسافر
    │   │   ├── (tabs)/              # شاشات تبويبات المسافر
    │   │   ├── index.tsx            # الشاشة الرئيسية للمسافر
    │   │   ├── offers.tsx           # الرحلات المتاحة
    │   │   ├── trip-details.tsx     # تفاصيل الرحلة
    │   │   └── tracking.tsx         # التتبع المباشر
    │   ├── auth/                    # شاشات المصادقة
    │   │   ├── login.tsx            # شاشة تسجيل الدخول
    │   │   ├── register.tsx         # شاشة التسجيل
    │   │   ├── role-selection.tsx   # اختيار نوع المستخدم
    │   │   └── welcome.tsx          # شاشة الترحيب
    │   ├── chat/                    # وظائف الدردشة
    │   │   └── [tripId]/            # دردشات خاصة بالرحلة
    │   └── _layout.tsx              # التنقل الجذري
    ├── Backend/                     # كود الخادم
    │   ├── controllers/             # معالجات الطلبات
    │   ├── models/                  # مخططات قاعدة البيانات
    │   ├── routes/                  # نقاط نهاية API
    │   ├── middlewares/             # الوسائط المخصصة
    │   ├── uploads/                 # تخزين الملفات
    │   └── server.js                # ملف الخادم الرئيسي
    ├── components/                  # المكونات القابلة لإعادة الاستخدام
    │   ├── ui/                      # مكونات الواجهة
    │   │   ├── Button.tsx           # زر مخصص
    │   │   ├── Card.tsx             # مكون البطاقة
    │   │   ├── Input.tsx            # حقل الإدخال
    │   │   └── LoadingSpinner.tsx   # مؤشر التحميل
    │   └── trip/                    # مكونات متعلقة بالرحلات
    │       └── TripCard.tsx         # بطاقة عرض الرحلة
    ├── contexts/                    # سياقات React
    │   └── AuthContext.tsx          # حالة المصادقة
    ├── services/                    # API والخدمات الخارجية
    │   ├── api.ts                   # عميل API
    │   ├── socket.ts                # عميل Socket.IO
    │   └── storage.ts               # أدوات التخزين المحلي
    ├── types/                       # تعريفات أنواع TypeScript
    │   └── api.ts                   # أنواع استجابة API
    ├── hooks/                       # خطافات React المخصصة
    │   └── useFrameworkReady.ts     # تهيئة الإطار
    └── assets/                      # الأصول الثابتة
        └── images/                  # صور وأيقونات التطبيق
    ```

    ## 🚀 تعليمات الإعداد

    ### المتطلبات الأساسية:
    - Node.js (v18 أو أحدث)
    - npm أو yarn
    - Expo CLI (`npm install -g @expo/cli`)
    - MongoDB (محلي أو سحابي)

    ### إعداد الواجهة الأمامية:
    ```bash
    # تثبيت التبعيات
    npm install

    # بدء خادم التطوير
    npm start

    # التشغيل على منصة محددة
    npm run ios
    npm run android
    ```

    ### إعداد الخادم الخلفي:
    ```bash
    # الانتقال إلى مجلد الخادم
    cd Backend

    # تثبيت التبعيات
    npm install

    # إنشاء ملف .env مع المتغيرات المطلوبة
    cp .env.example .env

    # بدء الخادم
    npm start
    ```

    ### متغيرات البيئة:
    أنشئ ملف `.env` في مجلد Backend:
    ```env
    JWT_SECRET=your-super-secret-jwt-key
    MONGODB_URI=mongodb://localhost:27017/aquaflow
    PORT=5000
    UPLOAD_PATH=uploads
    ```

    ## 📡 توثيق API

    ### نقاط نهاية المصادقة:
    - `POST /api/auth/register` - تسجيل المستخدم
    - `POST /api/auth/login` - تسجيل الدخول
    - `POST /api/auth/upload-boat-image` - رفع صورة القارب

    ### نقاط نهاية الرحلات:
    - `GET /api/trips` - الحصول على جميع الرحلات
    - `POST /api/trips` - إنشاء رحلة جديدة
    - `GET /api/trips/:id` - الحصول على رحلة محددة
    - `PATCH /api/trips/:id/status` - تحديث حالة الرحلة
    - `GET /api/trips/available-private` - الحصول على الرحلات الخاصة

    ### نقاط نهاية الحجوزات:
    - `POST /api/bookings` - إنشاء طلب حجز
    - `GET /api/bookings/driver` - الحصول على حجوزات السائق
    - `PATCH /api/bookings/:id/status` - تحديث حالة الحجز

    ### نقاط نهاية الدردشة:
    - `GET /api/chat/:tripId` - الحصول على رسائل الرحلة
    - `POST /api/chat` - إرسال رسالة

    ### نقاط نهاية التقييمات:
    - `POST /api/ratings` - إنشاء تقييم
    - `GET /api/ratings/captain/:id` - الحصول على تقييمات الكابتن

    ### نقاط نهاية العروض:
    - `POST /api/offers` - إنشاء عرض
    - `GET /api/offers/trip/:tripId` - الحصول على عروض الرحلة
    - `PATCH /api/offers/:id/status` - تحديث حالة العرض

    ## 🏗 الهندسة المعمارية

    ### هندسة الواجهة الأمامية:
    - **مكونات قائمة**: مكونات واجهة قابلة لإعادة الاستخدام
    - **Context API**: إدارة الحالة العامة
    - **خطافات مخصصة**: إعادة استخدام المنطق
    - **TypeScript**: أمان الأنواع وتجربة تطوير أفضل
    - **Expo Router**: التنقل القائم على الملفات

    ### هندسة الخادم الخلفي:
    - **نمط MVC**: النماذج، العروض (المسارات)، المتحكمات
    - **الوسائط**: المصادقة، التحقق، معالجة الأخطاء
    - **Socket.IO**: التواصل المباشر
    - **MongoDB**: قاعدة بيانات NoSQL مع Mongoose ODM
    - **JWT**: مصادقة بدون حالة

    ### مخطط قاعدة البيانات:
    - **User**: الكباتن والمسافرين مع حقول قائمة على الأدوار
    - **Trip**: تفاصيل الرحلة والحالة وقائمة المسافرين
    - **Booking**: طلبات المسافرين والحالة
    - **ChatMessage**: رسائل الدردشة المباشرة
    - **Rating**: تقييمات ومراجعات المستخدمين
    - **Offer**: عروض الرحلات الخاصة والمفاوضات

    ## 📱 الشاشات والتنقل

    ### تدفق السائق:
    1. **المصادقة** → تسجيل الدخول/التسجيل
    2. **لوحة التحكم** → نظرة عامة وإحصائيات
    3. **رحلاتي** → إدارة الرحلات الموجودة
    4. **إنشاء رحلة** → إنشاء رحلات جديدة
    5. **الملف الشخصي** → إدارة الحساب ومعلومات القارب

    ### تدفق المسافر:
    1. **المصادقة** → تسجيل الدخول/التسجيل
    2. **اكتشاف** → تصفح الرحلات المتاحة
    3. **تفاصيل الرحلة** → عرض معلومات الرحلة
    4. **الحجز** → طلب الانضمام للرحلة
    5. **التتبع** → تتبع الموقع المباشر
    6. **الدردشة** → التواصل مع الكابتن

    ### هيكل التنقل:
    - **تنقل التبويبات**: الأقسام الرئيسية للتطبيق
    - **تنقل المكدس**: انتقالات الشاشات
    - **تنقل النوافذ المنبثقة**: شاشات التراكب
    - **الروابط العميقة**: الوصول المباشر للشاشات

    ## 💻 إرشادات التطوير

    ### أسلوب الكود:
    - استخدم TypeScript لجميع الملفات الجديدة
    - اتبع إعدادات ESLint و Prettier
    - استخدم المكونات الوظيفية مع الخطافات
    - نفذ معالجة الأخطاء المناسبة
    - أضف تعليقات JSDoc للدوال المعقدة

    ### إرشادات المكونات:
    - حافظ على المكونات صغيرة ومركزة
    - استخدم أنواع الخصائص المناسبة
    - نفذ حالات التحميل والأخطاء
    - اتبع اتفاقيات التسمية المتناسقة
    - استخدم الخطافات المخصصة لمنطق الأعمال

    ### إرشادات API:
    - نفذ معالجة الأخطاء المناسبة
    - استخدم تنسيقات الاستجابة المتناسقة
    - أضف التحقق من المدخلات
    - نفذ تحديد معدل الطلبات
    - استخدم رموز حالة HTTP المناسبة

    ### الاختبار:
    - اكتب اختبارات الوحدة للأدوات المساعدة
    - اختبر نقاط نهاية API
    - اختبر عرض المكونات
    - نفذ اختبارات التكامل

    ### الأداء:
    - حسّن الصور والأصول
    - نفذ التحميل الكسول
    - استخدم استراتيجيات التخزين المؤقت المناسبة
    - راقب حجم الحزمة
    - حسّن إعادة العرض

    ## 🔧 التكوين

    ### تكوين Expo:
    - **دعم المنصات**: iOS، Android، Web
    - **التوجيه**: عمودي فقط
    - **الأذونات**: الكاميرا، الموقع، التخزين
    - **الإضافات**: Router، Font، Web Browser

    ### تكوين البناء:
    - **Metro Bundler**: لـ React Native
    - **TypeScript**: الوضع الصارم مفعل
    - **ESLint**: قواعد جودة الكود
    - **Prettier**: تنسيق الكود

    ## 🚀 النشر

    ### تطبيق الهاتف:
    ```bash
    # البناء للإنتاج
    expo build:android
    expo build:ios

    # النشر على Expo
    expo publish
    ```

    ### الخادم الخلفي:
    ```bash
    # النشر على منصة سحابية
    npm run build
    npm start
    ```

    ## 📞 الدعم

    للحصول على الدعم الفني أو الأسئلة:
    - راجع التوثيق
    - راجع المشاكل الموجودة
    - أنشئ مشكلة جديدة بمعلومات مفصلة
    - اتصل بفريق التطوير

    ## 📄 الترخيص

    هذا المشروع برمجيات خاصة. جميع الحقوق محفوظة.

    ---

    **AquaFlow** - ربط الناس من خلال المغامرات البحرية 🚢 