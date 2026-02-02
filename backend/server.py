from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, UploadFile, File
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt
import base64

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Settings
JWT_SECRET = os.environ.get('JWT_SECRET', 'alfotyan_secret_key_2024')
JWT_ALGORITHM = 'HS256'
JWT_EXPIRATION_HOURS = 24

# Create the main app
app = FastAPI(title="Al-Fotyan Trading API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer()

# ==================== MODELS ====================

class UserRole:
    ADMIN = "admin"
    EMPLOYEE = "employee"
    VIEWER = "viewer"

class UserBase(BaseModel):
    username: str
    full_name: str
    role: str = UserRole.VIEWER

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    role: Optional[str] = None
    password: Optional[str] = None

class User(UserBase):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserLogin(BaseModel):
    username: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict

class Category(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    name_ar: str
    description: str = ""
    icon: str = ""
    image_url: str = ""
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CategoryCreate(BaseModel):
    name: str
    name_ar: str
    description: str = ""
    icon: str = ""
    image_url: str = ""

class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    name_ar: str
    description: str = ""
    price: float = 0.0
    cost_price: float = 0.0  # سعر التكلفة
    currency: str = "YER"  # YER = ريال يمني, SAR = ريال سعودي
    category_id: str
    image_url: str = ""
    stock: int = 0
    is_active: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProductCreate(BaseModel):
    name: str
    name_ar: str
    description: str = ""
    price: float = 0.0
    cost_price: float = 0.0
    currency: str = "YER"
    category_id: str
    image_url: str = ""
    stock: int = 0
    is_active: bool = True

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    name_ar: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    cost_price: Optional[float] = None
    currency: Optional[str] = None
    category_id: Optional[str] = None
    image_url: Optional[str] = None
    stock: Optional[int] = None
    is_active: Optional[bool] = None

# ==================== EXPENSE MODEL ====================

class Expense(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    amount: float
    currency: str = "YER"
    date: str = ""
    notes: str = ""
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ExpenseCreate(BaseModel):
    title: str
    amount: float
    currency: str = "YER"
    date: str = ""
    notes: str = ""

# ==================== HELPER FUNCTIONS ====================

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, username: str, role: str) -> str:
    payload = {
        'user_id': user_id,
        'username': username,
        'role': role,
        'exp': datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user = await db.users.find_one({'id': payload['user_id']}, {'_id': 0, 'password': 0})
        if not user:
            raise HTTPException(status_code=401, detail="المستخدم غير موجود")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="انتهت صلاحية الجلسة")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="رمز غير صالح")

def require_role(allowed_roles: List[str]):
    async def role_checker(current_user: dict = Depends(get_current_user)):
        if current_user['role'] not in allowed_roles:
            raise HTTPException(status_code=403, detail="غير مصرح لك بهذا الإجراء")
        return current_user
    return role_checker

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserCreate):
    # Check if username exists
    existing = await db.users.find_one({'username': user_data.username})
    if existing:
        raise HTTPException(status_code=400, detail="اسم المستخدم موجود بالفعل")
    
    # Create user
    user = User(**user_data.model_dump(exclude={'password'}))
    user_dict = user.model_dump()
    user_dict['password'] = hash_password(user_data.password)
    user_dict['created_at'] = user_dict['created_at'].isoformat()
    
    await db.users.insert_one(user_dict)
    
    token = create_token(user.id, user.username, user.role)
    return TokenResponse(
        access_token=token,
        user={'id': user.id, 'username': user.username, 'full_name': user.full_name, 'role': user.role}
    )

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user = await db.users.find_one({'username': credentials.username}, {'_id': 0})
    if not user or not verify_password(credentials.password, user['password']):
        raise HTTPException(status_code=401, detail="بيانات الدخول غير صحيحة")
    
    token = create_token(user['id'], user['username'], user['role'])
    return TokenResponse(
        access_token=token,
        user={'id': user['id'], 'username': user['username'], 'full_name': user['full_name'], 'role': user['role']}
    )

@api_router.get("/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    return current_user

# ==================== USER MANAGEMENT ROUTES ====================

@api_router.get("/users", response_model=List[dict])
async def get_users(current_user: dict = Depends(require_role([UserRole.ADMIN]))):
    users = await db.users.find({}, {'_id': 0, 'password': 0}).to_list(1000)
    return users

@api_router.post("/users", response_model=dict)
async def create_user(user_data: UserCreate, current_user: dict = Depends(require_role([UserRole.ADMIN]))):
    existing = await db.users.find_one({'username': user_data.username})
    if existing:
        raise HTTPException(status_code=400, detail="اسم المستخدم موجود بالفعل")
    
    user = User(**user_data.model_dump(exclude={'password'}))
    user_dict = user.model_dump()
    user_dict['password'] = hash_password(user_data.password)
    user_dict['created_at'] = user_dict['created_at'].isoformat()
    
    await db.users.insert_one(user_dict)
    result = {k: v for k, v in user_dict.items() if k not in ['password', '_id']}
    return result

@api_router.put("/users/{user_id}", response_model=dict)
async def update_user(user_id: str, user_data: UserUpdate, current_user: dict = Depends(require_role([UserRole.ADMIN]))):
    update_dict = {k: v for k, v in user_data.model_dump().items() if v is not None}
    if 'password' in update_dict:
        update_dict['password'] = hash_password(update_dict['password'])
    
    if not update_dict:
        raise HTTPException(status_code=400, detail="لا توجد بيانات للتحديث")
    
    result = await db.users.update_one({'id': user_id}, {'$set': update_dict})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="المستخدم غير موجود")
    
    user = await db.users.find_one({'id': user_id}, {'_id': 0, 'password': 0})
    return user

