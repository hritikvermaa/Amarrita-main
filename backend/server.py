from fastapi import FastAPI, APIRouter, HTTPException, Request, Depends
from fastapi.responses import JSONResponse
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
import razorpay
import hmac
import hashlib
import bcrypt
import jwt
import asyncio
import json
from contextlib import asynccontextmanager


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Razorpay credentials
RAZORPAY_KEY_ID = os.environ.get('RAZORPAY_KEY_ID', '')
RAZORPAY_KEY_SECRET = os.environ.get('RAZORPAY_KEY_SECRET', '')

# MongoDB connection with Atlas-compatible settings
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(
    mongo_url,
    serverSelectionTimeoutMS=5000,
    connectTimeoutMS=10000,
    socketTimeoutMS=30000,
    maxPoolSize=50,
    retryWrites=True,
    w='majority'
)
db = client[os.environ['DB_NAME']]

# Initialize Razorpay client
razorpay_client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# JWT Configuration
JWT_ALGORITHM = "HS256"
JWT_SECRET = os.environ.get('JWT_SECRET', '')
ADMIN_EMAIL = os.environ.get('ADMIN_EMAIL', 'amaritclasses@gmail.com')
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', 'Amrita@123@')

# CORS origins from env
CORS_ORIGINS = os.environ.get(
    'CORS_ORIGINS',
    'http://localhost:3000'
).split(',')

# Auth Helper Functions
def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode("utf-8"), salt)
    return hashed.decode("utf-8")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))

def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(hours=8),  # FIX: extended from 15min to 8hrs
        "type": "access"
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def create_refresh_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
        "type": "refresh"
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(request: Request) -> dict:
    """Extract and verify JWT token from cookie or Authorization header"""
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")

    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")

        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")

        user.pop("password_hash", None)
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


# Admin seeding function
async def seed_admin():
    """Create or update admin user on startup"""
    try:
        admin_email = ADMIN_EMAIL.lower().strip()

        existing = await db.users.find_one({"email": admin_email}, {"_id": 0})

        if existing is None:
            hashed = hash_password(ADMIN_PASSWORD)
            admin_user = {
                "id": str(uuid.uuid4()),
                "email": admin_email,
                "password_hash": hashed,
                "name": "Admin",
                "role": "admin",
                "created_at": datetime.now(timezone.utc).isoformat()
            }
            await db.users.insert_one(admin_user)
            logger.info(f"Admin user created: {admin_email}")
        elif not verify_password(ADMIN_PASSWORD, existing["password_hash"]):
            await db.users.update_one(
                {"email": admin_email},
                {"$set": {"password_hash": hash_password(ADMIN_PASSWORD)}}
            )
            logger.info(f"Admin password updated: {admin_email}")

        try:
            await db.users.create_index("email", unique=True)
            await db.demo_bookings.create_index([("createdAt", -1)])
            await db.enrollments.create_index([("enrolledAt", -1)])
            await db.batches.create_index([("created_at", -1)])
            await db.payment_orders.create_index([("createdAt", -1)])
            await db.payment_orders.create_index("orderId")
            await db.enrollments.create_index("orderId")
            logger.info("Database indexes created")
        except Exception:
            logger.debug("Some indexes may already exist")

    except Exception as e:
        logger.error(f"Admin seeding error: {str(e)}")


# FIX: Use lifespan instead of deprecated @app.on_event
@asynccontextmanager
async def lifespan(app: FastAPI):
    await seed_admin()
    yield
    client.close()


# Create the main app
app = FastAPI(lifespan=lifespan)

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

class DemoBookingCreate(BaseModel):
    studentName: str
    parentName: str
    phone: str
    grade: str
    timeSlot: str