@api_router.delete("/users/{user_id}")
async def delete_user(user_id: str, current_user: dict = Depends(require_role([UserRole.ADMIN]))):
    if current_user['id'] == user_id:
        raise HTTPException(status_code=400, detail="لا يمكنك حذف حسابك")
    
    result = await db.users.delete_one({'id': user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="المستخدم غير موجود")
    return {"message": "تم حذف المستخدم بنجاح"}

# ==================== CATEGORY ROUTES ====================

@api_router.get("/categories", response_model=List[dict])
async def get_categories():
    categories = await db.categories.find({}, {'_id': 0}).to_list(100)
    return categories

@api_router.post("/categories", response_model=dict)
async def create_category(category_data: CategoryCreate, current_user: dict = Depends(require_role([UserRole.ADMIN, UserRole.EMPLOYEE]))):
    category = Category(**category_data.model_dump())
    cat_dict = category.model_dump()
    cat_dict['created_at'] = cat_dict['created_at'].isoformat()
    await db.categories.insert_one(cat_dict)
    return {k: v for k, v in cat_dict.items() if k != '_id'}

@api_router.put("/categories/{category_id}", response_model=dict)
async def update_category(category_id: str, category_data: CategoryCreate, current_user: dict = Depends(require_role([UserRole.ADMIN, UserRole.EMPLOYEE]))):
    update_dict = category_data.model_dump()
    result = await db.categories.update_one({'id': category_id}, {'$set': update_dict})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="القسم غير موجود")
    category = await db.categories.find_one({'id': category_id}, {'_id': 0})
    return category

@api_router.delete("/categories/{category_id}")
async def delete_category(category_id: str, current_user: dict = Depends(require_role([UserRole.ADMIN]))):
    # Check if category has products
    products_count = await db.products.count_documents({'category_id': category_id})
    if products_count > 0:
        raise HTTPException(status_code=400, detail="لا يمكن حذف قسم يحتوي على منتجات")
    
    result = await db.categories.delete_one({'id': category_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="القسم غير موجود")
    return {"message": "تم حذف القسم بنجاح"}

# ==================== PRODUCT ROUTES ====================

@api_router.get("/products", response_model=List[dict])
async def get_products(category_id: Optional[str] = None):
    query = {}
    if category_id:
        query['category_id'] = category_id
    products = await db.products.find(query, {'_id': 0}).to_list(1000)
    return products

@api_router.get("/products/{product_id}", response_model=dict)
async def get_product(product_id: str):
    product = await db.products.find_one({'id': product_id}, {'_id': 0})
    if not product:
        raise HTTPException(status_code=404, detail="المنتج غير موجود")
    return product

@api_router.post("/products", response_model=dict)
async def create_product(product_data: ProductCreate, current_user: dict = Depends(require_role([UserRole.ADMIN, UserRole.EMPLOYEE]))):
    # Verify category exists
    category = await db.categories.find_one({'id': product_data.category_id})
    if not category:
        raise HTTPException(status_code=400, detail="القسم غير موجود")
    
    product = Product(**product_data.model_dump())
    prod_dict = product.model_dump()
    prod_dict['created_at'] = prod_dict['created_at'].isoformat()
    prod_dict['updated_at'] = prod_dict['updated_at'].isoformat()
    await db.products.insert_one(prod_dict)
    return {k: v for k, v in prod_dict.items() if k != '_id'}

@api_router.put("/products/{product_id}", response_model=dict)
async def update_product(product_id: str, product_data: ProductUpdate, current_user: dict = Depends(require_role([UserRole.ADMIN, UserRole.EMPLOYEE]))):
    update_dict = {k: v for k, v in product_data.model_dump().items() if v is not None}
    if not update_dict:
        raise HTTPException(status_code=400, detail="لا توجد بيانات للتحديث")
    
    update_dict['updated_at'] = datetime.now(timezone.utc).isoformat()
    
    result = await db.products.update_one({'id': product_id}, {'$set': update_dict})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="المنتج غير موجود")
    
    product = await db.products.find_one({'id': product_id}, {'_id': 0})
    return product