class DemoBooking(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    studentName: str
    parentName: str
    phone: str
    grade: str
    timeSlot: str
    status: str = "pending"
    createdAt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PaymentOrderCreate(BaseModel):
    amount: int
    currency: str = "INR"
    receipt: Optional[str] = None

class SubscriptionCreate(BaseModel):
    name: str
    email: str
    contact: str
    studentName: str
    parentName: str
    grade: str

class PaymentVerification(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
    studentName: Optional[str] = None
    parentName: Optional[str] = None
    phone: Optional[str] = None
    grade: Optional[str] = None

class LoginRequest(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    role: str

class BatchCreate(BaseModel):
    batch_name: str
    class_number: str
    batch_number: int
    max_students: int = 10

class Batch(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    batch_name: str
    class_number: str
    batch_number: int
    max_students: int = 10
    current_count: int = 0
    status: str = "available"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ManualEnrollmentCreate(BaseModel):
    studentName: str
    parentName: str
    phone: str
    grade: str
    program: str
    batch_id: Optional[str] = None
    payment_method: str = "offline"

class EnrollmentUpdate(BaseModel):
    batch_id: Optional[str] = None
    status: Optional[str] = None
    program: Optional[str] = None


# Routes
@api_router.get("/")
async def root():
    return {"message": "Amarita Classes API - Super 10 Program"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "service": "amarita-classes"}


# Auth Endpoints
@api_router.post("/auth/login")
async def login(credentials: LoginRequest, request: Request):
    try:
        email = credentials.email.lower().strip()
        password = credentials.password

        user = await db.users.find_one({"email": email}, {"_id": 0})
        if not user or not verify_password(password, user["password_hash"]):
            raise HTTPException(status_code=401, detail="Invalid email or password")

        access_token = create_access_token(user["id"], user["email"])
        refresh_token = create_refresh_token(user["id"])

        response = JSONResponse(content={
            "success": True,
            "user": {
                "id": user["id"],
                "email": user["email"],
                "name": user["name"],
                "role": user["role"]
            }
        })

        response.set_cookie(
            key="access_token",
            value=access_token,
            httponly=True,
            secure=True,   # FIX: set True for production (HTTPS)
            samesite="lax",
            max_age=28800,  # 8 hours (matches token expiry)
            path="/"
        )
        response.set_cookie(
            key="refresh_token",
            value=refresh_token,
            httponly=True,
            secure=True,   # FIX: set True for production (HTTPS)
            samesite="lax",
            max_age=604800,
            path="/"
        )

        logger.info(f"User logged in: {user['email']}")
        return response

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Login error: {str(e)}")
        raise HTTPException(status_code=500, detail="Login failed")

@api_router.get("/auth/me")
async def get_current_user_endpoint(user: dict = Depends(get_current_user)):
    return {"success": True, "user": user}

# FIX: Added /auth/refresh endpoint (was completely missing)
@api_router.post("/auth/refresh")
async def refresh_token(request: Request):
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(status_code=401, detail="No refresh token")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")

        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")

        new_access_token = create_access_token(user["id"], user["email"])

        response = JSONResponse(content={"success": True})
        response.set_cookie(
            key="access_token",
            value=new_access_token,
            httponly=True,
            secure=True,
            samesite="lax",
            max_age=28800,
            path="/"
        )
        return response
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Refresh token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

@api_router.post("/auth/logout")
async def logout(request: Request):
    response = JSONResponse(content={"success": True, "message": "Logged out successfully"})
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")
    return response


@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    return status_checks


# Demo Booking Endpoints
@api_router.post("/demo-bookings")
async def create_demo_booking(booking: DemoBookingCreate):
    try:
        booking_obj = DemoBooking(**booking.model_dump())
        booking_dict = booking_obj.model_dump()
        booking_dict['createdAt'] = booking_dict['createdAt'].isoformat()
        await db.demo_bookings.insert_one(booking_dict)
        logger.info(f"Demo booking created: {booking_dict['id']}")
        return {
            "success": True,
            "message": "Demo class scheduled successfully! We will contact you soon.",
            "bookingId": booking_dict['id']
        }
    except Exception as e:
        logger.error(f"Error creating demo booking: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to create booking")

@api_router.get("/demo-bookings")
async def get_demo_bookings():
    try:
        bookings = await db.demo_bookings.find({}, {"_id": 0}).sort("createdAt", -1).to_list(100)
        return {"success": True, "bookings": bookings}
    except Exception as e:
        logger.error(f"Error fetching bookings: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch bookings")


# Razorpay Payment Endpoints
@api_router.post("/create-payment-order")
async def create_payment_order(order_data: PaymentOrderCreate):
    try:
        receipt = order_data.receipt or f"rcpt_{str(uuid.uuid4())[:8]}"

        razorpay_order = razorpay_client.order.create({
            "amount": order_data.amount,
            "currency": order_data.currency,
            "receipt": receipt,
            "payment_capture": 1
        })

        order_record = {
            "orderId": razorpay_order["id"],
            "amount": order_data.amount,
            "currency": order_data.currency,
            "receipt": receipt,
            "status": "created",
            "createdAt": datetime.now(timezone.utc).isoformat()
        }

        await db.payment_orders.insert_one(order_record)
        logger.info(f"Payment order created: {razorpay_order['id']}")

        return {
            "success": True,
            "orderId": razorpay_order["id"],
            "amount": razorpay_order["amount"],
            "currency": razorpay_order["currency"],
            "razorpayKeyId": RAZORPAY_KEY_ID
        }
    except Exception as e:
        logger.error(f"Error creating payment order: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to create payment order: {str(e)}")


# Subscription-based payment endpoints
@api_router.post("/create-subscription")
async def create_subscription(subscription_data: SubscriptionCreate):
    try:
        # Step 1: Create or get customer
        customer_data = {
            "name": subscription_data.name,
            "email": subscription_data.email,
            "contact": subscription_data.contact,
            "fail_existing": "0"
        }

        try:
            customer = razorpay_client.customer.create(customer_data)
            customer_id = customer["id"]
            logger.info(f"Customer created: {customer_id}")
        except Exception as customer_error:
            logger.error(f"Customer creation error: {str(customer_error)}")
            customers = razorpay_client.customer.all({"email": subscription_data.email})
            if customers and customers.get("items"):
                customer_id = customers["items"][0]["id"]
                logger.info(f"Using existing customer: {customer_id}")
            else:
                raise

        # Step 2: Get plan ID from env or create plan
        # FIX: don't hardcode plan ID — store it in env or DB after first creation
        plan_id = os.environ.get('RAZORPAY_PLAN_ID', '')

        if not plan_id:
            # Check DB for a saved plan ID
            saved_plan = await db.config.find_one({"key": "razorpay_plan_id"}, {"_id": 0})
            if saved_plan:
                plan_id = saved_plan["value"]
                logger.info(f"Using plan ID from DB: {plan_id}")

        if plan_id:
            try:
                razorpay_client.plan.fetch(plan_id)
                logger.info(f"Using existing plan: {plan_id}")
            except Exception:
                logger.warning(f"Stored plan ID {plan_id} not found on Razorpay, creating new plan")
                plan_id = ''

        if not plan_id:
            try:
                logger.info("Creating new subscription plan...")
                plan = razorpay_client.plan.create({
                    "period": "monthly",
                    "interval": 1,
                    "item": {
                        "name": "Super 10 Monthly Plan",
                        "description": "Amarita Classes - Super 10 Program (₹3000/month)",
                        "amount": 300000,
                        "currency": "INR"
                    }
                })
                plan_id = plan["id"]
                # Save plan ID to DB for future use
                await db.config.update_one(
                    {"key": "razorpay_plan_id"},
                    {"$set": {"key": "razorpay_plan_id", "value": plan_id}},
                    upsert=True
                )
                logger.info(f"Plan created and saved: {plan_id}")
            except Exception as plan_error:
                logger.error(f"Plan creation failed: {str(plan_error)}")
                raise HTTPException(status_code=500, detail=f"Failed to create plan: {str(plan_error)}")

        # Step 3: Create subscription
        subscription_params = {
            "plan_id": plan_id,
            "customer_id": customer_id,
            "quantity": 1,
            "total_count": 12,
            "customer_notify": 1,
            "notes": {
                "studentName": subscription_data.studentName,
                "parentName": subscription_data.parentName,
                "grade": subscription_data.grade,
                "contact": subscription_data.contact
            }
        }

        subscription = razorpay_client.subscription.create(subscription_params)
        subscription_id = subscription["id"]
        logger.info(f"Subscription created: {subscription_id}")

        # Step 4: Store subscription in database
        subscription_record = {
            "subscriptionId": subscription_id,
            "customerId": customer_id,
            "studentName": subscription_data.studentName,
            "parentName": subscription_data.parentName,
            "email": subscription_data.email,
            "contact": subscription_data.contact,
            "grade": subscription_data.grade,
            "status": "created",
            "paymentStatus": "pending",
            "amount": 300000,
            "currency": "INR",
            "createdAt": datetime.now(timezone.utc).isoformat()
        }

        await db.subscriptions.insert_one(subscription_record)
        logger.info(f"Subscription record saved for {subscription_data.email}")

        return {
            "success": True,
            "subscriptionId": subscription_id,
            "customerId": customer_id,
            "amount": 300000,
            "currency": "INR",
            "razorpayKeyId": RAZORPAY_KEY_ID,
            "prefill": {
                "name": subscription_data.name,
                "email": subscription_data.email,
                "contact": subscription_data.contact
            }
        }
    except Exception as e:
        logger.error(f"Error creating subscription: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to create subscription: {str(e)}")


@api_router.post("/verify-payment")
async def verify_payment(verification: PaymentVerification):
    try:
        signature = verification.razorpay_signature
        order_id = verification.razorpay_order_id
        payment_id = verification.razorpay_payment_id

        # FIX: correct hmac.new call with named digestmod parameter
        message = f"{order_id}|{payment_id}"
        generated_signature = hmac.new(
            RAZORPAY_KEY_SECRET.encode('utf-8'),
            msg=message.encode('utf-8'),
            digestmod=hashlib.sha256
        ).hexdigest()

        if generated_signature != signature:
            raise HTTPException(status_code=400, detail="Invalid payment signature")

        await db.payment_orders.update_one(
            {"orderId": order_id},
            {
                "$set": {
                    "status": "paid",
                    "paymentId": payment_id,
                    "paidAt": datetime.now(timezone.utc).isoformat()
                }
            }
        )

        enrollment = {
            "id": str(uuid.uuid4()),
            "orderId": order_id,
            "paymentId": payment_id,
            "studentName": verification.studentName,
            "parentName": verification.parentName,
            "phone": verification.phone,
            "grade": verification.grade,
            "enrolledAt": datetime.now(timezone.utc).isoformat(),
            "status": "active"
        }

        await db.enrollments.insert_one(enrollment)
        logger.info(f"Payment verified and enrollment created: {enrollment['id']}")

        return {
            "success": True,
            "message": "Payment successful! Welcome to Super 10 batch.",
            "enrollmentId": enrollment['id']
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error verifying payment: {str(e)}")
        raise HTTPException(status_code=500, detail="Payment verification failed")


# Razorpay Webhook Handler
@api_router.post("/razorpay-webhook")
async def razorpay_webhook(request: Request):
    try:
        body = await request.body()
        webhook_signature = request.headers.get("X-Razorpay-Signature", "")
        webhook_secret = os.environ.get("RAZORPAY_WEBHOOK_SECRET", "")

        if webhook_secret:
            # FIX: correct hmac.new call for webhook verification
            expected_signature = hmac.new(
                webhook_secret.encode('utf-8'),
                msg=body,
                digestmod=hashlib.sha256
            ).hexdigest()

            if webhook_signature != expected_signature:
                logger.warning("Invalid webhook signature")
                raise HTTPException(status_code=400, detail="Invalid signature")

        event = json.loads(body.decode())
        event_type = event.get("event")
        payload = event.get("payload", {})

        logger.info(f"Received webhook: {event_type}")

        if event_type == "subscription.activated":
            subscription_entity = payload.get("subscription", {}).get("entity", {})
            subscription_id = subscription_entity.get("id")
            customer_id = subscription_entity.get("customer_id")

            await db.subscriptions.update_one(
                {"subscriptionId": subscription_id},
                {
                    "$set": {
                        "status": "active",
                        "paymentStatus": "paid",
                        "activatedAt": datetime.now(timezone.utc).isoformat()
                    }
                }
            )

            subscription_record = await db.subscriptions.find_one(
                {"subscriptionId": subscription_id},
                {"_id": 0}
            )

            if subscription_record:
                existing = await db.enrollments.find_one(
                    {"subscriptionId": subscription_id},
                    {"_id": 0}
                )

                if not existing:
                    enrollment = {
                        "id": str(uuid.uuid4()),
                        "subscriptionId": subscription_id,
                        "customerId": customer_id,
                        "studentName": subscription_record.get("studentName"),
                        "parentName": subscription_record.get("parentName"),
                        "phone": subscription_record.get("contact"),
                        "grade": subscription_record.get("grade"),
                        "enrolledAt": datetime.now(timezone.utc).isoformat(),
                        "status": "active",
                        "paymentStatus": "paid",
                        "enrollment_type": "subscription"
                    }
                    await db.enrollments.insert_one(enrollment)
                    logger.info(f"Enrollment created for subscription: {subscription_id}")

            logger.info(f"Subscription activated: {subscription_id}")

        elif event_type == "payment.captured":
            payment_entity = payload.get("payment", {}).get("entity", {})
            payment_id = payment_entity.get("id")
            subscription_id = payment_entity.get("subscription_id")

            if subscription_id:
                await db.subscriptions.update_one(
                    {"subscriptionId": subscription_id},
                    {
                        "$set": {
                            "paymentStatus": "paid",
                            "lastPaymentId": payment_id,
                            "lastPaymentAt": datetime.now(timezone.utc).isoformat()
                        }
                    }
                )
                logger.info(f"Payment captured for subscription: {subscription_id}")

        elif event_type == "payment.failed":
            payment_entity = payload.get("payment", {}).get("entity", {})
            subscription_id = payment_entity.get("subscription_id")

            if subscription_id:
                await db.subscriptions.update_one(
                    {"subscriptionId": subscription_id},
                    {
                        "$set": {
                            "paymentStatus": "failed",
                            "lastFailedAt": datetime.now(timezone.utc).isoformat()
                        }
                    }
                )
                await db.enrollments.update_one(
                    {"subscriptionId": subscription_id},
                    {"$set": {"paymentStatus": "failed"}}
                )
                logger.warning(f"Payment failed for subscription: {subscription_id}")

        elif event_type == "subscription.cancelled":
            subscription_entity = payload.get("subscription", {}).get("entity", {})
            subscription_id = subscription_entity.get("id")

            await db.subscriptions.update_one(
                {"subscriptionId": subscription_id},
                {
                    "$set": {
                        "status": "cancelled",
                        "cancelledAt": datetime.now(timezone.utc).isoformat()
                    }
                }
            )
            await db.enrollments.update_one(
                {"subscriptionId": subscription_id},
                {"$set": {"status": "cancelled"}}
            )
            logger.info(f"Subscription cancelled: {subscription_id}")

        return {"success": True, "message": "Webhook processed"}

    except Exception as e:
        logger.error(f"Webhook processing error: {str(e)}")
        return {"success": False, "error": str(e)}


@api_router.get("/enrollments")
async def get_enrollments():
    try:
        enrollments = await db.enrollments.find({}, {"_id": 0}).sort("enrolledAt", -1).to_list(100)
        return {"success": True, "enrollments": enrollments}
    except Exception as e:
        logger.error(f"Error fetching enrollments: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch enrollments")


# Admin endpoints — FIX: all protected with Depends(get_current_user)
@api_router.get("/admin/stats")
async def get_admin_stats(request: Request, user: dict = Depends(get_current_user)):
    try:
        total_demos = await db.demo_bookings.count_documents({})
        pending_demos = await db.demo_bookings.count_documents({"status": "pending"})
        completed_demos = await db.demo_bookings.count_documents({"status": "completed"})
        total_enrollments = await db.enrollments.count_documents({})
        active_students = await db.enrollments.count_documents({"status": "active"})

        return {
            "success": True,
            "stats": {
                "totalDemos": total_demos,
                "pendingDemos": pending_demos,
                "completedDemos": completed_demos,
                "totalEnrollments": total_enrollments,
                "activeStudents": active_students
            }
        }
    except Exception as e:
        logger.error(f"Error fetching admin stats: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch stats")

@api_router.patch("/admin/demo-bookings/{booking_id}")
async def update_demo_booking(booking_id: str, status: str, request: Request, user: dict = Depends(get_current_user)):
    try:
        result = await db.demo_bookings.update_one(
            {"id": booking_id},
            {"$set": {"status": status}}
        )
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="Booking not found")
        return {"success": True, "message": "Booking status updated"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating booking: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to update booking")

@api_router.post("/admin/convert-to-enrollment")
async def convert_demo_to_enrollment(booking_id: str, request: Request, user: dict = Depends(get_current_user)):
    try:
        booking = await db.demo_bookings.find_one({"id": booking_id}, {"_id": 0})
        if not booking:
            raise HTTPException(status_code=404, detail="Booking not found")

        enrollment = {
            "id": str(uuid.uuid4()),
            "studentName": booking["studentName"],
            "parentName": booking["parentName"],
            "phone": booking["phone"],
            "grade": booking["grade"],
            "enrolledAt": datetime.now(timezone.utc).isoformat(),
            "status": "active",
            "source": "demo_conversion"
        }

        await db.enrollments.insert_one(enrollment)
        await db.demo_bookings.update_one(
            {"id": booking_id},
            {"$set": {"status": "converted"}}
        )

        logger.info(f"Converted demo booking {booking_id} to enrollment")
        return {
            "success": True,
            "message": "Demo booking converted to enrollment successfully",
            "enrollmentId": enrollment["id"]
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error converting booking: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to convert booking")

@api_router.patch("/admin/enrollments/{enrollment_id}")
async def update_enrollment(enrollment_id: str, status: str, request: Request, user: dict = Depends(get_current_user)):
    try:
        result = await db.enrollments.update_one(
            {"id": enrollment_id},
            {"$set": {"status": status}}
        )
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="Enrollment not found")
        return {"success": True, "message": "Enrollment status updated"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating enrollment: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to update enrollment")

@api_router.get("/admin/payments")
async def get_admin_payments(request: Request, user: dict = Depends(get_current_user)):
    try:
        pipeline = [
            {"$sort": {"createdAt": -1}},
            {"$limit": 100},
            {
                "$lookup": {
                    "from": "enrollments",
                    "localField": "orderId",
                    "foreignField": "orderId",
                    "as": "enrollment_data"
                }
            },
            {
                "$unwind": {
                    "path": "$enrollment_data",
                    "preserveNullAndEmptyArrays": True
                }
            },
            {
                "$project": {
                    "_id": 0,
                    "id": "$orderId",
                    "studentName": {"$ifNull": ["$enrollment_data.studentName", "N/A"]},
                    "parentName": {"$ifNull": ["$enrollment_data.parentName", "N/A"]},
                    "phone": {"$ifNull": ["$enrollment_data.phone", "N/A"]},
                    "subscriptionId": "$orderId",
                    "paymentId": {"$ifNull": ["$paymentId", "N/A"]},
                    "amount": {"$divide": [{"$ifNull": ["$amount", 300000]}, 100]},
                    "currency": {"$ifNull": ["$currency", "INR"]},
                    "paymentStatus": {"$ifNull": ["$status", "pending"]},
                    "subscriptionStatus": {"$ifNull": ["$enrollment_data.status", "active"]},
                    "createdAt": "$createdAt",
                    "paidAt": "$paidAt",
                    "nextBillingDate": None
                }
            }
        ]

        enriched_payments = await db.payment_orders.aggregate(pipeline).to_list(100)
        return {"success": True, "payments": enriched_payments}
    except Exception as e:
        logger.error(f"Error fetching payments: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch payments")


# Batch Management Endpoints
@api_router.post("/admin/batches")
async def create_batch(batch: BatchCreate, request: Request, user: dict = Depends(get_current_user)):
    try:
        batch_name = f"Morning Batch {batch.class_number} - {batch.batch_number}"

        batch_obj = Batch(
            batch_name=batch_name,
            class_number=batch.class_number,
            batch_number=batch.batch_number,
            max_students=batch.max_students
        )

        batch_dict = batch_obj.model_dump()
        batch_dict['created_at'] = batch_dict['created_at'].isoformat()

        await db.batches.insert_one(batch_dict)
        logger.info(f"Batch created: {batch_name}")

        return {"success": True, "message": "Batch created successfully", "batch": batch_dict}
    except Exception as e:
        logger.error(f"Error creating batch: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to create batch")

@api_router.get("/admin/batches")
async def get_batches(request: Request, user: dict = Depends(get_current_user)):
    try:
        batches = await db.batches.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
        return {"success": True, "batches": batches}
    except Exception as e:
        logger.error(f"Error fetching batches: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch batches")

@api_router.patch("/admin/batches/{batch_id}")
async def update_batch(batch_id: str, current_count: int, request: Request, user: dict = Depends(get_current_user)):
    try:
        batch = await db.batches.find_one({"id": batch_id}, {"_id": 0})
        if not batch:
            raise HTTPException(status_code=404, detail="Batch not found")

        max_students = batch.get("max_students", 10)
        status = "full" if current_count >= max_students else ("almost_full" if current_count >= max_students - 2 else "available")

        result = await db.batches.update_one(
            {"id": batch_id},
            {"$set": {"current_count": current_count, "status": status}}
        )

        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="Batch not found")

        return {"success": True, "message": "Batch updated successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating batch: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to update batch")


# Manual Enrollment Endpoint
@api_router.post("/admin/manual-enrollment")
async def create_manual_enrollment(enrollment_data: ManualEnrollmentCreate, request: Request, user: dict = Depends(get_current_user)):
    try:
        enrollment = {
            "id": str(uuid.uuid4()),
            "studentName": enrollment_data.studentName,
            "parentName": enrollment_data.parentName,
            "phone": enrollment_data.phone,
            "grade": enrollment_data.grade,
            "program": enrollment_data.program,
            "batch_id": enrollment_data.batch_id,
            "enrolledAt": datetime.now(timezone.utc).isoformat(),
            "status": "active",
            "enrollment_type": "manual",
            "payment_method": enrollment_data.payment_method,
            "payment_status": "paid_offline" if enrollment_data.payment_method == "offline" else "pending"
        }

        await db.enrollments.insert_one(enrollment)

        if enrollment_data.batch_id:
            batch = await db.batches.find_one({"id": enrollment_data.batch_id}, {"_id": 0})
            if batch:
                new_count = batch.get("current_count", 0) + 1
                max_students = batch.get("max_students", 10)

                if new_count > max_students:
                    raise HTTPException(status_code=400, detail="Batch is full")

                status = "full" if new_count >= max_students else ("almost_full" if new_count >= max_students - 2 else "available")
                await db.batches.update_one(
                    {"id": enrollment_data.batch_id},
                    {"$set": {"current_count": new_count, "status": status}}
                )

        logger.info(f"Manual enrollment created: {enrollment['id']}")
        return {"success": True, "message": "Student enrolled successfully", "enrollment": enrollment}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating manual enrollment: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to create enrollment")

@api_router.patch("/admin/enrollments/{enrollment_id}/batch")
async def assign_batch(enrollment_id: str, batch_id: str, request: Request, user: dict = Depends(get_current_user)):
    try:
        enrollment = await db.enrollments.find_one({"id": enrollment_id}, {"_id": 0})
        if not enrollment:
            raise HTTPException(status_code=404, detail="Enrollment not found")

        old_batch_id = enrollment.get("batch_id")

        new_batch = await db.batches.find_one({"id": batch_id}, {"_id": 0})
        if not new_batch:
            raise HTTPException(status_code=404, detail="Batch not found")

        if new_batch.get("current_count", 0) >= new_batch.get("max_students", 10):
            raise HTTPException(status_code=400, detail="New batch is full")

        await db.enrollments.update_one(
            {"id": enrollment_id},
            {"$set": {"batch_id": batch_id}}
        )

        if old_batch_id:
            old_batch = await db.batches.find_one({"id": old_batch_id}, {"_id": 0})
            if old_batch:
                new_count = max(0, old_batch.get("current_count", 0) - 1)
                max_students = old_batch.get("max_students", 10)
                status = "full" if new_count >= max_students else ("almost_full" if new_count >= max_students - 2 else "available")
                await db.batches.update_one(
                    {"id": old_batch_id},
                    {"$set": {"current_count": new_count, "status": status}}
                )

        new_count = new_batch.get("current_count", 0) + 1
        max_students = new_batch.get("max_students", 10)
        status = "full" if new_count >= max_students else ("almost_full" if new_count >= max_students - 2 else "available")
        await db.batches.update_one(
            {"id": batch_id},
            {"$set": {"current_count": new_count, "status": status}}
        )

        return {"success": True, "message": "Batch assigned successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error assigning batch: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to assign batch")


# Include the router in the main app
app.include_router(api_router)

# FIX: CORS — specific origins instead of "*" when credentials=True
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=CORS_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)