@api_router.delete("/products/{product_id}")
async def delete_product(product_id: str, current_user: dict = Depends(require_role([UserRole.ADMIN, UserRole.EMPLOYEE]))):
    result = await db.products.delete_one({'id': product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="المنتج غير موجود")
    return {"message": "تم حذف المنتج بنجاح"}

# ==================== IMAGE UPLOAD ====================

@api_router.post("/upload/image")
async def upload_image(file: UploadFile = File(...), current_user: dict = Depends(require_role([UserRole.ADMIN, UserRole.EMPLOYEE]))):
    if not file.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail="يجب أن يكون الملف صورة")
    
    # Read and convert to base64
    contents = await file.read()
    if len(contents) > 5 * 1024 * 1024:  # 5MB limit
        raise HTTPException(status_code=400, detail="حجم الصورة كبير جداً (الحد الأقصى 5MB)")
    
    base64_image = base64.b64encode(contents).decode('utf-8')
    data_url = f"data:{file.content_type};base64,{base64_image}"
    
    return {"image_url": data_url}

# ==================== STATS ====================

@api_router.get("/stats")
async def get_stats(current_user: dict = Depends(get_current_user)):
    products_count = await db.products.count_documents({})
    categories_count = await db.categories.count_documents({})
    users_count = await db.users.count_documents({})
    expenses_count = await db.expenses.count_documents({})
    
    # Calculate profit margin
    products = await db.products.find({}, {'_id': 0, 'price': 1, 'cost_price': 1, 'stock': 1}).to_list(1000)
    total_profit = sum((p.get('price', 0) - p.get('cost_price', 0)) * p.get('stock', 0) for p in products)
    total_revenue = sum(p.get('price', 0) * p.get('stock', 0) for p in products)
    
    # Calculate total expenses
    expenses = await db.expenses.find({}, {'_id': 0, 'amount': 1}).to_list(1000)
    total_expenses = sum(e.get('amount', 0) for e in expenses)
    
    return {
        "products_count": products_count,
        "categories_count": categories_count,
        "users_count": users_count,
        "expenses_count": expenses_count,
        "total_profit": total_profit,
        "total_revenue": total_revenue,
        "total_expenses": total_expenses
    }

# ==================== EXPENSES ROUTES ====================

@api_router.get("/expenses", response_model=List[dict])
async def get_expenses(current_user: dict = Depends(require_role([UserRole.ADMIN]))):
    expenses = await db.expenses.find({}, {'_id': 0}).to_list(1000)
    return expenses

@api_router.post("/expenses", response_model=dict)
async def create_expense(expense_data: ExpenseCreate, current_user: dict = Depends(require_role([UserRole.ADMIN]))):
    expense = Expense(**expense_data.model_dump())
    exp_dict = expense.model_dump()
    exp_dict['created_at'] = exp_dict['created_at'].isoformat()
    await db.expenses.insert_one(exp_dict)
    return {k: v for k, v in exp_dict.items() if k != '_id'}

@api_router.delete("/expenses/{expense_id}")
async def delete_expense(expense_id: str, current_user: dict = Depends(require_role([UserRole.ADMIN]))):
    result = await db.expenses.delete_one({'id': expense_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="المصروف غير موجود")
    return {"message": "تم حذف المصروف بنجاح"}

# ==================== SEED DEFAULT DATA ====================

@api_router.post("/seed")
async def seed_data():
    # Check if admin exists
    admin = await db.users.find_one({'username': 'admin'})
    if not admin:
        admin_user = User(
            username='admin',
            full_name='المدير',
            role=UserRole.ADMIN
        )
        admin_dict = admin_user.model_dump()
        admin_dict['password'] = hash_password('admin123')
        admin_dict['created_at'] = admin_dict['created_at'].isoformat()
        await db.users.insert_one(admin_dict)
    
    # Check if categories exist
    categories_count = await db.categories.count_documents({})
    if categories_count == 0:
        default_categories = [
            CategoryCreate(
                name="electronics",
                name_ar="الإلكترونيات",
                description="أجهزة إلكترونية متنوعة",
                icon="Smartphone",
                image_url="https://images.unsplash.com/photo-1763634706732-d8e54d9852de?w=800"
            ),
            CategoryCreate(
                name="electricals",
                name_ar="الكهربائيات",
                description="أدوات ومعدات كهربائية",
                icon="Zap",
                image_url="https://images.unsplash.com/photo-1562877773-a37120131ec4?w=800"
            ),
            CategoryCreate(
                name="building_materials",
                name_ar="مواد البناء",
                description="مواد ومستلزمات البناء",
                icon="Hammer",
                image_url="https://images.unsplash.com/photo-1761805618757-9d2b9552ee32?w=800"
            )
        ]
        
        for cat_data in default_categories:
            category = Category(**cat_data.model_dump())
            cat_dict = category.model_dump()
            cat_dict['created_at'] = cat_dict['created_at'].isoformat()
            await db.categories.insert_one(cat_dict)
    
    return {"message": "تم تهيئة البيانات بنجاح"}

# ==================== ROOT ====================

@api_router.get("/")
async def root():
    return {"message": "مرحباً بكم في محلات الفوتيان للتجارة والتوكيلات"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
